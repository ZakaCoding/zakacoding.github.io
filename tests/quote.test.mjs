import assert from 'node:assert/strict';
import test from 'node:test';
import { LANGS } from '../src/notes/catalog.js';
import { LOCALES } from '../src/notes/locales/index.js';
import { displayQuote, fitQuote, normalizeQuote, pieces, shorten, textFragment, wrap } from '../src/notes/quote-text.js';
import { loadNotes } from '../scripts/notes-pages.mjs';

// A stand-in for canvas text measuring: Japanese and Chinese characters are a full em wide, the rest half.
const measureAt = (size) => (text) => Array.from(text).reduce((width, char) => width + (/[\u3000-\u9fff\uff00-\uffef]/.test(char) ? size : size * 0.5), 0);
const STARTS_BADLY = /^[”’」』）)\]》〉】。、，．,.!?！？：:；;…]/;

test('a selection becomes one line of words', () => {
  assert.equal(normalizeQuote('  Discipline\n is   a gate. \n'), 'Discipline is a gate.');
  assert.equal(normalizeQuote('規律は門である。\n次の段落'), '規律は門である。次の段落');
  assert.equal(normalizeQuote('纪律 是一道门'), '纪律是一道门');
  assert.equal(normalizeQuote('Zaka 和 AI'), 'Zaka 和 AI', 'a space next to a Latin word stays');
  assert.equal(displayQuote('under a pale sky: volatility,'), 'under a pale sky: volatility…');
  assert.equal(displayQuote('自分の部分をやり遂げ、'), '自分の部分をやり遂げ…');
  assert.equal(displayQuote('Discipline is a gate.'), 'Discipline is a gate.');
});

test('a link to a quote names it, or its first and last words', () => {
  assert.equal(textFragment('Discipline is a gate.'), '#:~:text=Discipline%20is%20a%20gate.');
  assert.equal(
    textFragment('We don’t step in because we are sure to win every trade, but because we trust the pillars'),
    `#:~:text=${encodeURIComponent('We don’t step in')},${encodeURIComponent('we trust the pillars')}`,
  );
  // Hyphens, commas and ampersands would be read as the fragment's own syntax.
  assert.equal(textFragment('risk-to-reward, at least & more'), '#:~:text=risk%2Dto%2Dreward%2C%20at%20least%20%26%20more');
  assert.equal(textFragment('規律は門である'), `#:~:text=${encodeURIComponent('規律は門である')}`);
  const long = '市场是一个概率宇宙：一个每秒都在不断分叉的价格多元宇宙，没有人能确定未来。';
  assert.equal(textFragment(long), `#:~:text=${encodeURIComponent(Array.from(long).slice(0, 10).join(''))},${encodeURIComponent(Array.from(long).slice(-10).join(''))}`);
});

test('punctuation stays with its word', () => {
  assert.deepEqual(pieces('gate, then', 'en'), ['gate,', ' ', 'then']);
  assert.ok(pieces('「規律は門である」と言う。', 'ja').every((piece) => !STARTS_BADLY.test(piece)));
  assert.ok(pieces('他说：“纪律是一道门。”', 'zh').every((piece) => !STARTS_BADLY.test(piece)));
});

test('lines keep to the width, and no line starts with a stop, comma or closing mark, in every language', async () => {
  for (const lang of LANGS) {
    const notes = await loadNotes(lang);
    for (const [slug, blocks] of notes.blocks) {
      for (const block of blocks.filter((b) => b.type === 'p')) {
        const text = normalizeQuote(block.text.replace(/\[\[([a-z0-9-]+)(?:\|([^\]]+))?\]\]/g, (_, link, label) => label || notes.title(link)).replace(/\*+/g, ''));
        const lines = wrap(text, { lang, width: 560, measure: measureAt(40) });
        for (const line of lines) {
          assert.ok(!STARTS_BADLY.test(line), `${lang}/${slug}: a line starts with punctuation: ${line}`);
          assert.ok(!/^\s/.test(line), `${lang}/${slug}: a line starts with a space`);
          // A line may run past the width only to hold a mark to its word, and then by one mark.
          assert.ok(measureAt(40)(line) <= 560 + 40, `${lang}/${slug}: too wide: ${line}`);
        }
        const joined = lines.join(lang === 'ja' || lang === 'zh' ? '' : ' ');
        assert.equal(joined.replace(/\s+/g, ''), text.replace(/\s+/g, ''), `${lang}/${slug}: wrapping keeps every character`);
      }
    }
  }
});

test('a quote takes the largest size that fits, and a long one is cut', () => {
  const box = { lang: 'en', width: 900, height: 600, sizes: [68, 60, 50, 40, 34], leading: 1.26, measureAt };
  const short = fitQuote('Discipline is a gate.', box);
  assert.equal(short.size, 68);
  assert.equal(short.cut, false);
  const long = fitQuote('Structure beats prediction. '.repeat(60).trim(), box);
  assert.equal(long.size, 34);
  assert.equal(long.cut, true);
  assert.ok(long.lines.at(-1).endsWith('…'));
  assert.ok(long.lines.length * 34 * 1.26 <= 600);
  const dense = fitQuote('規律は門である。'.repeat(80), { ...box, lang: 'ja', leading: 1.6 });
  assert.equal(dense.cut, true);
  assert.ok(dense.lines.length * dense.size * 1.6 <= 600);
  assert.equal(shorten('one two three four', 11), 'one two…');
});

test('every language has the words to share a quote', () => {
  for (const lang of LANGS) {
    const { ui } = LOCALES[lang];
    assert.ok(ui.quoteText.includes('{quote}') && ui.quoteText.includes('Zaka Noor'), `${lang}: quoteText names the quote and its author`);
    for (const key of ['quoteImage', 'quoteLink', 'quoteCopied', 'quoteTitle', 'quoteDownload', 'quoteClose']) assert.ok(ui[key], `${lang}: ${key}`);
  }
});
