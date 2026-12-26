/**
 * How long the model's own program ran in one run_code call, by tool call
 * id, for the slow-turn report (turn-timing.ts). A run that stopped at a
 * sandbox limit returns an error without its wall time, so the time its
 * program ran was counted as our slow tool execution (prod 2026-12-19
 * 10:02 IXMP6GBHdmyhXxK6: a run stopped at 120 CPU seconds after 121 s,
 * reported as 127 s of our own tool time). Same side channel as fetch-url's
 * lane timing (fetch-url-content/turn-timing-evidence.ts).
 */

export type RunCodeMountTiming = {
  workspaceIndexMs: number;
  workspaceTextMs: number;
  nativePathsMs: number;
  virtualPathsMs: number;
  storageUrlsMs: number;
};

export interface RunCodeTurnTiming {
  /** Wall time of the Python program in the sandbox. */
  codeWallMs: number;
  /** "finished", or the sandbox limit that stopped the program. */
  outcome:
    | "finished"
    | "cpu-limit"
    | "memory-limit"
    | "wall-limit"
    | "output-limit";
  overhead?: {
    mountMs: number;
    mountTiming?: RunCodeMountTiming;
    sandboxElapsedMs: number;
    assetsMs?: number;
    slotWaitMs?: number;
    bootMs?: number;
    persistenceMs?: number;
    overtimeMs?: number;
    initialQueuePosition: number | null;
  };
}

const MAX_ENTRIES = 256;
const timings = new Map<string, RunCodeTurnTiming>();

export function recordRunCodeTurnTiming(
  toolCallId: string | undefined,
  timing: RunCodeTurnTiming,
): void {
  if (!toolCallId) {
    return;
  }
  timings.delete(toolCallId);
  timings.set(toolCallId, timing);
  // Fast calls are never read by a slow-turn warning: keep only recent ones.
  if (timings.size > MAX_ENTRIES) {
    const oldest = timings.keys().next().value;
    if (oldest !== undefined) {
      timings.delete(oldest);
    }
  }
}

export function takeRunCodeTurnTiming(
  toolCallId: string,
): RunCodeTurnTiming | undefined {
  const timing = timings.get(toolCallId);
  timings.delete(toolCallId);
  return timing;
}
