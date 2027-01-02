/**
 * Tool calls that run on after their turn (detach, wakeUp), as long as this
 * process works on them. A wakeUp call is done when the thread has answered to
 * its result, a detach call when the tool has ended.
 *
 * A run also waits for its calls on a connected instance (remote-wake-ups.ts).
 * A command does not: any process of this instance can receive their result.
 *
 * globalThis-shared for the reason given in pending-calls.ts.
 */

import "server-only";

import { z } from "zod";

import type { HeadlessAiStreamResult } from "../../agent/ai-stream/repository/setup/setup";
import { aiRunOutcomeSchema } from "../../agent/ai-stream/run/enum";
import { CallbackMode } from "../constants";

/** What a follow-up turn cost and how it failed: its text is in the thread. */
export const followUpTurnSchema = z.object({
  /** The same turn can be reported by this process and by the signal. */
  turnId: z.string(),
  totalCreditsDeducted: z.number().optional(),
  totalCreditsCharged: z.number().optional(),
  budgetCreditsUsed: z.number().optional(),
  providerErrorText: z.string().nullable().optional(),
  answerOutcome: aiRunOutcomeSchema.optional(),
  steps: z.number().optional(),
  providerFailureFinishReason: z
    .enum(["error", "content-filter"])
    .nullable()
    .optional(),
});

export type FollowUpTurn = z.infer<typeof followUpTurnSchema> &
  /** Only known in the process that ran the turn. */
  Pick<HeadlessAiStreamResult, "errorText">;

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

export function watchesOf(threadId: string | undefined): WakeUpWatch[] {
  return [...openWatches()].filter((watch) => watch.threadId === threadId);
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
    for (const watch of watchesOf(call.threadId)) {
      watch.add(settled);
    }
  }
}

/** A follow-up turn has settled: who watches the thread reports it too. */
export function noteFollowUpTurn(
  threadId: string,
  turn: HeadlessAiStreamResult,
): void {
  const followUp: FollowUpTurn = {
    turnId: crypto.randomUUID(),
    totalCreditsDeducted: turn.totalCreditsDeducted,
    totalCreditsCharged: turn.totalCreditsCharged,
    budgetCreditsUsed: turn.budgetCreditsUsed,
    providerErrorText: turn.providerErrorText,
    answerOutcome: turn.answerOutcome,
    steps: turn.steps,
    errorText: turn.errorText,
    providerFailureFinishReason: turn.providerFailureFinishReason,
  };
  for (const watch of watchesOf(threadId)) {
    watch.note(followUp);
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
  readonly followUps: FollowUpTurn[] = [];
  private readonly closing = Promise.withResolvers<void>();
  /** Nobody waits here any more. */
  readonly closed = this.closing.promise;

  constructor(readonly threadId: string) {
    openWatches().add(this);
  }

  add(call: Promise<void>): void {
    this.calls.push(call);
  }

  note(turn: FollowUpTurn): void {
    if (!this.followUps.some(({ turnId }) => turnId === turn.turnId)) {
      this.followUps.push(turn);
    }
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
    this.closing.resolve();
  }
}
