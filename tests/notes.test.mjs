import assert from 'node:assert/strict';
import test from 'node:test';
import { readdir, readFile } from 'node:fs/promises';
import { ABOUT, HOME_NOTES, LANGS, LANGUAGES, NOTES, SOURCE, START } from '../src/notes/catalog.js';
import { LOCALES } from '../src/notes/locales/index.js';
import { createNotes, INDEX, pageHtml, paneHtml, parseLocation, parseNote, urlFor } from '../src/notes/render.js';
import { loadNotes } from '../scripts/notes-pages.mjs';

const contentDir = new URL('../src/notes/content/', import.meta.url);
const read = (lang, slug) => readFile(new URL(`${lang}/${slug}.md`, contentDir), 'utf8');
const slugs = NOTES.map((note) => note.slug);

test('every language has every note, a title and line for each, and the room’s words', async () => {
  assert.equal(new Set(slugs).size, slugs.length, 'slugs are unique');
  assert.ok(slugs.includes(ABOUT) && slugs.includes(START));
  assert.ok(HOME_NOTES.length >= 3 && HOME_NOTES.length <= 6, 'the home page shows a handful');
  const uiKeys = Object.keys(LOCALES[SOURCE].ui).sort();
  for (const lang of LANGS) {
    const files = (await readdir(new URL(`${lang}/`, contentDir))).filter((file) => file.endsWith('.md')).map((file) => file.slice(0, -3)).sort();
    assert.deepEqual(files, [...slugs].sort(), `${lang}: one file per note`);
    const locale = LOCALES[lang];
    assert.equal(locale.lang, lang);
    assert.deepEqual(Object.keys(locale.ui).sort(), uiKeys, `${lang}: the same ui words as ${SOURCE}`);
    assert.ok(locale.ui.lead.includes('{about}'), `${lang}: ui.lead keeps {about}`);
    assert.ok(locale.ui.translated.includes('{original}'), `${lang}: ui.translated keeps {original}`);
    for (const slug of slugs) assert.ok(locale.notes[slug]?.title && locale.notes[slug]?.line, `${lang}/${slug}: a title and a line`);
    for (const key of ['name', 'short', 'htmlLang']) if (locale[key]) assert.equal(locale[key], LANGUAGES[lang][key], `${lang}: ${key} matches the catalog`);
  }
  for (const slug of slugs) assert.match(slug, /^[a-z0-9]+(-[a-z0-9]+)*$/, `${slug}: lower case, digits and hyphens`);
});

// A translation keeps the original's shape: the same blocks in the same order,
// the same number of list items, and links to the same notes.
const shape = (source) => parseNote(source).map((block) => `${block.type}${block.items ? `:${block.items.length}` : ''}${block.depth ? `:h${block.depth}` : ''}${block.src ? `:${block.src}` : ''}`);
const links = (source) => [...source.matchAll(/\[\[([a-z0-9-]+)/g)].map((match) => match[1]).sort();

test('every translation has the shape and the links of the original', async () => {
  for (const slug of slugs) {
    const original = await read(SOURCE, slug);
    const code = parseNote(original).find((block) => block.type === 'code');
    for (const lang of LANGS.filter((other) => other !== SOURCE)) {
      const translation = await read(lang, slug);
      assert.deepEqual(shape(translation), shape(original), `${lang}/${slug}: same blocks as the original`);
      assert.deepEqual(links(translation), links(original), `${lang}/${slug}: links to the same notes`);
      if (code) assert.equal(parseNote(translation).find((block) => block.type === 'code').text, code.text, `${lang}/${slug}: the code block is copied as is`);
    }
  }
});

test('every note renders in every language, its links resolve, and it is linked from somewhere', async () => {
  for (const lang of LANGS) {
    const notes = await loadNotes(lang); // throws on a link to a note that does not exist
    for (const slug of slugs) {
      assert.match(paneHtml(notes, slug, 1), new RegExp(`data-slug="${slug}"`));
      // The about note is reached from the header and the index, not from other notes.
      if (slug !== ABOUT) assert.ok(notes.backlinks.get(slug).length > 0, `${lang}/${slug} has no backlinks`);
    }
    const page = pageHtml(notes, [INDEX]);
    for (const slug of slugs) if (slug !== ABOUT) assert.ok(page.includes(`href="${notes.path(slug)}"`), `${lang}: the index lists ${slug}`);
    for (const code of LANGS) assert.ok(page.includes(`data-lang="${code}"`), `${lang}: the language menu offers ${code}`);
    if (lang !== SOURCE) assert.ok(paneHtml(notes, START, 0).includes(`href="/notes/${START}/"`), `${lang}: a note links to its original`);
  }
  const bodies = Object.fromEntries(slugs.map((slug) => [slug, '']));
  assert.throws(() => createNotes(LOCALES[SOURCE], { ...bodies, [START]: 'See [[no-such-note]].' }), /no-such-note/);
});

test('a note shows its HTML as text, never as markup', () => {
  const bodies = Object.fromEntries(slugs.map((slug) => [slug, 'Text.']));
  bodies[START] = 'A <script>alert(1)</script> and <img src=x onerror=alert(1)> and [x](javascript:alert(1)).\n\n```\n<b>code</b>\n```';
  const html = paneHtml(createNotes(LOCALES[SOURCE], bodies), START, 0);
  assert.doesNotMatch(html, /<script|<img src=x|href="javascript/);
  assert.match(html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  assert.match(html, /<pre><code>&lt;b&gt;code&lt;\/b&gt;<\/code><\/pre>/);
});

test('the private parts of the trading plan stay out of the notes, in every language', async () => {
  const files = [new URL('../src/notes/catalog.js', import.meta.url), ...LANGS.map((lang) => new URL(`../src/notes/locales/${lang}.js`, import.meta.url))];
  for (const lang of LANGS) for (const slug of slugs) files.push(new URL(`${lang}/${slug}.md`, contentDir));
  const text = (await Promise.all(files.map((file) => readFile(file, 'utf8')))).join('\n');
  // Personal email, broker and platforms, amounts, the win rate, Google Drive file ids.
  for (const pattern of [/@gmail\.com/i, /zakanoor\.env/i, /BCA/, /Bibit/i, /Pluang/i, /PAXG/i, /targetModal|topUpBulan|monthlyNominal|historicalWinRate/,
    /53(\.0)?\s?%/, /\b\d{1,3}([.,]\d{3}){2,}\b/, /\b(?=[\w-]*[A-Z])(?=[\w-]*\d)[\w-]{28,}\b/]) {
    assert.ok(!pattern.test(text), `the notes contain ${pattern}`);
  }
});

test('the address holds the language and the stack', () => {
  const [a, b] = slugs;
  assert.deepEqual(parseLocation({ pathname: '/notes/', search: '' }), { lang: SOURCE, stack: [INDEX] });
  assert.deepEqual(parseLocation({ pathname: `/notes/${a}/`, search: `?stack=${b},nope,${a}` }), { lang: SOURCE, stack: [a, b] });
  assert.deepEqual(parseLocation({ pathname: '/notes/en/', search: '' }), { lang: 'en', stack: [INDEX] });
  assert.deepEqual(parseLocation({ pathname: '/notes/ja', search: '' }), { lang: 'ja', stack: [INDEX] });
  assert.deepEqual(parseLocation({ pathname: `/notes/zh/${a}/`, search: `?stack=${b}` }), { lang: 'zh', stack: [a, b] });
  assert.deepEqual(parseLocation({ pathname: '/notes/english/', search: '' }), { lang: SOURCE, stack: [INDEX] });
  assert.equal(urlFor(SOURCE, [INDEX, a, b]), `/notes/?stack=${a},${b}`);
  assert.equal(urlFor('en', [a]), `/notes/en/${a}/`);
  assert.equal(urlFor('ja', [INDEX]), '/notes/ja/');
});
