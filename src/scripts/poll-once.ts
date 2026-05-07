/* eslint-disable no-console */
/**
 * One off poll. `npm run poll` after configuring .env.local.
 */
import { runPollOnce } from "../lib/poll";

async function main(): Promise<void> {
  const result = await runPollOnce();
  console.log(
    `[poll] fetchedGames=${result.fetchedGames} insertedRows=${result.insertedRows} at ${new Date().toISOString()}`,
  );
}

main().catch((err: unknown) => {
  console.error("[poll] failed:", err);
  process.exit(1);
});
