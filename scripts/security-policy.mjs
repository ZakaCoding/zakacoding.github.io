import { createHash } from 'node:crypto';
import { FONT_ORIGIN } from './fonts-config.mjs';

const CF_INSIGHTS_SCRIPT = 'https://static.cloudflareinsights.com';
const CF_INSIGHTS_REPORT = 'https://cloudflareinsights.com';
// Turnstile (invisible) guards the sidebar chat's AI conversations (16 Dec 2026).
const TURNSTILE = 'https://challenges.cloudflare.com';

export function secureHtml(html, env = {}) {
  const apiOrigin = new URL(env.VITE_CHAT_API_URL || 'https://chat.zakacoding.dev').origin;
  const socket = new URL(`https://${env.VITE_REVERB_HOST || 'chat.zakacoding.dev'}`);
  socket.protocol = 'wss:';
  socket.port = env.VITE_REVERB_PORT || '443';
  if (!apiOrigin.startsWith('https://')) throw new Error('Production chat API must use HTTPS.');
  if (env.VITE_REVERB_SCHEME && env.VITE_REVERB_SCHEME !== 'https') throw new Error('Production Reverb must use TLS.');

  // Permit only the build's structured metadata, never arbitrary inline script.
  const hashes = [...html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)]
    .map((match) => `'sha256-${createHash('sha256').update(match[1]).digest('base64')}'`);
  const policy = [
    "default-src 'self'",
    // Cloudflare Web Analytics injects its beacon at the edge (owner, 7 Dec 2026).
    `script-src 'self' ${hashes.join(' ')} ${CF_INSIGHTS_SCRIPT} ${TURNSTILE}`.replace(/\s+/g, ' '),
    "script-src-attr 'none'",
    // Framer Motion and the desk assign inline style properties, not scripts.
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    // Bootstrap icons embed their font; this does not permit executable data URLs.
    // The home page's Timeless fonts come from R2 (scripts/fonts-config.mjs).
    `font-src 'self' data: ${FONT_ORIGIN}`,
    "media-src 'self'",
    `frame-src 'self' ${TURNSTILE}`,
    `connect-src 'self' ${apiOrigin} ${socket.origin} ${CF_INSIGHTS_REPORT}`,
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
  ].join('; ');
  const escaped = policy.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
  const tags = `<meta http-equiv="Content-Security-Policy" content="${escaped}"><meta name="referrer" content="strict-origin-when-cross-origin">`;
  // Keep the charset first and the policy ahead of every executable resource.
  return html.replace(/(<meta\b[^>]*charset=[^>]*>)/i, (charset) => charset + tags);
}
