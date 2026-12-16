/* eslint-disable react/prop-types */
import { Fragment, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useConversation } from '../hooks/useConversation';
import { getTurnstileToken, prefetchTurnstileToken, preloadTurnstile } from '../lib/turnstile';
import { hasConversationSession } from '../lib/conversation/storage';
import { saveConversationContact } from '../lib/conversation/api';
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
const PRESENCE = { here: 'Zaka is here', ai: 'His AI answers first', reads: 'Zaka reads every message' };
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

// Zaka counts as "here" for a while after his last message.
const HERE_FOR_MS = 15 * 60 * 1000;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const maskEmail = (email) => email.replace(/^(.)[^@]*(@.*)$/, '$1•••$2');

// "Can't stay?": the visitor's session lives only in this page, so before they
// leave they can give an email Zaka can answer at (he sees it in Zaka Desk).
function StayCard({ chat, onDone }) {
  const [email, setEmail] = useState('');
  const [state, setState] = useState('idle');
  const save = async (event) => {
    event.preventDefault();
    const clean = email.trim();
    if (!EMAIL_PATTERN.test(clean) || !chat.session) { setState('invalid'); return; }
    setState('saving');
    try {
      await saveConversationContact({ id: chat.session.id, token: chat.session.token, email: clean });
      chat.setContactEmail(clean);
      onDone();
    } catch {
      setState('error');
    }
  };
  return (
    <li className="msg-card">
      <form onSubmit={save} noValidate>
        <p><strong>Can’t stay?</strong> Leave your email and Zaka can reply there.</p>
        <div className="msg-card-row">
          <input type="email" inputMode="email" autoComplete="email" placeholder="you@email.com" aria-label="Your email"
            value={email} onChange={(event) => { setEmail(event.target.value); setState('idle'); }} />
          <button type="submit" disabled={state === 'saving'}>{state === 'saving' ? 'Saving…' : 'Save'}</button>
        </div>
        {state === 'invalid' && <p className="msg-card-note" role="alert">That doesn’t look like an email.</p>}
        {state === 'error' && <p className="msg-card-note" role="alert">Couldn’t save it. Try again?</p>}
      </form>
      <button type="button" className="msg-card-close" onClick={() => onDone(true)}>
        <span aria-hidden="true">×</span><span className="sr-only">Not now</span>
      </button>
    </li>
  );
}

// variant 'sheet' is the phone's bottom sheet: a close button instead of back,
// and no focus on open (the keyboard would cover the greeting).
export function SideChat({ active, onBack, onHostMessage, variant = 'sidebar' }) {
  const sheet = variant === 'sheet';
  const chat = useConversation({ ai: true, opening: [], verify: getTurnstileToken });
  const [draft, setDraft] = useState('');
  const left = MAX_CHARS - charCount(draft.trim());
  const [sound, setSound] = useState(readChatSoundEnabled);
  // The greeting types itself in the first time the chat opens (not again
  // when a reload brings the conversation back).
  const [shown, setShown] = useState(() => (reducedMotion() || hasConversationSession() ? OPENING.length : 0));
  // The first message shows at once, while the conversation is still being
  // opened (Turnstile, then the server); it keeps its id when it is sent.
  const [queued, setQueued] = useState(null);
  // After a send, the dots show at once while Zaka's AI is on; the server's
  // typing event and the reply take over from there.
  const [awaiting, setAwaiting] = useState(false);
  const [cardDone, setCardDone] = useState(false);
  const listRef = useRef(null);
  const inputRef = useRef(null);
  const seen = useRef(null);
  // Guest bubbles that were "Sending…" settle once when they are delivered.
  const sendingKeys = useRef(new Set());
  const settled = useRef(new Set());
  // Where each row sat after the last render, to glide rows that move (FLIP).
  const rowTops = useRef(new WeakMap());

  const real = useMemo(() => {
    const messages = chat.messages.filter((message) => !message.id.startsWith('initial-'));
    return queued && !messages.some((message) => keyOf(message) === keyOf(queued)) ? [...messages, queued] : messages;
  }, [chat.messages, queued]);
  const thread = useMemo(() => [...OPENING.slice(0, shown), ...real], [real, shown]);

  // Messages that were on screen when the chat first opened, or that a reload
  // brought back, don't animate in or ring.
  if (seen.current === null && !chat.isRestoring && (active || chat.session)) seen.current = new Set(thread.map(keyOf));

  useEffect(() => {
    if (!active || shown >= OPENING.length) return undefined;
    const timer = window.setTimeout(() => setShown((count) => count + 1), shown === 0 ? 650 : 1100);
    return () => window.clearTimeout(timer);
  }, [active, shown]);

  useEffect(() => { if (active && !sheet) inputRef.current?.focus({ preventScroll: true }); }, [active, sheet]);

  // A reply from Zaka or his AI rings once, and stops the waiting dots.
  const lastHost = [...real].reverse().find((message) => message.sender.type !== 'guest');
  const lastHostKey = lastHost ? keyOf(lastHost) : null;
  const lastHostRef = useRef(lastHost);
  lastHostRef.current = lastHost;
  const rung = useRef(null);
  useEffect(() => {
    if (!lastHostKey || rung.current === lastHostKey) return;
    const isFresh = seen.current && !seen.current.has(lastHostKey);
    rung.current = lastHostKey;
    setAwaiting(false);
    if (!isFresh) return;
    // Rings even when the chat is out of sight; the sidebar counts it as unread.
    playMessageSound('receive');
    onHostMessage?.(lastHostRef.current);
  }, [lastHostKey, onHostMessage]);

  useEffect(() => {
    if (!awaiting) return undefined;
    const timer = window.setTimeout(() => setAwaiting(false), 30000);
    return () => window.clearTimeout(timer);
  }, [awaiting]);

  // Who is answering: Zaka if he wrote lately, else his AI if it is on.
  const lastOperator = [...real].reverse().find((message) => message.sender.type === 'operator');
  const presence = lastOperator && Date.now() - Date.parse(lastOperator.created_at) < HERE_FOR_MS
    ? 'here'
    : (chat.aiActive ? 'ai' : 'reads');
  const firstOperator = real.find((message) => message.sender.type === 'operator');
  const showCard = !cardDone && !chat.contactEmail && Boolean(chat.session) && real.some((message) => message.sender.type !== 'guest');

  const typingLabel = shown < OPENING.length
    ? NAMES.assistant
    : (chat.isOperatorTyping ? NAMES[chat.typingSender] || NAMES.operator : (awaiting && chat.aiActive ? NAMES.assistant : null));

  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list || !active) return;
    list.scrollTo({ top: list.scrollHeight, behavior: reducedMotion() ? 'auto' : 'smooth' });
  }, [active, thread.length, typingLabel]);

  // A short thread sits at the bottom of the list, so a new bubble pushes the
  // others up in one jump. Rows that moved start where they were and glide to
  // their new place; a list that scrolls already moves smoothly.
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const rows = [...list.children];
    const glide = active && !reducedMotion() && list.scrollHeight <= list.clientHeight + 1;
    for (const row of rows) {
      const before = rowTops.current.get(row);
      const delta = before === undefined ? 0 : before - row.offsetTop;
      rowTops.current.set(row, row.offsetTop);
      if (!glide || Math.abs(delta) < 1) continue;
      row.style.transition = 'none';
      row.style.transform = `translateY(${delta}px)`;
      row.getBoundingClientRect();
      row.style.transition = 'transform 0.5s var(--spring-soft)';
      row.style.transform = '';
      row.addEventListener('transitionend', () => { row.style.transition = ''; }, { once: true });
    }
  }, [active, thread, typingLabel, chat.contactEmail]);

  const send = async (event) => {
    event?.preventDefault();
    const body = draft.trim();
    if (!body || charCount(body) > MAX_CHARS || chat.isStarting || chat.isSending) return;
    primeChatSounds();
    setDraft('');
    playMessageSound('send');
    const clientMessageId = crypto.randomUUID();
    const first = !chat.session;
    if (first) {
      setQueued({ id: `queued-${clientMessageId}`, client_message_id: clientMessageId, conversation_id: null, sender: { type: 'guest', name: null }, body, created_at: new Date().toISOString(), status: 'sending' });
      await chat.startConversation();
    }
    const sent = await chat.sendMessage(body, null, { clientMessageId });
    setQueued(null);
    if (sent) setAwaiting(true);
    else { setAwaiting(false); if (first) setDraft(body); }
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
    <section className={`side-chat${sheet ? ' is-sheet' : ''}`} aria-label="Chat with Zaka">
      <header className="side-chat-head">
        <button type="button" className="side-chat-back" onClick={onBack}>
          {sheet
            ? <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5.5 5.5l9 9M14.5 5.5l-9 9" /></svg>
            : <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12.5 4.5L7 10l5.5 5.5" /></svg>}
          <span className="sr-only">{sheet ? 'Close the chat' : 'Back'}</span>
        </button>
        <div className="side-chat-who">
          <img src={memoji} alt="" width="34" height="34" />
          <strong>Zaka</strong>
          <span className={presence === 'here' ? 'is-here' : undefined}>{PRESENCE[presence]}</span>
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
          if (message.status === 'sending') sendingKeys.current.add(key);
          else if (sendingKeys.current.delete(key) && message.status !== 'failed') settled.current.add(key);
          const motion = `${message.status === 'sending' ? ' is-sending' : ''}${settled.current.has(key) ? ' is-settled' : ''}`;
          return (
            <Fragment key={key}>
            {message === firstOperator && <li className="msg-system">Zaka joined the chat</li>}
            <li className={`msg-row is-${side}${first ? ' is-first' : ''}${last ? ' is-last' : ''}${isNew ? ' is-new' : ''}${message.status === 'failed' ? ' is-failed' : ''}${motion}`}>
              {message === firstReal && <p className="msg-time">Today {clock(message.created_at)}</p>}
              {side === 'host' && first && <span className="msg-name">{NAMES[message.sender.type]}</span>}
              <div className="msg">{message.body}</div>
              {message === lastGuest && (
                message.status === 'failed'
                  ? <button type="button" className="msg-status is-failed" onClick={() => chat.retryMessage(message)}>Not delivered. Try again</button>
                  : <span key={message.status === 'sending' ? 'sending' : 'delivered'} className="msg-status">{message.status === 'sending' ? 'Sending…' : 'Delivered'}</span>
              )}
            </li>
            </Fragment>
          );
        })}
        {typingLabel && <Typing label={typingLabel} />}
        {showCard && !typingLabel && <StayCard chat={chat} onDone={() => setCardDone(true)} />}
        {chat.contactEmail && <li className="msg-system">Zaka can also reply to {maskEmail(chat.contactEmail)}</li>}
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
          onChange={(event) => {
            setDraft(event.target.value);
            // Start the invisible check while they type, so Enter doesn't wait for it.
            if (!chat.session && event.target.value.trim()) prefetchTurnstileToken({ action: 'chat-ai' });
          }}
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
