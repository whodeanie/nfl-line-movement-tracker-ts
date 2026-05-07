/**
 * Centralised runtime config. Pulled from process.env so the Next.js routes,
 * the cron worker, and the unit tests all read the same source of truth.
 */
import { z } from "zod";

const SettingsSchema = z.object({
  oddsApiKey: z.string().default(""),
  region: z.enum(["us", "uk", "eu", "au"]).default("us"),
  sport: z.string().default("americanfootball_nfl"),
  dbPath: z.string().default("./data/lines.db"),
  pollIntervalMinutes: z.number().int().positive().default(15),
});

export type Settings = z.infer<typeof SettingsSchema>;

export function loadSettings(): Settings {
  return SettingsSchema.parse({
    oddsApiKey: process.env.ODDS_API_KEY ?? "",
    region: process.env.ODDS_API_REGION ?? "us",
    sport: process.env.ODDS_API_SPORT ?? "americanfootball_nfl",
    dbPath: process.env.DB_PATH ?? "./data/lines.db",
    pollIntervalMinutes: Number(process.env.POLL_INTERVAL_MINUTES ?? "15"),
  });
}

export const SUPPORTED_BOOKS = ["draftkings", "fanduel", "betmgm", "caesars"] as const;

export type Book = (typeof SUPPORTED_BOOKS)[number];

export const SUPPORTED_MARKETS = ["spreads", "totals", "h2h"] as const;

export type Market = (typeof SUPPORTED_MARKETS)[number];
