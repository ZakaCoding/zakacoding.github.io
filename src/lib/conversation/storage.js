import { clearLegacyCredentials } from '../sessionMemory.js';

let activeSession = null;

export const readDraft = () => {
  try { return sessionStorage.getItem('conversation-draft') || ''; } catch { return ''; }
};

export const saveDraft = (value) => {
  try { sessionStorage.setItem('conversation-draft', value); } catch { /* In-memory composing still works. */ }
};

export const readOutbox = (id) => {
  try {
    const messages = JSON.parse(localStorage.getItem(`zakacoding.outbox.${id}`) || '[]');
    return Array.isArray(messages) ? messages.filter((message) => message.conversation_id === id && typeof message.body === 'string' && message.client_message_id)
      .map((message) => ({ ...message, status: 'failed' })) : [];
  } catch { return []; }
};

export const saveOutbox = (id, messages) => {
  try {
    if (messages.length) localStorage.setItem(`zakacoding.outbox.${id}`, JSON.stringify(messages));
    else localStorage.removeItem(`zakacoding.outbox.${id}`);
    return true;
  } catch { return false; }
};

const isValidSession = (session) => (
  Boolean(session)
  && typeof session.id === 'string'
  && session.id.length > 0
  && typeof session.token === 'string'
  && session.token.length > 0
);

// The visitor's conversation is kept for this tab only (sessionStorage), so a
// reload keeps the thread and Zaka's answer can still arrive; closing the tab
// forgets it. The token opens that one conversation and nothing else, and is
// never written to localStorage.
const TAB_KEY = 'zakacoding.conversation.tab.v1';
const tabStorage = () => {
  try { return globalThis.sessionStorage ?? null; } catch { return null; }
};

export const readConversationSession = () => {
  if (!isValidSession(activeSession)) {
    try {
      const stored = JSON.parse(tabStorage()?.getItem(TAB_KEY) || 'null');
      if (isValidSession(stored)) activeSession = { id: stored.id, token: stored.token };
    } catch { /* A broken entry is the same as none. */ }
  }
  return isValidSession(activeSession) ? { ...activeSession } : null;
};

export const hasConversationSession = () => readConversationSession() !== null;

export const saveConversationSession = (session) => {
  if (!isValidSession(session)) return;

  activeSession = { id: session.id, token: session.token };
  try { tabStorage()?.setItem(TAB_KEY, JSON.stringify(activeSession)); } catch { /* Memory still holds it. */ }
};

export const clearConversationSession = () => {
  activeSession = null;
  try { tabStorage()?.removeItem(TAB_KEY); } catch { /* Nothing to forget. */ }
  clearLegacyCredentials();
};
