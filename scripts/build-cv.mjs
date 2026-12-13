// Prints scripts/cv/cv.html to public/cv/Zaka-Noor-CV.pdf with headless Chrome.
// Needs Chrome or Chromium (set CHROME_PATH if it is not on PATH) and the
// Timeless fonts in public/home/fonts. Run: npm run cv:build
import { createServer } from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { execFileSync, spawn } from 'node:child_process';
import { extname, join, resolve, sep } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const output = join(root, 'public/cv/Zaka-Noor-CV.pdf');
const types = { '.html': 'text/html', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png' };
const wait = (ms) => new Promise((done) => setTimeout(done, ms));

function findChrome() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  for (const name of ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser']) {
    try { return execFileSync('which', [name], { encoding: 'utf8' }).trim(); } catch { /* try the next one */ }
  }
  throw new Error('No Chrome found. Set CHROME_PATH to a Chrome or Chromium binary.');
}

// Serve the repo on 127.0.0.1 only, for the length of the print.
const server = createServer(async (request, response) => {
  const file = resolve(root, `.${decodeURIComponent(new URL(request.url, 'http://cv').pathname)}`);
  if (!file.startsWith(root.endsWith(sep) ? root : root + sep)) { response.writeHead(403).end(); return; }
  try {
    const body = await readFile(file);
    response.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream' }).end(body);
  } catch {
    response.writeHead(404).end();
  }
});
await new Promise((done) => server.listen(0, '127.0.0.1', done));

const profile = mkdtempSync(join(tmpdir(), 'cv-chrome-'));
const chrome = spawn(findChrome(), ['--headless=new', '--no-first-run', '--no-default-browser-check', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore' });

try {
  const portFile = join(profile, 'DevToolsActivePort');
  for (let i = 0; i < 100 && !existsSync(portFile); i++) await wait(100);
  const port = readFileSync(portFile, 'utf8').split('\n')[0];
  let target;
  for (let i = 0; i < 50 && !target; i++) {
    try { target = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === 'page'); } catch { /* not ready */ }
    if (!target) await wait(100);
  }
  const socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((done, fail) => { socket.addEventListener('open', done); socket.addEventListener('error', fail); });
  let id = 0;
  const pending = new Map();
  socket.addEventListener('message', (event) => {
    const message = JSON.parse(event.data);
    if (message.id && pending.has(message.id)) { pending.get(message.id)(message); pending.delete(message.id); }
  });
  const send = (method, params = {}) => new Promise((done, fail) => {
    const n = ++id;
    pending.set(n, (message) => (message.error ? fail(new Error(`${method}: ${message.error.message}`)) : done(message.result)));
    socket.send(JSON.stringify({ id: n, method, params }));
  });

  await send('Page.enable');
  await send('Page.navigate', { url: `http://127.0.0.1:${server.address().port}/scripts/cv/cv.html` });
  const { result } = await send('Runtime.evaluate', {
    awaitPromise: true,
    returnByValue: true,
    expression: `new Promise((done) => (document.readyState === 'complete' ? done() : addEventListener('load', done)))
      .then(() => document.fonts.ready)
      .then(() => ({ fonts: [...new Set([...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family))], overflow: document.body.scrollHeight - Math.round((297 * 96) / 25.4) }))`,
  });
  const { fonts, overflow } = result.value;
  for (const family of ['Timeless Sans', 'Timeless Serif', 'Geist Mono']) {
    if (!fonts.includes(family)) throw new Error(`${family} did not load. Are the Timeless fonts in public/home/fonts?`);
  }
  const pdf = await send('Page.printToPDF', { printBackground: true, preferCSSPageSize: true, displayHeaderFooter: false });
  const bytes = Buffer.from(pdf.data, 'base64');
  const pages = (bytes.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
  await writeFile(output, bytes);
  console.log(`Wrote public/cv/Zaka-Noor-CV.pdf: ${pages} page${pages === 1 ? '' : 's'}, ${(bytes.length / 1024).toFixed(0)} KB.`);
  if (pages !== 1 || overflow > 0) console.warn('The CV runs past one A4 page; tighten scripts/cv/cv.html.');
  socket.close();
} finally {
  chrome.kill();
  server.close();
  await wait(200);
  rmSync(profile, { recursive: true, force: true });
}
