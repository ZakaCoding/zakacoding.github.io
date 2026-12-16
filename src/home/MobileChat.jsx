/* eslint-disable react/prop-types */
import { Component, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { hasConversationSession } from '../lib/conversation/storage';
import { preloadSideChat, SideChat, useIsPhone, useUnread } from './chatShared';
import memoji from '../assets/image/memoji-poster.webp';

// Phones (under 768 px) have no sidebar, so the chat comes from a "Say hi"
// pill in the bottom right and opens as a bottom sheet over the page. The
// thread is the sidebar's own component (SideChat, variant 'sheet'). Design:
// Penpot "Portofolio zakacoding" › "Mobile chat · say hi".

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
// How far (px) or how fast (px/ms) a drag down must go to close the sheet.
const CLOSE_DISTANCE = 120;
const CLOSE_SPEED = 0.6;
const PEEK_MS = 6000;

class ChatBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() { return { failed: true }; }

  render() {
    return this.state.failed
      ? <p className="side-chat-loading">The chat couldn’t load. Try again later, or email hello@zakacoding.dev.</p>
      : this.props.children;
  }
}

export function MobileChat() {
  return useIsPhone() ? <PhoneChat /> : null;
}

function PhoneChat() {
  const [restored] = useState(hasConversationSession);
  const [open, setOpen] = useState(false);
  // The chat mounts on the first open (or at once when a reload brings a
  // conversation back) and then stays, so replies arrive while it is closed.
  const [mounted, setMounted] = useState(restored);
  const [pillIn, setPillIn] = useState(false);
  const [scrolling, setScrolling] = useState(false);
  const [peek, setPeek] = useState(null);
  const [unread, countReply] = useUnread(open);
  const sheetRef = useRef(null);
  const pillRef = useRef(null);
  const drag = useRef(null);

  // The pill arrives a moment after the page, not with its first paint.
  useEffect(() => {
    const timer = window.setTimeout(() => setPillIn(true), reducedMotion() ? 0 : 900);
    return () => window.clearTimeout(timer);
  }, []);

  // It steps aside while the page scrolls down and comes back when it stops.
  useEffect(() => {
    let last = window.scrollY;
    let timer = 0;
    const onScroll = () => {
      const y = window.scrollY;
      if (y > last + 4) setScrolling(true);
      last = y;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setScrolling(false), 450);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { window.removeEventListener('scroll', onScroll); window.clearTimeout(timer); };
  }, []);

  const openChat = () => {
    setMounted(true);
    setPeek(null);
    setOpen(true);
  };
  const close = useCallback(() => setOpen(false), []);

  // While open: the page behind does not scroll, Escape closes, focus moves
  // into the sheet and back to the pill afterwards.
  useEffect(() => {
    if (!open) return undefined;
    const root = document.documentElement;
    root.classList.add('is-chat-sheet');
    const onKey = (event) => { if (event.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    sheetRef.current?.focus({ preventScroll: true });
    const pill = pillRef.current;
    return () => {
      root.classList.remove('is-chat-sheet');
      document.removeEventListener('keydown', onKey);
      pill?.focus({ preventScroll: true });
    };
  }, [open, close]);

  // The keyboard: the sheet follows the visual viewport, so the composer sits
  // on the keyboard and the last bubble stays in view.
  useEffect(() => {
    const viewport = window.visualViewport;
    const sheet = sheetRef.current;
    if (!open || !viewport || !sheet) return undefined;
    const fit = () => {
      sheet.style.setProperty('--vv-h', `${viewport.height}px`);
      sheet.style.setProperty('--vv-top', `${viewport.offsetTop}px`);
    };
    fit();
    viewport.addEventListener('resize', fit);
    viewport.addEventListener('scroll', fit);
    return () => {
      viewport.removeEventListener('resize', fit);
      viewport.removeEventListener('scroll', fit);
      sheet.style.removeProperty('--vv-h');
      sheet.style.removeProperty('--vv-top');
    };
  }, [open]);

  // A reply while the sheet is closed: a count on the pill and a short peek.
  const onReply = useCallback((message) => {
    countReply();
    if (!open && message) setPeek({ from: message.sender.type === 'operator' ? 'Zaka' : "Zaka's AI", body: message.body });
  }, [countReply, open]);
  useEffect(() => {
    if (!peek) return undefined;
    const timer = window.setTimeout(() => setPeek(null), PEEK_MS);
    return () => window.clearTimeout(timer);
  }, [peek]);

  // Drag the grabber or the header down to close.
  const onPointerDown = (event) => {
    if (event.target.closest('button, a, input, textarea')) return;
    if (!event.target.closest('.mchat-grab, .side-chat-head')) return;
    drag.current = { y: event.clientY, t: event.timeStamp, dy: 0 };
    sheetRef.current.setPointerCapture(event.pointerId);
    sheetRef.current.classList.add('is-dragging');
  };
  const onPointerMove = (event) => {
    if (!drag.current) return;
    drag.current.dy = Math.max(0, event.clientY - drag.current.y);
    sheetRef.current.style.transform = `translateY(${drag.current.dy}px)`;
  };
  const onPointerUp = (event) => {
    if (!drag.current) return;
    const { dy, t } = drag.current;
    const speed = dy / Math.max(1, event.timeStamp - t);
    drag.current = null;
    const sheet = sheetRef.current;
    sheet.classList.remove('is-dragging');
    sheet.style.transform = '';
    if (dy > CLOSE_DISTANCE || speed > CLOSE_SPEED) close();
  };

  const pillHidden = open || !pillIn || (scrolling && !unread);

  return (
    <div className={`mchat${open ? ' is-open' : ''}`}>
      {peek && !open && (
        <button type="button" className="mchat-peek" onClick={openChat}>
          <img src={memoji} alt="" width="30" height="30" />
          <span className="mchat-peek-from">{peek.from}</span>
          <span className="mchat-peek-body">{peek.body}</span>
        </button>
      )}
      <button
        type="button" ref={pillRef}
        className={`mchat-pill${pillHidden ? ' is-hidden' : ''}`}
        aria-hidden={open ? true : undefined}
        tabIndex={open ? -1 : undefined}
        onClick={openChat} onPointerDown={preloadSideChat} onFocus={preloadSideChat}
      >
        <img src={memoji} alt="" width="36" height="36" />
        <span>Say hi</span>
        {unread > 0 && <span className="side-badge mchat-badge" aria-label={`${unread} new ${unread === 1 ? 'reply' : 'replies'}`}>{unread}</span>}
      </button>

      <div className="mchat-dim" aria-hidden="true" onClick={close} />
      <section
        ref={sheetRef} className="mchat-sheet" role="dialog" aria-modal="true" aria-label="Chat with Zaka" tabIndex={-1}
        // React 18 sets an unknown attribute from a string: '' is inert, undefined is not.
        inert={open ? undefined : ''}
        onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp}
      >
        <div className="mchat-grab" aria-hidden="true"><span /></div>
        {mounted && (
          <ChatBoundary>
            <Suspense fallback={<p className="side-chat-loading">Opening the chat…</p>}>
              <SideChat active={open} onBack={close} onHostMessage={onReply} variant="sheet" />
            </Suspense>
          </ChatBoundary>
        )}
      </section>
    </div>
  );
}
