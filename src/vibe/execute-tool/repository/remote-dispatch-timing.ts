/**
 * How a WAIT/END_LOOP tool call dispatched to a connected peer instance ended,
 * keyed by the AI SDK toolCallId, for the AI turn's slow-phase evidence
 * (turn-timing.ts). A 90 s "tool-execution" step on a trivial tool is the peer
 * not answering inside the inline wait (the call parks for a late result), not
 * our tool: the slow-turn row must say so, with the peer and its transport.
 */
import "server-only";

export type RemoteDispatchOutcome =
  | "result"
  | "failed"
  | "wait-upgraded"
  /** No answer inside the inline wait and the peer's socket is gone. */
  | "peer-lost"
  | "result-channel-lost"
  | "cancelled";

export interface RemoteDispatchReceipt {
  /** The peer's instance label on this account (never a user id). */
  instanceId: string;
  outcome: RemoteDispatchOutcome;
  /** How this side reaches the peer (request leg). */
  requestTransport: string;
  /** How the peer reaches this side (result leg), when known. */
  resultTransport: string | null;
  inlineTimeoutMs: number;
  /** Request sent to result, timeout, loss or cancel. */
  waitMs: number;
}

const receipts = new Map<string, RemoteDispatchReceipt>();
const MAX_RECEIPTS = 256;

export function recordRemoteDispatchReceipt(
  toolCallId: string | undefined,
  receipt: RemoteDispatchReceipt,
): void {
  if (!toolCallId) {
    return;
  }
  receipts.delete(toolCallId);
  receipts.set(toolCallId, receipt);
  if (receipts.size > MAX_RECEIPTS) {
    const oldest = receipts.keys().next().value;
    if (oldest !== undefined) {
      receipts.delete(oldest);
    }
  }
}

export function takeRemoteDispatchReceipt(
  toolCallId: string,
): RemoteDispatchReceipt | undefined {
  const receipt = receipts.get(toolCallId);
  receipts.delete(toolCallId);
  return receipt;
}
