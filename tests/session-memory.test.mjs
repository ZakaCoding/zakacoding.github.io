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

test('visitor credentials survive a reload in this tab only, never in localStorage', () => {
  const tab = new Map();
  globalThis.sessionStorage = { getItem: (key) => tab.get(key) ?? null, setItem: (key, value) => tab.set(key, value), removeItem: (key) => tab.delete(key) };
  globalThis.window = { localStorage: { removeItem: () => {}, setItem: () => assert.fail('Credentials must not reach localStorage') } };
  saveConversationSession({ id: 'test-conversation', token: 'test-visitor-token' });
  assert.deepEqual(JSON.parse(tab.get('zakacoding.conversation.tab.v1')), { id: 'test-conversation', token: 'test-visitor-token' });
  assert.deepEqual(readConversationSession(), { id: 'test-conversation', token: 'test-visitor-token' });
  const snapshot = readConversationSession();
  snapshot.token = 'mutated';
  assert.equal(readConversationSession().token, 'test-visitor-token');
  clearConversationSession();
  assert.equal(readConversationSession(), null);
  assert.equal(tab.size, 0);
});

test('a reload restores the conversation from this tab, and a broken entry counts as none', async () => {
  const tab = new Map([['zakacoding.conversation.tab.v1', JSON.stringify({ id: 'c-restored', token: 't-restored' })]]);
  globalThis.sessionStorage = { getItem: (key) => tab.get(key) ?? null, setItem: (key, value) => tab.set(key, value), removeItem: (key) => tab.delete(key) };
  const fresh = await import(`../src/lib/conversation/storage.js?reload=${Date.now()}`);
  assert.deepEqual(fresh.readConversationSession(), { id: 'c-restored', token: 't-restored' });
  tab.set('zakacoding.conversation.tab.v1', '{not json');
  const broken = await import(`../src/lib/conversation/storage.js?broken=${Date.now()}`);
  assert.equal(broken.readConversationSession(), null);
  delete globalThis.sessionStorage;
});
