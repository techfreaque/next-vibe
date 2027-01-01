import {
  type ReceiptCall,
  ToolCallReceipts,
} from "next-vibe/execute-tool/repository/tool-call-receipts";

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

const timings = new ToolCallReceipts<WebSearchTurnTiming>();

export function recordWebSearchTurnTiming(
  call: ReceiptCall,
  timing: WebSearchTurnTiming,
): void {
  timings.set(call, timing);
}

export function takeWebSearchTurnTiming(
  call: ReceiptCall,
): WebSearchTurnTiming | undefined {
  return timings.take(call);
}
