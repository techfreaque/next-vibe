import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";

import type { ChatMessage } from "../../../../db";

/**
 * A reply the remaining balance ended mid-stream (finalize's budget cut).
 * Its content is plain text; the 402 lives in metadata.streamError. It is a
 * credit outcome like a structured 402, so it gets the top-up card, not a red
 * "auto-reported" error bubble (prod 2026-11-26). Same for a live error event
 * whose errorCode is "402".
 */
export function isBalanceCutStreamError(
  message: Pick<ChatMessage, "metadata" | "errorCode">,
): boolean {
  const streamError = message.metadata?.streamError;
  return (
    streamError?.status === ErrorResponseTypes.PAYMENT_REQUIRED.errorCode ||
    streamError?.key === ErrorResponseTypes.PAYMENT_REQUIRED.errorKey ||
    // A live stream error event (emitError) carries plain text and the HTTP
    // code as a string, e.g. a history summary the wallet cannot pay for
    // (prod 2026-12-08 COCDYk: 3.61 credits, compacting refused before the
    // provider call). It rendered as a red error bubble, not the top-up card.
    message.errorCode === String(ErrorResponseTypes.PAYMENT_REQUIRED.errorCode)
  );
}

/** What the person's own balance did to a reply; the credit card says it. */
export const BUDGET_CUTS = [
  "errors.balanceStoppedBeforeAnswer",
  "errors.balanceAnsweredEarly",
  "errors.balanceAnsweredWithoutTools",
] as const;

export type BudgetCut = (typeof BUDGET_CUTS)[number];

/** Undefined for a refusal before the first step and for messages stored before the cause was. */
export function budgetCutOf(
  message: Pick<ChatMessage, "metadata">,
): BudgetCut | undefined {
  const cause = message.metadata?.streamError?.cause;
  return BUDGET_CUTS.find((cut) => cut === cause);
}
