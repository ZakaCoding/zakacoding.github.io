// Cloudflare Turnstile, invisible, for the sidebar chat: one token when a
// conversation with Zaka's AI is created. The chat backend has the Worker
// check it; without a valid token the visitor still reaches Zaka, just not
// the AI. The script loads only when the composer is first touched.
const SCRIPT = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
export const TURNSTILE_SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY || '';

let loading = null;

export const preloadTurnstile = () => {
  if (!TURNSTILE_SITE_KEY || typeof document === 'undefined') return Promise.resolve(null);
  loading ||= new Promise((resolve) => {
    if (window.turnstile) { resolve(window.turnstile); return; }
    const script = document.createElement('script');
    script.src = SCRIPT;
    script.async = true;
    script.onload = () => resolve(window.turnstile || null);
    script.onerror = () => { loading = null; resolve(null); };
    document.head.append(script);
  });
  return loading;
};

// The invisible challenge takes seconds (6 s measured on a first visit), so it
// starts as soon as the visitor types, and the token waits for their Enter. A
// token is single use and lives 300 s; an older one is fetched again.
const FRESH_MS = 240_000;
let ready = null;

export const prefetchTurnstileToken = (options) => {
  if (ready && Date.now() - ready.at < FRESH_MS) return ready.promise;
  const promise = renderToken(options);
  ready = { promise, at: Date.now() };
  promise.then((token) => { if (!token && ready?.promise === promise) ready = null; });
  return promise;
};

// Hands over the prefetched token (or waits for a new one) and forgets it.
export const getTurnstileToken = (options) => {
  const promise = prefetchTurnstileToken(options);
  ready = null;
  return promise;
};

// A token of its own for another action (the game's AI), next to the chat's.
export const freshTurnstileToken = (options) => renderToken(options);

const renderToken = async ({ action = 'chat-ai', timeout = 10000 } = {}) => {
  const turnstile = await preloadTurnstile();
  if (!turnstile) return null;
  const host = document.createElement('div');
  host.hidden = true;
  document.body.append(host);
  let widgetId = null;
  try {
    return await new Promise((resolve) => {
      const timer = window.setTimeout(() => resolve(null), timeout);
      const done = (token) => { window.clearTimeout(timer); resolve(token || null); };
      widgetId = turnstile.render(host, {
        sitekey: TURNSTILE_SITE_KEY,
        action,
        execution: 'execute',
        appearance: 'interaction-only',
        callback: done,
        'error-callback': () => done(null),
        'timeout-callback': () => done(null),
      });
      turnstile.execute(widgetId);
    });
  } catch {
    return null;
  } finally {
    try { if (widgetId !== null) turnstile.remove(widgetId); } catch { /* already gone */ }
    host.remove();
  }
};
