// Philosophy & Craft: a quote from a note as a picture to share. It is drawn on
// a canvas in the room's own type, colours and temple, with the official logo
// (public/logo/logo.svg, untouched), and offered in a dialog: share (on phones
// and where the browser can share files), download, copy the picture, copy a
// link to the quote, or post the quote and link to X, Threads or LinkedIn.
// Loaded by quote.js the first time someone asks for a picture.
import { escapeHtml, INDEX } from './render.js';
import { fitQuote, isDense, shorten, wrap } from './quote-text.js';

const FORMATS = {
  square: { width: 1080, height: 1080, pad: 88, logo: 40, brand: 30, mark: 220, gap: 92, sizes: steps(68, 34), title: 28, site: 22 },
  wide: { width: 1200, height: 630, pad: 64, logo: 34, brand: 26, mark: 150, gap: 44, sizes: steps(54, 26), title: 24, site: 20 },
};
// The room's palette (src/notes/notes.css).
const THEMES = {
  light: { bg: '#fcfcfc', ink: '#111111', muted: '#6e6e6e', faint: 'rgba(17,17,17,0.18)', temple: 0.075, plate: '' },
  dark: { bg: '#0b0b0b', ink: '#f2f2f2', muted: '#8c8c8c', faint: 'rgba(242,242,242,0.2)', temple: 0.11, plate: '#1f1f1f' },
};
const LOGO_RATIO = 1082 / 512;
const TEMPLE_RATIO = 642 / 888;

function steps(from, to) {
  const sizes = [];
  for (let size = from; size >= to; size -= 2) sizes.push(size);
  return sizes;
}

const images = {};
function image(src) {
  images[src] ??= new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
  return images[src];
}

// The temple is an ink mask: paint it in the theme's ink, then lay it on faintly.
function drawTemple(ctx, temple, color, alpha, x, y, width) {
  const height = width * TEMPLE_RATIO;
  const layer = document.createElement('canvas');
  layer.width = Math.round(width);
  layer.height = Math.round(height);
  const paint = layer.getContext('2d');
  paint.drawImage(temple, 0, 0, layer.width, layer.height);
  paint.globalCompositeOperation = 'source-in';
  paint.fillStyle = color;
  paint.fillRect(0, 0, layer.width, layer.height);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.drawImage(layer, x, y);
  ctx.restore();
}

// The page's own font stacks, so Japanese and Chinese get their faces too.
function fonts() {
  const style = getComputedStyle(document.documentElement);
  const read = (name, fallback) => style.getPropertyValue(name).trim() || fallback;
  return { serif: read('--serif', 'Georgia, serif'), sans: read('--font', 'system-ui, sans-serif'), mono: read('--mono', 'monospace') };
}

export async function drawCard(canvas, { quote, title, site, lang, format = 'square', theme = 'light' }) {
  const f = FORMATS[format];
  const t = THEMES[theme];
  const { serif, sans, mono } = fonts();
  await Promise.all([
    document.fonts.load(`400 48px ${serif}`, `“${quote}Philosophy & Craft`),
    document.fonts.load(`500 30px ${sans}`, 'Zaka Noor'),
    document.fonts.load(`400 26px ${sans}`, title),
    document.fonts.load(`400 22px ${mono}`, site),
  ]).catch(() => {});
  const [logo, temple] = await Promise.all([image('/logo/logo.svg'), image('/notes/kuil-pilar.webp')]);

  const { width: W, height: H, pad: P } = f;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = t.bg;
  ctx.fillRect(0, 0, W, H);

  // The temple, low in the corner, partly off the edge.
  const templeWidth = format === 'square' ? W * 0.9 : W * 0.56;
  drawTemple(ctx, temple, t.ink, t.temple, W - templeWidth * 0.84, H - templeWidth * TEMPLE_RATIO * 0.8, templeWidth);

  // The top line: logo and name, and the room's name on the right.
  const logoWidth = f.logo * LOGO_RATIO;
  if (t.plate) {
    ctx.fillStyle = t.plate;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(P - 7, P - 7, logoWidth + 14, f.logo + 14, 12);
    else ctx.rect(P - 7, P - 7, logoWidth + 14, f.logo + 14);
    ctx.fill();
  }
  ctx.drawImage(logo, P, P, logoWidth, f.logo);
  ctx.textBaseline = 'middle';
  ctx.fillStyle = t.ink;
  ctx.font = `500 ${f.brand}px ${sans}`;
  ctx.fillText('Zaka Noor', P + logoWidth + 18, P + f.logo / 2 + 1);
  ctx.textAlign = 'right';
  ctx.fillStyle = t.muted;
  ctx.font = `400 ${f.brand}px ${serif}`;
  ctx.fillText('Philosophy & Craft', W - P, P + f.logo / 2 + 1);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  // The foot, from the bottom up: the site, the note's title, a short rule.
  const siteBaseline = H - P;
  ctx.font = `400 ${f.title}px ${sans}`;
  const titleLeading = f.title * (isDense(title) ? 1.5 : 1.32);
  const measureTitle = (text) => ctx.measureText(text).width;
  let titleLines = wrap(title, { lang, width: W - P * 2, measure: measureTitle });
  if (titleLines.length > 2) {
    // Two lines at most: the second ends in an ellipsis where it runs out of room.
    let rest = Array.from(titleLines.slice(1).join(isDense(title) ? '' : ' '));
    while (rest.length > 1 && measureTitle(`${rest.join('')}…`) > W - P * 2) rest.pop();
    titleLines = [titleLines[0], `${rest.join('').replace(/[\s,.;:、，。]+$/, '')}…`];
  }
  const titleTop = siteBaseline - f.site - 22 - (titleLines.length - 1) * titleLeading;
  const ruleY = titleTop - f.title - 20;

  // The quote: as large as it fits between the top line and the rule.
  const top = P + f.logo + f.gap;
  const markSpace = f.mark * 0.42;
  const leading = isDense(quote) ? 1.6 : 1.26;
  const boxHeight = ruleY - (format === 'square' ? 56 : 34) - top - markSpace;
  ctx.font = `400 ${f.sizes[0]}px ${serif}`;
  const fitted = fitQuote(quote, {
    lang, width: W - P * 2, height: boxHeight, sizes: f.sizes, leading,
    measureAt: (size) => { ctx.font = `400 ${size}px ${serif}`; return (text) => ctx.measureText(text).width; },
  });
  const textHeight = fitted.lines.length * fitted.size * leading;
  const lift = Math.max(0, (boxHeight - textHeight) / 2) * 0.6;
  const markTop = top + lift;

  ctx.fillStyle = t.faint;
  ctx.font = `400 ${f.mark}px ${serif}`;
  ctx.fillText('“', P - f.mark * 0.05, markTop + f.mark * 0.72);

  ctx.fillStyle = t.ink;
  ctx.font = `400 ${fitted.size}px ${serif}`;
  fitted.lines.forEach((line, index) => {
    ctx.fillText(line, P, markTop + markSpace + fitted.size * 0.92 + index * fitted.size * leading);
  });

  ctx.fillStyle = t.ink;
  ctx.fillRect(P, ruleY, 56, 2);
  ctx.fillStyle = t.muted;
  ctx.font = `400 ${f.title}px ${sans}`;
  titleLines.forEach((line, index) => ctx.fillText(line, P, titleTop + index * titleLeading));
  ctx.font = `400 ${f.site}px ${mono}`;
  ctx.fillText(site, P, siteBaseline);

  return { cut: fitted.cut };
}

const toBlob = (canvas) => new Promise((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('No picture'))), 'image/png'));

// ---------- The dialog ----------

const CLOSE = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"/></svg>';
let dialog;
let state;

function build(ui) {
  dialog = document.createElement('dialog');
  dialog.className = 'quote-dialog';
  dialog.setAttribute('aria-labelledby', 'qd-title');
  const option = (name, value, label) => `<label><input type="radio" name="qd-${name}" value="${value}"><span>${escapeHtml(label)}</span></label>`;
  dialog.innerHTML = '<div class="qd-body">'
    + `<div class="qd-head"><h2 id="qd-title" tabindex="-1">${escapeHtml(ui.quoteTitle)}</h2><button class="qd-close" type="button" aria-label="${escapeHtml(ui.quoteClose)}">${CLOSE}</button></div>`
    + '<div class="qd-preview"><canvas role="img"></canvas></div>'
    + `<p class="qd-cut" hidden>${escapeHtml(ui.quoteCut)}</p>`
    + '<div class="qd-options">'
    + `<fieldset class="qd-seg"><legend>${escapeHtml(ui.quoteFormat)}</legend>${option('format', 'square', ui.quoteSquare)}${option('format', 'wide', ui.quoteWide)}</fieldset>`
    + `<fieldset class="qd-seg"><legend>${escapeHtml(ui.quoteTheme)}</legend>${option('theme', 'light', ui.quoteLight)}${option('theme', 'dark', ui.quoteDark)}</fieldset>`
    + '</div>'
    + '<div class="qd-actions">'
    + `<button type="button" data-act="share" hidden>${escapeHtml(ui.quoteShare)}</button>`
    + `<button type="button" data-act="download">${escapeHtml(ui.quoteDownload)}</button>`
    + `<button type="button" data-act="copy-image" hidden>${escapeHtml(ui.quoteCopyImage)}</button>`
    + `<button type="button" data-act="copy-link">${escapeHtml(ui.quoteLink)}</button>`
    + '</div>'
    + `<p class="qd-post"><span>${escapeHtml(ui.quotePost)}</span><a data-post="x" target="_blank" rel="noreferrer">X</a><a data-post="threads" target="_blank" rel="noreferrer">Threads</a><a data-post="linkedin" target="_blank" rel="noreferrer">LinkedIn</a></p>`
    + '<p class="qd-status" role="status" aria-live="polite"></p>'
    + '</div>';
  document.body.append(dialog);

  // Sharing a file needs the Web Share API with files; copying a picture needs ClipboardItem.
  const probe = typeof File === 'function' ? new File([''], 'quote.png', { type: 'image/png' }) : null;
  const canShare = Boolean(probe && navigator.canShare?.({ files: [probe] }));
  const canCopy = Boolean(window.ClipboardItem && navigator.clipboard?.write);
  dialog.querySelector('[data-act="share"]').hidden = !canShare;
  dialog.querySelector('[data-act="copy-image"]').hidden = !canCopy;
  dialog.querySelector(canShare ? '[data-act="share"]' : '[data-act="download"]').classList.add('qd-primary');

  dialog.querySelector('.qd-close').addEventListener('click', () => dialog.close());
  // A click on the dimmed page around the dialog closes it.
  dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('change', (event) => {
    if (event.target.name === 'qd-format') state.format = event.target.value;
    if (event.target.name === 'qd-theme') state.theme = event.target.value;
    render();
  });
  dialog.querySelector('.qd-actions').addEventListener('click', (event) => {
    const act = event.target.closest('button')?.dataset.act;
    if (act) actions[act]?.();
  });
}

const say = (text) => {
  const status = dialog.querySelector('.qd-status');
  status.textContent = text;
  window.clearTimeout(say.timer);
  say.timer = window.setTimeout(() => { status.textContent = ''; }, 2400);
};

async function render() {
  const canvas = dialog.querySelector('canvas');
  const { cut } = await drawCard(canvas, state);
  dialog.querySelector('.qd-cut').hidden = !(cut || state.cut);
  // Made now, so that Share and Copy run inside the click that asks for them (Safari needs that).
  state.blob = toBlob(canvas);
  await state.blob;
}

const fileName = () => `zaka-noor-quote-${state.slug}.png`;

const actions = {
  async share() {
    try {
      const blob = await state.blob;
      await navigator.share({ files: [new File([blob], fileName(), { type: 'image/png' })], title: state.title, text: `${state.shareText}\n${state.link}` });
    } catch (error) {
      if (error?.name !== 'AbortError') say(state.ui.quoteFailed);
    }
  },
  async download() {
    const url = URL.createObjectURL(await state.blob);
    const link = Object.assign(document.createElement('a'), { href: url, download: fileName() });
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 4000);
  },
  async 'copy-image'() {
    try {
      await navigator.clipboard.write([new window.ClipboardItem({ 'image/png': state.blob })]);
      say(state.ui.quoteCopied);
    } catch {
      say(state.ui.quoteFailed);
    }
  },
  async 'copy-link'() {
    say((await state.copy(state.link)) ? state.ui.quoteCopied : state.ui.quoteFailed);
  },
};

// quote: the selected words (cut: already shortened); notes: the language's notes (render.js);
// link: the link to the quote; copy(text): copies text.
export async function openQuoteDialog({ quote, cut = false, slug, notes, link, copy }) {
  const { ui } = notes;
  if (!dialog) build(ui);
  const dense = isDense(quote);
  const shareText = ui.quoteText.replace('{quote}', shorten(quote, dense ? 90 : 180));
  state = {
    quote, cut, slug, link, copy, ui, shareText,
    lang: notes.lang,
    title: notes.title(slug),
    site: `zakacoding.dev${notes.path(INDEX)}`.replace(/\/$/, ''),
    format: state?.format ?? 'square',
    theme: document.documentElement.dataset.shift === 'night' ? 'dark' : 'light',
  };
  dialog.querySelector(`input[name="qd-format"][value="${state.format}"]`).checked = true;
  dialog.querySelector(`input[name="qd-theme"][value="${state.theme}"]`).checked = true;
  dialog.querySelector('canvas').setAttribute('aria-label', `${ui.quoteText.replace('{quote}', quote)} · ${state.title}`);
  dialog.querySelector('.qd-status').textContent = '';
  const encoded = encodeURIComponent;
  dialog.querySelector('[data-post="x"]').href = `https://x.com/intent/post?text=${encoded(shareText)}&url=${encoded(link)}`;
  dialog.querySelector('[data-post="threads"]').href = `https://www.threads.net/intent/post?text=${encoded(`${shareText}\n${link}`)}`;
  dialog.querySelector('[data-post="linkedin"]').href = `https://www.linkedin.com/sharing/share-offsite/?url=${encoded(link)}`;
  if (!dialog.open) {
    dialog.showModal();
    // Start at the heading, not on the close button.
    dialog.querySelector('#qd-title').focus();
  }
  await render();
}
