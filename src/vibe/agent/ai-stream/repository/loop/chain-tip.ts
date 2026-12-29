/**
 * Chain-tip bookkeeping for the StreamLoop: which message the next written
 * message hangs off. One rule for every writer: whoever writes a row hangs it
 * off the tip and moves the tip to it. The stream consumer writes a step's rows;
 * step preparation writes between steps, after the consumer finished the step
 * (consumed-steps.ts), so the two never move the tip at the same time. Local,
 * relayed and resumed turns run the same loop and the same rule.
 */

import type { ToolExecutionContextImpl } from "../run-state/stream";

/** The tip fields of the stream context. */
export type ChainTip = Pick<
  ToolExecutionContextImpl,
  "currentParentId" | "lastParentId"
>;

/** Advance the tip to a newly written message: the next one is its child. */
export function advanceChainTip(tip: ChainTip, messageId: string | null): void {
  tip.currentParentId = messageId;
  tip.lastParentId = messageId;
}
