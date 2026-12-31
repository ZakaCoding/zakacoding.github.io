// Philosophy & Craft: Zaka's working notes, at /notes/ and as a section of the
// home page. After Andy Matuschak's working notes (notes.andymatuschak.org):
// one idea per note, the title is the idea, and notes link to each other.
//
// The notes are written in Bahasa Indonesia (/notes/) and translated into
// English, Japanese and Chinese (/notes/en/, /notes/ja/, /notes/zh/); a note
// keeps its slug in every language.
//
// Adding a note: add an entry here, its title and line to every file in
// src/notes/locales/, and its text to src/notes/content/<lang>/<slug>.md for
// every language (the syntax is described at the top of src/notes/render.js).
// `home` puts the note on the home page; `trading` adds the line "not
// investment advice" under it.
//
// Keep private things out of the notes: no personal email, broker, account,
// amounts or win rate. tests/notes.test.mjs checks for the known ones.
// Plain data, no imports: the home page and the Node build both read this file.

export const ROOM = { title: 'Philosophy & Craft', path: '/notes/' };

// The first is the original; the others live under /notes/<lang>/.
export const LANGS = ['id', 'en', 'ja', 'zh'];
export const SOURCE = 'id';
// How each language names itself, in the language menu and in <html lang>.
export const LANGUAGES = {
  id: { name: 'Bahasa Indonesia', short: 'ID', htmlLang: 'id' },
  en: { name: 'English', short: 'EN', htmlLang: 'en' },
  ja: { name: '日本語', short: 'JA', htmlLang: 'ja' },
  zh: { name: '简体中文', short: '中文', htmlLang: 'zh-Hans' },
};

export const ABOUT = 'tentang-catatan-ini';
export const START = 'hidup-dan-pasar-bukan-soal-menebak';

// In reading order. The index lists them in this order, without ABOUT.
export const NOTES = [
  { slug: 'hidup-dan-pasar-bukan-soal-menebak', home: true, trading: true },
  { slug: 'masa-lalu-tidak-bisa-ditulis-ulang', home: true },
  { slug: 'banyak-kemungkinan-tidak-mengurangi-tanggung-jawab' },
  { slug: 'kerjakan-ikhtiar-serahkan-hasil', home: true },
  { slug: 'pasar-adalah-semesta-probabilitas', trading: true },
  { slug: 'setelah-entry-yang-dikendalikan-hanya-rencana', trading: true },
  { slug: 'empat-pilar-sistem-trading', trading: true },
  { slug: 'nilai-trade-dari-kepatuhan', home: true, trading: true },
  { slug: 'rencana-yang-ditulis-sebagai-data', home: true, trading: true },
  { slug: 'disiplin-adalah-gerbang', trading: true },
  { slug: 'tentang-catatan-ini' },
];

export const HOME_NOTES = NOTES.filter((note) => note.home);
