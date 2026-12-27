import type { SearchProviderValue } from "./enum";

export type SearchAttemptTiming = {
  provider: SearchProviderValue;
  startMs: number;
  admissionMs: number;
  adapterMs?: number;
  supplierStatus?: number;
  /** "open": the answer went out before this engine had answered. */
  outcome: "admission-refused" | "open" | "served" | "empty" | "failed";
};

export type WebSearchTurnTiming = {
  totalMs: number;
  preferenceMs: number;
  settlementMs: number;
  attempts: SearchAttemptTiming[];
};

// Fast searches never have their timing read by a slow-turn warning.
const MAX_TIMINGS = 256;
const timings = new Map<string, WebSearchTurnTiming>();

export function recordWebSearchTurnTiming(
  toolCallId: string | undefined,
  timing: WebSearchTurnTiming,
): void {
  if (!toolCallId) {
    return;
  }
  timings.delete(toolCallId);
  timings.set(toolCallId, timing);
  if (timings.size > MAX_TIMINGS) {
    const oldest = timings.keys().next().value;
    if (oldest !== undefined) {
      timings.delete(oldest);
    }
  }
}

export function takeWebSearchTurnTiming(
  toolCallId: string,
): WebSearchTurnTiming | undefined {
  const timing = timings.get(toolCallId);
  timings.delete(toolCallId);
  return timing;
}
