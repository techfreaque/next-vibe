/**
 * The shape of a summary that never finished, for its error row: its length in
 * lines and whether it was inside a code block. Structure only, never summary
 * text (a summary quotes the user's conversation).
 */

const FENCE = "```";

// A type alias, not an interface: it travels in logger metadata.
export type SummaryShape = {
  /** Non-empty lines. */
  readonly lines: number;
  /** Code fences opened or closed. */
  readonly codeFences: number;
  /** The summary ended inside an unclosed code block. */
  readonly openCodeFence: boolean;
};

export function describeSummaryShape(summary: string): SummaryShape {
  const codeFences = summary.split(FENCE).length - 1;
  return {
    lines: summary.split("\n").filter((line) => line.trim() !== "").length,
    codeFences,
    openCodeFence: codeFences % 2 === 1,
  };
}
