// The Timeless fonts may be embedded in the site but may not sit in a public
// repository (Timeless Free Font License 1.2, section 6). `npm run deploy`
// pushes dist to the gh-pages branch of a public repo, so they leave dist here
// and the build loads them from R2 instead (scripts/fonts-config.mjs).
import { existsSync, rmSync } from 'node:fs';

const dir = new URL('../dist/home/fonts/', import.meta.url);
if (existsSync(dir)) {
  rmSync(dir, { recursive: true, force: true });
  console.log('Timeless fonts kept out of dist; the home page loads them from fonts.zakacoding.dev.');
}
