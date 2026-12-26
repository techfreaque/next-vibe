/**
 * Turns paused by a step, credit or output limit, or by a tool call the
 * output limit cut twice in a row. Each pause offers the same Continue action
 * (finalize.ts).
 */

import { toLedgerCredits } from "@/credits/precision";

import type { ToolExecutionContextImpl } from "../core/stream";

export type TurnPause =
  | { kind: "steps"; steps: number }
  | { kind: "output" }
  | { kind: "unavailable" }
  | { kind: "credits"; limit: number; used: number }
  | { kind: "truncated"; toolName: string; outputTokens: number | null };

/** The pause stopWhen recorded on this turn, most specific first. */
export function turnPause(
  ctx: Pick<
    ToolExecutionContextImpl,
    | "nextStepUnavailable"
    | "reachedTruncatedToolCall"
    | "reachedTurnCreditLimit"
    | "reachedTurnStepLimit"
  >,
): TurnPause | null {
  if (ctx.reachedTruncatedToolCall) {
    return { kind: "truncated", ...ctx.reachedTruncatedToolCall };
  }
  if (ctx.nextStepUnavailable) {
    return { kind: "unavailable" };
  }
  if (ctx.reachedTurnCreditLimit) {
    return { kind: "credits", ...ctx.reachedTurnCreditLimit };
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
