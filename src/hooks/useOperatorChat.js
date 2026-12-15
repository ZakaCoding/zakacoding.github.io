import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { MAX_MESSAGE_LENGTH, mergeMessages } from '../lib/conversation/types';
import {
  OperatorApiError,
  loadOperatorConversation,
  loadOperatorConversations,
  loadOperatorIdentity,
  loginOperator,
  logoutOperator,
  sendOperatorMessage,
  updateOperatorConversationAi,
} from '../lib/operator/api';
import { usePushNotifications } from './usePushNotifications';
import { subscribeToOperatorConversations } from '../lib/operator/realtime';
import { clearOperatorSession, getOperatorDeviceName } from '../lib/operator/storage';

const POLL_INTERVAL = 15000;
const makeTemporaryId = () => `operator-temp-${crypto.randomUUID?.() || Date.now()}`;

const sortConversations = (conversations) => [...conversations].sort((left, right) => (
  (Date.parse(right.lastMessageAt || right.createdAt) || 0)
  - (Date.parse(left.lastMessageAt || left.createdAt) || 0)
));

export const useOperatorChat = () => {
  // Signed in: { operator, expiresAt }. The credential itself is an HttpOnly
  // cookie on chat.zakacoding.dev that this code never sees.
  const [session, setSession] = useState(null);
  const [phase, setPhase] = useState('checking');
  const [operator, setOperator] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [notice, setNotice] = useState('');
  const [isLoadingInbox, setIsLoadingInbox] = useState(false);
  const [isLoadingThread, setIsLoadingThread] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [realtimeStatus, setRealtimeStatus] = useState('saved');
  const pushNotifications = usePushNotifications(session, true);
  const realtimeRef = useRef(null);
  const didBootstrapRef = useRef(false);
  const openRequestRef = useRef(0);
  const selectedIdRef = useRef(null);
  const conversationsRef = useRef(conversations);
  const unreadCountsRef = useRef(new Map());
  const deliveredMessageIdsRef = useRef(new Set());

  useEffect(() => {
    selectedIdRef.current = selectedId;
  }, [selectedId]);

  useEffect(() => {
    conversationsRef.current = conversations;
  }, [conversations]);

  const expireSession = useCallback(() => {
    clearOperatorSession();
    realtimeRef.current?.disconnect();
    setSession(null);
    setOperator(null);
    setConversations([]);
    unreadCountsRef.current.clear();
    deliveredMessageIdsRef.current.clear();
    setSelectedId(null);
    setSelectedConversation(null);
    setPhase('login');
  }, []);

  const handleApiError = useCallback((error, fallback) => {
    if (error instanceof OperatorApiError && error.status === 401) {
      expireSession();
      setNotice('Your operator session has expired. Sign in again.');
      return;
    }
    setNotice(error?.message || fallback);
  }, [expireSession]);

  const refreshInbox = useCallback(async ({ quiet = false } = {}) => {
    if (!quiet) setIsLoadingInbox(true);
    try {
      const result = await loadOperatorConversations();
      setConversations(sortConversations(result.conversations.map((conversation) => ({
        ...conversation,
        unreadCount: unreadCountsRef.current.get(conversation.id) ?? conversation.unreadCount,
      }))));
      setNotice('');
    } catch (error) {
      handleApiError(error, 'Inbox could not be refreshed.');
    } finally {
      if (!quiet) setIsLoadingInbox(false);
    }
  }, [handleApiError]);

  const openConversation = useCallback(async (conversationId) => {
    if (!session) return;
    const requestId = ++openRequestRef.current;
    unreadCountsRef.current.delete(String(conversationId));
    setConversations((current) => current.map((conversation) => (
      conversation.id === String(conversationId)
        ? { ...conversation, unreadCount: 0 }
        : conversation
    )));
    setSelectedId(conversationId);
    setSelectedConversation((current) => current?.id === conversationId ? current : null);
    setIsLoadingThread(true);
    setNotice('');
    try {
      const conversation = await loadOperatorConversation({ id: conversationId });
      if (openRequestRef.current === requestId) setSelectedConversation(conversation);
    } catch (error) {
      if (openRequestRef.current === requestId) handleApiError(error, 'Conversation could not be loaded.');
    } finally {
      if (openRequestRef.current === requestId) setIsLoadingThread(false);
    }
  }, [handleApiError, session]);

  const reconcileSelectedConversation = useCallback(async () => {
    const conversationId = selectedIdRef.current;
    if (!conversationId) return;

    try {
      const conversation = await loadOperatorConversation({ id: conversationId });
      if (selectedIdRef.current !== conversationId) return;
      setSelectedConversation((current) => ({
        ...conversation,
        messages: mergeMessages(current?.id === conversationId ? current.messages : [], conversation.messages),
      }));
    } catch (error) {
      handleApiError(error, 'Conversation could not be reconciled.');
    }
  }, [handleApiError]);

  useEffect(() => {
    if (didBootstrapRef.current) return;
    didBootstrapRef.current = true;

    // The session cookie, if there is one, answers for itself.
    loadOperatorIdentity()
      .then((identity) => {
        setSession({ operator: identity, expiresAt: identity?.device?.expires_at || null });
        setOperator(identity);
        setPhase('ready');
        return refreshInbox();
      })
      .catch((error) => {
        if (error instanceof OperatorApiError && (error.status === 401 || error.status === 403)) {
          setPhase('login');
          return;
        }
        setPhase('login');
        setNotice(error?.message || 'Operator session could not be restored.');
      });
  }, [refreshInbox]);

  useEffect(() => {
    if (phase !== 'ready' || !session) return undefined;
    const interval = window.setInterval(() => refreshInbox({ quiet: true }), POLL_INTERVAL);
    return () => window.clearInterval(interval);
  }, [phase, refreshInbox, session]);

  const conversationIds = useMemo(
    () => conversations.map((conversation) => conversation.id).sort().join(','),
    [conversations],
  );

  useEffect(() => {
    if (phase !== 'ready' || !session) return undefined;
    const ids = conversationIds ? conversationIds.split(',') : [];
    const realtime = subscribeToOperatorConversations({
      conversationIds: ids,
      onStatus: setRealtimeStatus,
      onReconnect: () => {
        refreshInbox({ quiet: true });
        reconcileSelectedConversation();
      },
      onInboxEvent: (message) => {
        const incomingConversationId = String(message?.conversation_id || '');
        const isKnownConversation = conversationsRef.current.some(
          (conversation) => conversation.id === incomingConversationId,
        );
        if (!isKnownConversation) refreshInbox({ quiet: true });
      },
      onMessage: (message) => {
        const messageId = String(message.id);
        const isFirstDelivery = !deliveredMessageIdsRef.current.has(messageId);
        deliveredMessageIdsRef.current.add(messageId);
        if (deliveredMessageIdsRef.current.size > 500) {
          deliveredMessageIdsRef.current.delete(deliveredMessageIdsRef.current.values().next().value);
        }

        const incomingConversationId = String(message.conversation_id);
        const isUnread = message.sender.type === 'guest'
          && selectedIdRef.current !== incomingConversationId;
        if (isUnread) {
          const unreadCount = (unreadCountsRef.current.get(incomingConversationId) || 0)
            + (isFirstDelivery ? 1 : 0);
          unreadCountsRef.current.set(incomingConversationId, unreadCount);


        }

        setSelectedConversation((current) => {
          if (!current || current.id !== incomingConversationId) return current;
          return { ...current, messages: mergeMessages(current.messages, [message]) };
        });
        setConversations((current) => sortConversations(current.map((conversation) => (
          conversation.id === incomingConversationId
            ? {
              ...conversation,
              lastMessage: message,
              lastMessageAt: message.created_at,
              unreadCount: unreadCountsRef.current.get(incomingConversationId) ?? conversation.unreadCount,
            }
            : conversation
        ))));
      },
    });
    realtimeRef.current = realtime;
    return () => realtime.disconnect();
  }, [conversationIds, phase, reconcileSelectedConversation, refreshInbox, session]);

  const login = useCallback(async ({ email, password }) => {
    setPhase('authenticating');
    setNotice('');
    try {
      const auth = await loginOperator({ email, password, deviceName: getOperatorDeviceName() });
      setSession({ operator: auth.operator, expiresAt: auth.expiresAt });
      setOperator(auth.operator);
      setPhase('ready');
      await refreshInbox();
    } catch (error) {
      setPhase('login');
      setNotice(error?.message || 'Sign in failed.');
    }
  }, [refreshInbox]);

  const logout = useCallback(async () => {
    expireSession();
    setNotice('');
    try {
      // Revokes the session on the server and clears its cookie.
      await logoutOperator();
    } catch {
      // Local logout is still complete when the network is unavailable.
    }
  }, [expireSession]);

  const sendMessage = useCallback(async (body) => {
    const cleanBody = body.trim();
    if (!session || !selectedId || !cleanBody || cleanBody.length > MAX_MESSAGE_LENGTH || isSending) return false;

    const temporaryMessage = {
      id: makeTemporaryId(),
      conversation_id: selectedId,
      sender: { type: 'operator', name: operator?.name || 'Zaka' },
      body: cleanBody,
      created_at: new Date().toISOString(),
      status: 'sending',
    };
    setIsSending(true);
    setNotice('');
    setSelectedConversation((current) => current
      ? { ...current, messages: mergeMessages(current.messages, [temporaryMessage]) }
      : current);

    try {
      const message = await sendOperatorMessage({ id: selectedId, body: cleanBody });
      setSelectedConversation((current) => current
        ? {
          ...current,
          // Replying takes over from Zaka's AI (the server pauses it too).
          aiActive: false,
          aiPausedAt: current.aiEnabled ? (current.aiPausedAt || message.created_at) : current.aiPausedAt,
          messages: mergeMessages(
            current.messages.filter((item) => item.id !== temporaryMessage.id),
            [message],
          ),
        }
        : current);
      setConversations((current) => sortConversations(current.map((conversation) => (
        conversation.id === selectedId
          ? { ...conversation, lastMessage: message, lastMessageAt: message.created_at }
          : conversation
      ))));
      realtimeRef.current?.whisperTyping(selectedId, false);
      return true;
    } catch (error) {
      setSelectedConversation((current) => current
        ? {
          ...current,
          messages: current.messages.map((message) => (
            message.id === temporaryMessage.id ? { ...message, status: 'failed' } : message
          )),
        }
        : current);
      handleApiError(error, 'Message was not sent.');
      return false;
    } finally {
      setIsSending(false);
    }
  }, [handleApiError, isSending, operator?.name, selectedId, session]);

  const setAiPaused = useCallback(async (paused) => {
    if (!session || !selectedId) return false;
    try {
      const updated = await updateOperatorConversationAi({ id: selectedId, paused });
      setSelectedConversation((current) => (current?.id === updated.id
        ? { ...current, aiEnabled: updated.aiEnabled, aiActive: updated.aiActive, aiPausedAt: updated.aiPausedAt }
        : current));
      return true;
    } catch (error) {
      handleApiError(error, paused ? 'Could not pause the AI.' : 'Could not hand the chat back to the AI.');
      return false;
    }
  }, [handleApiError, selectedId, session]);

  return {
    conversations,
    setAiPaused,
    isAuthenticating: phase === 'authenticating',
    isChecking: phase === 'checking',
    isLoadingInbox,
    isLoadingThread,
    isReady: phase === 'ready',
    isSending,
    login,
    logout,
    notice,
    openConversation,
    operator,
    pushNotifications,
    realtimeStatus,
    refreshInbox,
    selectedConversation,
    selectedId,
    sendMessage,
    showInbox: () => setSelectedId(null),
    whisperTyping: (typing) => selectedId && realtimeRef.current?.whisperTyping(selectedId, typing),
  };
};
