// Philosophy & Craft: the words of a shared quote. Pure functions with no DOM
// and no canvas, shared by the browser (quote.js, quote-card.js) and the tests.

// Han, kana, CJK punctuation and full-width forms.
const CJK = '\\u3000-\\u30ff\\u3400-\\u9fff\\uf900-\\ufaff\\uff00-\\uffef';
const HAS_CJK = new RegExp(`[${CJK}]`);
const CJK_GAP = new RegExp(`([${CJK}]) (?=[${CJK}])`, 'g');

// The most of a selection a quote takes: beyond this it is cut, whatever fits.
export const MAX_QUOTE = 600;

// The selection as one line: no line breaks or runs of spaces, and no space
// between two Japanese or Chinese characters (where a line break had been).
export function normalizeQuote(text) {
  return String(text).replace(/\s+/g, ' ').trim().replace(CJK_GAP, '$1');
}

export const isDense = (text) => HAS_CJK.test(text);

// A quote that stops at a comma, colon or dash goes on: on the picture it ends with an ellipsis.
export const displayQuote = (text) => text.replace(/[\s,;:、，；：–—-]+$/u, (tail) => (tail.trim() ? '…' : ''));

// A link that opens the note at the quote and marks it: a text fragment
// (#:~:text=start,end). Long quotes name their first and last words only.
const encode = (text) => encodeURIComponent(text).replace(/-/g, '%2D');
export function textFragment(quote) {
  if (isDense(quote)) {
    const chars = Array.from(quote);
    return chars.length <= 24 ? `#:~:text=${encode(quote)}` : `#:~:text=${encode(chars.slice(0, 10).join(''))},${encode(chars.slice(-10).join(''))}`;
  }
  const words = quote.split(' ');
  return words.length <= 8 ? `#:~:text=${encode(quote)}` : `#:~:text=${encode(words.slice(0, 4).join(' '))},${encode(words.slice(-4).join(' '))}`;
}

// Cut a quote to `max` characters at a word (or, in Japanese and Chinese, anywhere), ending in an ellipsis.
export function shorten(text, max) {
  const chars = Array.from(text);
  if (chars.length <= max) return text;
  let cut = chars.slice(0, max).join('');
  const space = cut.lastIndexOf(' ');
  if (!isDense(cut) && space > max * 0.6) cut = cut.slice(0, space);
  return `${cut.replace(/[\s,.;:–\-、，。；：]+$/, '')}…`;
}

// ---------- Lines ----------

// Marks that must not start a line (they stay with the word before) and marks
// that must not end one (they go with the word after): the usual rules of
// Japanese and Chinese typesetting, and commas and stops in any language.
const CLOSING = /^[”’」』）)\]》〉】。、，．,.!?！？：:；;…·・ー々ゝゞヽヾ\-–—%％]+$/;
const OPENING = /^[“‘「『（([《〈【]+$/;

// The pieces a line may break between: words (by the language's own rules, so
// Japanese and Chinese break between words, not anywhere), with punctuation held to its word.
export function pieces(text, lang) {
  const segmenter = new Intl.Segmenter(lang, { granularity: 'word' });
  const out = [];
  let opening = '';
  for (const { segment } of segmenter.segment(text)) {
    if (OPENING.test(segment)) { opening += segment; continue; }
    if (out.length && !opening && CLOSING.test(segment)) { out[out.length - 1] += segment; continue; }
    out.push(opening + segment);
    opening = '';
  }
  if (opening) out.push(opening);
  return out;
}

// Lines no wider than `width`, by `measure(text)`. A piece wider than a whole line is cut by character.
export function wrap(text, { lang, width, measure }) {
  const queue = pieces(text, lang);
  const lines = [];
  let line = '';
  while (queue.length) {
    let piece = queue.shift();
    if (!line) piece = piece.trimStart(); // no space at the start of a line
    if (!piece) continue;
    if (!line && measure(piece) > width && Array.from(piece).length > 1) {
      queue.unshift(...Array.from(piece));
      continue;
    }
    const next = line + piece;
    if (line && measure(next.trimEnd()) > width) {
      lines.push(line.trimEnd());
      queue.unshift(piece);
      line = '';
    } else {
      line = next;
    }
  }
  if (line.trim()) lines.push(line.trimEnd());
  return lines;
}

// The largest size (from `sizes`, largest first) at which the quote fits a box;
// if it fits at none, the smallest size and as much of the quote as fits, cut with an ellipsis.
export function fitQuote(text, { lang, width, height, sizes, leading, measureAt }) {
  const fits = (lines, size) => lines.length * size * leading <= height;
  for (const size of sizes) {
    const lines = wrap(text, { lang, width, measure: measureAt(size) });
    if (fits(lines, size)) return { size, lines, cut: false };
  }
  const size = sizes[sizes.length - 1];
  const measure = measureAt(size);
  const all = pieces(text, lang);
  const attempt = (count) => wrap(`${all.slice(0, count).join('').replace(/[\s,.;:–\-、，。；：]+$/, '')}…`, { lang, width, measure });
  let low = 1;
  let high = all.length - 1;
  while (low < high) {
    const middle = Math.ceil((low + high) / 2);
    if (fits(attempt(middle), size)) low = middle;
    else high = middle - 1;
  }
  return { size, lines: attempt(low), cut: true };
}
