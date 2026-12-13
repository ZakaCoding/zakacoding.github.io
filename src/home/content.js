// Every fact here comes from /mnt/c/www/zaka/profile-texts.md or GitHub.
import kouros from '../assets/image/greek/kouros-head.webp';
import horse from '../assets/image/greek/bronze-horse.webp';
import hydria from '../assets/image/greek/hydria.webp';
import youth from '../assets/image/greek/youth-head.webp';
import lekythos from '../assets/image/greek/lekythos.webp';
import memojiPoster from '../assets/image/memoji-poster.webp';
import robot from '../assets/image/local-ai-robot.webp';

// Text the build reads too lives in copy.js; the page imports it from here as before.
export { LINKS, PROJECTS, STATEMENT } from './copy.js';

// Click the memoji: each click gets the next line; the fifth gives the email.
export const BUBBLE = {
  day: ['Hi. You caught me on the day shift.', "Yes, that's really me.", "I don't do much else, to be fair.", 'Okay, you win. One more.', 'Fine. Write to hello@zakacoding.dev.'],
  night: ['Still up? Same.', "Yes, that's really me.", "I don't do much else, to be fair.", 'Okay, you win. One more.', 'Fine. Write to hello@zakacoding.dev.'],
};

// Under the statement: why the page is light or dark right now.
export const SHIFT_NOTE = {
  day: 'This page keeps Jakarta hours. Come back after six and it switches to the night shift.',
  night: "This page keeps Jakarta hours, which is why it's dark in here. It switches back at six.",
};

export const FACTS = [
  { value: '2018', label: 'started informatics in Malang' },
  { value: '2021', label: 'first paid work as a developer' },
  { value: '11', label: 'people on the team he leads' },
  { value: '3', label: 'tools he builds after hours' },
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
