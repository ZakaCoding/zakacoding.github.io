import { freshTurnstileToken } from '../lib/turnstile';

// The line to Zaka's AI (game-ai/, a Worker on this origin). It never throws:
// when the AI is busy, slow or out of budget, the ghosts play on without it.
const API = '/play-api';
const GIVE_UP_AFTER = 2; // failures in a row
const CHECK_MS = 20000; // the check for humans took 7 s on a fast desktop, so slow phones get time

const post = async (path, body) => {
  const response = await fetch(`${API}/${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error(String(response.status));
  return response.json();
};

export function createRival() {
  let match = null;
  let failures = 0;

  // The check for humans takes seconds, so it starts a level early.
  const warmUp = () => {
    match ??= (async () => {
      const turnstile = import.meta.env.DEV ? 'local-test-token' : await freshTurnstileToken({ action: 'game-ai', timeout: CHECK_MS });
      return turnstile ? (await post('match', { turnstile })).match : null;
    })().catch(() => null);
    return match;
  };

  return {
    warmUp,
    lost: () => failures >= GIVE_UP_AFTER,
    async ask(board) {
      const id = await warmUp();
      if (!id) { failures = GIVE_UP_AFTER; return null; }
      try {
        const plan = await post('orders', { match: id, board });
        failures = 0;
        return plan;
      } catch {
        failures += 1;
        return null;
      }
    },
  };
}
