// The ja text of every note (src/notes/content/ja/<slug>.md), by slug. main.js
// loads only the language on the page; the build reads the files from disk.
const files = import.meta.glob('../content/ja/*.md', { query: '?raw', import: 'default', eager: true });

export default Object.fromEntries(Object.entries(files).map(([path, text]) => [path.split('/').pop().slice(0, -3), text]));
