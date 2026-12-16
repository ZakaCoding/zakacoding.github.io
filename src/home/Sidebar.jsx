/* eslint-disable react/prop-types */
import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { LINKS } from './content';
import { hasConversationSession } from '../lib/conversation/storage';

// The grass box is Knowns UI Leaf Shadow (MIT), a WebGL shader. Its module is
// fetched as soon as the pointer or keyboard focus reaches the toggle, so a
// click never waits for the download.
const loadLeafShadow = () => import('../vendor/knowns-ui/leaf-shadow/leaf-shadow');
const preloadLeafShadow = () => { loadLeafShadow().catch(() => { /* retried on open */ }); };
const LeafShadow = lazy(() => loadLeafShadow().then((module) => ({ default: module.LeafShadow })));

// The chat (and the realtime client under it) loads only when someone heads
// for "say hi": on hover or focus of the link, or at the latest on the click.
const loadSideChat = () => import('./SideChat');
const preloadSideChat = () => { loadSideChat().catch(() => { /* retried on open */ }); };
const SideChat = lazy(() => loadSideChat().then((module) => ({ default: module.SideChat })));

// A grass module that cannot load (offline, blocked) must not take the page
// down with it: the box keeps its fallback colour instead.
class GrassBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() { return { failed: true }; }

  render() { return this.state.failed ? null : this.props.children; }
}

// How long the fallback switch moves things: the sheet's margin transition
// (0.45 s) plus the panel's entrance (0.18 s delay, 0.5 s long). Keep in step
// with home.css.
const SETTLE_MS = 700;

// Desktop and tablet only (CSS hides it under 768 px). Closed by default: the page
// looks as it always has and only the toggle shows, top left. Open, the page
// becomes a sheet on a grey frame and the sidebar sits beside it.
const readOpen = () => document.documentElement.dataset.side === 'open';
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function PanelIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <rect x="2.75" y="3.75" width="14.5" height="12.5" rx="3" />
      <path d="M7.75 3.75v12.5" />
    </svg>
  );
}

export function Sidebar({ shift }) {
  const [open, setOpen] = useState(readOpen);
  // The grass mounts only after the first opening has settled, then stays
  // mounted: closing hides it (it stops itself when out of view), so opening
  // again never creates a WebGL context or compiles the shader a second time.
  const [grass, setGrass] = useState(open);
  // While the sheet moves, the grass holds one still frame, so the shader and
  // the transition never compete for the GPU.
  const [settled, setSettled] = useState(true);
  const timer = useRef(0);
  const running = useRef(null);
  // 'note' is the default panel; 'chat' swaps it for the conversation. The
  // chat stays mounted once opened, so going back and forth keeps the thread.
  // A conversation already in this tab (a reload) comes back: the chat mounts
  // at once, so its replies still count as unread, and an open sidebar shows it.
  const [restored] = useState(hasConversationSession);
  const [view, setView] = useState(() => (restored && readOpen() ? 'chat' : 'note'));
  const [chatMounted, setChatMounted] = useState(restored);
  const openChat = () => { setChatMounted(true); setView('chat'); };

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const toggle = () => {
    const root = document.documentElement;
    const next = !open;
    const apply = () => {
      root.dataset.side = next ? 'open' : 'closed';
      try { window.sessionStorage.setItem('zc-side', root.dataset.side); } catch { /* storage blocked */ }
      flushSync(() => setOpen(next));
    };
    const settle = () => {
      setSettled(true);
      if (next) setGrass(true);
    };
    setSettled(false);
    window.clearTimeout(timer.current);

    // Preferred: a view transition. The browser takes a picture of the page
    // before and after the switch and moves the pictures on the compositor, so
    // nothing is laid out or repainted while the sheet slides (animating the
    // margins repainted the whole page every frame).
    if (document.startViewTransition && !reducedMotion()) {
      root.classList.add('is-siding-vt');
      root.dataset.sideTo = next ? 'open' : 'closed';
      const transition = document.startViewTransition(apply);
      running.current = transition;
      transition.finished.finally(() => {
        // A second click starts a new transition and skips this one: leave
        // the cleanup to the newest.
        if (running.current !== transition) return;
        running.current = null;
        root.classList.remove('is-siding-vt');
        delete root.dataset.sideTo;
        settle();
      });
      return;
    }

    // Fallback without view transitions: CSS transitions on the sheet's margins,
    // which run only while switching, so the page never animates on load.
    root.classList.add('is-siding');
    timer.current = window.setTimeout(() => {
      root.classList.remove('is-siding');
      settle();
    }, reducedMotion() ? 0 : SETTLE_MS);
    apply();
  };

  // Replies that arrive while the chat is out of sight (sidebar closed, the
  // note showing, or another tab): a count on the toggle and on "say hi", and
  // in the tab title, until the visitor looks.
  const [unread, setUnread] = useState(0);
  const watching = open && view === 'chat';
  const countReply = useCallback(() => {
    if (!(readOpen() && viewRef.current === 'chat' && document.visibilityState === 'visible')) setUnread((count) => count + 1);
  }, []);
  const viewRef = useRef(view);
  useEffect(() => { viewRef.current = view; }, [view]);
  useEffect(() => {
    const clear = () => { if (watching && document.visibilityState === 'visible') setUnread(0); };
    clear();
    document.addEventListener('visibilitychange', clear);
    return () => document.removeEventListener('visibilitychange', clear);
  }, [watching]);
  const baseTitle = useRef(null);
  useEffect(() => {
    baseTitle.current ??= document.title;
    document.title = unread > 0 ? `(${unread}) ${baseTitle.current}` : baseTitle.current;
  }, [unread]);

  return (
    <aside className="side" aria-label="Sidebar">
      <button type="button" className="side-toggle" aria-expanded={open} aria-controls="side-panel"
        onClick={toggle} onPointerEnter={preloadLeafShadow} onFocus={preloadLeafShadow}>
        <PanelIcon />
        <span className="sr-only">{open ? 'Close the sidebar' : 'Open the sidebar'}</span>
        {unread > 0 && <span className="side-badge" aria-label={`${unread} new ${unread === 1 ? 'reply' : 'replies'}`}>{unread}</span>}
      </button>
      <div className="side-panel" id="side-panel" hidden={!open}>
        {/* Set like Deena Dhayalan's holding page: one sans line with a serif word, a grey line under it. */}
        <div className="side-note" hidden={view !== 'note'}>
          <p>Nothing on here. <span className="side-serif">LOL</span></p>
          <p className="side-aside">Meanwhile, read my <a href={LINKS.cv} download="Zaka-Noor-CV.pdf">résumé</a> :)</p>
          <p className="side-aside side-aside-next">
            Or just <button type="button" className="side-say-hi" onClick={openChat} onPointerEnter={preloadSideChat} onFocus={preloadSideChat}>say hi</button>.
            {unread > 0 && <span className="side-badge is-inline" aria-hidden="true">{unread}</span>}
          </p>
        </div>
        {chatMounted && (
          <div className="side-chat-wrap" hidden={view !== 'chat'}>
            <GrassBoundary>
              <Suspense fallback={<p className="side-chat-loading">Opening the chat…</p>}>
                <SideChat active={open && view === 'chat'} onBack={() => setView('note')} onHostMessage={countReply} />
              </Suspense>
            </GrassBoundary>
          </div>
        )}
        {/* Sunlight through leaves by day; a darker, calmer canopy on the night shift. */}
        <div className={`side-grass${shift === 'night' ? ' dark' : ''}${view === 'chat' ? ' is-compact' : ''}`}>
          {grass && (
            <GrassBoundary>
              <Suspense fallback={null}>
                <LeafShadow key={shift} className="kn-fill" variant="grass" wind={shift === 'night' ? 0.55 : 1} paused={!settled} />
              </Suspense>
            </GrassBoundary>
          )}
        </div>
        <p className="side-credit">
          Found on Threads. Credit to <a href="https://knowns-ui.com/docs/leaf-shadow" target="_blank" rel="noreferrer">Knowns UI</a>.
        </p>
      </div>
    </aside>
  );
}
