import { NextRequest, NextResponse } from "next/server";
import { loadSettings } from "@/lib/config";
import { openDb, spreadsHistory } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest): Promise<NextResponse> {
  const gameId = req.nextUrl.searchParams.get("game_id");
  if (!gameId) {
    return NextResponse.json({ error: "missing game_id" }, { status: 400 });
  }
  const settings = loadSettings();
  const db = openDb(settings.dbPath);
  const rows = spreadsHistory(db, gameId);
  db.close();
  return NextResponse.json({ rows });
}
