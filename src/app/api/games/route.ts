import { NextResponse } from "next/server";
import { loadSettings } from "@/lib/config";
import { gamesInWindow, openDb } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET(): Promise<NextResponse> {
  const settings = loadSettings();
  const db = openDb(settings.dbPath);
  const games = gamesInWindow(db, 48);
  db.close();
  return NextResponse.json({ games });
}
