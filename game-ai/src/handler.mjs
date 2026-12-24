import { readBoard, readOrders, toPrompt } from './orders.mjs';

export const MODELS = [
  '@cf/google/gemma-4-26b-a4b-it',
  // Another vendor, for the day Cloudflare retires the first one.
  '@cf/zai-org/glm-4.7-flash',
];
const MAX_TOKENS = 90;
const MAX_BODY = 4096;
const AI_TIMEOUT_MS = 6000; // later than this the board has moved on
const TURNSTILE_ACTION = 'game-ai';

const json = (status, body) => new Response(JSON.stringify(body), {
  status,
  headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' },
});

const hosts = (env) => String(env.SITE_HOSTS || '').split(',').map((host) => host.trim()).filter(Boolean);

// Only the site's own pages: browsers always send Origin on a POST.
const fromSite = (request, env) => {
  try { return hosts(env).includes(new URL(request.headers.get('origin')).hostname); } catch { return false; }
};

async function readJson(request) {
  if (Number(request.headers.get('content-length')) > MAX_BODY) return null;
  try {
    const text = await request.text();
    return text.length <= MAX_BODY ? JSON.parse(text) : null;
  } catch { return null; }
}

async function human(token, ip, env, fetcher) {
  if (!env.TURNSTILE_SECRET || typeof token !== 'string' || !token || token.length > 2048) return false;
  const form = new FormData();
  form.append('secret', env.TURNSTILE_SECRET);
  form.append('response', token);
  if (ip) form.append('remoteip', ip);
  try {
    const result = await (await fetcher('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: form })).json();
    if (result?.success !== true) return false;
    // Cloudflare's published test keys answer for example.com without an action
    // (.dev.vars only; never set in production).
    if (env.TURNSTILE_TEST_KEYS === 'yes') return true;
    return hosts(env).includes(result.hostname) && result.action === TURNSTILE_ACTION;
  } catch { return false; }
}

// An IPv6 visitor usually holds a whole /64. Hashed with the day, so the stored
// value says nothing about anyone and cannot be followed across days.
export async function networkKey(ip, now) {
  let network = ip || 'unknown';
  if (network.includes(':')) {
    const [head, tail] = network.split('::');
    const left = head ? head.split(':') : [];
    const right = tail ? tail.split(':') : [];
    const full = network.includes('::') ? [...left, ...Array(Math.max(0, 8 - left.length - right.length)).fill('0'), ...right] : left;
    network = full.slice(0, 4).map((part) => parseInt(part || '0', 16).toString(16)).join(':');
  }
  const bytes = new TextEncoder().encode(`${Math.floor(now / 86_400_000)}|${network}`);
  return [...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))].slice(0, 16).map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

const answerOf = (result) => (typeof result?.response === 'string' ? result.response : result?.choices?.[0]?.message?.content) || '';

async function think(env, messages, weeks) {
  for (const model of MODELS) {
    let timer;
    try {
      const run = env.AI.run(
        model,
        // Without this both models spend the token budget on thinking.
        { messages, max_tokens: MAX_TOKENS, temperature: 0.8, chat_template_kwargs: { enable_thinking: false } },
        env.AI_GATEWAY_ID ? { gateway: { id: env.AI_GATEWAY_ID, skipCache: true } } : {},
      );
      const late = new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('timeout')), AI_TIMEOUT_MS); });
      // An answer without a usable order is not worth a second call.
      return readOrders(answerOf(await Promise.race([run, late])), weeks);
    } catch (error) {
      console.warn(JSON.stringify({ event: 'model_failed', model, error: error?.message || String(error) }));
      if (error?.message === 'timeout') return null;
    } finally {
      clearTimeout(timer);
    }
  }
  return null;
}

export async function handle(request, env, referee, { now = Date.now(), fetcher = fetch } = {}) {
  const { pathname } = new URL(request.url);
  if (pathname !== '/play-api/match' && pathname !== '/play-api/orders') return json(404, { error: 'not_found' });
  if (request.method !== 'POST') return json(405, { error: 'method_not_allowed' });
  if (!fromSite(request, env)) return json(403, { error: 'forbidden' });
  const body = await readJson(request);
  if (!body) return json(400, { error: 'invalid_json' });

  if (pathname === '/play-api/match') {
    const ip = request.headers.get('cf-connecting-ip') || '';
    if (!(await human(body.turnstile, ip, env, fetcher))) return json(403, { error: 'not_verified' });
    const id = crypto.randomUUID();
    const { ai, ...draw } = await referee.start(id, await networkKey(ip, now), now);
    console.log(JSON.stringify({ event: 'draw', ai, ...draw }));
    // Sitting a game out looks the same whatever the reason was.
    return ai ? json(201, { match: id, from: draw.from }) : json(200, { match: null });
  }

  const board = readBoard(body.board);
  if (!board || typeof body.match !== 'string' || body.match.length > 64) return json(422, { error: 'invalid_board' });
  const turn = await referee.take(body.match, now);
  if (!turn.ok) return json(turn.reason === 'no_match' ? 404 : 429, { error: turn.reason });
  const plan = await think(env, toPrompt(board, turn.said, turn.asked), board.weeks);
  if (!plan) return json(502, { error: 'no_orders' });
  if (plan.say) await referee.remember(body.match, plan.say);
  return json(200, plan);
}
