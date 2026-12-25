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
  let from = Infinity; // the level where the AI joins; it sits some games out

  // The check for humans takes seconds, so it starts a level early.
  const warmUp = () => {
    match ??= (async () => {
      const turnstile = import.meta.env.DEV ? 'local-test-token' : await freshTurnstileToken({ action: 'game-ai', timeout: CHECK_MS });
      if (!turnstile) return null;
      const drawn = await post('match', { turnstile });
      if (drawn.match) from = drawn.from ?? 3;
      return drawn.match;
    })().catch(() => null);
    return match;
  };

  return {
    warmUp,
    joins: (level) => level >= from,
    lost: () => failures >= GIVE_UP_AFTER,
    async ask(board) {
      try {
        const plan = await post('orders', { match: await match, board });
        failures = 0;
        return plan;
      } catch {
        failures += 1;
        return null;
      }
    },
  };
}
