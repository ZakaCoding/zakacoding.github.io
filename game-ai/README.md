# zc-year-game-ai

Cloudflare Worker behind level 3 of "Play his year", the game in the homepage's
GitHub graph. Zaka's AI gets the board as numbers every few seconds and answers
with one order per ghost (`chase`, `ahead`, `guard column row`) and a taunt. The
ghosts carry the orders out in the browser (`src/home/yearMaze.js`); without an
answer they fall back to their own rules, so the game never waits for the AI.

- `POST /play-api/match` `{"turnstile": "..."}` returns `{"match": "..."}`.
- `POST /play-api/orders` `{"match": "...", "board": {...}}` returns
  `{"orders": {...}, "say": "..."}`, or 403 / 404 / 422 / 429 / 502.
- Limits are in `src/rulebook.mjs` and are kept by one Durable Object. Networks
  are stored as a daily hash and deleted after a day.
- No player text reaches the model: `src/orders.mjs` accepts numbers only, and
  drops anything in the answer that is not a known order or a plain sentence.

```sh
npm test                      # node:test, no network
npx wrangler dev --port 8787  # with .dev.vars; the site's Vite dev server proxies /play-api
npx wrangler deploy
```
