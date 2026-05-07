/**
 * Thin client over the Odds API free tier.
 * Only the few fields used downstream are typed. Anything else is dropped.
 */
import { z } from "zod";
import type { Market } from "./config";

const OutcomeSchema = z.object({
  name: z.string(),
  price: z.number().optional(),
  point: z.number().optional(),
});

const MarketSchema = z.object({
  key: z.string(),
  last_update: z.string().optional(),
  outcomes: z.array(OutcomeSchema),
});

const BookmakerSchema = z.object({
  key: z.string(),
  title: z.string(),
  last_update: z.string().optional(),
  markets: z.array(MarketSchema),
});

const GameSchema = z.object({
  id: z.string(),
  sport_key: z.string(),
  commence_time: z.string(),
  home_team: z.string(),
  away_team: z.string(),
  bookmakers: z.array(BookmakerSchema),
});

export type Game = z.infer<typeof GameSchema>;
export type Bookmaker = z.infer<typeof BookmakerSchema>;
export type MarketRecord = z.infer<typeof MarketSchema>;
export type Outcome = z.infer<typeof OutcomeSchema>;

export interface FetchOptions {
  apiKey: string;
  sport: string;
  region: string;
  markets?: ReadonlyArray<Market>;
  oddsFormat?: "american" | "decimal";
}

export async function fetchOdds(opts: FetchOptions): Promise<Game[]> {
  const markets = opts.markets ?? (["spreads", "totals", "h2h"] as const);
  const oddsFormat = opts.oddsFormat ?? "american";
  const url = new URL(`https://api.the-odds-api.com/v4/sports/${opts.sport}/odds`);
  url.searchParams.set("apiKey", opts.apiKey);
  url.searchParams.set("regions", opts.region);
  url.searchParams.set("markets", markets.join(","));
  url.searchParams.set("oddsFormat", oddsFormat);

  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`OddsAPI request failed: ${res.status} ${res.statusText}`);
  }
  const json: unknown = await res.json();
  return z.array(GameSchema).parse(json);
}
