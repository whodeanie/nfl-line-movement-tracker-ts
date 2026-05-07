import { describe, expect, it } from "vitest";
import { flatten } from "../src/lib/poll";
import type { Game } from "../src/lib/odds-client";

describe("flatten", () => {
  it("expands games into per outcome rows", () => {
    const games: Game[] = [
      {
        id: "g1",
        sport_key: "americanfootball_nfl",
        commence_time: "2026-09-08T00:20:00Z",
        home_team: "Bears",
        away_team: "Packers",
        bookmakers: [
          {
            key: "draftkings",
            title: "DraftKings",
            markets: [
              {
                key: "spreads",
                outcomes: [
                  { name: "Bears", price: -110, point: -3 },
                  { name: "Packers", price: -110, point: 3 },
                ],
              },
            ],
          },
        ],
      },
    ];
    const rows = flatten(games);
    expect(rows.length).toBe(2);
    expect(rows[0]?.gameId).toBe("g1");
    expect(rows[0]?.market).toBe("spreads");
    expect(rows.some((r) => r.outcomeName === "Bears" && r.point === -3)).toBe(true);
  });

  it("handles empty input", () => {
    expect(flatten([])).toEqual([]);
  });
});
