/**
 * What a step the repetition-loop guard stopped costs the user (Max
 * 2026-12-18: "isn't there a better way to prevent repetition? This has to
 * be an issue in our harness. But we absorb.").
 *
 * A model stuck in a loop is a model fault, not something the user asked
 * for. The guard cuts the repeats and stops the request:
 * - stopped while still reasoning (no answer text yet): the user got
 *   nothing, the step is absorbed provider cost;
 * - stopped inside the answer: only what was delivered is billed (the prompt
 *   and the kept text, never the repeats the guard cut).
 *
 * The share travels on the StreamAbortError, so routes that settle their own
 * attempts (OpenUncensored) apply the same rule as the generic abort path.
 */

import { toLedgerCredits } from "@/credits/precision";

/** The answer text the user saw: content without reasoning blocks. */
export function deliveredAnswerText(content: string): string {
  return content
    .replaceAll(/<think>[\s\S]*?<\/think>/g, "")
    .replace(/<think>[\s\S]*$/i, "")
    .trim();
}

/**
 * Share of the stopped step's output the user got: 0 when the loop was cut
 * before any answer text, else the kept characters over everything the step
 * streamed (kept + cut).
 */
export function repetitionDeliveredShare(
  keptContent: string,
  cutChars: number,
): number {
  if (!deliveredAnswerText(keptContent)) {
    return 0;
  }
  const kept = keptContent.length;
  return kept + cutChars > 0 ? kept / (kept + cutChars) : 0;
}

/** Credits for a delivered share of a step at ledger precision. */
export function deliveredShareCredits(credits: number, share: number): number {
  const bounded = Math.min(1, Math.max(0, share));
  return toLedgerCredits(credits * bounded);
}
