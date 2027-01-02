/**
 * What a turn has come to so far: its last message, what it cost and how it
 * failed. The turn fills it while it runs. Whoever ends the turn or waits for
 * its answer reads it from here.
 */

import "server-only";

import type { ErrorResponseType } from "next-vibe/core/route/response.schema";

import { stripThinkTags } from "../../../media/text-to-speech/content-processing";
import { settledBudgetCredits } from "../../../usage-meter/budget";
import type { WakeUpPayload } from "../revival/revival";
import type { ToolExecutionContextImpl } from "../run-state/stream";
import type { HeadlessAiStreamResult } from "../setup/setup";

export class TurnOutcome {
  lastAiMessageContent: string | null = null;
  assistantMessageWritten = false;
  cancelledBeforeOutput = false;
  lastGeneratedMediaUrl: string | null = null;
  errorText: HeadlessAiStreamResult["errorText"] = null;
  providerErrorText: string | null = null;
  providerFailureFinishReason: HeadlessAiStreamResult["providerFailureFinishReason"] =
    null;
  answerOutcome: HeadlessAiStreamResult["answerOutcome"];
  steps = 0;
  totalCreditsDeducted = 0;
  totalCreditsCharged = 0;
  budgetCredits = 0;
  /** The turn was refused before its first model call. */
  refusal: ErrorResponseType | undefined;
  /** A deploy ended this process's part of the turn: what is left to do. */
  drainHandoff:
    | {
        leafMessageId: string;
        remainingSteps: number;
        remainingCredits: number;
      }
    | undefined;
  /** The end of this turn started the next one, from a waiting message. */
  queuedTurnStarted = false;
  /** Finished background results; what the turn did not take in continues after it. */
  readonly wakeUps: WakeUpPayload[] = [];

  /** Starts with the id reserved for the answer, until a message is written. */
  constructor(public lastAiMessageId: string) {}

  /**
   * The model has stopped. Compaction, tool steps and finalization all charged
   * this turn's writer, also when no assistant row was ever written.
   */
  settle(ctx: ToolExecutionContextImpl): void {
    const { dbWriter } = ctx;
    this.totalCreditsDeducted = dbWriter.totalCreditsDeducted;
    this.totalCreditsCharged = dbWriter.totalCreditsCharged;
    this.budgetCredits = settledBudgetCredits(dbWriter);
    this.providerFailureFinishReason = ctx.providerFailureFinishReason;
    this.answerOutcome = ctx.answerOutcome;
    this.steps = ctx.tokenStepCount;
    this.errorText = dbWriter.lastErrorText;
    this.providerErrorText =
      ctx.providerFailureFinishReason === "content-filter"
        ? ctx.providerFailureFinishReason
        : (ctx.lastProviderErrorText ??
          this.providerErrorText ??
          ctx.providerFailureFinishReason);
    if (dbWriter.lastAssistantMessageId) {
      this.assistantMessageWritten = true;
      this.lastAiMessageId = dbWriter.lastAssistantMessageId;
      const last =
        dbWriter.lastAssistantContent ?? (ctx.currentAssistantContent || null);
      // A turn can close with an empty step after its answer, for example after
      // the thread rename. Who waits for the turn gets the answer, not that.
      this.lastAiMessageContent =
        !stripThinkTags(last ?? "") && ctx.consumerEndLoop.hasCompletedAnswer()
          ? (ctx.answerContent ?? last)
          : last;
      this.lastGeneratedMediaUrl = dbWriter.lastGeneratedMediaUrl;
    }
  }

  /**
   * Whether this reply leaves a next turn to prepare a summary for. A turn
   * that already runs would only wait for it (prod 2027-01-02 r1VohPNv: 21 s).
   */
  get leavesNextTurnAhead(): boolean {
    return (
      this.assistantMessageWritten &&
      !this.drainHandoff &&
      !this.providerErrorText &&
      !this.queuedTurnStarted
    );
  }

  headlessResult(
    threadId: string,
    pinnedToolCount: number,
  ): HeadlessAiStreamResult {
    return {
      threadId,
      lastAiMessageId: this.lastAiMessageId,
      lastAiMessageContent: this.lastAiMessageContent,
      assistantMessageWritten: this.assistantMessageWritten,
      cancelledBeforeOutput: this.cancelledBeforeOutput,
      lastGeneratedMediaUrl: this.lastGeneratedMediaUrl,
      providerErrorText: this.providerErrorText,
      errorText: this.errorText,
      providerFailureFinishReason: this.providerFailureFinishReason,
      answerOutcome: this.answerOutcome,
      steps: this.steps,
      totalCreditsDeducted: this.totalCreditsDeducted,
      totalCreditsCharged: this.totalCreditsCharged,
      budgetCreditsUsed: this.budgetCredits,
      pinnedToolCount,
    };
  }
}
