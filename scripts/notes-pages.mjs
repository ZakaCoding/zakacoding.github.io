// Philosophy & Craft: one static page per note and language, built from the
// notes page that Vite wrote (dist/notes/index.html). Each page already holds its
// note, in the same markup the browser renders (src/notes/render.js), so readers
// without JavaScript and crawlers get the text, and every note has its own
// address in every language, linked to the others with hreflang.
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { ABOUT, LANGS, LANGUAGES, NOTES, ROOM, SOURCE } from '../src/notes/catalog.js';
import { LOCALES } from '../src/notes/locales/index.js';
import { createNotes, documentTitle, escapeHtml, INDEX, notePath, pageHtml } from '../src/notes/render.js';

const origin = 'https://zakacoding.dev';
const contentDir = new URL('../src/notes/content/', import.meta.url);

export async function loadNotes(lang) {
  const dir = new URL(`${lang}/`, contentDir);
  const bodies = {};
  for (const file of await readdir(dir)) {
    if (file.endsWith('.md')) bodies[file.slice(0, -3)] = await readFile(new URL(file, dir), 'utf8');
  }
  return createNotes(LOCALES[lang], bodies);
}

function swap(html, pattern, replacement, what) {
  if (!pattern.test(html)) throw new Error(`dist/notes/index.html: ${what} not found`);
  return html.replace(pattern, replacement);
}

export async function buildNotesPages() {
  const template = await readFile('dist/notes/index.html', 'utf8');
  if (!template.includes('<div id="root"></div>')) throw new Error('dist/notes/index.html: empty root container not found');
  const slugs = [INDEX, ...NOTES.map((note) => note.slug)];
  const paths = [];

  for (const lang of LANGS) {
    const notes = await loadNotes(lang);
    for (const slug of slugs) {
      const path = notePath(lang, slug);
      const url = `${origin}${path}`;
      const description = escapeHtml(slug === INDEX ? notes.ui.description : notes.excerpt(slug, 155));
      const shareTitle = escapeHtml(slug === INDEX ? `${ROOM.title} · Zaka Noor` : notes.title(slug));
      const alternates = [...LANGS.map((code) => `<link rel="alternate" hreflang="${LANGUAGES[code].htmlLang}" href="${origin}${notePath(code, slug)}" />`),
        `<link rel="alternate" hreflang="x-default" href="${origin}${notePath(SOURCE, slug)}" />`].join('');
      let html = template;
      html = swap(html, /<html lang="[^"]*"/, `<html lang="${LANGUAGES[lang].htmlLang}"`, 'html lang');
      html = swap(html, /<title>[^<]*<\/title>/, `<title>${escapeHtml(documentTitle(notes, slug))}</title>`, 'title');
      html = swap(html, /<meta name="description" content="[^"]*"\s*\/?>/, `<meta name="description" content="${description}" />`, 'description');
      html = swap(html, /<link rel="canonical" href="[^"]*"\s*\/?>/, `<link rel="canonical" href="${url}" />${alternates}`, 'canonical link');
      html = swap(html, /<meta property="og:title" content="[^"]*"\s*\/?>/, `<meta property="og:title" content="${shareTitle}" />`, 'og:title');
      html = swap(html, /<meta property="og:description" content="[^"]*"\s*\/?>/, `<meta property="og:description" content="${description}" />`, 'og:description');
      html = swap(html, /<meta property="og:url" content="[^"]*"\s*\/?>/, `<meta property="og:url" content="${url}" />`, 'og:url');
      html = html.replace('<div id="root"></div>', `<div id="root">${pageHtml(notes, [slug])}</div>`);
      await mkdir(`dist${path}`, { recursive: true });
      await writeFile(`dist${path}index.html`, html);
      paths.push(path);
    }
  }

  // For the sitemap, llms.txt and the home page's static summary (in English, like the home page).
  const english = await loadNotes('en');
  return {
    paths,
    list: NOTES.filter((note) => note.slug !== ABOUT).map((note) => ({ slug: note.slug, title: english.title(note.slug), line: english.line(note.slug), path: notePath('en', note.slug) })),
  };
}
