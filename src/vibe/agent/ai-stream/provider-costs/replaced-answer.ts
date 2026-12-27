/**
 * Provider requests of an answer that a retry or an edit replaced while it was
 * written: the person is not charged for them, the provider bills them. The
 * run's own abort says so, so the reason is on the row whichever provider ran it
 * and whether or not any text had arrived. A run also ends this way when another
 * instance took its chat over or the chat was deleted under it. OpenUncensored
 * settles its own wire attempts and still bills them like a stop (takeCharge).
 */

import { isReplaced } from "../repository/core/constants";

export const REPLACED_ANSWER_ABSORPTION_REASON = "answer-replaced";

/** The reason of a request that ends now, from the abort of the run it serves. */
export function replacedAnswerReason(
  runSignal: AbortSignal | undefined,
  endedBy: string | null | undefined,
): typeof REPLACED_ANSWER_ABSORPTION_REASON | undefined {
  return endedBy === "cancelled" &&
    runSignal?.aborted &&
    isReplaced(runSignal.reason)
    ? REPLACED_ANSWER_ABSORPTION_REASON
    : undefined;
}
