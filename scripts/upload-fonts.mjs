// Uploads the Timeless web fonts in public/home/fonts to the R2 bucket behind
// fonts.zakacoding.dev. Needs `npx wrangler@4 login` first: npm run fonts:upload
import { readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { FONT_BUCKET, FONT_PREFIX } from './fonts-config.mjs';

const dir = new URL('../public/home/fonts/', import.meta.url);
const files = readdirSync(dir).filter((file) => file.endsWith('.woff2'));
if (files.length === 0) {
  console.error('No .woff2 files in public/home/fonts. Get them from timeless.co/type.');
  process.exit(1);
}
for (const file of files) {
  execFileSync('npx', [
    '--yes', 'wrangler@4', 'r2', 'object', 'put', `${FONT_BUCKET}/${FONT_PREFIX}${file}`,
    '--file', fileURLToPath(new URL(file, dir)),
    '--content-type', 'font/woff2',
    '--cache-control', 'public, max-age=31536000, immutable',
    '--remote',
  ], { stdio: 'inherit', env: { ...process.env, WRANGLER_HIDE_BANNER: 'true' } });
}
console.log(`Uploaded ${files.length} fonts to ${FONT_BUCKET}/${FONT_PREFIX}`);
