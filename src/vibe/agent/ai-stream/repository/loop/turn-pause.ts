/**
 * Turns paused by a step, credit or output limit, or by a tool call the
 * output limit cut twice in a row. Each pause offers the same Continue action
 * (finalize.ts).
 */

import { toLedgerCredits } from "@/credits/precision";

import type { ToolExecutionContextImpl } from "../run-state/stream";

export type TurnPause =
  | { kind: "steps"; steps: number }
  | { kind: "output" }
  | { kind: "unavailable" }
  | { kind: "credits"; limit: number; used: number }
  | { kind: "truncated"; toolName: string; outputTokens: number | null };

/**
 * The pause the turn-end owner recorded on this turn, most specific first.
 * After the answer step a credit limit granted, the pause names the spend the
 * turn settled with (`settledCredits`), the answer included.
 */
export function turnPause(
  ctx: Pick<
    ToolExecutionContextImpl,
    | "limitAnswer"
    | "nextStepUnavailable"
    | "reachedTruncatedToolCall"
    | "reachedTurnCreditLimit"
    | "reachedTurnStepLimit"
  >,
  settledCredits?: number,
): TurnPause | null {
  if (ctx.reachedTruncatedToolCall) {
    return { kind: "truncated", ...ctx.reachedTruncatedToolCall };
  }
  if (ctx.nextStepUnavailable) {
    return { kind: "unavailable" };
  }
  if (ctx.reachedTurnCreditLimit) {
    return {
      kind: "credits",
      limit: ctx.reachedTurnCreditLimit.limit,
      used:
        ctx.limitAnswer === "credits" && settledCredits !== undefined
          ? Math.max(ctx.reachedTurnCreditLimit.used, settledCredits)
          : ctx.reachedTurnCreditLimit.used,
    };
  }
  if (ctx.reachedTurnStepLimit !== null) {
    return { kind: "steps", steps: ctx.reachedTurnStepLimit };
  }
  return null;
}

/** Credits spent by a turn, at ledger precision. */
export function roundTurnCredits(credits: number): number {
  return toLedgerCredits(credits);
}

export function formatTurnCredits(credits: number): string {
  return roundTurnCredits(credits).toString();
}
