// Philosophy & Craft: turns the notes into HTML. Shared by the browser
// (src/notes/main.js) and the build (scripts/notes-pages.mjs), which writes the
// same markup into a static page per note and language, so the two always match.
//
// Note syntax (src/notes/content/<lang>/<slug>.md), a small part of Markdown:
//   a blank line between blocks
//   ## Heading              ### Smaller heading
//   - item                  1. item
//   > quote
//   ``` on its own line, before and after a code block
//   ![alt text](/notes/picture.webp "1104x616")   then the caption on the next line
//   **strong**  *emphasis*  `code`  [text](https://…)
//   [[slug]]                a link to a note; its title is the link text
//   [[slug|other words]]    a link to a note with words of your own
// Everything else is text: HTML in a note is shown, never run.

import { ABOUT, LANGS, LANGUAGES, NOTES, ROOM, SOURCE } from './catalog.js';

export const INDEX = 'index';
export const SPINE_PX = 40;

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ESCAPES[character]);

// /notes/ and /notes/<slug>/ in the original; /notes/<lang>/… in a translation.
export const notePath = (lang, slug) => {
  const base = lang === SOURCE ? ROOM.path : `${ROOM.path}${lang}/`;
  return slug === INDEX ? base : `${base}${slug}/`;
};

const WIKI = /\[\[([a-z0-9-]+)(?:\|([^\]]+))?\]\]/g;
const URL_LINK = /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g;
// Japanese and Chinese say in one character what takes several letters, so their excerpts are shorter.
const DENSE = new Set(['ja', 'zh']);

// ---------- Blocks ----------

export function parseNote(source) {
  const lines = source.replace(/\r\n?/g, '\n').split('\n');
  const blocks = [];
  const starts = (line) => /^(#{2,3} |- |\d+\. |> |```|!\[)/.test(line);
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i += 1; continue; }
    if (line.startsWith('```')) {
      const code = [];
      i += 1;
      while (i < lines.length && !lines[i].startsWith('```')) { code.push(lines[i]); i += 1; }
      i += 1;
      blocks.push({ type: 'code', text: code.join('\n') });
    } else if (/^#{2,3} /.test(line)) {
      blocks.push({ type: 'heading', depth: line.startsWith('###') ? 2 : 1, text: line.replace(/^#+ /, '') });
      i += 1;
    } else if (/^(- |\d+\. )/.test(line)) {
      const ordered = /^\d/.test(line);
      const marker = ordered ? /^\d+\. / : /^- /;
      const items = [];
      while (i < lines.length && (marker.test(lines[i]) || (/^ {2,}\S/.test(lines[i]) && items.length))) {
        if (marker.test(lines[i])) items.push(lines[i].replace(marker, ''));
        else items[items.length - 1] += ` ${lines[i].trim()}`;
        i += 1;
      }
      blocks.push({ type: ordered ? 'ol' : 'ul', items });
    } else if (line.startsWith('> ')) {
      const quote = [];
      while (i < lines.length && lines[i].startsWith('> ')) { quote.push(lines[i].slice(2)); i += 1; }
      blocks.push({ type: 'quote', text: quote.join(' ') });
    } else if (line.startsWith('![')) {
      const match = line.match(/^!\[([^\]]*)\]\((\S+?)(?: "(\d+)x(\d+)")?\)$/);
      if (!match) throw new Error(`Picture line not understood: ${line}`);
      const caption = [];
      i += 1;
      while (i < lines.length && lines[i].trim() && !starts(lines[i])) { caption.push(lines[i].trim()); i += 1; }
      blocks.push({ type: 'figure', alt: match[1], src: match[2], width: match[3], height: match[4], caption: caption.join(' ') });
    } else {
      const text = [];
      while (i < lines.length && lines[i].trim() && !(text.length && starts(lines[i]))) { text.push(lines[i].trim()); i += 1; }
      blocks.push({ type: 'p', text: text.join(' ') });
    }
  }
  return blocks;
}

// The written text of a note, block by block (items one by one), for backlinks and excerpts.
function textsOf(blocks) {
  return blocks.flatMap((block) => {
    if (block.type === 'ul' || block.type === 'ol') return block.items;
    if (block.type === 'figure') return block.caption ? [block.caption] : [];
    if (block.type === 'code') return [];
    return [block.text];
  });
}

const clip = (text, max) => {
  if (text.length <= max) return text;
  let cut = text.slice(0, max);
  const space = cut.lastIndexOf(' ');
  if (space > max * 0.6) cut = cut.slice(0, space);
  return `${cut.replace(/[\s,.;:–\-、，。；：]+$/, '')}…`;
};

// ---------- Notes ----------

// One language's notes: the locale (src/notes/locales/<lang>.js) and the text of every note.
export function createNotes(locale, bodies) {
  const { lang } = locale;
  const bySlug = new Map(NOTES.map((note) => [note.slug, note]));
  if (bySlug.has(INDEX) || LANGS.some((code) => bySlug.has(code))) throw new Error(`"${INDEX}" and the language codes cannot be note slugs`);
  const blocks = new Map();
  for (const note of NOTES) {
    if (!locale.notes[note.slug]?.title || !locale.notes[note.slug]?.line) throw new Error(`Note ${note.slug} has no title or line in src/notes/locales/${lang}.js`);
    const source = bodies[note.slug];
    if (typeof source !== 'string') throw new Error(`Note ${note.slug} has no ${lang} text: write src/notes/content/${lang}/${note.slug}.md`);
    blocks.set(note.slug, parseNote(source));
  }

  const scale = DENSE.has(lang) ? 0.5 : 1;
  const title = (slug) => (slug === INDEX ? ROOM.title : locale.notes[slug]?.title);
  const plain = (text) => text
    .replace(WIKI, (_, slug, label) => label || title(slug) || slug)
    .replace(URL_LINK, '$1')
    .replace(/\*\*|`/g, '')
    .replace(/\*([^*]+)\*/g, '$1');

  const backlinks = new Map(NOTES.map((note) => [note.slug, []]));
  for (const note of NOTES) {
    for (const text of textsOf(blocks.get(note.slug))) {
      for (const [, target] of text.matchAll(WIKI)) {
        if (!bySlug.has(target)) throw new Error(`Note ${lang}/${note.slug} links to [[${target}]], which is not in src/notes/catalog.js`);
        const list = backlinks.get(target);
        if (target === note.slug || list.some((link) => link.slug === note.slug)) continue;
        // A passage that is only the link (an item in a list of links) adds nothing to the title.
        const context = plain(text).trim();
        list.push({ slug: note.slug, context: context === plain(`[[${target}]]`).trim() ? '' : clip(context, Math.round(170 * scale)) });
      }
    }
  }

  const excerpt = (slug, max = 200) => {
    if (slug === INDEX) return locale.ui.intro;
    const first = blocks.get(slug).find((block) => block.type === 'p');
    return first ? clip(plain(first.text), Math.round(max * scale)) : locale.notes[slug].line;
  };

  return {
    lang, ui: locale.ui, bySlug, blocks, backlinks, title, excerpt,
    line: (slug) => locale.notes[slug]?.line,
    path: (slug) => notePath(lang, slug),
  };
}

// ---------- HTML ----------

function noteLink(notes, slug, label, className = '') {
  if (!notes.bySlug.has(slug)) throw new Error(`Link to unknown note [[${slug}]]`);
  return `<a href="${notes.path(slug)}" data-note="${slug}"${className ? ` class="${className}"` : ''}>${label ?? escapeHtml(notes.title(slug))}</a>`;
}

function inline(notes, text) {
  const codes = [];
  let html = escapeHtml(text.replace(/`([^`]+)`/g, (_, code) => `\uE000${codes.push(code) - 1}\uE000`));
  html = html.replace(WIKI, (_, slug, label) => noteLink(notes, slug, label));
  html = html.replace(URL_LINK, (_, label, url) => `<a href="${url}" target="_blank" rel="noreferrer">${label}</a>`);
  html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/\*([^*]+)\*/g, '<em>$1</em>');
  return html.replace(/\uE000(\d+)\uE000/g, (_, index) => `<code>${escapeHtml(codes[index])}</code>`);
}

// A sentence of the room's own words with a link in place of {name}.
const withLink = (sentence, name, link) => sentence.split(`{${name}}`).map(escapeHtml).join(link);

function bodyHtml(notes, slug, level) {
  return notes.blocks.get(slug).map((block) => {
    switch (block.type) {
      case 'heading': {
        const tag = `h${Math.min(level + block.depth, 6)}`;
        return `<${tag}>${inline(notes, block.text)}</${tag}>`;
      }
      case 'ul': case 'ol':
        return `<${block.type}>${block.items.map((item) => `<li>${inline(notes, item)}</li>`).join('')}</${block.type}>`;
      case 'quote':
        return `<blockquote><p>${inline(notes, block.text)}</p></blockquote>`;
      case 'code':
        return `<pre><code>${escapeHtml(block.text)}</code></pre>`;
      case 'figure': {
        const size = block.width ? ` width="${block.width}" height="${block.height}"` : '';
        const caption = block.caption ? `<figcaption>${inline(notes, block.caption)}</figcaption>` : '';
        return `<figure><img src="${escapeHtml(block.src)}" alt="${escapeHtml(block.alt)}"${size} loading="lazy" decoding="async">${caption}</figure>`;
      }
      default:
        return `<p>${inline(notes, block.text)}</p>`;
    }
  }).join('');
}

// "Translated from the original", linking to the same page in Bahasa Indonesia.
function translatedHtml(notes, slug) {
  if (notes.lang === SOURCE) return '';
  const link = `<a href="${notePath(SOURCE, slug)}" hreflang="${LANGUAGES[SOURCE].htmlLang}">${escapeHtml(notes.ui.original)}</a>`;
  return `<p class="pane-note">${withLink(notes.ui.translated, 'original', link)}</p>`;
}

function indexHtml(notes, level) {
  const { ui } = notes;
  const list = NOTES.filter((note) => note.slug !== ABOUT).map((note, index) => (
    `<li>${noteLink(notes, note.slug,
      `<span class="nl-n">${String(index + 1).padStart(2, '0')}</span><span class="nl-t">${escapeHtml(notes.title(note.slug))}</span><span class="nl-s">${escapeHtml(notes.line(note.slug))}</span>`,
      'nl-link')}</li>`
  )).join('');
  const heading = `h${level + 1}`;
  // Japanese and Chinese run sentences together, with no space after the full stop.
  return `<div class="pane-body"><p>${escapeHtml(ui.intro)}${DENSE.has(notes.lang) ? '' : ' '}${withLink(ui.lead, 'about', noteLink(notes, ABOUT, escapeHtml(ui.aboutLink)))}</p></div>`
    + `<${heading} class="pane-label">${escapeHtml(ui.allNotes)}</${heading}><ol class="note-list">${list}</ol>`
    + `<footer class="pane-foot">${translatedHtml(notes, INDEX)}<p>© 2021–${new Date().getFullYear()} Zaka M. Noor. ${escapeHtml(ui.rights)}</p><p>${escapeHtml(ui.trademark)}</p></footer>`;
}

function backlinksHtml(notes, slug, level) {
  const links = notes.backlinks.get(slug) ?? [];
  if (!links.length) return '';
  const heading = `h${level + 1}`;
  const items = links.map((link) => `<li>${noteLink(notes, link.slug,
    `<span class="bl-t">${escapeHtml(notes.title(link.slug))}</span>${link.context ? `<span class="bl-c">${escapeHtml(link.context)}</span>` : ''}`,
    'bl-link')}</li>`).join('');
  return `<aside class="backlinks" aria-labelledby="bl-${slug}"><${heading} class="pane-label" id="bl-${slug}">${escapeHtml(notes.ui.linkedFrom)}</${heading}><ul>${items}</ul></aside>`;
}

// One pane: a note (or the index) at position `index` of the stack.
export function paneHtml(notes, slug, index) {
  const level = index === 0 ? 1 : 2;
  const title = escapeHtml(notes.title(slug));
  const isIndex = slug === INDEX;
  const note = notes.bySlug.get(slug);
  const close = index > 0
    ? `<button class="pane-close" type="button" aria-label="${escapeHtml(notes.ui.close)}"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"/></svg></button>`
    : '';
  const body = isIndex
    ? indexHtml(notes, level)
    : `<div class="pane-body">${bodyHtml(notes, slug, level)}</div>${backlinksHtml(notes, slug, level)}`
      + `${note.trading ? `<p class="pane-note">${escapeHtml(notes.ui.notAdvice)}</p>` : ''}${translatedHtml(notes, slug)}`;
  return `<article class="pane${isIndex ? ' pane-index' : ''}" data-slug="${slug}" style="--i:${index}" aria-labelledby="t-${slug}">`
    + `<button class="pane-spine" type="button" tabindex="-1" aria-hidden="true"><span>${title}</span></button>${close}`
    + `<div class="pane-inner"><h${level} class="pane-title" id="t-${slug}" tabindex="-1"${isIndex ? ' lang="en"' : ''}>${title}</h${level}>${body}</div></article>`;
}

const SUN = '<svg class="ic-day" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.3M12 19.2v2.3M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.3M19.2 12h2.3M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6"/></svg>';
const MOON = '<svg class="ic-night" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z"/></svg>';
const GLOBE = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9M12 3c-2.5 2.6-3.8 5.6-3.8 9s1.3 6.4 3.8 9"/></svg>';

// The language menu: the same notes, in the same stack, in another language.
export function languageLinks(stack, current) {
  return LANGS.map((code) => {
    const { name, htmlLang } = LANGUAGES[code];
    return `<li><a href="${urlFor(code, stack)}" data-lang="${code}" hreflang="${htmlLang}" lang="${htmlLang}"${code === current ? ' aria-current="true"' : ''}>${escapeHtml(name)}</a></li>`;
  }).join('');
}

// The whole page for a stack of notes: header, panes, and the hint where the next pane opens.
export function pageHtml(notes, stack) {
  const { ui, lang } = notes;
  const here = LANGUAGES[lang];
  return `<a class="skip" href="#main">${escapeHtml(ui.skip)}</a>`
    + '<header class="bar">'
    + `<a class="bar-brand" href="/" aria-label="${escapeHtml(ui.home)}"><span class="bar-mark"><img src="/logo/logo.svg" width="51" height="24" alt=""></span><span class="bar-name">Zaka Noor</span></a>`
    + `<span class="bar-slash" aria-hidden="true">/</span><a class="bar-room" href="${notes.path(INDEX)}" lang="en">${escapeHtml(ROOM.title)}</a>`
    + `<nav class="bar-nav" aria-label="${escapeHtml(ui.notesNav)}">${noteLink(notes, ABOUT, escapeHtml(ui.about))}</nav>`
    + `<details class="bar-lang"><summary aria-label="${escapeHtml(`${ui.language}: ${here.name}`)}">${GLOBE}<span>${escapeHtml(here.short)}</span></summary><ul>${languageLinks(stack, lang)}</ul></details>`
    + `<button class="bar-shift" type="button" aria-pressed="false" aria-label="${escapeHtml(ui.night)}">${SUN}${MOON}</button>`
    + '</header>'
    + `<main id="main" class="panes" tabindex="-1">${stack.map((slug, index) => paneHtml(notes, slug, index)).join('')}`
    + `<div class="panes-hint" aria-hidden="true"><p>${escapeHtml(ui.hint)}</p></div></main>`;
}

// The address holds the language and the stack: the path gives the language and
// the first pane (/notes/, /notes/<slug>/, /notes/en/<slug>/), ?stack=a,b the
// rest, as in Andy Matuschak's ?stackedNotes=.
const LOCATION = new RegExp(`^/notes/(?:(${LANGS.filter((code) => code !== SOURCE).join('|')})(?:/|$))?(?:([a-z0-9-]+)/?)?$`);
const SLUGS = new Set(NOTES.map((note) => note.slug));

export function parseLocation({ pathname, search }) {
  const match = pathname.match(LOCATION);
  const lang = match?.[1] || SOURCE;
  const first = match?.[2] && SLUGS.has(match[2]) ? match[2] : INDEX;
  const stack = [first];
  for (const slug of (new URLSearchParams(search).get('stack') || '').split(',')) {
    if (SLUGS.has(slug) && !stack.includes(slug)) stack.push(slug);
  }
  return { lang, stack };
}

export const urlFor = (lang, stack) => `${notePath(lang, stack[0])}${stack.length > 1 ? `?stack=${stack.slice(1).join(',')}` : ''}`;

export const documentTitle = (notes, slug) => (slug === INDEX ? `${ROOM.title} | Zaka Noor` : `${notes.title(slug)} | ${ROOM.title}`);
