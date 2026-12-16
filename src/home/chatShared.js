import { lazy, useCallback, useEffect, useRef, useState } from 'react';

// The chat (and the realtime client under it) loads only when someone heads
// for it: hover, focus or touch on "say hi" or the phone's pill, or at the
// latest on the click. Shared by the desktop sidebar and the phone's sheet.
const loadSideChat = () => import('./SideChat');
export const preloadSideChat = () => { loadSideChat().catch(() => { /* retried on open */ }); };
export const SideChat = lazy(() => loadSideChat().then((module) => ({ default: module.SideChat })));

// Phones get the bottom sheet; wider screens the sidebar (home.css hides the
// sidebar under 768 px). Only one of the two mounts the chat at a time.
const PHONE = '(max-width: 767px)';
export function useIsPhone() {
  const [phone, setPhone] = useState(() => typeof window !== 'undefined' && window.matchMedia(PHONE).matches);
  useEffect(() => {
    const query = window.matchMedia(PHONE);
    const update = () => setPhone(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return phone;
}

// Replies that arrive while the chat is out of sight (closed, another view,
// or another tab): a count for the badges and the tab title, until the
// visitor looks.
export function useUnread(watching) {
  const [unread, setUnread] = useState(0);
  const watchingRef = useRef(watching);
  useEffect(() => { watchingRef.current = watching; }, [watching]);
  const countReply = useCallback(() => {
    if (!(watchingRef.current && document.visibilityState === 'visible')) setUnread((count) => count + 1);
  }, []);
  useEffect(() => {
    const clear = () => { if (watching && document.visibilityState === 'visible') setUnread(0); };
    clear();
    document.addEventListener('visibilitychange', clear);
    return () => document.removeEventListener('visibilitychange', clear);
  }, [watching]);
  const baseTitle = useRef(null);
  useEffect(() => {
    baseTitle.current ??= document.title.replace(/^\(\d+\) /, '');
    document.title = unread > 0 ? `(${unread}) ${baseTitle.current}` : baseTitle.current;
  }, [unread]);
  return [unread, countReply];
}
