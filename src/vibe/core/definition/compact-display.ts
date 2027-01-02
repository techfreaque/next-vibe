/**
 * Where a tool call stands in a chat that folds its steps into one row.
 *
 * A definition says it for its own calls through `compactDisplay`. The chat
 * asks here and never needs to know a tool.
 */

/**
 * - `hidden`: no trace in the fold, for work nobody asked about.
 * - `row`: a step in the fold.
 * - `open`: a step in the fold, and its result stands open below it.
 */
export type CompactDisplay = "hidden" | "row" | "open";

/** A call that waits for the person is no state here: it always stands open. */
export type CompactCallState = "running" | "done" | "failed" | "stopped";

export const DEFAULT_COMPACT_DISPLAY: CompactDisplay = "row";

/** Nobody may miss that something went wrong, whatever a definition hides. */
export function resolveCompactDisplay(
  asked: CompactDisplay | undefined,
  state: CompactCallState,
): CompactDisplay {
  const display = asked ?? DEFAULT_COMPACT_DISPLAY;
  return display === "hidden" && (state === "failed" || state === "stopped")
    ? "row"
    : display;
}
