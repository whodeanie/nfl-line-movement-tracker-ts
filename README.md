# nfl-line-movement-tracker-ts

TypeScript reimplementation of [nfl-line-movement-tracker](https://github.com/whodeanie/nfl-line-movement-tracker). Same algorithm, full Next.js 15 App Router stack, no Python in the loop.

> Educational analytics. Sports betting carries risk. This repo is not investment or wagering advice.

## What it does

1. Polls the [Odds API](https://the-odds-api.com) free tier every fifteen minutes for NFL spreads, totals, and money lines across DraftKings, FanDuel, BetMGM, and Caesars.
2. Persists every snapshot to a local SQLite database via better-sqlite3 (one row per book, market, outcome, timestamp).
3. Renders a dashboard in Next.js (App Router, React Server Components on the data routes, client component for the chart).
4. Computes reverse line movement signals on the snapshots and surfaces alerts.

## Why this stack

| Concern        | Choice                | Why                                                         |
| -------------- | --------------------- | ----------------------------------------------------------- |
| Web framework  | Next.js 15 App Router | One repo for API routes plus dashboard. Vercel free tier.   |
| DB             | better-sqlite3        | Synchronous, file based, zero ops cost.                     |
| Cron           | node-cron worker      | Decoupled from web. Run on Render free tier or locally.     |
| Charts         | Recharts              | Pure React. Composable. Themable.                           |
| Validation     | Zod                   | Runtime parse of OddsAPI payloads. Catches schema drift.    |
| Tests          | Vitest                | Fast, ESM native, zero config.                              |

## The math behind reverse line movement

Sportsbooks shade lines toward the public side to balance ticket counts and minimize their own risk. When the line moves the other way, against where most tickets sit, that is sharp money pushing the line. The detector takes three inputs.

```
move = lineAfter - lineBefore
fired =
  abs(move) >= minMove           # default 0.5 points
  && publicPctOnSide < threshold # default 40%
  && move > 0                    # line shifted toward this side
```

Public ticket percentage is not in OddsAPI free tier. Plug it in via your scraper of choice (Sports Insights, Action Network, VSiN). The detector itself is pure and unit tested.

Empirical reference: when RLM aligns with a steam move (>= one full point of cross book agreement in a short window), public side win rates have run 53 to 56% historically. Breakeven on standard 110 juice is 52.4%.

## Run locally

```bash
cp .env.example .env.local
# set ODDS_API_KEY in .env.local
npm install
npm run dev          # dashboard on http://localhost:3000
npm run cron         # in another terminal, runs the polling loop
```

Trigger a one off poll without the cron worker:

```bash
npm run poll
```

## Project layout

```
src/
  app/
    layout.tsx
    page.tsx                  client dashboard
    globals.css
    api/
      games/route.ts          GET distinct games in a 48h window
      history/route.ts        GET spreads history for a single game
      poll/route.ts           POST manual poll trigger
  components/
    LineChart.tsx             Recharts stepped line, one series per book
  lib/
    config.ts                 zod parsed env settings
    odds-client.ts            OddsAPI fetch with zod parse
    store.ts                  better-sqlite3 schema and queries
    detector.ts               RLM detector (pure, fully unit tested)
    poll.ts                   one cycle: fetch, transform, persist
  scripts/
    poll-once.ts              `npm run poll`
    cron.ts                   `npm run cron`
tests/
  detector.test.ts
  poll.test.ts
```

## Deploy

The Next.js dashboard runs anywhere. The cron worker needs a long lived process.

1. **Vercel + external cron.** Deploy the dashboard to Vercel free tier. Schedule `POST /api/poll` from Vercel Cron Jobs (one minute minimum, configure for fifteen minutes). SQLite persists in the build artifact only on local; for production replace `better-sqlite3` with Turso libSQL or hosted SQLite.
2. **Render / Railway free tier.** Deploy `npm run cron` as a background worker. Mount a persistent disk for `data/lines.db`. Run the dashboard on the same instance with `npm start` after `npm run build`.
3. **Pure local.** Run `npm run dev` and `npm run cron` in two terminals. SQLite file lives at `./data/lines.db`.

## Tests

```bash
npm run test
npm run typecheck
npm run lint
```

## License

MIT.
