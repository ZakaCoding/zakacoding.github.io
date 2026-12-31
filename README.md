# ZakaCoding portfolio

Source for [zakacoding.dev](https://zakacoding.dev/), Zaka Noor's portfolio. It presents selected engineering work, an interactive About page, and a conversation interface.

## Run locally

Requires Node.js 20.19+ on the Node 20 line, or Node.js 22.12+ (including newer major versions), and npm. These minimum versions are required by Vite 8.

```bash
npm ci
npm run dev
```

Vite prints the local URL. The portfolio pages work without a backend. The conversation interface requires the chat API; during development, Vite proxies `/chat-api` requests to `CHAT_PROXY_TARGET`. Copy `.env.example` to `.env.local` if you need to override that target or other local settings. Keep backend secrets out of `VITE_*` variables because Vite includes them in browser code.

## Pages

- `/` — homepage
- `/work/` — selected work and engineering stories, generated as static pages at build time
- `/work/craft/` — Craft product story with the product film, interactive workflow, native design examples and engineering decisions
- `/notes/` — Philosophy & Craft, Zaka's working notes as stacked panes, written in Bahasa Indonesia and translated at `/notes/en/`, `/notes/ja/` and `/notes/zh/`; every note also has its own static page in every language (`/notes/<slug>/`, `/notes/en/<slug>/`, …), linked to the others with hreflang
- `/#/archive` — project archive
- `/#/about` — About page and conversation interface
- `/operator/` — authenticated conversation desk with a dedicated Home Screen manifest (old `/#/operator` links redirect here)

To add a note, add an entry to `src/notes/catalog.js`, write the original at `src/notes/content/id/<slug>.md` and a translation at `content/en/`, `content/ja/` and `content/zh/`, and give it a title and a one-line hook in every `src/notes/locales/<lang>.js` (which also hold the room's own words). The syntax (a small part of Markdown, with `[[slug]]` links between notes) is at the top of `src/notes/render.js`. Selecting words in a note offers to share them, as Medium does: as a picture drawn in the browser (`src/notes/quote-card.js`, square or wide, light or dark) or as a link that opens the note at those words (`#:~:text=`, `src/notes/quote.js`). `node --test tests/notes.test.mjs` checks that every link resolves, that each translation has the original's blocks and links, and that the private parts of the trading plan stay out.

The React pages use hash routing so shared links work on GitHub Pages. The `/work/` pages are generated as standalone HTML by `scripts/build-project-pages.mjs`. Run `npm run build` followed by `npm run preview` to view those pages locally.

Visitor chat credentials live only in the open document's memory. Visitor conversations survive navigation between hash routes; refreshing or closing the page loses access to that visitor session. Zaka Desk signs in with an HttpOnly, Secure, SameSite=Strict `__Host-` cookie set by the chat backend, so no operator token is ever readable by page scripts; the session survives refreshes and app restarts, lasts 30 days, and slides forward each time the Desk opens. Cookie requests must carry `X-Requested-With: XMLHttpRequest` from an allowed origin. Drafts and failed-message outboxes remain in browser storage without bearer credentials.

The production CSS requires Chrome 111+, Safari 16.4+, or Firefox 128+, following [Tailwind 4's browser support](https://tailwindcss.com/docs/upgrade-guide).

## Checks and release

```bash
npm run lint
npm run build
node --test tests/*.test.mjs
npm run release:check
npm audit
npm audit --omit=dev
```

`npm run release` checks the production configuration, builds the site, and publishes `dist/` to the `gh-pages` branch. The public browser settings used for release are in `.env.production`. Create and push a Git tag separately when marking a version; deployment does not create one.

The [2026-10-09 security review](security_best_practices_report.md) records zero known vulnerabilities in both dependency scans after remediation. `gh-pages` is pinned to 6.3.0. On 2026-12-13 the earlier pin, 6.1.1, pulled glob 7 through globby 6 ([GHSA-c6wh-w8c3-cv3g](https://github.com/advisories/GHSA-c6wh-w8c3-cv3g), fixed only in glob 14.0.6), while 6.3.0 carries no glob and audits clean. Re-audit before changing it.

Every built HTML page includes an enforced CSP. The build also writes a Cloudflare response-header rule to `dist/cloudflare-security-headers.json`; [apply it at Cloudflare](docs/security-headers.md) for framing protection and other header-only controls. Publishing the JSON alone does not enable the rule. Once verification is complete, run `npm run release` to publish.

The `public/CNAME` file keeps `zakacoding.dev` attached to GitHub Pages across releases. The Pages custom domain and Cloudflare DNS must point to the same domain. The chat API and Reverb remain on Fly; their deployed origin allowlists must include `https://zakacoding.dev` and `https://www.zakacoding.dev` for browser features to work from the custom domain.

### iPhone operator shortcut

After deploying, open `https://zakacoding.dev/operator/` in Safari and use Share → Add to Home Screen. The shortcut should be named **Zaka Desk**. Replace an old shortcut that launches About; its saved launch URL may still belong to the portfolio app. Sign in and enable notifications from the new Desk shortcut. Operator authentication remains on the backend.

Run `npm run build && node --test tests/operator-entry.test.mjs` to check the built entry page, manifest, legacy routes, and notification targets.

## License and trademarks

Copyright © 2021–2026 Zaka M. Noor. All rights reserved. The repository is public so that you can read it. You may view it, fork it on GitHub and learn from the code. Copying or hosting the site, its designs, its writing or its images needs written permission: ask at hello@zakacoding.dev. Third-party code, fonts, icons and images keep their own licences. [LICENSE](LICENSE) has the full terms and lists that material.

ZakaCoding™ and the Za</ logo are trademarks of Zaka M. Noor. Neither the licence nor a fork grants the right to use them. Other product names and logos are trademarks of their owners.
