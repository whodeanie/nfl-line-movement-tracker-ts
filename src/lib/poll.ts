/**
 * One poll cycle. Fetch, transform, persist. Exposed as a function so the
 * Next.js API route, the standalone CLI, and the cron worker share one path.
 */
import { fetchOdds, type Game } from "./odds-client";
import { insertSnapshots, openDb, type Snapshot } from "./store";
import { loadSettings } from "./config";

export function flatten(games: Game[]): Snapshot[] {
  const ts = new Date().toISOString();
  const rows: Snapshot[] = [];
  for (const g of games) {
    for (const bk of g.bookmakers) {
      for (const m of bk.markets) {
        for (const o of m.outcomes) {
          rows.push({
            ts,
            gameId: g.id,
            homeTeam: g.home_team,
            awayTeam: g.away_team,
            commenceTime: g.commence_time,
            book: bk.key,
            market: m.key,
            outcomeName: o.name,
            price: o.price ?? null,
            point: o.point ?? null,
          });
        }
      }
    }
  }
  return rows;
}

export interface PollResult {
  fetchedGames: number;
  insertedRows: number;
}

export async function runPollOnce(): Promise<PollResult> {
  const settings = loadSettings();
  if (!settings.oddsApiKey) {
    throw new Error("ODDS_API_KEY missing. Copy .env.example to .env.local and set the key.");
  }
  const games = await fetchOdds({
    apiKey: settings.oddsApiKey,
    sport: settings.sport,
    region: settings.region,
  });
  const rows = flatten(games);
  const db = openDb(settings.dbPath);
  const inserted = insertSnapshots(db, rows);
  db.close();
  return { fetchedGames: games.length, insertedRows: inserted };
}
