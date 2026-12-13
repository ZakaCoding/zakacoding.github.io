// The home page's words that the build also needs (scripts/build-project-pages.mjs
// writes them into the static HTML for crawlers), kept free of image imports so
// Node can read them. Every fact comes from /mnt/c/www/zaka/profile-texts.md or GitHub.

export const LINKS = {
  cv: '/cv/Zaka-Noor-CV.pdf',
  email: 'mailto:hello@zakacoding.dev',
  github: 'https://github.com/ZakaCoding',
  linkedin: 'https://www.linkedin.com/in/zakanoor',
  portfolio: '/portfolio/',
  playground: '/portfolio/#/playground',
  work: '/portfolio/#/archive',
};

// The page talks about Zaka in the third person; only the memoji speaks as "I".
export const STATEMENT = {
  lead: 'Zaka is a software engineer in Jakarta.',
  day: 'By day he leads an engineering team of eleven and stays hands-on in the code.',
  night: 'At night he builds his own tools under the name ZakaCoding.',
};

export const PROJECTS = [
  { id: 'design-studio', name: 'Design Studio', href: 'https://design.zakacoding.dev', external: true,
    meta: 'design.zakacoding.dev · public since Nov 2026',
    line: 'Built a hosted design platform on the open-source Penpot engine, with an MCP server, so people can bring their own AI tools onto the canvas.' },
  { id: 'craft', name: 'Craft', href: '/work/craft/',
    meta: 'Inside Design Studio · Cloudflare Workers AI',
    line: 'Built an AI design agent that proposes each change before it edits, so the designer keeps the final say.' },
  { id: 'owa', name: 'OwA', href: '/work/owa/',
    meta: 'Open source · on PyPI',
    line: "Released a local-first coding agent for Ollama, so the model and the code never leave the developer's machine." },
  { id: 'open-cmap', name: 'Open CMAP', href: '/work/open-cmap/',
    meta: 'Open source · final project',
    line: 'Built concept mapping for learners and teachers, so a teacher can see how a student connects ideas.' },
  // Internal portal behind Cloudflare Access: shown, not linked.
  { id: 'ckl-developers', name: 'CKL Developers', href: null,
    meta: 'Internal · Next.js 16',
    line: "Built his team's internal portal, so a new engineer can find every system, its status and its docs on day one." },
];
