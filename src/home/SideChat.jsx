/* eslint-disable react/prop-types */
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useConversation } from '../hooks/useConversation';
import { getTurnstileToken, preloadTurnstile } from '../lib/turnstile';
import { playMessageSound, primeChatSounds, readChatSoundEnabled, saveChatSoundEnabled } from '../lib/conversation/sounds';
import memoji from '../assets/image/memoji-poster.webp';

// A message to Zaka's AI is short, like an old tweet; the server holds the same
// line (280, counted in characters, so an emoji is one). The count shows near it.
const MAX_CHARS = 280;
const COUNT_FROM = 40;
const charCount = (text) => Array.from(text).length;

// The sidebar chat: a message thread in the manner of a phone's messages app.
// Zaka's AI answers first (the conversation is created with ai: true) and Zaka
// can take over from /operator. The greeting is local and never stored.
const OPENING = [
  { id: 'side-hi', body: "Hi, I'm Zaka's AI. 👋" },
  { id: 'side-ask', body: 'Ask me anything about his work. Zaka reads every message here and can jump in himself.' },
].map((message, index) => ({
  ...message, conversation_id: null, client_message_id: null,
  sender: { type: 'assistant', name: null }, created_at: new Date(index).toISOString(),
}));

const NAMES = { assistant: "Zaka's AI", operator: 'Zaka' };
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const keyOf = (message) => message.client_message_id || message.id;
const clock = (iso) => new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

function ArrowUp() {
  return <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 15.5V4.5M5 9.5l5-5 5 5" /></svg>;
}

function SoundIcon({ on }) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path d="M4 8h2.5L10 5v10l-3.5-3H4z" />
      {on ? <path d="M13 7.5a3.5 3.5 0 0 1 0 5M15 5.5a6.5 6.5 0 0 1 0 9" /> : <path d="M13 8l4 4M17 8l-4 4" />}
    </svg>
  );
}

function Typing({ label }) {
  return (
    <li className="msg-row is-host is-first is-last is-new" aria-label={`${label} is typing`}>
      <span className="msg-name">{label}</span>
      <div className="msg is-typing"><i /><i /><i /></div>
    </li>
  );
}

export function SideChat({ active, onBack }) {
  const chat = useConversation({ ai: true, opening: [], verify: getTurnstileToken });
  const [draft, setDraft] = useState('');
  const left = MAX_CHARS - charCount(draft.trim());
  const [sound, setSound] = useState(readChatSoundEnabled);
  // The greeting types itself in the first time the chat opens.
  const [shown, setShown] = useState(() => (reducedMotion() ? OPENING.length : 0));
  // After a send, the dots show at once while Zaka's AI is on; the server's
  // typing event and the reply take over from there.
  const [awaiting, setAwaiting] = useState(false);
  const listRef = useRef(null);
  const inputRef = useRef(null);
  const seen = useRef(null);

  const real = useMemo(() => chat.messages.filter((message) => !message.id.startsWith('initial-')), [chat.messages]);
  const thread = useMemo(() => [...OPENING.slice(0, shown), ...real], [real, shown]);

  // Messages that were on screen when the chat first opened don't animate in or ring.
  if (seen.current === null && active) seen.current = new Set(thread.map(keyOf));

  useEffect(() => {
    if (!active || shown >= OPENING.length) return undefined;
    const timer = window.setTimeout(() => setShown((count) => count + 1), shown === 0 ? 650 : 1100);
    return () => window.clearTimeout(timer);
  }, [active, shown]);

  useEffect(() => { if (active) inputRef.current?.focus({ preventScroll: true }); }, [active]);

  // A reply from Zaka or his AI rings once, and stops the waiting dots.
  const lastHost = [...real].reverse().find((message) => message.sender.type !== 'guest');
  const lastHostKey = lastHost ? keyOf(lastHost) : null;
  const rung = useRef(null);
  useEffect(() => {
    if (!lastHostKey || rung.current === lastHostKey) return;
    const isFresh = seen.current && !seen.current.has(lastHostKey);
    rung.current = lastHostKey;
    setAwaiting(false);
    if (isFresh && active) playMessageSound('receive');
  }, [active, lastHostKey]);

  useEffect(() => {
    if (!awaiting) return undefined;
    const timer = window.setTimeout(() => setAwaiting(false), 30000);
    return () => window.clearTimeout(timer);
  }, [awaiting]);

  const typingLabel = shown < OPENING.length
    ? NAMES.assistant
    : (chat.isOperatorTyping ? NAMES[chat.typingSender] || NAMES.operator : (awaiting && chat.aiActive ? NAMES.assistant : null));

  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list || !active) return;
    list.scrollTo({ top: list.scrollHeight, behavior: reducedMotion() ? 'auto' : 'smooth' });
  }, [active, thread.length, typingLabel]);

  const send = async (event) => {
    event?.preventDefault();
    const body = draft.trim();
    if (!body || charCount(body) > MAX_CHARS || chat.isStarting || chat.isSending) return;
    primeChatSounds();
    setDraft('');
    if (!chat.session) await chat.startConversation();
    playMessageSound('send');
    const sent = await chat.sendMessage(body);
    if (sent && chat.aiActive) setAwaiting(true);
    if (!sent && !chat.session) setDraft(body);
  };

  const onKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) send(event);
  };

  const toggleSound = () => {
    const next = !sound;
    saveChatSoundEnabled(next);
    setSound(next);
    if (next) { primeChatSounds(); playMessageSound('receive'); }
  };

  const lastGuest = [...thread].reverse().find((message) => message.sender.type === 'guest');
  const firstReal = real[0];

  return (
    <section className="side-chat" aria-label="Chat with Zaka">
      <header className="side-chat-head">
        <button type="button" className="side-chat-back" onClick={onBack}>
          <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12.5 4.5L7 10l5.5 5.5" /></svg>
          <span className="sr-only">Back</span>
        </button>
        <div className="side-chat-who">
          <img src={memoji} alt="" width="34" height="34" />
          <strong>Zaka</strong>
          <span>{chat.aiActive ? "His AI answers first" : 'Zaka is here'}</span>
        </div>
        <button type="button" className="side-chat-sound" onClick={toggleSound} aria-pressed={sound}>
          <SoundIcon on={sound} />
          <span className="sr-only">{sound ? 'Mute chat sounds' : 'Turn chat sounds on'}</span>
        </button>
      </header>

      <ol className="side-chat-list" ref={listRef} aria-live="polite">
        {thread.map((message, index) => {
          const previous = thread[index - 1];
          const next = thread[index + 1];
          const side = message.sender.type === 'guest' ? 'guest' : 'host';
          const sameAs = (other) => other && (other.sender.type === message.sender.type);
          const first = !sameAs(previous);
          const last = !sameAs(next);
          const key = keyOf(message);
          const isNew = seen.current !== null && !seen.current.has(key);
          return (
            <li key={key} className={`msg-row is-${side}${first ? ' is-first' : ''}${last ? ' is-last' : ''}${isNew ? ' is-new' : ''}${message.status === 'failed' ? ' is-failed' : ''}`}>
              {message === firstReal && <p className="msg-time">Today {clock(message.created_at)}</p>}
              {side === 'host' && first && <span className="msg-name">{NAMES[message.sender.type]}</span>}
              <div className="msg">{message.body}</div>
              {message === lastGuest && (
                message.status === 'failed'
                  ? <button type="button" className="msg-status is-failed" onClick={() => chat.retryMessage(message)}>Not delivered. Try again</button>
                  : <span className="msg-status">{message.status === 'sending' ? 'Sending…' : 'Delivered'}</span>
              )}
            </li>
          );
        })}
        {typingLabel && <Typing label={typingLabel} />}
      </ol>

      {chat.notice && <p className="side-chat-notice" role="status">{chat.notice}</p>}

      <form className="side-chat-compose" onSubmit={send}>
        <textarea
          ref={inputRef}
          rows="1"
          value={draft}
          maxLength={1000}
          placeholder="Message"
          aria-label="Message"
          aria-describedby={left <= COUNT_FROM ? 'side-chat-count' : undefined}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={onKeyDown}
          onFocus={() => { primeChatSounds(); preloadTurnstile(); }}
        />
        {left <= COUNT_FROM && (
          <span id="side-chat-count" className={`side-chat-count${left < 0 ? ' is-over' : ''}`} aria-live="polite">
            {left}
            <span className="sr-only"> characters left</span>
          </span>
        )}
        <button type="submit" className={draft.trim() && left >= 0 ? 'is-ready' : ''} disabled={!draft.trim() || left < 0 || chat.isStarting}>
          <ArrowUp />
          <span className="sr-only">Send</span>
        </button>
      </form>
      <p className="side-chat-fine">AI replies can be wrong. Zaka reads every message.</p>
    </section>
  );
}
