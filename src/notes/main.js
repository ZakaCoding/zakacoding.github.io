// Philosophy & Craft at /notes/: Zaka's working notes as stacked panes, after
// Andy Matuschak's notes. On a wide screen a link opens its note in a new pane
// to the right; earlier panes slide under it and leave their title on a spine.
// On a phone a link opens the note on its own. Every note is also a static page
// in every language (scripts/notes-pages.mjs), so links work before and without
// this script. The language comes from the path: /notes/ is the Bahasa Indonesia
// original, /notes/en/, /notes/ja/ and /notes/zh/ the translations.
import '@fontsource-variable/geist-mono';
import './notes.css';
import { LANGUAGES } from './catalog.js';
import { LOCALES } from './locales/index.js';
import { createNotes, documentTitle, pageHtml, paneHtml, parseLocation, SPINE_PX, urlFor } from './render.js';
import { setupQuotes } from './quote.js';

const BODIES = {
  id: () => import('./bodies/id.js'),
  en: () => import('./bodies/en.js'),
  ja: () => import('./bodies/ja.js'),
  zh: () => import('./bodies/zh.js'),
};

const root = document.getElementById('root');
const html = document.documentElement;
const wide = window.matchMedia('(min-width: 900px)');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

async function start() {
  let { lang, stack } = parseLocation(window.location);
  const notes = createNotes(LOCALES[lang], (await BODIES[lang]()).default);
  html.lang = LANGUAGES[lang].htmlLang;
  // A note's own page arrives with its pane already in place (scripts/notes-pages.mjs):
  // keep it, so that a link to a quote (#:~:text=…) still finds its words.
  if (!root.querySelector('.panes')) root.innerHTML = pageHtml(notes, stack);
  const panes = root.querySelector('.panes');
  const hint = panes.querySelector('.panes-hint');
  const paneEls = () => [...panes.querySelectorAll(':scope > .pane')];

  // Keep the panes that are still in the stack (and where each one was scrolled to); rebuild from the first change.
  function renderPanes() {
    const current = paneEls();
    let keep = 0;
    while (keep < current.length && keep < stack.length && current[keep].dataset.slug === stack[keep]) keep += 1;
    current.slice(keep).forEach((pane) => pane.remove());
    hint.insertAdjacentHTML('beforebegin', stack.slice(keep).map((slug, offset) => paneHtml(notes, slug, keep + offset)).join(''));
    document.title = documentTitle(notes, stack[stack.length - 1]);
    // Links to notes that are open get a mark, as on Andy's site.
    root.querySelectorAll('a[data-note]').forEach((link) => link.classList.toggle('is-open', stack.includes(link.dataset.note)));
    // The language menu keeps the same stack in the other languages.
    root.querySelectorAll('.bar-lang a[data-lang]').forEach((link) => { link.href = urlFor(link.dataset.lang, stack); });
    measure();
  }

  // Which panes are covered by the next one (they show their title on the spine
  // instead) and which lie over the one before (they get a shadow on the left edge).
  let measuring = 0;
  function measure() {
    cancelAnimationFrame(measuring);
    measuring = requestAnimationFrame(() => {
      const list = paneEls();
      if (!wide.matches || !list.length) {
        list.forEach((pane) => pane.classList.remove('is-covered', 'is-over'));
        return;
      }
      const width = list[0].offsetWidth;
      const lefts = list.map((_, index) => Math.max(index * width - panes.scrollLeft, index * SPINE_PX));
      list.forEach((pane, index) => {
        const next = lefts[index + 1];
        pane.classList.toggle('is-covered', next !== undefined && next - lefts[index] < SPINE_PX + 24);
        pane.classList.toggle('is-over', index > 0 && lefts[index] < lefts[index - 1] + width - 1);
      });
    });
  }

  // Scroll the row of panes until pane `index` shows in full.
  function reveal(index, smooth = true) {
    const pane = paneEls()[index];
    if (!pane || !wide.matches) return;
    panes.scrollTo({ left: index * (pane.offsetWidth - SPINE_PX), behavior: smooth && !reducedMotion.matches ? 'smooth' : 'auto' });
  }

  function go(next, push = true) {
    stack = next;
    window.history[push ? 'pushState' : 'replaceState'](null, '', urlFor(lang, stack));
    renderPanes();
  }

  function focusPane(index) {
    paneEls()[index]?.querySelector('.pane-title')?.focus({ preventScroll: true });
  }

  function open(slug, from) {
    hidePeek();
    if (!wide.matches) {
      go([slug]);
      window.scrollTo(0, 0);
      focusPane(0);
      return;
    }
    const at = stack.indexOf(slug);
    if (at !== -1) {
      reveal(at);
      return;
    }
    go([...stack.slice(0, from + 1), slug]);
    reveal(stack.length - 1);
    focusPane(stack.length - 1);
  }

  root.addEventListener('click', (event) => {
    const link = event.target.closest('a[data-note]');
    if (link) {
      // A new tab or window is the browser's business.
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const pane = link.closest('.pane');
      open(link.dataset.note, pane ? paneEls().indexOf(pane) : stack.length - 1);
      return;
    }
    const spine = event.target.closest('.pane-spine');
    if (spine) {
      reveal(paneEls().indexOf(spine.closest('.pane')));
      return;
    }
    const close = event.target.closest('.pane-close');
    if (close) {
      const index = paneEls().indexOf(close.closest('.pane'));
      go(stack.filter((_, position) => position !== index));
      focusPane(index - 1);
    }
  });

  window.addEventListener('popstate', () => {
    ({ stack } = parseLocation(window.location));
    renderPanes();
    reveal(stack.length - 1, false);
  });

  panes.addEventListener('scroll', () => { measure(); hidePeek(); }, { passive: true });
  window.addEventListener('resize', measure);
  wide.addEventListener('change', () => { measure(); reveal(stack.length - 1, false); });

  // ---------- Hover previews ----------
  // Resting the pointer on a link in a note shows the start of that note.
  const peek = document.createElement('div');
  peek.className = 'peek';
  peek.setAttribute('aria-hidden', 'true');
  peek.hidden = true;
  document.body.append(peek);
  let peekTimer = 0;

  function hidePeek() {
    window.clearTimeout(peekTimer);
    peek.hidden = true;
  }

  function showPeek(link) {
    const slug = link.dataset.note;
    peek.innerHTML = '<strong></strong><span></span>';
    peek.firstChild.textContent = notes.title(slug);
    peek.lastChild.textContent = notes.excerpt(slug);
    peek.hidden = false;
    const box = link.getBoundingClientRect();
    const { offsetWidth: width, offsetHeight: height } = peek;
    const left = Math.min(Math.max(12, box.left), window.innerWidth - width - 12);
    const below = box.bottom + 10 + height < window.innerHeight;
    peek.style.left = `${left}px`;
    peek.style.top = `${below ? box.bottom + 10 : box.top - height - 10}px`;
  }

  root.addEventListener('pointerover', (event) => {
    const link = event.target.closest('.pane-body a[data-note]');
    if (!link || event.pointerType !== 'mouse' || !wide.matches) return;
    window.clearTimeout(peekTimer);
    peekTimer = window.setTimeout(() => showPeek(link), 450);
  });
  root.addEventListener('pointerout', (event) => {
    const link = event.target.closest('a[data-note]');
    if (link && !link.contains(event.relatedTarget)) hidePeek();
  });

  // ---------- Quotes ----------
  // Select words in a note to share them as a picture or a link (quote.js).
  setupQuotes({ root, notes, onShow: hidePeek });

  // ---------- Language menu ----------
  // A <details> menu: it closes on a click elsewhere and on Escape.
  const languages = root.querySelector('.bar-lang');
  document.addEventListener('click', (event) => { if (languages.open && !languages.contains(event.target)) languages.open = false; });
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    hidePeek();
    if (languages.open) {
      languages.open = false;
      languages.querySelector('summary').focus();
    }
  });

  // ---------- Day and night ----------
  // The same shift as the home page (public/home-entry.js sets it before paint).
  const shiftButton = root.querySelector('.bar-shift');
  const syncShift = () => {
    const night = html.dataset.shift === 'night';
    shiftButton.setAttribute('aria-pressed', String(night));
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', night ? '#0b0b0b' : '#fcfcfc');
  };
  shiftButton.addEventListener('click', () => {
    const next = html.dataset.shift === 'night' ? 'day' : 'night';
    html.classList.add('is-shifting');
    html.dataset.shift = next;
    try { window.sessionStorage.setItem('zc-shift', next); } catch { /* storage blocked */ }
    syncShift();
    window.setTimeout(() => html.classList.remove('is-shifting'), 450);
  });
  syncShift();

  renderPanes();
  reveal(stack.length - 1, false);
}

start();
