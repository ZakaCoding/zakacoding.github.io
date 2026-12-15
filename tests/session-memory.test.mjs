import assert from 'node:assert/strict';
import test from 'node:test';
import { clearLegacyCredentials } from '../src/lib/sessionMemory.js';
import * as operatorStorage from '../src/lib/operator/storage.js';
import { readConversationSession, saveConversationSession, clearConversationSession } from '../src/lib/conversation/storage.js';

test('legacy credentials are removed while unrelated preferences are retained', () => {
  const storage = new Map([
    ['zakacoding.operator.session.v1', 'legacy fixture'],
    ['zakacoding.conversation.v1', 'legacy fixture'],
    ['sound', 'off'],
  ]);
  globalThis.window = { localStorage: { removeItem: (key) => storage.delete(key), setItem: () => assert.fail('Credentials must not be persisted') } };
  clearLegacyCredentials();
  assert.deepEqual([...storage], [['sound', 'off']]);
});

test('the Desk keeps no operator credential in the page', () => {
  // The session is an HttpOnly cookie set by chat.zakacoding.dev; nothing here reads or stores a token.
  assert.equal(operatorStorage.readOperatorSession, undefined);
  assert.equal(operatorStorage.saveOperatorSession, undefined);
  assert.equal(typeof operatorStorage.clearOperatorSession, 'function');
});

test('visitor credentials survive route remounts but are never written to browser storage', () => {
  saveConversationSession({ id: 'test-conversation', token: 'test-visitor-token' });
  assert.deepEqual(readConversationSession(), { id: 'test-conversation', token: 'test-visitor-token' });
  const snapshot = readConversationSession();
  snapshot.token = 'mutated';
  assert.equal(readConversationSession().token, 'test-visitor-token');
  clearConversationSession();
  assert.equal(readConversationSession(), null);
});
