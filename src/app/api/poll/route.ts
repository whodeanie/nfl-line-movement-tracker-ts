import { NextResponse } from "next/server";
import { runPollOnce } from "@/lib/poll";

export const dynamic = "force-dynamic";

/**
 * Manual poll trigger. Useful when you have not set up the cron worker yet.
 *
 * Hit `POST /api/poll` from the dashboard or a Vercel Cron Job. Set up a
 * shared secret via env if you expose the endpoint publicly.
 */
export async function POST(): Promise<NextResponse> {
  try {
    const result = await runPollOnce();
    return NextResponse.json({ ok: true, ...result });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "poll failed";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
