/**
 * Lets the AI SDK's next step wait for the stream consumer.
 *
 * The SDK reports a finished tool batch to the stream and prepares the next
 * step at once, without waiting for the consumer that writes the tool rows.
 * Preparation writes rows itself (a mid-stream summary, a wakeUp result, a
 * queued message) at the chain tip, which only the consumer moves. Written too
 * early, a summary hung off an earlier tool of a parallel batch, or off the
 * assistant before its tool row existed, and the rest of the batch became a
 * side branch (about 450 summaries on prod between 11-01 and 12-26 2026). The
 * consumer counts every step it has finished here.
 */

import "server-only";

export class ConsumedSteps {
  private count = 0;
  private stopped = false;
  private changed = Promise.withResolvers<void>();

  private notify(): void {
    this.changed.resolve();
    this.changed = Promise.withResolvers<void>();
  }

  /** A new SDK stream begins after the steps the turn's earlier runs took. */
  start(stepOffset: number): void {
    this.count = stepOffset;
    this.stopped = false;
  }

  /** The consumer handled a finish-step part: every row of the step is written. */
  finishStep(): void {
    this.count++;
    this.notify();
  }

  /** The consumer stopped: no further step will be written. */
  close(): void {
    this.stopped = true;
    this.notify();
  }

  /**
   * True once the consumer wrote `steps` steps. False when the turn aborted or
   * the consumer stopped first: the tip is then not the end of the step.
   */
  async written(steps: number, signal: AbortSignal): Promise<boolean> {
    const aborted = Promise.withResolvers<void>();
    const onAbort = (): void => aborted.resolve();
    signal.addEventListener("abort", onAbort, { once: true });
    try {
      while (this.count < steps && !this.stopped && !signal.aborted) {
        await Promise.race([this.changed.promise, aborted.promise]);
      }
      return this.count >= steps && !signal.aborted;
    } finally {
      signal.removeEventListener("abort", onAbort);
    }
  }
}
