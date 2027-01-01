/**
 * What one tool call measured about itself, kept until the turn timing reads
 * it. Some providers count tool call ids per conversation ("execute-tool:0"),
 * so the id alone names calls of many threads: the key carries the thread.
 */
import type { ToolExecutionContext } from "next-vibe/core/execution-context";

/** The call a receipt belongs to. A tool passes its execution context. */
export type ReceiptCall = Pick<
  ToolExecutionContext,
  "threadId" | "callerToolCallId"
>;

/** Only slow calls are read, so the oldest entries are dropped. */
const MAX_RECEIPTS = 256;

export class ToolCallReceipts<T> {
  private readonly entries = new Map<string, T>();

  private key({ threadId, callerToolCallId }: ReceiptCall): string | undefined {
    return callerToolCallId
      ? JSON.stringify([threadId ?? null, callerToolCallId])
      : undefined;
  }

  get(call: ReceiptCall): T | undefined {
    const key = this.key(call);
    return key ? this.entries.get(key) : undefined;
  }

  set(call: ReceiptCall, receipt: T): void {
    const key = this.key(call);
    if (!key) {
      return;
    }
    this.entries.delete(key);
    this.entries.set(key, receipt);
    const oldest = this.entries.keys().next().value;
    if (this.entries.size > MAX_RECEIPTS && oldest !== undefined) {
      this.entries.delete(oldest);
    }
  }

  take(call: ReceiptCall): T | undefined {
    const key = this.key(call);
    if (!key) {
      return undefined;
    }
    const receipt = this.entries.get(key);
    this.entries.delete(key);
    return receipt;
  }
}
