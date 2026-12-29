/**
 * The one rule that decides whether a tool call's endLoop ends the turn.
 *
 * endLoop is a request, and what it means depends on the tool that carries it:
 * - An acting tool (cortex-write, generate_image, ...) sent with endLoop is
 *   the model's deliberate final action. The loop stops after the step. When
 *   that action failed or was refused, it finished nothing: the model reads the
 *   error and tells the user (prod 2026-12-23..27: a refused tool with endLoop
 *   left the user with an error card and no answer).
 * - A silent call (rename-thread, tool-help) does nothing the user asked for,
 *   so it cannot declare the turn finished. Its endLoop only saves the request
 *   after an answer that is already complete. While the turn still owes an
 *   answer it is ignored and the model goes on with its tools.
 *
 * "Owes an answer" is state of the whole turn, not of one step: it starts true,
 * a step that acts sets it, a step that only writes text clears it, a silent
 * step without text changes nothing. Text written BEFORE an acting tool ran is
 * an introduction, never the answer to its result (prod 2026-12-24..26: 41
 * turns of 19 users wrote an intro and called a tool, then renamed the thread
 * in a step of its own, and the loop took the intro for the answer).
 *
 * The SDK callbacks and the stream consumer see the same step at different
 * times, so each keeps its own ledger. The rule itself exists only here.
 */

import "server-only";

import { CallbackMode } from "next-vibe/execute-tool/constants";

import type { ToolCall } from "../../../chat/db";
import {
  endLoopNeedsAnswerStep,
  isAnswerHousekeepingCall,
  isThreadRenameCall,
} from "./helpers";
import type { StreamLoopState } from "./state";

/**
 * - "stop": the turn is finished.
 * - "read-results": the step also acted, the next step reads the results.
 * - "owes-answer": only silent calls, but the answer is missing. The next step
 *   keeps its tools and is told that the turn is still open.
 * - "force-answer": the same again right after that; text only.
 */
export type EndLoopVerdict =
  | "stop"
  | "read-results"
  | "owes-answer"
  | "force-answer";

interface StepCall {
  /** Leaves no result the model has to report on (the thread rename). */
  silent: boolean;
  /** Does something the user has to hear about. */
  acting: boolean;
  endLoop: boolean;
  /** Refused or failed: the call did not do what the model ended the turn on. */
  rejected: boolean;
}

export class EndLoopLedger {
  private owedBefore = true;
  private wroteText = false;
  private calls = new Map<string, StepCall>();
  /** The step before this one was a silent endLoop that was ignored. */
  private ignoredBefore = false;
  private finishedSteps = 0;
  private turnStartStep = 0;

  recordText(wroteText: boolean): void {
    this.wroteText = wroteText;
  }

  recordCall(
    toolCallId: string,
    toolName: string,
    wrappedToolName: string | undefined,
  ): void {
    this.calls.set(toolCallId, {
      silent: isThreadRenameCall(toolName, wrappedToolName),
      acting: !isAnswerHousekeepingCall(toolName, wrappedToolName),
      endLoop: false,
      rejected: false,
    });
  }

  requestEndLoop(toolCallId: string): void {
    const call = this.calls.get(toolCallId);
    if (call) {
      call.endLoop = true;
    }
  }

  rejectCall(toolCallId: string): void {
    const call = this.calls.get(toolCallId);
    if (call) {
      call.rejected = true;
    }
  }

  /**
   * The tool ran into an error. A failed rename owes the user nothing, so its
   * endLoop still counts; only a refused input (rejectCall) is worth a repair.
   */
  failCall(toolCallId: string): void {
    const call = this.calls.get(toolCallId);
    if (call && !call.silent) {
      call.rejected = true;
    }
  }

  private stepCalls(): StepCall[] {
    return [...this.calls.values()];
  }

  /** The step made calls whose outcome the model has to see. */
  private hasUnreadResults(): boolean {
    return this.stepCalls().some(
      (call) => call.acting || (call.rejected && !call.silent),
    );
  }

  /** Whether the turn still owes the user an answer after the current step. */
  owesAnswer(): boolean {
    if (this.hasUnreadResults()) {
      return true;
    }
    if (this.wroteText) {
      return false;
    }
    // A catalog lookup without text was made to go on working.
    return this.owedBefore || this.stepCalls().some((call) => !call.silent);
  }

  /** Automatic naming has no result that requires another model request. */
  canCloseAfterRename(): boolean {
    const calls = this.stepCalls();
    return (
      calls.length > 0 &&
      calls.every((call) => call.silent && !call.rejected) &&
      this.hasCompletedAnswer()
    );
  }

  /** SDK text is recorded only once a step has finished successfully. */
  hasCompletedAnswer(): boolean {
    return this.finishedSteps >= this.turnStartStep && !this.owesAnswer();
  }

  /** null: no call of the current step asked to end the loop. */
  verdict(turn: {
    /** Background tasks may end on a tool call without prose. */
    needsAnswer: boolean;
    forcedAnswerStepUsed: boolean;
  }): EndLoopVerdict | null {
    const requests = this.stepCalls().filter(
      (call) => call.endLoop && !call.rejected,
    );
    if (requests.length === 0) {
      return null;
    }
    if (requests.some((call) => call.acting)) {
      return "stop";
    }
    if (this.hasUnreadResults()) {
      return "read-results";
    }
    if (!turn.needsAnswer || !this.owesAnswer() || turn.forcedAnswerStepUsed) {
      return "stop";
    }
    // The model had a full step with tools after its first ignored endLoop and
    // again asked to end without a word: it is done working, not answering.
    return this.ignoredBefore ? "force-answer" : "owes-answer";
  }

  /** Close the current step. */
  finishStep(): void {
    const calls = this.stepCalls();
    // A message queued during the turn may be injected before this ledger saw
    // the step it followed: that step's text answers the message before it.
    const inCurrentTurn = this.finishedSteps >= this.turnStartStep;
    this.ignoredBefore =
      inCurrentTurn &&
      this.owesAnswer() &&
      calls.length > 0 &&
      calls.every((call) => !call.acting && !call.rejected) &&
      calls.some((call) => call.endLoop);
    this.owedBefore = !inCurrentTurn || this.owesAnswer();
    this.wroteText = false;
    this.calls.clear();
    this.finishedSteps += 1;
  }

  /** A queued user message enters the loop as the step `stepIndex`. */
  startUserTurn(stepIndex: number): void {
    this.owedBefore = true;
    this.ignoredBefore = false;
    this.turnStartStep = stepIndex;
  }
}

/** The rule for this turn, asked of the ledger of the caller's timeline. */
export function endLoopVerdict(
  state: StreamLoopState,
  ledger: EndLoopLedger,
): EndLoopVerdict | null {
  return ledger.verdict({
    needsAnswer: endLoopNeedsAnswerStep(state.p.toolExecutionContext),
    forcedAnswerStepUsed: state.p.ctx.forcedAnswerStepUsed,
  });
}

/** Whether the step the stream consumer is reading ends the turn. */
export function consumerEndLoopStops(state: StreamLoopState): boolean {
  const { consumerEndLoop, stepHasAnswerText } = state.p.ctx;
  consumerEndLoop.recordText(stepHasAnswerText);
  return endLoopVerdict(state, consumerEndLoop) === "stop";
}

/** The input was accepted: an endLoop on it now counts (rule in end-loop.ts). */
export function applyEndLoop(state: StreamLoopState, call: ToolCall): void {
  if (call.callbackMode === CallbackMode.END_LOOP) {
    state.p.ctx.consumerEndLoop.requestEndLoop(call.toolCallId);
  }
}
