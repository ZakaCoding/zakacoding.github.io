// Whether Zaka's AI joins a game, and from which level. In a normal hour it
// always does. In an unusual one it waits for the expert level, and joins at
// random: as often as the rest of the day's budget can carry. So no crowd and
// no script can use up the AI for everyone else.

export const LEVEL = { normal: 3, expert: 4 };
export const EXPERT_ORDERS = 12;
const FREE_GAMES = 5; // per network and day, before its odds start to halve
const QUIET_HOUR = 12; // this many games an hour is never unusual
const BUSY = 3; // times the usual hour is
const USUAL_DAY = 60; // most games a day that get a reserve
const ORDERS_PER_GAME = 7; // what one game used in the first live matches
const SPREAD = 4; // an hour may take a quarter of what is left

const median = (list) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)] ?? 0;

// hour: games in the last hour, this one too. week: games on each of the last
// seven days (the median, so a day of abuse does not become the new normal).
// left: orders left today. rest: share of the day still to come.
// mine: earlier games from this network today.
export function odds({ hour, week, left, rest, mine }) {
  const usual = Math.min(USUAL_DAY, median(week));
  const unusual = hour > Math.max(QUIET_HOUR, (BUSY * usual) / 24);
  const spare = Math.max(0, left - usual * ORDERS_PER_GAME * rest);
  // In a normal hour the reserve is there to be used.
  const room = (unusual ? spare : left) / SPREAD;
  const again = Math.max(0, mine - FREE_GAMES + 1);
  const chance = Math.min(1, room / (hour * ORDERS_PER_GAME)) / 2 ** again;
  const expert = unusual || chance < 1;
  return { chance, from: expert ? LEVEL.expert : LEVEL.normal, orders: expert ? EXPERT_ORDERS : Infinity };
}
