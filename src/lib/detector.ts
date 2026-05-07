/**
 * Reverse line movement detector.
 *
 * Definition used here. Given two snapshots of the same (game, market, side)
 * separated in time, RLM fires when:
 *   1. The line has moved by at least `minMove` points toward side A.
 *   2. The public bet percentage on side A is below `publicThreshold`.
 *
 * Public ticket percentage is not in the Odds API free tier. Callers pass it
 * in explicitly so the algorithm stays testable in isolation. Plug in a
 * scraper or paid feed in production.
 */

export interface RLMConfig {
  minMove: number;
  publicThreshold: number;
}

export const DEFAULT_RLM_CONFIG: RLMConfig = {
  minMove: 0.5,
  publicThreshold: 0.4,
};

export interface RLMSignal {
  gameId: string;
  market: string;
  side: string;
  lineBefore: number;
  lineAfter: number;
  move: number;
  publicPct: number;
  fired: boolean;
  message: string;
}

export interface DetectInput {
  gameId: string;
  market: string;
  side: string;
  lineBefore: number;
  lineAfter: number;
  publicPctOnSide: number;
  cfg?: RLMConfig;
}

export function detectRlm(input: DetectInput): RLMSignal {
  const cfg = input.cfg ?? DEFAULT_RLM_CONFIG;
  const move = input.lineAfter - input.lineBefore;
  const fired =
    Math.abs(move) >= cfg.minMove && input.publicPctOnSide < cfg.publicThreshold && move > 0;

  const message = fired
    ? buildAlertMessage({
        gameId: input.gameId,
        market: input.market,
        side: input.side,
        lineBefore: input.lineBefore,
        lineAfter: input.lineAfter,
        move,
        publicPct: input.publicPctOnSide,
      })
    : `no signal for ${input.gameId} ${input.market} ${input.side}`;

  return {
    gameId: input.gameId,
    market: input.market,
    side: input.side,
    lineBefore: input.lineBefore,
    lineAfter: input.lineAfter,
    move,
    publicPct: input.publicPctOnSide,
    fired,
    message,
  };
}

function buildAlertMessage(args: {
  gameId: string;
  market: string;
  side: string;
  lineBefore: number;
  lineAfter: number;
  move: number;
  publicPct: number;
}): string {
  const movePretty = (args.move >= 0 ? "+" : "") + args.move.toFixed(1);
  const pctPretty = `${Math.round(args.publicPct * 100)}%`;
  return [
    `RLM ALERT: ${args.gameId} ${args.market}`,
    `  side=${args.side} line ${args.lineBefore} to ${args.lineAfter} (move=${movePretty})`,
    `  public on this side: ${pctPretty}`,
    "  divergence: line is shifting toward the unpopular side",
  ].join("\n");
}
