import { describe, expect, it } from "vitest";
import { DEFAULT_RLM_CONFIG, detectRlm } from "../src/lib/detector";

describe("detectRlm", () => {
  it("fires when the line moves up at least minMove and public is below threshold", () => {
    const sig = detectRlm({
      gameId: "g1",
      market: "spreads",
      side: "Bears",
      lineBefore: -3,
      lineAfter: -2,
      publicPctOnSide: 0.3,
    });
    expect(sig.fired).toBe(true);
    expect(sig.move).toBeCloseTo(1);
    expect(sig.message.includes("RLM ALERT")).toBe(true);
  });

  it("does not fire when public ticket share is above the threshold", () => {
    const sig = detectRlm({
      gameId: "g1",
      market: "spreads",
      side: "Bears",
      lineBefore: -3,
      lineAfter: -2,
      publicPctOnSide: 0.7,
    });
    expect(sig.fired).toBe(false);
  });

  it("does not fire when the line moves the wrong direction", () => {
    const sig = detectRlm({
      gameId: "g1",
      market: "spreads",
      side: "Bears",
      lineBefore: -2,
      lineAfter: -3,
      publicPctOnSide: 0.2,
    });
    expect(sig.fired).toBe(false);
    expect(sig.move).toBeCloseTo(-1);
  });

  it("respects a custom config", () => {
    const sig = detectRlm({
      gameId: "g1",
      market: "spreads",
      side: "Bears",
      lineBefore: -3,
      lineAfter: -2,
      publicPctOnSide: 0.4,
      cfg: { minMove: 1.5, publicThreshold: 0.5 },
    });
    expect(sig.fired).toBe(false);
  });

  it("default config exposes minMove 0.5 and publicThreshold 0.40", () => {
    expect(DEFAULT_RLM_CONFIG.minMove).toBe(0.5);
    expect(DEFAULT_RLM_CONFIG.publicThreshold).toBe(0.4);
  });
});
