import { odds } from './odds.mjs';

// Who may ask the AI, and how often. Runs on the Referee Durable Object's
// SQLite, so the counts are exact and shared by every location.

export const LIMITS = {
  matchMs: 10 * 60_000, // a match token works this long
  ordersPerMatch: 24,
  gapMs: 2500, // between two orders in one match
  matchesPerNetwork: 20, // per day
  ordersPerDay: 1500, // everyone together
};
const DAY_MS = 86_400_000;
const HOUR_MS = 3_600_000;

export class Rulebook {
  constructor(sql, limits = LIMITS, random = Math.random) {
    this.sql = sql;
    this.limits = limits;
    this.random = random;
    sql.exec('CREATE TABLE IF NOT EXISTS matches (id TEXT PRIMARY KEY, network TEXT NOT NULL, started INTEGER NOT NULL, asked INTEGER NOT NULL DEFAULT 0, last INTEGER NOT NULL DEFAULT 0, said TEXT NOT NULL DEFAULT \'[]\')');
    sql.exec('CREATE INDEX IF NOT EXISTS matches_network ON matches (network, started)');
    sql.exec('CREATE TABLE IF NOT EXISTS days (day INTEGER PRIMARY KEY, asked INTEGER NOT NULL)');
    sql.exec('CREATE TABLE IF NOT EXISTS games (day INTEGER PRIMARY KEY, played INTEGER NOT NULL)');
  }

  asked(day) {
    return this.sql.exec('SELECT asked FROM days WHERE day = ?', day).toArray()[0]?.asked ?? 0;
  }

  // Games on each of the seven days before this one.
  week(day) {
    const played = new Map(this.sql.exec('SELECT day, played FROM games WHERE day >= ? AND day < ?', day - 7, day).toArray().map((row) => [row.day, row.played]));
    return Array.from({ length: 7 }, (_, index) => played.get(day - 7 + index) ?? 0);
  }

  // Draws whether the AI joins this game. `network` is already a hash; rows go
  // after a day, the daily totals after eight.
  start(id, network, now) {
    const { limits, sql } = this;
    const day = Math.floor(now / DAY_MS);
    sql.exec('DELETE FROM matches WHERE started < ?', now - DAY_MS);
    sql.exec('DELETE FROM days WHERE day < ?', day - 1);
    sql.exec('DELETE FROM games WHERE day < ?', day - 8);
    const count = (where, value) => sql.exec(`SELECT COUNT(*) AS count FROM matches WHERE ${where}`, value).toArray()[0].count;
    const mine = count('network = ?', network);
    const asked = this.asked(day);
    if (mine >= limits.matchesPerNetwork || asked >= limits.ordersPerDay) return { ai: false, chance: 0 };
    const hour = count('started > ?', now - HOUR_MS) + 1;
    const { chance, from, orders } = odds({
      hour, mine, week: this.week(day), left: limits.ordersPerDay - asked, rest: 1 - (now % DAY_MS) / DAY_MS,
    });
    const ai = this.random() < chance;
    // A game without the AI counts too, with all its orders gone: asking again and again only lowers the odds.
    const used = ai ? Math.max(0, limits.ordersPerMatch - orders) : limits.ordersPerMatch;
    sql.exec('INSERT INTO matches (id, network, started, asked) VALUES (?, ?, ?, ?)', id, network, now, used);
    sql.exec('INSERT INTO games (day, played) VALUES (?, 1) ON CONFLICT (day) DO UPDATE SET played = played + 1', day);
    return { ai, from, chance, hour };
  }

  // Counts before the AI is called: a call that fails still costs.
  take(id, now) {
    const match = this.sql.exec('SELECT * FROM matches WHERE id = ?', id).toArray()[0];
    if (!match || now - match.started > this.limits.matchMs) return { ok: false, reason: 'no_match' };
    if (match.asked >= this.limits.ordersPerMatch) return { ok: false, reason: 'match_spent' };
    if (now - match.last < this.limits.gapMs) return { ok: false, reason: 'too_soon' };
    const day = Math.floor(now / DAY_MS);
    if (this.asked(day) >= this.limits.ordersPerDay) return { ok: false, reason: 'day_spent' };
    this.sql.exec('UPDATE matches SET asked = asked + 1, last = ? WHERE id = ?', now, id);
    this.sql.exec('INSERT INTO days (day, asked) VALUES (?, 1) ON CONFLICT (day) DO UPDATE SET asked = asked + 1', day);
    return { ok: true, asked: match.asked, said: JSON.parse(match.said) };
  }

  // The last few taunts, so the AI does not repeat itself.
  remember(id, say) {
    const match = this.sql.exec('SELECT said FROM matches WHERE id = ?', id).toArray()[0];
    if (!match || !say) return;
    this.sql.exec('UPDATE matches SET said = ? WHERE id = ?', JSON.stringify([...JSON.parse(match.said), say].slice(-6)), id);
  }
}
