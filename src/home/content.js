// Every fact here comes from /mnt/c/www/zaka/profile-texts.md or GitHub.
import kouros from '../assets/image/greek/kouros-head.webp';
import horse from '../assets/image/greek/bronze-horse.webp';
import hydria from '../assets/image/greek/hydria.webp';
import youth from '../assets/image/greek/youth-head.webp';
import lekythos from '../assets/image/greek/lekythos.webp';
import memojiPoster from '../assets/image/memoji-poster.webp';
import robot from '../assets/image/local-ai-robot.webp';

export const LINKS = {
  cv: '/cv/Zaka-Noor-CV.pdf',
  email: 'mailto:hello@zakacoding.dev',
  github: 'https://github.com/ZakaCoding',
  linkedin: 'https://www.linkedin.com/in/zakanoor',
  portfolio: '/portfolio/',
  playground: '/portfolio/#/playground',
  work: '/portfolio/#/archive',
};

export const STATEMENT = {
  lead: "I'm Zaka, a software engineer in Jakarta.",
  day: 'By day I lead an engineering team.',
  night: 'At night I build my own tools under the name ZakaCoding.',
};

// Click the memoji: each click gets the next line; the fifth points at the email.
export const BUBBLE = {
  day: ['Hi. You caught me on the day shift.', "Yes, that's really me.", "I don't do much else, to be fair.", 'Okay, you win. One more.', "The email's right below me. Go on."],
  night: ['Still up? Same.', "Yes, that's really me.", "I don't do much else, to be fair.", 'Okay, you win. One more.', "The email's right below me. Go on."],
};

// Under the statement: why the page is light or dark right now.
export const SHIFT_NOTE = {
  day: 'This page keeps Jakarta hours. Come back after six and it switches to the night shift.',
  night: "This page keeps Jakarta hours, which is why it's dark in here. It switches back at six.",
};

export const FACTS = [
  { value: '2018', label: 'started informatics in Malang' },
  { value: '2021', label: 'first paid work as a developer' },
  { value: '11', label: 'people on the team I lead' },
  { value: '3', label: 'tools I build after hours' },
];

// `logo` stays empty until the owner sends each project's mark.
export const PROJECTS = [
  { id: 'design-studio', name: 'Design Studio', initial: 'DS', logo: null, href: 'https://design.zakacoding.dev', external: true,
    meta: 'design.zakacoding.dev · public since Nov 2026',
    line: 'A hosted design platform on the open-source Penpot engine, with an MCP server so your own AI tools can work on the canvas.' },
  { id: 'craft', name: 'Craft', initial: 'C', logo: null, href: '/work/craft/',
    meta: 'Inside Design Studio · Cloudflare Workers AI',
    line: 'An AI design agent that proposes each change first and edits only after you approve. New designs arrive as native, editable layers.' },
  { id: 'owa', name: 'OwA', initial: 'O', logo: null, href: '/work/owa/',
    meta: 'Open source · on PyPI',
    line: 'A local-first coding agent built around Ollama. No cloud, no telemetry, no API keys: the model and your code stay on your machine.' },
  { id: 'open-cmap', name: 'Open CMAP', initial: 'OC', logo: null, href: '/work/open-cmap/',
    meta: 'Open source · final project',
    line: 'Concept mapping for learners and teachers, with assessment of student maps. Laravel and GoJS, live at open-cmap.fly.dev.' },
  // Internal portal behind Cloudflare Access: shown, not linked.
  { id: 'ckl-developers', name: 'CKL Developers', initial: 'CD', logo: null, href: null,
    meta: 'Internal · Next.js 16',
    line: "My team's portal for 17 internal systems: live health, docs and releases. Built so a new teammate finds their way on day one." },
];

export const STACK = [
  { label: 'Daily', tools: [['laravel', 'Laravel'], ['php', 'PHP'], ['postgres', 'PostgreSQL'], ['nextjs', 'Next.js', 'ink'], ['typescript', 'TypeScript']] },
  { label: 'Often', tools: [['docker', 'Docker'], ['aws', 'AWS'], ['redis', 'Redis'], ['prometheus', 'Prometheus'], ['grafana', 'Grafana']] },
  { label: 'With my team', tools: [['flutter', 'Flutter']] },
  { label: 'After hours', tools: [['python', 'Python'], ['ollama', 'Ollama', 'ink'], ['penpot', 'Penpot', 'ink'], ['cloudflare', 'Cloudflare Workers AI']] },
];

// Stand-ins until the owner's own photos arrive: Met Open Access (CC0) objects
// from the Playground zine, plus two pictures from the portfolio.
// x, y, w are on the 932 px wrap; h keeps each frame's own shape.
export const GALLERY = [
  { src: kouros, alt: 'Marble head of a smiling kouros', x: 0, y: 44, w: 150, h: 190 },
  { src: horse, alt: 'Greek bronze horse figurine', x: 170, y: 0, w: 210, h: 140, fit: 'contain' },
  { src: hydria, alt: 'Greek hydria water jar', x: 198, y: 168, w: 124, h: 152, fit: 'contain' },
  { src: memojiPoster, alt: 'Zaka as a memoji at his desk', x: 350, y: 88, w: 170, h: 228 },
  { src: lekythos, alt: 'Greek lekythos oil flask', x: 552, y: 12, w: 150, h: 150, fit: 'contain' },
  { src: robot, alt: 'A small robot running a local AI model', x: 540, y: 188, w: 222, h: 140 },
  { src: youth, alt: 'Marble head of a youth', x: 782, y: 68, w: 150, h: 200 },
];
