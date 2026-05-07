"use client";

import { useEffect, useMemo, useState } from "react";
import { LineChart, type SpreadPoint } from "@/components/LineChart";

interface GameSummary {
  gameId: string;
  matchup: string;
  kickoff: string;
}

export default function HomePage() {
  const [games, setGames] = useState<GameSummary[]>([]);
  const [selected, setSelected] = useState<string>("");
  const [history, setHistory] = useState<SpreadPoint[]>([]);
  const [polling, setPolling] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/games")
      .then((r) => r.json() as Promise<{ games: GameSummary[] }>)
      .then((j) => {
        setGames(j.games);
        if (j.games[0]) setSelected(j.games[0].gameId);
      })
      .catch(() => setError("failed to load games"));
  }, []);

  useEffect(() => {
    if (!selected) return;
    fetch(`/api/history?game_id=${encodeURIComponent(selected)}`)
      .then((r) => r.json() as Promise<{ rows: SpreadPoint[] }>)
      .then((j) => setHistory(j.rows))
      .catch(() => setError("failed to load history"));
  }, [selected]);

  const triggerPoll = async (): Promise<void> => {
    setPolling(true);
    try {
      const res = await fetch("/api/poll", { method: "POST" });
      const j = (await res.json()) as { ok?: boolean; error?: string };
      if (!j.ok) setError(j.error ?? "poll failed");
    } finally {
      setPolling(false);
    }
  };

  const totalPoints = useMemo(() => history.length, [history]);

  return (
    <main>
      <h1>NFL line movement</h1>
      <p className="muted">
        Polls Odds API on a 15 minute cadence. Persists to SQLite. Reverse line movement detector
        flags lines drifting toward unpopular sides.
      </p>

      <div className="card">
        <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
          <label className="muted">Game</label>
          <select value={selected} onChange={(e) => setSelected(e.target.value)}>
            {games.length === 0 ? <option value="">no games yet</option> : null}
            {games.map((g) => (
              <option key={g.gameId} value={g.gameId}>
                {g.matchup} ({new Date(g.kickoff).toLocaleString()})
              </option>
            ))}
          </select>
          <button onClick={triggerPoll} disabled={polling}>
            {polling ? "polling..." : "poll now"}
          </button>
          <span className="muted">{totalPoints} snapshots</span>
        </div>

        {error ? <p style={{ color: "#D49A7A", marginTop: 12 }}>{error}</p> : null}

        <div style={{ marginTop: 16 }}>
          <LineChart rows={history} />
        </div>
      </div>

      <div className="card">
        <h2 style={{ fontSize: 15, marginTop: 0 }}>Why reverse line movement matters</h2>
        <p className="muted">
          If 70% of public bets are on the favorite, a square book minimizes risk by shading the
          line toward the favorite. When the line instead shifts toward the underdog, that
          divergence is a tell that sharp money sits on the underdog. Public side win rates with
          aligned RLM and a steam move historically run 53 to 56%, well above the breakeven 52.4%
          implied by standard 110 vig pricing.
        </p>
      </div>
    </main>
  );
}
