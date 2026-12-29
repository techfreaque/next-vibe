/**
 * Tool calls that run on after their turn (detach, wakeUp), as long as this
 * process works on them. A wakeUp call is done when the thread has answered to
 * its result, a detach call when the tool has ended.
 *
 * Calls on a connected instance are not in here: their result can arrive in
 * another process, so nobody here would learn that they ended.
 *
 * globalThis-shared for the reason given in pending-calls.ts.
 */

import "server-only";

import type { HeadlessAiStreamResult } from "../../agent/ai-stream/repository/setup/setup";
import { CallbackMode } from "../constants";

declare global {
  var __vibeBackgroundCalls: Set<Promise<void>> | undefined;
  var __vibeWakeUpWatches: Set<WakeUpWatch> | undefined;
}

function openCalls(): Set<Promise<void>> {
  globalThis.__vibeBackgroundCalls ??= new Set();
  return globalThis.__vibeBackgroundCalls;
}

function openWatches(): Set<WakeUpWatch> {
  globalThis.__vibeWakeUpWatches ??= new Set();
  return globalThis.__vibeWakeUpWatches;
}

export function openBackgroundCallCount(): number {
  return openCalls().size;
}

/** Registers a call that already runs. `work` reports its own failures. */
export function trackBackgroundCall(
  call: {
    mode: typeof CallbackMode.DETACH | typeof CallbackMode.WAKE_UP;
    threadId: string | undefined;
  },
  work: Promise<void>,
): void {
  const calls = openCalls();
  const settled = work.finally(() => calls.delete(settled));
  calls.add(settled);
  if (call.mode === CallbackMode.WAKE_UP) {
    for (const watch of openWatches()) {
      if (watch.threadId === call.threadId) {
        watch.add(settled);
      }
    }
  }
}

/** A follow-up turn has settled: who watches the thread reports it too. */
export function noteFollowUpTurn(
  threadId: string,
  turn: HeadlessAiStreamResult,
): void {
  for (const watch of openWatches()) {
    if (watch.threadId === threadId) {
      watch.followUps.push(turn);
    }
  }
}

/**
 * The wakeUp calls one run starts on its thread, also those its follow-up
 * turns start. Calls from before the watch belong to someone else: a run that
 * is itself such a call would otherwise wait for its own end.
 */
export class WakeUpWatch {
  private readonly calls: Promise<void>[] = [];
  /** The turns that answered them, each with what its own meter settled. */
  readonly followUps: HeadlessAiStreamResult[] = [];

  constructor(readonly threadId: string) {
    openWatches().add(this);
  }

  add(call: Promise<void>): void {
    this.calls.push(call);
  }

  /**
   * Waits until all of them are answered or `stop` fires. Without a time
   * limit: a call takes as long as it takes. True if there was one to answer.
   */
  async answered(stop: AbortSignal | undefined): Promise<boolean> {
    if (stop?.aborted) {
      return false;
    }
    const stopped = Promise.withResolvers<"stopped">();
    const onStop = (): void => stopped.resolve("stopped");
    stop?.addEventListener("abort", onStop, { once: true });
    try {
      let seen = 0;
      while (seen < this.calls.length) {
        seen = this.calls.length;
        const ended = await Promise.race([
          Promise.all(this.calls),
          stopped.promise,
        ]);
        if (ended === "stopped") {
          return false;
        }
      }
      return seen > 0;
    } finally {
      stop?.removeEventListener("abort", onStop);
    }
  }

  close(): void {
    openWatches().delete(this);
  }
}
