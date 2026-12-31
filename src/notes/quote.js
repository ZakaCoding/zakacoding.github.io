// Philosophy & Craft: select words in a note and a small bar offers to share
// them, as Medium does: as a picture (quote-card.js, loaded the first time) or
// as a link that opens the note at those words and marks them (a text
// fragment, #:~:text=…). The bar sits above the selection, or below it on a
// touch screen, where the system's own menu takes the space above.
import { escapeHtml, INDEX } from './render.js';
import { displayQuote, MAX_QUOTE, normalizeQuote, shorten, textFragment } from './quote-text.js';

const IMAGE = '<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="2.5" y="3.5" width="15" height="13" rx="2.5"/><circle cx="7.2" cy="8" r="1.4"/><path d="M3 14.5l4.2-4 3 2.8 2.6-2.3 4.2 3.7"/></svg>';
const LINK = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M8.6 11.4a3.2 3.2 0 0 0 4.6 0l2.6-2.6a3.2 3.2 0 0 0-4.6-4.6l-1 1"/><path d="M11.4 8.6a3.2 3.2 0 0 0-4.6 0l-2.6 2.6a3.2 3.2 0 0 0 4.6 4.6l1-1"/></svg>';
// Latin letters and digits: a selection that stops inside a word is taken to the whole word.
const LETTER = /[\p{Script=Latin}\p{N}’'-]/u;

const element = (node) => (node?.nodeType === 1 ? node : node?.parentElement);

// Copy text, with the old way where the Clipboard API is missing.
export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const field = Object.assign(document.createElement('textarea'), { value: text });
    field.setAttribute('readonly', '');
    field.style.cssText = 'position:fixed;opacity:0;pointer-events:none';
    document.body.append(field);
    field.select();
    const done = document.execCommand?.('copy') ?? false;
    field.remove();
    return done;
  }
}

export function setupQuotes({ root, notes, onShow }) {
  const { ui } = notes;
  const bar = document.createElement('div');
  bar.className = 'quote-tools';
  bar.setAttribute('role', 'toolbar');
  bar.setAttribute('aria-label', ui.quoteTools);
  bar.hidden = true;
  bar.innerHTML = `<button type="button" data-act="image">${IMAGE}<span>${escapeHtml(ui.quoteImage)}</span></button>`
    + `<button type="button" data-act="link">${LINK}<span>${escapeHtml(ui.quoteLink)}</span></button>`;
  document.body.append(bar);
  const linkLabel = bar.querySelector('[data-act="link"] span');
  const touch = window.matchMedia('(pointer: coarse)');
  let current = null;
  let pressing = false;
  let timer = 0;

  // Take a selection that starts or ends inside a word to the whole word, so the link to it can find it.
  function snap(selection, range) {
    const next = range.cloneRange();
    const { startContainer: start, endContainer: end } = range;
    if (start.nodeType === 3) {
      let offset = range.startOffset;
      while (offset > 0 && LETTER.test(start.data[offset - 1]) && LETTER.test(start.data[offset] ?? '')) offset -= 1;
      next.setStart(start, offset);
    }
    if (end.nodeType === 3) {
      let offset = range.endOffset;
      while (offset < end.data.length && LETTER.test(end.data[offset]) && LETTER.test(end.data[offset - 1] ?? '')) offset += 1;
      next.setEnd(end, offset);
    }
    if (next.compareBoundaryPoints(Range.START_TO_START, range) || next.compareBoundaryPoints(Range.END_TO_END, range)) {
      selection.removeAllRanges();
      selection.addRange(next);
      return next;
    }
    return range;
  }

  // The selection, if it lies inside the text of one note.
  function read() {
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed || !selection.rangeCount) return null;
    let range = selection.getRangeAt(0);
    const body = element(range.startContainer)?.closest('.pane-body');
    if (!body || body !== element(range.endContainer)?.closest('.pane-body') || !root.contains(body)) return null;
    const pane = body.closest('.pane');
    if (!pane || pane.dataset.slug === INDEX || element(range.commonAncestorContainer).closest('pre')) return null;
    if (!touch.matches) range = snap(selection, range);
    const words = normalizeQuote(selection.toString());
    if (Array.from(words).length < 2) return null;
    const long = Array.from(words).length > MAX_QUOTE;
    return { quote: displayQuote(long ? shorten(words, MAX_QUOTE) : words), cut: long, words, slug: pane.dataset.slug, range };
  }

  function hide() {
    current = null;
    bar.hidden = true;
  }

  function place() {
    if (!current) return;
    const box = current.range.getBoundingClientRect();
    const header = root.querySelector('.bar')?.getBoundingClientRect().bottom ?? 0;
    if (!box.width || box.bottom < header || box.top > window.innerHeight) {
      bar.hidden = true;
      return;
    }
    bar.hidden = false;
    const { offsetWidth: width, offsetHeight: height } = bar;
    let below = touch.matches;
    let top = below ? box.bottom + 12 : box.top - height - 10;
    if (!below && top < header + 6) {
      below = true;
      top = box.bottom + 12;
    }
    bar.classList.toggle('is-below', below);
    bar.style.left = `${Math.min(Math.max(8, box.left + box.width / 2 - width / 2), window.innerWidth - width - 8)}px`;
    bar.style.top = `${Math.min(top, window.innerHeight - height - 8)}px`;
  }

  function update() {
    if (pressing) return;
    const found = read();
    if (!found) {
      hide();
      return;
    }
    if (current?.words !== found.words) linkLabel.textContent = ui.quoteLink;
    current = found;
    onShow?.();
    place();
  }

  const check = () => {
    window.clearTimeout(timer);
    timer = window.setTimeout(update, touch.matches ? 320 : 90);
  };

  document.addEventListener('selectionchange', check);
  document.addEventListener('pointerdown', (event) => {
    if (bar.contains(event.target)) return;
    pressing = true;
    hide();
  });
  document.addEventListener('pointerup', () => { pressing = false; check(); });
  document.addEventListener('pointercancel', () => { pressing = false; check(); });
  // Each pane scrolls on its own: follow the selection wherever the page or a pane scrolls.
  document.addEventListener('scroll', () => window.requestAnimationFrame(place), { capture: true, passive: true });
  window.addEventListener('resize', place);
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape') hide(); });
  // Pressing a button must not clear the selection.
  bar.addEventListener('mousedown', (event) => event.preventDefault());

  const linkTo = ({ words, slug }) => `${window.location.origin}${notes.path(slug)}${textFragment(words)}`;

  bar.addEventListener('click', async (event) => {
    const act = event.target.closest('button')?.dataset.act;
    if (!act || !current) return;
    const quote = current;
    if (act === 'link') {
      linkLabel.textContent = (await copyText(linkTo(quote))) ? ui.quoteCopied : ui.quoteFailed;
      return;
    }
    hide();
    const { openQuoteDialog } = await import('./quote-card.js');
    openQuoteDialog({ quote: quote.quote, cut: quote.cut, slug: quote.slug, notes, link: linkTo(quote), copy: copyText });
  });
}
