// The rules of the game hidden in the GitHub graph. No DOM in here.
// A year of contributions is the maze: quiet days are walls, every day with
// work on it is food, and the score is the number of contributions eaten.

export const UP = 0;
export const RIGHT = 1;
export const DOWN = 2;
export const LEFT = 3;

const ROWS = 7;
const DX = [0, 1, 0, -1];
const DY = [-1, 0, 1, 0];
const opposite = (dir) => (dir + 2) % 4;

const POWER_STRETCHES = 6; // the busiest day in each stretch of the year is a power day
const PLAYER_SPEED = 6.6; // cells per second
const SCARED_SPEED = 3.2;
const SCARED_FOR = 6.5;
const BACK_AFTER = 3.5;
const TURN_MEMORY = 0.6; // how long an early turn is remembered
const CHASE_FOR = 12;
const REST_FOR = 4;
const TOUCH = 0.62;
const LEVEL_FROM = [0, 1 / 3, 2 / 3, 5 / 6]; // share of the days eaten when each level begins
const EXPERT = LEVEL_FROM.length;
const TAKEOVER = 1.6; // everyone holds still while Zaka's AI takes over
const ORDERS_LAST = 9; // without news from the AI the ghosts go back to their own rules
const REGIONS = 9; // how finely the AI hears where the food is

const GHOSTS = [
  { id: 'bug', wait: 0 },
  { id: 'deadline', wait: 1.5 },
  { id: 'creep', wait: 3 },
];

// Cells are numbered like the squares on the page: week * 7 + day. Only the
// last week can be short, so every number below `size` is a real day.
export function buildMaze(weeks) {
  const days = weeks.flat();
  const size = days.length;
  const cols = weeks.length;
  const open = days.map(([count]) => count > 0);

  const step = (cell, dir) => {
    const x = Math.floor(cell / ROWS) + DX[dir];
    const y = (cell % ROWS) + DY[dir];
    if (x < 0 || y < 0 || x >= cols || y >= ROWS) return -1;
    const next = x * ROWS + y;
    return next < size ? next : -1;
  };
  const around = (cell) => [UP, RIGHT, DOWN, LEFT].map((dir) => step(cell, dir)).filter((next) => next >= 0);
  const exits = (cell) => around(cell).filter((next) => open[next]);

  const reach = (from) => {
    const seen = new Set([from]);
    for (const cell of seen) exits(cell).forEach((next) => seen.add(next));
    return seen;
  };
  // The shortest way through walls from `sources` to a cell that `isGoal` accepts.
  const dig = (sources, isGoal, isBlocked = () => false) => {
    const cameFrom = new Map([...sources].map((cell) => [cell, -1]));
    for (const [cell] of cameFrom) {
      for (const next of around(cell)) {
        if (cameFrom.has(next) || isBlocked(next)) continue;
        cameFrom.set(next, cell);
        if (!isGoal(next)) continue;
        for (let back = next; back !== -1; back = cameFrom.get(back)) open[back] = true;
        return true;
      }
    }
    return false;
  };

  // Every day has to be reachable, so walls open between separate islands.
  const first = open.indexOf(true);
  if (first >= 0) {
    for (;;) {
      const island = reach(first);
      if (!open.some((isOpen, cell) => isOpen && !island.has(cell))) break;
      dig(island, (cell) => open[cell] && !island.has(cell));
    }
    // A dead end is a trap with a ghost behind you: give each one a second way out.
    for (let cell = 0; cell < size; cell += 1) {
      if (!open[cell]) continue;
      const [only, second] = exits(cell);
      if (second === undefined) dig([cell], (next) => open[next], (next) => next === only);
    }
  }

  const food = days.map(([count]) => count);
  const power = new Set();
  for (let part = 0; part < POWER_STRETCHES; part += 1) {
    const from = Math.floor((part * cols) / POWER_STRETCHES) * ROWS;
    const to = Math.min(Math.floor(((part + 1) * cols) / POWER_STRETCHES) * ROWS, size);
    let best = -1;
    for (let cell = from; cell < to; cell += 1) if (food[cell] > 0 && (best < 0 || food[cell] > food[best])) best = cell;
    if (best >= 0) power.add(best);
  }

  // The open cell closest to a spot, for starting places.
  const near = (x, y) => {
    let best = first;
    let bestDistance = Infinity;
    open.forEach((isOpen, cell) => {
      const distance = Math.hypot(Math.floor(cell / ROWS) - x, (cell % ROWS) - y);
      if (isOpen && distance < bestDistance) { best = cell; bestDistance = distance; }
    });
    return best;
  };

  return { cols, size, open, food, power, step, near };
}

export function createGame(weeks, random = Math.random) {
  const maze = buildMaze(weeks);
  const { cols, open, step, near } = maze;
  const food = [...maze.food];
  const total = food.reduce((sum, count) => sum + count, 0);
  const meals = food.filter((count) => count > 0).length;
  const last = cols - 2; // the current week may only have a day or two

  const homes = {
    player: near((cols - 1) / 2, 3),
    bug: near(last, 1),
    deadline: near(0, 3),
    creep: near(last, 5),
  };
  const corners = { bug: [last, 0], deadline: [0, 0], creep: [cols / 2, ROWS - 1] };

  const place = (cell) => ({ x: Math.floor(cell / ROWS), y: cell % ROWS, dir: null, part: 0 });
  const player = { ...place(homes.player), facing: RIGHT, want: null, wantFor: 0 };
  const ghosts = GHOSTS.map(({ id, wait }) => ({ id, ...place(homes[id]), wait, scared: false, away: false }));
  const game = { phase: 'ready', score: 0, total, lives: 3, level: 1, seconds: 0, scaredFor: 0, by: null, left: meals, maze, player, ghosts };

  let clock = 0;
  let events = [];
  let hold = 0;
  let orders = null; // { bug: { move, at? }, ... } from the AI
  let ordersFor = 0;

  const cellOf = (actor) => actor.x * ROWS + actor.y;
  const canGo = (actor, dir) => {
    const next = step(cellOf(actor), dir);
    return next >= 0 && open[next];
  };
  const position = (actor) => (actor.dir === null
    ? [actor.x, actor.y]
    : [actor.x + DX[actor.dir] * actor.part, actor.y + DY[actor.dir] * actor.part]);
  const turnBack = (actor) => {
    if (actor.dir === null || actor.part === 0) return;
    actor.x += DX[actor.dir];
    actor.y += DY[actor.dir];
    actor.part = 1 - actor.part;
    actor.dir = opposite(actor.dir);
  };

  const move = (actor, distance, onArrive) => {
    let rest = distance;
    while (rest > 0 && actor.dir !== null) {
      const need = 1 - actor.part;
      if (rest < need) { actor.part += rest; return; }
      rest -= need;
      actor.x += DX[actor.dir];
      actor.y += DY[actor.dir];
      actor.part = 0;
      onArrive(actor);
    }
  };

  const eat = () => {
    const cell = cellOf(player);
    if (!food[cell]) return;
    game.score += food[cell];
    game.left -= 1;
    food[cell] = 0;
    events.push({ type: 'eat', cell });
    if (maze.power.has(cell)) {
      game.scaredFor = game.level === EXPERT ? SCARED_FOR / 2 : SCARED_FOR;
      ghosts.forEach((ghost) => {
        if (ghost.away) return;
        ghost.scared = true;
        turnBack(ghost);
      });
      events.push({ type: 'power' });
    }
    if (game.left === 0) game.phase = 'won';
    const level = LEVEL_FROM.filter((share) => meals - game.left >= share * meals).length;
    if (level > game.level && game.phase === 'running') {
      game.level = level;
      events.push({ type: 'level', level });
    }
  };

  const choose = () => {
    if (player.want !== null && canGo(player, player.want)) {
      player.dir = player.want;
      player.want = null;
    } else if (player.dir !== null && !canGo(player, player.dir)) {
      player.dir = null;
    }
    if (player.dir !== null) player.facing = player.dir;
  };

  // Days left to eat in each stretch of the year.
  const foodLeft = () => {
    const regions = Array(REGIONS).fill(0);
    food.forEach((count, cell) => { if (count) regions[Math.floor((Math.floor(cell / ROWS) * REGIONS) / cols)] += 1; });
    return regions;
  };

  const target = (ghost) => {
    const [x, y] = position(player);
    const order = orders?.[ghost.id];
    if (order) {
      if (order.move === 'ahead') return [x + DX[player.facing] * 5, y + DY[player.facing] * 5];
      // A guard holds its square, and goes for anyone who comes close.
      if (order.move === 'guard' && Math.hypot(ghost.x - x, ghost.y - y) > 5) return order.at;
      return [x, y];
    }
    // Ghosts take breaks, but only on the first level.
    if (game.level === 1 && clock % (CHASE_FOR + REST_FOR) > CHASE_FOR) return corners[ghost.id];
    // The deadline waits a little further ahead than you would like.
    if (ghost.id === 'deadline') return [x + DX[player.facing] * 4, y + DY[player.facing] * 4];
    // From level 3 they work as a team: scope creep holds the food you still need.
    if (ghost.id === 'creep' && game.level >= 3) {
      if (Math.hypot(ghost.x - x, ghost.y - y) <= 5) return [x, y];
      const regions = foodLeft();
      return [((regions.indexOf(Math.max(...regions)) + 0.5) * cols) / REGIONS, (ROWS - 1) / 2];
    }
    // Scope creep loses interest up close, then comes back.
    if (ghost.id === 'creep' && Math.hypot(ghost.x - x, ghost.y - y) < 5) return corners.creep;
    return [x, y];
  };
  const steerGhost = (ghost) => {
    const ways = [UP, RIGHT, DOWN, LEFT].filter((dir) => canGo(ghost, dir));
    const onward = ghost.dir === null ? ways : ways.filter((dir) => dir !== opposite(ghost.dir));
    const options = onward.length ? onward : ways;
    if (!options.length) { ghost.dir = null; return; }
    if (ghost.scared) { ghost.dir = options[Math.floor(random() * options.length)]; return; }
    const [x, y] = target(ghost);
    const distance = (dir) => Math.hypot(ghost.x + DX[dir] - x, ghost.y + DY[dir] - y);
    ghost.dir = options.reduce((best, dir) => (distance(dir) < distance(best) ? dir : best));
  };
  const speedOf = (ghost) => {
    if (ghost.scared) return SCARED_SPEED;
    if (ghost.id === 'bug') return 4.5;
    if (ghost.id === 'deadline') return 4.3;
    return 3.6 + 1.3 * (1 - game.left / meals); // scope creep grows with the work
  };

  const sendHome = (ghost, wait) => Object.assign(ghost, place(homes[ghost.id]), { wait, scared: false });

  // Turning around is instant; any other turn waits for the next open cell.
  game.steer = (dir) => {
    if (game.phase === 'ready' || game.phase === 'paused') game.phase = 'running';
    if (game.phase !== 'running') return;
    if (player.dir !== null && dir === opposite(player.dir) && player.part > 0) {
      turnBack(player);
      player.facing = dir;
      player.want = null;
    } else if (dir !== player.dir) {
      player.want = dir;
      player.wantFor = TURN_MEMORY;
    } else {
      player.want = null;
    }
  };

  game.pause = () => {
    if (game.phase !== 'running') return false;
    game.phase = 'paused';
    return true;
  };

  // After a ghost gets you: everyone goes home, the food stays eaten.
  game.regroup = () => {
    if (game.phase !== 'caught') return;
    Object.assign(player, place(homes.player), { facing: RIGHT, want: null });
    ghosts.forEach((ghost, index) => Object.assign(sendHome(ghost, GHOSTS[index].wait), { away: false }));
    game.scaredFor = 0;
    clock = 0;
    game.phase = 'ready';
  };

  game.position = position;

  // Orders from Zaka's AI (home/yearAi.js).
  game.command = (next) => {
    orders = next;
    ordersFor = ORDERS_LAST;
  };
  game.commanded = () => orders !== null;
  game.takeover = () => { hold = TAKEOVER; };

  // What the AI gets to see: positions and counts, nothing else.
  game.board = () => {
    const at = (actor) => [actor.x, actor.y];
    return {
      weeks: cols, player: at(player), heading: player.facing, lives: game.lives, scared: game.scaredFor > 0,
      ghosts: Object.fromEntries(ghosts.map((ghost) => [ghost.id, at(ghost)])),
      food: foodLeft(),
      power: [...maze.power].filter((cell) => food[cell]).map((cell) => [Math.floor(cell / ROWS), cell % ROWS]),
    };
  };

  game.tick = (seconds) => {
    events = [];
    if (game.phase !== 'running') return events;
    if (hold > 0) { hold -= seconds; return events; }
    game.seconds += seconds;
    clock += seconds;
    if (orders && (ordersFor -= seconds) <= 0) orders = null;

    if (game.scaredFor > 0) {
      game.scaredFor = Math.max(0, game.scaredFor - seconds);
      if (game.scaredFor === 0) ghosts.forEach((ghost) => { ghost.scared = false; });
    }

    if (player.want !== null) {
      player.wantFor -= seconds;
      if (player.wantFor <= 0) player.want = null;
    }
    if (player.dir === null || player.part === 0) { eat(); choose(); }
    move(player, PLAYER_SPEED * seconds, () => { eat(); choose(); });

    const [px, py] = position(player);
    for (const ghost of ghosts) {
      if (ghost.wait > 0) {
        ghost.wait -= seconds;
        if (ghost.wait > 0) continue;
        ghost.away = false;
      }
      if (ghost.dir === null) steerGhost(ghost);
      move(ghost, speedOf(ghost) * seconds, steerGhost);
      if (game.phase !== 'running') continue;
      const [x, y] = position(ghost);
      if (Math.hypot(x - px, y - py) > TOUCH) continue;
      if (ghost.scared) {
        sendHome(ghost, BACK_AFTER);
        ghost.away = true;
        events.push({ type: 'ghost', id: ghost.id });
      } else {
        game.lives -= 1;
        game.by = ghost.id;
        game.phase = game.lives > 0 ? 'caught' : 'over';
        events.push({ type: 'caught', id: ghost.id });
      }
    }
    return events;
  };

  return game;
}
