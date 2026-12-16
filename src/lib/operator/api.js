import { API_URL } from '../conversation/api';
import { normalizeMessage } from '../conversation/types';

export class OperatorApiError extends Error {
  constructor(message, status = 0, payload = null) {
    super(message);
    this.name = 'OperatorApiError';
    this.status = status;
    this.payload = payload;
  }
}

// The Desk signs in with an HttpOnly cookie on chat.zakacoding.dev (the same
// site as zakacoding.dev), so this code never holds a credential. Every request
// sends the cookie; X-Requested-With is the server's proof that the request came
// from this page (it forces a CORS preflight) and not from a cross-site form.
const DESK_HEADERS = { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' };

const request = async (path, options = {}) => {
  const headers = new Headers({ ...DESK_HEADERS, ...(options.headers || {}) });
  if (options.body) headers.set('Content-Type', 'application/json');

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, { ...options, headers, credentials: 'include' });
  } catch {
    throw new OperatorApiError('Unable to reach Zaka Desk.');
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    // A status code is enough to recover when the server has no JSON body.
  }

  if (!response.ok) {
    const message = payload?.message
      || (response.status === 401 ? 'Email or password is incorrect.' : 'The request could not be completed.');
    throw new OperatorApiError(message, response.status, payload);
  }

  return payload;
};

const unwrapData = (payload) => payload?.data ?? payload;

const participantName = (conversation) => {
  const guest = conversation?.participants?.find?.((participant) => participant.type === 'guest');
  return conversation?.display_name
    || conversation?.guest?.display_name
    || guest?.display_name
    || null;
};

export const normalizeOperatorConversation = (conversation) => {
  if (!conversation?.id) return null;

  const rawMessages = Array.isArray(conversation.messages) ? conversation.messages : [];
  const messages = rawMessages.map(normalizeMessage).filter(Boolean);
  const lastMessage = normalizeMessage(
    conversation.last_message
    || conversation.latest_message
    || messages.at(-1),
  );

  return {
    id: String(conversation.id),
    status: conversation.status || 'open',
    displayName: participantName(conversation),
    contactEmail: conversation.contact_email || null,
    createdAt: conversation.created_at || null,
    lastMessageAt: conversation.last_message_at || lastMessage?.created_at || conversation.updated_at || null,
    lastMessage,
    unreadCount: Number(conversation.unread_count || 0),
    // Zaka's AI (home sidebar conversations only): on, paused by Zaka, or off.
    aiEnabled: conversation.ai_enabled === true,
    aiActive: conversation.ai_active === true,
    aiPausedAt: conversation.ai_paused_at || null,
    messages,
  };
};

export const loginOperator = async ({ email, password, deviceName }) => {
  const data = unwrapData(await request('/api/operator/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password, device_name: deviceName, cookie: true }),
  }));
  if (data?.session !== 'cookie') throw new OperatorApiError('The server did not start a Desk session.');

  return { expiresAt: data.expires_at || null, operator: data.operator || null };
};

export const loadOperatorIdentity = async () => {
  const data = unwrapData(await request('/api/operator/auth/me'));
  return data?.operator || data?.user || data;
};

export const logoutOperator = async () => {
  await request('/api/operator/auth/logout', { method: 'DELETE' });
};

// Reverb channel auth through the same cookie (a pusher-js customHandler).
export const authorizeOperatorChannel = ({ socketId, channelName }, callback) => {
  request('/api/operator/broadcasting/auth', {
    method: 'POST',
    body: JSON.stringify({ socket_id: socketId, channel_name: channelName }),
  }).then((data) => callback(null, data), (error) => callback(error, null));
};

export const loadOperatorConversations = async ({ page = 1 } = {}) => {
  const payload = await request(`/api/operator/conversations?page=${page}`);
  const data = unwrapData(payload);
  const rows = Array.isArray(data) ? data : (Array.isArray(data?.data) ? data.data : []);

  return {
    conversations: rows.map(normalizeOperatorConversation).filter(Boolean),
    meta: payload?.meta || data?.meta || null,
  };
};

export const loadOperatorConversation = async ({ id }) => {
  const data = unwrapData(await request(`/api/operator/conversations/${encodeURIComponent(id)}`));
  const conversation = normalizeOperatorConversation(data);
  if (!conversation) throw new OperatorApiError('Conversation response is invalid.');
  return conversation;
};

export const sendOperatorMessage = async ({ id, body, clientMessageId }) => {
  const data = unwrapData(await request(`/api/operator/conversations/${encodeURIComponent(id)}/messages`, {
    method: 'POST',
    body: JSON.stringify({ body, client_message_id: clientMessageId }),
  }));
  const message = normalizeMessage(data);
  if (!message) throw new OperatorApiError('Message response is invalid.');
  return message;
};

// Pause Zaka's AI in one conversation (take over) or let it answer again.
export const updateOperatorConversationAi = async ({ id, paused }) => {
  const data = unwrapData(await request(`/api/operator/conversations/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify({ ai_paused: paused }),
  }));
  const conversation = normalizeOperatorConversation(data);
  if (!conversation) throw new OperatorApiError('Conversation response is invalid.');
  return conversation;
};
