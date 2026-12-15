/**
 * The shape of a summary that never finished, for its error row: whether it
 * ended in a loop, how much of it repeats line by line, and whether it was
 * inside a code block. Structure only, never summary text (a summary quotes
 * the user's conversation).
 *
 * Prod 2026-12-15 02:46-02:56 (fBqbmmvdh2VfVMye): a GLM 5.3 Uncensored
 * summary on NanoGPT streamed 521,466 chars until the 600 s compacting
 * deadline. Stored summaries of the 30 days before: p99.9 36.6k chars, max
 * 69k. The row could not tell a looping model from one copying its input.
 */

import { findTrailingRepetitionLoop } from "../../../chat/threads/[threadId]/messages/repetition-loop";

const FENCE = "```";

// A type alias, not an interface: it travels in logger metadata.
export type SummaryShape = {
  /** Non-empty lines. */
  readonly lines: number;
  /** Distinct non-empty lines (trimmed). */
  readonly distinctLines: number;
  /** How often the most frequent non-empty line occurs. */
  readonly topLineRepeats: number;
  /** Characters of that most frequent line. */
  readonly topLineChars: number;
  /** Code fences opened or closed. */
  readonly codeFences: number;
  /** The summary ended inside an unclosed code block. */
  readonly openCodeFence: boolean;
  /** The trailing loop the chat stream's guard would cut, if any. */
  readonly trailingLoop: {
    readonly unitLength: number;
    readonly repeats: number;
  } | null;
};

export function describeSummaryShape(summary: string): SummaryShape {
  const counts = new Map<string, number>();
  let lines = 0;
  for (const raw of summary.split("\n")) {
    const line = raw.trim();
    if (line === "") {
      continue;
    }
    lines++;
    counts.set(line, (counts.get(line) ?? 0) + 1);
  }
  let topLineRepeats = 0;
  let topLineChars = 0;
  for (const [line, count] of counts) {
    if (count > topLineRepeats) {
      topLineRepeats = count;
      topLineChars = line.length;
    }
  }
  const codeFences = summary.split(FENCE).length - 1;
  const loop = findTrailingRepetitionLoop(summary, "");
  return {
    lines,
    distinctLines: counts.size,
    topLineRepeats,
    topLineChars,
    codeFences,
    openCodeFence: codeFences % 2 === 1,
    trailingLoop: loop
      ? { unitLength: loop.unitLength, repeats: loop.repeats }
      : null,
  };
}
