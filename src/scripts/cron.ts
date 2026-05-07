/* eslint-disable no-console */
/**
 * node-cron worker. Runs `runPollOnce` on the configured cadence.
 *
 * The Next.js dashboard only reads from SQLite, so this process and the web
 * server stay decoupled. Run them in two terminals locally, or on Render /
 * Railway as separate workers in production.
 */
import cron from "node-cron";
import { loadSettings } from "../lib/config";
import { runPollOnce } from "../lib/poll";

function main(): void {
  const settings = loadSettings();
  const minutes = settings.pollIntervalMinutes;
  const expr = `*/${minutes} * * * *`;
  console.log(`[cron] scheduling poll every ${minutes}m (cron: ${expr})`);
  cron.schedule(expr, () => {
    runPollOnce()
      .then((r) => {
        console.log(
          `[cron] poll ok fetchedGames=${r.fetchedGames} insertedRows=${r.insertedRows}`,
        );
      })
      .catch((err: unknown) => {
        console.error("[cron] poll failed:", err);
      });
  });
}

main();
