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

export class Rulebook {
  constructor(sql, limits = LIMITS) {
    this.sql = sql;
    this.limits = limits;
    sql.exec('CREATE TABLE IF NOT EXISTS matches (id TEXT PRIMARY KEY, network TEXT NOT NULL, started INTEGER NOT NULL, asked INTEGER NOT NULL DEFAULT 0, last INTEGER NOT NULL DEFAULT 0, said TEXT NOT NULL DEFAULT \'[]\')');
    sql.exec('CREATE INDEX IF NOT EXISTS matches_network ON matches (network, started)');
    sql.exec('CREATE TABLE IF NOT EXISTS days (day INTEGER PRIMARY KEY, asked INTEGER NOT NULL)');
  }

  asked(day) {
    return this.sql.exec('SELECT asked FROM days WHERE day = ?', day).toArray()[0]?.asked ?? 0;
  }

  // `network` is already a hash; rows go after a day.
  start(id, network, now) {
    this.sql.exec('DELETE FROM matches WHERE started < ?', now - DAY_MS);
    this.sql.exec('DELETE FROM days WHERE day < ?', Math.floor(now / DAY_MS) - 1);
    if (this.asked(Math.floor(now / DAY_MS)) >= this.limits.ordersPerDay) return false;
    const { count } = this.sql.exec('SELECT COUNT(*) AS count FROM matches WHERE network = ?', network).toArray()[0];
    if (count >= this.limits.matchesPerNetwork) return false;
    this.sql.exec('INSERT INTO matches (id, network, started) VALUES (?, ?, ?)', id, network, now);
    return true;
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
