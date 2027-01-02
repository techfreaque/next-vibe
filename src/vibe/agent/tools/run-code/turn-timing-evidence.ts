/**
 * How long the model's own program ran in one run_code call, by tool call
 * id, for the slow-turn report (turn-timing.ts). A run that stopped at a
 * sandbox limit returns an error without its wall time, so the time its
 * program ran was counted as our slow tool execution (prod 2026-12-19
 * 10:02 IXMP6GBHdmyhXxK6: a run stopped at 120 CPU seconds after 121 s,
 * reported as 127 s of our own tool time). Same side channel as fetch-url's
 * lane timing (fetch-url-content/turn-timing-evidence.ts).
 *
 * The program's start is noted as well: a call moved to the background is read
 * while it still runs, and the turn waited on the program until then (prod
 * 2027-01-02 18:01 IXMP6GBH: 117 s of a run that stopped at 120 CPU seconds,
 * reported as our own tool time).
 */
import {
  type ReceiptCall,
  ToolCallReceipts,
} from "next-vibe/execute-tool/repository/tool-call-receipts";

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
  /**
   * "finished", the sandbox limit that stopped the program, or "running" for
   * a call that left the turn before its program ended.
   */
  outcome:
    | "running"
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

type Receipt = RunCodeTurnTiming & { startedAt?: number };

const timings = new ToolCallReceipts<Receipt>();

export function recordRunCodeTurnTiming(
  call: ReceiptCall,
  timing: RunCodeTurnTiming,
): void {
  timings.set(call, timing);
}

/** The program started; the run's end replaces this receipt. */
export function recordRunCodeStart(
  call: ReceiptCall,
  overhead: RunCodeTurnTiming["overhead"],
): void {
  timings.set(call, {
    codeWallMs: 0,
    outcome: "running",
    overhead,
    startedAt: performance.now(),
  });
}

export function takeRunCodeTurnTiming(
  call: ReceiptCall,
): RunCodeTurnTiming | undefined {
  const receipt = timings.take(call);
  if (receipt?.startedAt === undefined) {
    return receipt;
  }
  const { startedAt, ...timing } = receipt;
  return { ...timing, codeWallMs: Math.round(performance.now() - startedAt) };
}
