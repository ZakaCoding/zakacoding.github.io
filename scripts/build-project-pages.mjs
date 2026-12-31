import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { projects } from '../src/lib/projects.js';
import { LINKS, PROJECTS as HOME_PROJECTS, STATEMENT } from '../src/home/copy.js';
import { renderOwaStory } from './owa-story.mjs';
import { renderCraftStory } from './craft-story.mjs';
import { buildNotesPages } from './notes-pages.mjs';
import { ROOM as NOTES_ROOM } from '../src/notes/catalog.js';

const origin = 'https://zakacoding.dev';
const escape = (value) => String(value).replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]));
const visual = (project) => project.visual === 'logistics'
  ? '<figure class="project-visual ecosystem"><span>OMS</span><span>WMS</span><strong>DiGILOG<small>Shared operational context</small></strong><span>TMS</span><span>FMS</span><span>VMS</span><figcaption>Scope diagram · five connected product areas</figcaption></figure>'
  : project.visual === 'owa'
    ? '<figure class="project-visual terminal"><div>owa — workspace</div><pre>$ owa\n\n› explain this deployment flow\n\nReading the relevant code before answering…</pre><figcaption>Illustrative workflow · explore the source for current behavior</figcaption></figure>'
    : '<figure class="project-visual concept"><span>Central idea</span><div>↙ &nbsp; connects to &nbsp; ↘</div><span>Concept</span><span>Relationship</span><figcaption>Concept map illustration · explore the live canvas below</figcaption></figure>';
const shell = (title, description, path, body) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(title)} | ${path.includes('logistics') ? 'Yes it is a lot of boxes' : 'One more idea and then I sleep'}</title><meta name="description" content="${escape(description)}"><link rel="canonical" href="${origin}${path}"><meta property="og:type" content="website"><meta property="og:title" content="${escape(title)} · Zaka Noor"><meta property="og:description" content="${escape(description)}"><meta property="og:url" content="${origin}${path}"><meta property="og:image" content="${origin}/social-preview.png"><meta name="twitter:card" content="summary_large_image"><link rel="icon" href="/logo/favicon.png"><link rel="stylesheet" href="/work.css"></head><body><a class="skip-link" href="#main">Skip to content</a><header><a class="brand" href="/">ZakaCoding</a><nav aria-label="Main navigation"><a href="/portfolio/#/archive">Work</a><a href="/portfolio/#/playground">Playground</a><a href="mailto:hello@zakacoding.dev">Contact</a></nav></header><main id="main">${body}<section class="contact"><p>Have a related problem?</p><h2>Let’s talk about it.</h2><a class="button" href="/portfolio/#/playground?chat=1">Start a conversation ↗</a><a href="mailto:hello@zakacoding.dev">hello@zakacoding.dev</a></section></main><footer>Zaka Noor · Indonesia · GMT+7 <a href="/">Back home ↑</a><small class="footer-legal">© 2021–${new Date().getFullYear()} Zaka M. Noor. ZakaCoding™ and the Za&lt;/ logo are trademarks of Zaka M. Noor.</small></footer></body></html>`;

await mkdir('dist/work', { recursive: true });
for (const project of projects) {
  const path = `/work/${project.slug}/`;
  if (project.slug === 'craft') {
    await mkdir(`dist${path}`, { recursive: true });
    await writeFile(`dist${path}index.html`, renderCraftStory());
    continue;
  }
  if (project.slug === 'owa') {
    await mkdir(`dist${path}`, { recursive: true });
    await writeFile(`dist${path}index.html`, renderOwaStory());
    continue;
  }
  const body = `<a class="back" href="/portfolio/#/archive">← Selected work</a><p class="eyebrow">${escape(project.category)}</p><h1>${escape(project.name)}</h1><p class="lede">${escape(project.summary)}</p><p class="role">${escape(project.role)}</p><ul class="tags">${project.technologies.map((tag) => `<li>${escape(tag)}</li>`).join('')}</ul>${visual(project)}<section><p class="eyebrow">01 / The problem</p><h2>What needed to be clearer</h2><p>${escape(project.problem)}</p></section><section><p class="eyebrow">02 / The approach</p><h2>How I approached it</h2><p>${escape(project.approach)}</p><div class="decisions">${project.decisions.map(([title, copy]) => `<article><h3>${escape(title)}</h3><p>${escape(copy)}</p></article>`).join('')}</div></section><section><p class="eyebrow">03 / The result</p><h2>What you can explore</h2><p>${escape(project.outcome)}</p><div class="links">${project.links.map(([label, url]) => `<a class="button" href="${escape(url)}">${escape(label)} ↗</a>`).join('')}</div></section>`;
  await mkdir(`dist${path}`, { recursive: true });
  await writeFile(`dist${path}index.html`, shell(project.name, project.summary, path, body));
}
await writeFile('dist/work/index.html', `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="refresh" content="0;url=/portfolio/#/archive"><title>Work | It worked on my machine</title><link rel="canonical" href="${origin}/portfolio/#/archive"></head><body><p><a href="/portfolio/#/archive">Open the work board</a></p></body></html>`);
// Philosophy & Craft: a static page per note (scripts/notes-pages.mjs).
const notesPages = await buildNotesPages();
const urls = ['/', '/portfolio/', '/work/', ...projects.map((project) => `/work/${project.slug}/`), ...notesPages.paths];
await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map((path) => `<url><loc>${origin}${path}</loc></url>`).join('')}</urlset>`);
await writeFile('dist/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`);
// The homepage is a client-rendered app, so crawlers that do not run
// JavaScript (most AI crawlers) saw an empty <div id="root">. Put a static,
// readable summary inside it; React replaces it when the app mounts. The words
// come from the page's own copy (src/home/copy.js): third person, like the page.
const description = `${STATEMENT.lead} ${STATEMENT.day} ${STATEMENT.night}`;
const absolute = (href) => (href.startsWith('/') ? `${origin}${href}` : href);
const homeProjects = HOME_PROJECTS.map((project) => `<li>${project.href ? `<a href="${escape(project.href)}">${escape(project.name)}</a>` : escape(project.name)}: ${escape(project.line)}</li>`).join('');
const notesList = notesPages.list.map((note) => `<li><a href="${note.path}">${escape(note.title)}</a>: ${escape(note.line)}</li>`).join('');
const workList = projects.map((project) => `<li><a href="/work/${project.slug}/">${escape(project.name)}</a>: ${escape(project.summary)}</li>`).join('');
const homeSummary = `<main id="prerender" style="max-width:44rem;margin:0 auto;padding:3rem 1.25rem;font-family:var(--font,system-ui,sans-serif);line-height:1.6;color:var(--ink,#111)"><h1>Zaka Noor, software engineer in Jakarta</h1><p>${escape(description)}</p><h2>ZakaCoding projects</h2><ul>${homeProjects}</ul><h2>Project stories</h2><ul>${workList}</ul><h2>${escape(NOTES_ROOM.title)}</h2><p>Working notes, written in Bahasa Indonesia (<a href="${NOTES_ROOM.path}">${NOTES_ROOM.path}</a>) and translated into English (<a href="${NOTES_ROOM.path}en/">${NOTES_ROOM.path}en/</a>), Japanese and Chinese.</p><ul>${notesList}</ul><p>Older work, from a logistics ERP to freelance projects, is in <a href="${LINKS.portfolio}">the portfolio</a>.</p><h2>Contact</h2><p>Email <a href="${LINKS.email}">hello@zakacoding.dev</a> or message him on <a href="${LINKS.linkedin}">LinkedIn</a>. <a href="${LINKS.cv}">His CV</a> fits on one page.</p></main>`;
const built = await readFile('dist/index.html', 'utf8');
if (!built.includes('<div id="root"></div>')) throw new Error('dist/index.html: empty root container not found');
await writeFile('dist/index.html', built.replace('<div id="root"></div>', `<div id="root">${homeSummary}</div>`));

const llms = [
  '# ZakaCoding — Zaka Noor',
  '',
  `> ${description}`,
  '',
  `Personal site of Zaka Noor (ZakaCoding), a software engineer in Jakarta (GMT+7). The full portfolio is at ${origin}${LINKS.portfolio}.`,
  '',
  '## ZakaCoding projects',
  '',
  ...HOME_PROJECTS.map((project) => `- ${project.href ? `[${project.name}](${absolute(project.href)})` : project.name}: ${project.line}`),
  '',
  '## Project stories',
  '',
  ...projects.map((project) => `- [${project.name}](${origin}/work/${project.slug}/): ${project.summary}`),
  '',
  `## ${NOTES_ROOM.title}`,
  '',
  `Working notes on how he thinks and makes things, written in Bahasa Indonesia (${origin}${NOTES_ROOM.path}) and translated into English (${origin}${NOTES_ROOM.path}en/), Japanese (${origin}${NOTES_ROOM.path}ja/) and Chinese (${origin}${NOTES_ROOM.path}zh/). In English:`,
  '',
  ...notesPages.list.map((note) => `- [${note.title}](${origin}${note.path}): ${note.line}`),
  '',
  '## Products',
  '',
  '- [Design Studio](https://design.zakacoding.dev/start): browser design workspace with AI agents (Craft). Its own guide for AI tools: https://design.zakacoding.dev/llms.txt',
  '',
  '## Contact',
  '',
  `- [Playground and conversation](${origin}${LINKS.playground})`,
  '- Email: hello@zakacoding.dev',
  `- LinkedIn: ${LINKS.linkedin}`,
  `- GitHub: ${LINKS.github}`,
  `- CV: ${origin}${LINKS.cv}`,
  '',
].join('\n');
await writeFile('dist/llms.txt', llms);

const template = await readFile('dist/index.html', 'utf8');
await writeFile('dist/404.html', template.replace('<title>', '<meta name="robots" content="noindex"><title>'));
console.log(`Generated ${projects.length} project stories, ${notesPages.paths.length} notes pages, work index, sitemap, llms.txt, homepage summary, and 404 page.`);
