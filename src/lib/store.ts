/**
 * better-sqlite3 backed store. Synchronous, file based, zero ops cost.
 *
 * Schema is intentionally denormalised for fast scans. Each row is one outcome
 * (one side of one market at one book at one timestamp).
 */
import Database from "better-sqlite3";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import type { Book, Market } from "./config";

export interface Snapshot {
  ts: string;
  gameId: string;
  homeTeam: string;
  awayTeam: string;
  commenceTime: string;
  book: Book | string;
  market: Market | string;
  outcomeName: string;
  price: number | null;
  point: number | null;
}

const SCHEMA = `
CREATE TABLE IF NOT EXISTS snapshots (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ts TEXT NOT NULL,
  game_id TEXT NOT NULL,
  home_team TEXT NOT NULL,
  away_team TEXT NOT NULL,
  commence_time TEXT NOT NULL,
  book TEXT NOT NULL,
  market TEXT NOT NULL,
  outcome_name TEXT NOT NULL,
  price REAL,
  point REAL
);

CREATE INDEX IF NOT EXISTS ix_snap_game ON snapshots (game_id, market, ts);
CREATE INDEX IF NOT EXISTS ix_snap_recent ON snapshots (ts);
`;

export function openDb(path: string): Database.Database {
  mkdirSync(dirname(path), { recursive: true });
  const db = new Database(path);
  db.pragma("journal_mode = WAL");
  db.exec(SCHEMA);
  return db;
}

export function insertSnapshots(db: Database.Database, rows: Snapshot[]): number {
  if (rows.length === 0) return 0;
  const stmt = db.prepare(
    `INSERT INTO snapshots (ts, game_id, home_team, away_team, commence_time, book, market, outcome_name, price, point)
     VALUES (@ts, @gameId, @homeTeam, @awayTeam, @commenceTime, @book, @market, @outcomeName, @price, @point)`,
  );
  const tx = db.transaction((items: Snapshot[]) => {
    for (const r of items) stmt.run(r);
  });
  tx(rows);
  return rows.length;
}

export interface GameSummary {
  gameId: string;
  matchup: string;
  kickoff: string;
}

export function gamesInWindow(db: Database.Database, windowHours: number): GameSummary[] {
  const now = new Date();
  const cutoff = new Date(now.getTime() + windowHours * 3600 * 1000);
  const rows = db
    .prepare(
      `SELECT DISTINCT game_id, home_team, away_team, commence_time
       FROM snapshots
       WHERE commence_time BETWEEN ? AND ?
       ORDER BY commence_time ASC`,
    )
    .all(now.toISOString(), cutoff.toISOString()) as Array<{
    game_id: string;
    home_team: string;
    away_team: string;
    commence_time: string;
  }>;

  return rows.map((r) => ({
    gameId: r.game_id,
    matchup: `${r.away_team} @ ${r.home_team}`,
    kickoff: r.commence_time,
  }));
}

export interface HistoryRow {
  ts: string;
  book: string;
  side: string;
  point: number | null;
  price: number | null;
}

export function spreadsHistory(db: Database.Database, gameId: string): HistoryRow[] {
  return db
    .prepare(
      `SELECT ts, book, outcome_name AS side, point, price
       FROM snapshots
       WHERE game_id = ? AND market = 'spreads'
       ORDER BY ts ASC`,
    )
    .all(gameId) as HistoryRow[];
}
