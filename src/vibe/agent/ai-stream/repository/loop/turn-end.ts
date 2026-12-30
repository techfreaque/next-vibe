/**
 * How a tool loop ends: the one owner of that decision. turn-stop.ts reports facts
 * after every tool step (afterToolStep), next-step.ts before every request
 * (beforeNextStep); only this module turns them into "go on", "stop" or
 * "answer now".
 *
 * A limit never ends the turn on a tool result: the last step the limit
 * allows runs without tools and answers from the work already done.
 * - steps: the answer is step N of N, never N + 1;
 * - credits and balance: a step starts only when the room left covers it, and
 *   a tool step only when the room covers it AND the answer after it. Output
 *   is priced at the worst case for the largest output a step of this turn
 *   wrote. The prompt is priced at the worst case for the balance (what the
 *   wallet gate admits at); for the credit limit the part already read costs
 *   what the last step was charged for it, so a cached turn is not cut early.
 *   Output is never capped, so an answer longer than any step before it, or a
 *   lost prompt cache, can pass the limit by that excess.
 * The pause and its Continue follow the answer; the history keeps every tool
 * result, so Continue does not run the paid work again.
 */

import "server-only";

import type { ChatModelOption } from "../../models";
import { worstCaseInputCredits } from "../billing/input-cost-gate";
import {
  minAffordableOutputTokens,
  worstCaseOutputCredits,
} from "../billing/output-cost-cap";
import type { ToolExecutionContextImpl } from "../run-state/stream";
import type { EndLoopVerdict } from "./end-loop";

/** A limit of ours that ends the turn with an answer step. */
export type TurnLimit =
  | "steps"
  | "credits"
  | "balance"
  | "truncated-tool-calls";

/** Why the loop sends no further request (ctx.sdkStopReason). */
export type TurnStopReason =
  | "aborted"
  | "end-loop"
  | "remote-wait"
  | "awaiting-confirmation"
  | "rename-repairs-exhausted"
  | "truncated-tool-calls"
  | "max-tool-calls"
  | "turn-step-limit"
  | "turn-credit-limit"
  | "balance"
  | "drain-checkpoint";

export type TurnEndDecision =
  | { kind: "continue" }
  /** The next step is the turn's last: no tools, the answer. `limit` null:
   *  the turn owes its answer after silent calls (end-loop.ts). */
  | { kind: "answer"; limit: TurnLimit | null }
  | { kind: "stop"; reason: TurnStopReason };

/** What stopWhen sees after a finished tool step. */
export interface FinishedStepFacts {
  aborted: boolean;
  /** endLoop's verdict for this step (end-loop.ts), null without endLoop. */
  endLoop: EndLoopVerdict | null;
  /** Only a rename after the complete answer: nothing is left to say. */
  closedAfterRename: boolean;
  awaitingConfirmation: boolean;
  waitingForRemoteResult: boolean;
  /** The limit whose answer step already ran (the model still called tools). */
  limitAnswerTaken: TurnLimit | null;
  /** The last two steps were only rejected renames. */
  renameRepairsDue: boolean;
  /** After those renames the turn still owes its answer and may get one
   *  text-only step for it. */
  renameAnswerAvailable: boolean;
  /** The turn's one text-only answer step after silent calls already ran. */
  answerStepUsed: boolean;
  /** The output limit cut the same tool's call in two steps in a row. */
  truncatedTwice: boolean;
  /** ai-run maxTurns: its own final step is prepared in prepare-next-step.ts. */
  explicitCap: { done: number; cap: number } | null;
  /** The person's step limit; null with an explicit cap. */
  stepLimit: { done: number; limit: number } | null;
  /** The person's credit limit, when one is set; null with an explicit cap. */
  creditLimit: { used: number; limit: number } | null;
  /** The node drains and this tool step can be handed over. */
  drainCheckpoint: boolean;
}

/** Why the loop stops once the answer step of a limit has run. */
const LIMIT_STOP_REASON: Record<TurnLimit, TurnStopReason> = {
  steps: "turn-step-limit",
  credits: "turn-credit-limit",
  balance: "balance",
  "truncated-tool-calls": "truncated-tool-calls",
};

/** Decide after a finished tool step, before the next one is prepared. */
export function afterToolStep(facts: FinishedStepFacts): TurnEndDecision {
  if (facts.aborted) {
    return { kind: "stop", reason: "aborted" };
  }
  if (facts.endLoop === "stop" || facts.closedAfterRename) {
    return { kind: "stop", reason: "end-loop" };
  }
  if (facts.waitingForRemoteResult) {
    return { kind: "stop", reason: "remote-wait" };
  }
  if (facts.awaitingConfirmation) {
    return { kind: "stop", reason: "awaiting-confirmation" };
  }
  // The limit's answer step ran and still called tools: the limit holds.
  if (facts.limitAnswerTaken !== null) {
    return {
      kind: "stop",
      reason: LIMIT_STOP_REASON[facts.limitAnswerTaken],
    };
  }
  // One repair attempt is enough for a housekeeping rename.
  if (facts.renameRepairsDue) {
    return facts.renameAnswerAvailable
      ? { kind: "answer", limit: null }
      : { kind: "stop", reason: "rename-repairs-exhausted" };
  }
  // A silent call's endLoop was ignored twice: the next step answers.
  const owedAnswer = facts.endLoop === "force-answer";
  if (facts.truncatedTwice) {
    return { kind: "answer", limit: "truncated-tool-calls" };
  }
  const { explicitCap, stepLimit, creditLimit } = facts;
  if (explicitCap !== null) {
    // The text-only answer owed after a silent rename does not count against
    // an explicit maxTurns.
    if (explicitCap.done >= explicitCap.cap) {
      return owedAnswer ||
        (facts.endLoop === "owes-answer" && !facts.answerStepUsed)
        ? { kind: "answer", limit: null }
        : { kind: "stop", reason: "max-tool-calls" };
    }
  }
  if (stepLimit !== null) {
    if (stepLimit.done >= stepLimit.limit) {
      return { kind: "stop", reason: "turn-step-limit" };
    }
    if (stepLimit.done + 1 >= stepLimit.limit) {
      return { kind: "answer", limit: "steps" };
    }
  }
  // Tools or a summary already spent the limit: no step fits any more.
  if (creditLimit !== null && creditLimit.used >= creditLimit.limit) {
    return { kind: "stop", reason: "turn-credit-limit" };
  }
  if (owedAnswer) {
    return { kind: "answer", limit: null };
  }
  if (facts.drainCheckpoint) {
    return { kind: "stop", reason: "drain-checkpoint" };
  }
  return { kind: "continue" };
}

/**
 * Credits one model step costs with this prompt and output, at the route's
 * worst-case prices (no cache reads): what the wallet gate admits at.
 */
export function stepCredits(
  model: ChatModelOption,
  inputTokens: number,
  outputTokens: number,
): number {
  if (typeof model.creditCost === "number") {
    return model.creditCost;
  }
  return (
    worstCaseInputCredits(model, inputTokens) +
    worstCaseOutputCredits(model, outputTokens, inputTokens)
  );
}

/** Output a step of this turn is expected to write: the most any step wrote. */
export function expectedStepOutputTokens(
  model: ChatModelOption,
  stepOutputTokens: readonly number[],
): number {
  return Math.max(minAffordableOutputTokens(model), ...stepOutputTokens);
}

/**
 * The input price the last step was charged, as a share of its worst-case
 * input price: below 1 when cache reads or a cheaper route served it. 1 when
 * the step was not measured (null) or has no per-token input price.
 */
export function measuredInputShare(
  model: ChatModelOption,
  lastStep: {
    /** Model credits the step was charged; null when not measured. */
    credits: number | null;
    inputTokens: number;
    outputTokens: number;
  },
): number {
  if (lastStep.credits === null || typeof model.creditCost === "number") {
    return 1;
  }
  const worstInput = worstCaseInputCredits(model, lastStep.inputTokens);
  if (worstInput <= 0) {
    return 1;
  }
  const output = worstCaseOutputCredits(
    model,
    lastStep.outputTokens,
    lastStep.inputTokens,
  );
  return Math.max(0, lastStep.credits - output) / worstInput;
}

/**
 * Credits a step costs whose prompt starts with `readTokens` the turn already
 * read (priced at `inputShare` of the worst case) and adds new tokens up to
 * `inputTokens` (priced at the worst case), writing `outputTokens`.
 */
export function estimatedStepCredits(
  model: ChatModelOption,
  inputShare: number,
  readTokens: number,
  inputTokens: number,
  outputTokens: number,
): number {
  if (typeof model.creditCost === "number") {
    return model.creditCost;
  }
  const read = Math.min(readTokens, inputTokens);
  const worstRead = worstCaseInputCredits(model, read);
  return (
    inputShare * worstRead +
    (worstCaseInputCredits(model, inputTokens) - worstRead) +
    worstCaseOutputCredits(model, outputTokens, inputTokens)
  );
}

/** One budget's room and what the next step and an answer after it cost. */
export interface StepBudget {
  /** What is left of this budget. */
  room: number;
  /** Credits of the next step, then of an answer step right after it. */
  nextStep: number;
  answerAfter: number;
}

/** What the next request would cost against each budget. */
export interface NextStepBudgetFacts {
  /** The person's credit limit minus this turn's spend; null without one. */
  creditLimit: StepBudget | null;
  /** The balance left for this turn (the wallet gate passed already); null
   *  when no wallet pays it (free model, the owner's own instance). */
  balance: StepBudget | null;
  /** The next step is already the turn's answer step. */
  answering: boolean;
}

/** After the next step this budget would have no room for an answer. */
function leavesNoAnswer(budget: StepBudget): boolean {
  return budget.room < budget.nextStep + budget.answerAfter;
}

/**
 * Decide before the next request: "stop" when not even this step fits the
 * credit limit, "answer" when after it no room would be left for an answer.
 * null: the step goes out as prepared.
 */
export function beforeNextStep(
  facts: NextStepBudgetFacts,
): TurnEndDecision | null {
  const { creditLimit, balance } = facts;
  if (creditLimit !== null && creditLimit.room < creditLimit.nextStep) {
    return { kind: "stop", reason: "turn-credit-limit" };
  }
  if (facts.answering) {
    return null;
  }
  if (creditLimit !== null && leavesNoAnswer(creditLimit)) {
    return { kind: "answer", limit: "credits" };
  }
  if (balance !== null && leavesNoAnswer(balance)) {
    return { kind: "answer", limit: "balance" };
  }
  return null;
}

/**
 * Sent with the answer step a limit grants (paired with toolChoice "none").
 * ai-run's maxTurns keeps its own wording (helpers.ts FINAL_STEP_INSTRUCTIONS).
 */
export function limitAnswerInstructions(limit: TurnLimit): string {
  const reason =
    limit === "steps"
      ? "This turn has reached its step limit"
      : limit === "credits"
        ? "This turn has reached its credit limit"
        : limit === "balance"
          ? "The user's credit balance is nearly used up"
          : "Your last tool call was cut off at the output limit twice in a row";
  return (
    `${reason}: this is your final step of this turn and tools are disabled. ` +
    "Write your answer to the user's last message now in plain text, based " +
    "on the tool results gathered so far. If the task is not finished, say " +
    "what you found and what remains to be done; the user can type " +
    "“continue” to go on from the saved results. Do not mention renaming " +
    "the thread."
  );
}

/**
 * A message the person sent during the reply took the answer step: it starts
 * a new turn with its own limits, so the old turn's answer and pause go.
 */
export function cancelLimitAnswer(
  ctx: Pick<
    ToolExecutionContextImpl,
    | "limitAnswer"
    | "reachedTurnStepLimit"
    | "reachedTurnCreditLimit"
    | "reachedTruncatedToolCall"
  >,
): void {
  if (ctx.limitAnswer === null) {
    return;
  }
  ctx.limitAnswer = null;
  ctx.reachedTurnStepLimit = null;
  ctx.reachedTurnCreditLimit = null;
  ctx.reachedTruncatedToolCall = null;
}
