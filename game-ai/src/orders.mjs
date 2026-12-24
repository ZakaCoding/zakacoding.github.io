// What the AI sees and what it may answer. The browser sends numbers only, so
// no player text ever reaches the model, and anything the model says that is
// not a known order is dropped.

export const GHOSTS = ['bug', 'deadline', 'creep'];
const ROWS = 7;
const MAX_WEEKS = 54;
const REGIONS = 9;
const MAX_POWER = 6;
const HEADINGS = ['up', 'right', 'down', 'left'];
const MAX_SAY = 64;

const whole = (value, max) => Number.isInteger(value) && value >= 0 && value <= max;
const spot = (value, weeks) => Array.isArray(value) && value.length === 2 && whole(value[0], weeks - 1) && whole(value[1], ROWS - 1);

// Returns a clean copy of the board, or null when anything is off.
export function readBoard(input) {
  if (!input || typeof input !== 'object') return null;
  const { weeks, player, heading, ghosts, food, power, lives, scared } = input;
  if (!whole(weeks, MAX_WEEKS) || weeks < 10 || !spot(player, weeks) || !whole(heading, 3) || !whole(lives, 3)) return null;
  if (!ghosts || typeof ghosts !== 'object' || !GHOSTS.every((id) => spot(ghosts[id], weeks))) return null;
  if (!Array.isArray(food) || food.length !== REGIONS || !food.every((count) => whole(count, MAX_WEEKS * ROWS))) return null;
  if (!Array.isArray(power) || power.length > MAX_POWER || !power.every((cell) => spot(cell, weeks))) return null;
  return {
    weeks, player: [...player], heading, lives, scared: scared === true,
    ghosts: Object.fromEntries(GHOSTS.map((id) => [id, [...ghosts[id]]])),
    food: [...food], power: power.map((cell) => [...cell]),
  };
}

const SYSTEM = `You are Zaka's AI, from the personal site of software engineer Zaka Noor. A visitor is eating Zaka's year of GitHub contributions in a maze game, and you now command the three ghosts. The contributions are Zaka's, not the visitor's. Beat the visitor.

The board is a grid: column 0 (a year ago) to the last column (this week), row 0 (top) to row 6 (bottom). The visitor is a little faster than the ghosts, so chasing with all three fails: trap them from two sides, wait ahead of them, and guard the food they still need.

Give each ghost one order:
- chase: run straight at the visitor
- ahead: aim for where the visitor is heading
- guard COLUMN ROW: go to that square and hold the area around it

Answer with exactly four lines and nothing else:
bug: <order>
deadline: <order>
creep: <order>
say: <the taunt you are asked for, at most 8 words>

The taunt is spoken to the visitor by a calm, witty rival: light, concrete, plain everyday words, never solemn or poetic. Say only what the given fact says and add no numbers of your own. The sample shows the tone; do not copy it. Never open with "You", "Your" or "Those". No emoji, no insults, no quotes, no coordinates.`;

const NAMES = { bug: 'the bug', deadline: 'the deadline', creep: 'scope creep' };
const SHAPES = ['a dry remark', 'a question', 'a warning', 'a mock compliment', 'a piece of bad advice'];

// True things about this board that a taunt can be about, most pressing first,
// each with a sample of the tone.
export function moments(board) {
  const [column, row] = board.player;
  const list = [];
  const add = (fact, sample) => list.push({ fact, sample });
  const left = board.food.reduce((sum, count) => sum + count, 0);
  const steps = (id) => Math.abs(board.ghosts[id][0] - column) + Math.abs(board.ghosts[id][1] - row);
  const nearest = GHOSTS.reduce((best, id) => (steps(id) < steps(best) ? id : best));
  if (board.scared) add('for a few seconds the visitor can eat your ghosts, then they hunt again', 'Enjoy it. They come back.');
  if (board.lives === 1) add('the visitor has one life left', 'Last life. Spend it somewhere nice.');
  if (!board.scared && steps(nearest) <= 5) add(`${NAMES[nearest]}, one of your ghosts, is right next to the visitor`, `Say hello to ${NAMES[nearest]}.`);
  if (left <= 15) add(`the visitor still has to eat ${left} days to win`, 'So close. That is when people slip.');
  if (GHOSTS.some((id) => board.ghosts[id][0] < column) && GHOSTS.some((id) => board.ghosts[id][0] > column)) add('your ghosts are coming from the left and from the right', 'Left or right? Both are taken.');
  if (!board.power.length) add('the visitor has used up every big square, so nothing can scare your ghosts any more', 'No more big squares. Pity.');
  const richest = (board.food.indexOf(Math.max(...board.food)) + 0.5) * (board.weeks / REGIONS);
  if (Math.abs(richest - column) > board.weeks / 3) add('most of the days the visitor still needs are on the far side of the board', 'Dinner is on the other side. Good luck.');
  const months = Math.round(((board.weeks - 1 - column) * 12) / 52);
  const when = months ? `about ${months} month${months === 1 ? '' : 's'} ago` : 'this month';
  add(`the days around the visitor are work Zaka did ${when}`, 'Zaka worked late for that one, you know.');
  return list;
}

export function toPrompt(board, saidBefore = [], turn = 0) {
  const [column, row] = board.player;
  const distance = ([x, y]) => Math.abs(x - column) + Math.abs(y - row);
  const side = ([x]) => (x < column ? 'left' : x > column ? 'right' : 'same column');
  const size = board.weeks / REGIONS;
  const food = board.food
    .map((count, index) => (count ? `columns ${Math.round(index * size)}-${Math.round((index + 1) * size) - 1}: ${count}` : ''))
    .filter(Boolean).join('; ');
  const lines = [
    `Last column: ${board.weeks - 1}.`,
    `Visitor: column ${column}, row ${row}, heading ${HEADINGS[board.heading]}, lives left ${board.lives}.`,
    ...GHOSTS.map((id) => `${id}: column ${board.ghosts[id][0]}, row ${board.ghosts[id][1]} (${distance(board.ghosts[id])} steps away, ${side(board.ghosts[id])}).`),
    `Food left: ${food || 'almost none'}.`,
    board.power.length ? `Power squares that scare you: ${board.power.map(([x, y]) => `column ${x} row ${y}`).join('; ')}.` : 'No power squares left.',
  ];
  if (board.scared) lines.push('Your ghosts are scared right now.');
  const about = moments(board);
  const { fact, sample } = about[turn % about.length];
  lines.push(`The taunt this time: ${SHAPES[turn % SHAPES.length]}. Fact: ${fact}. Sample: ${sample}`);
  if (saidBefore.length) lines.push(`Taunts you already used; start differently and use other words: ${saidBefore.join(' | ')}`);
  return [{ role: 'system', content: SYSTEM }, { role: 'user', content: lines.join('\n') }];
}

const readOrder = (text, weeks) => {
  const guard = text.match(/guard\D*(\d{1,2})\D+(\d)\b/i);
  if (guard) {
    const at = [Number(guard[1]), Number(guard[2])];
    return spot(at, weeks) ? { move: 'guard', at } : null;
  }
  if (/\bahead\b/i.test(text)) return { move: 'ahead' };
  if (/\bchase\b/i.test(text)) return { move: 'chase' };
  return null;
};

// A line of plain words, or nothing: no links, no markup, no long speeches.
export const cleanSay = (text) => {
  const say = text.replace(/["“”*_`]/g, '').replace(/\s+/g, ' ').trim();
  if (!say || say.length > MAX_SAY || /[<>{}[\]\\]|https?:|www\./i.test(say)) return '';
  return say[0].toUpperCase() + say.slice(1) + (/[.!?…]$/.test(say) ? '' : '.');
};

// Lenient about layout, strict about content. Null when no ghost got an order.
export function readOrders(text, weeks) {
  const orders = {};
  let say = '';
  for (const line of String(text).split('\n')) {
    const match = line.match(/^\W*(bug|deadline|creep|scope creep|say)\W*:\s*(.+)$/i);
    if (!match) continue;
    const key = match[1].toLowerCase().replace('scope ', '');
    if (key === 'say') say = cleanSay(match[2]);
    else {
      const order = readOrder(match[2], weeks);
      if (order) orders[key] = order;
    }
  }
  return Object.keys(orders).length ? { orders, say } : null;
}
