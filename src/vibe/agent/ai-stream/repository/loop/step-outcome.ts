/**
 * What a finished model step was. Decided once per step, from protocol facts
 * (finish reason, tool calls, files, whether any visible text arrived, usage,
 * receipt), never from what the text says. onStepFinish (record-model-step.ts) books the
 * step by it, with or without tools, and complete() reads the last one.
 */

import "server-only";

import { ApiProvider } from "../../../models/models";
import type { ChatModelOption } from "../../models";
import { type ProviderCutStep, recordsOwnAttempts } from "./provider-cut";

export type StepOutcome =
  /** Delivered something, or continued a paid tool turn: the user pays. */
  | { kind: "billed" }
  | { kind: "waived"; reason: "nothing-delivered" }
  /** The provider cut, refused or left it empty and still charged: our cost. */
  | {
      kind: "absorbed";
      cause: Exclude<
        ProviderCutStep["cause"],
        "provider-timeout" | "stream-failed"
      >;
    }
  /** Delivered nothing and nobody is charged for it here. */
  | { kind: "empty" };

/** A finished tool call, by what it does (`kindOfCall` in tool-work.ts). */
export interface FinishedCall {
  /** `lookup`: only the model read something, the person got nothing of it. */
  kind: "work" | "lookup";
  /** False for a failed, refused, declined or stopped call. */
  succeeded: boolean;
}

/**
 * The most a step or a whole turn gave the person. `work`: a tool saved,
 * changed, sent or started something, or put search results in the chat.
 * `lookup`: tools only read for the model. `nothing`: no call succeeded, or
 * none ran. Reasoning counts as nothing.
 */
export type Delivery = "answer" | "media" | "work" | "lookup" | "nothing";

/**
 * What a step or turn delivered, from recorded outcomes alone, never from
 * what a text says. It does not set a price: a turn a fault ended is free
 * without an answer, media or work (finalize.ts); a rule for one step may
 * count a `lookup` as paid work.
 */
export function deliveredBy(done: {
  answerText: boolean;
  mediaCount: number;
  calls: readonly (Pick<FinishedCall, "succeeded"> &
    Partial<Pick<FinishedCall, "kind">>)[];
}): Delivery {
  if (done.answerText) {
    return "answer";
  }
  if (done.mediaCount > 0) {
    return "media";
  }
  const succeeded = done.calls.filter((call) => call.succeeded);
  if (succeeded.some((call) => call.kind === "work")) {
    return "work";
  }
  return succeeded.length > 0 ? "lookup" : "nothing";
}

/** The latest finished step of a turn. */
export interface FinishedStep {
  outcome: StepOutcome;
  /** When its request started (`ctx.stepPricingStartedAt` at the time). */
  startedAt: number | undefined;
  /** The provider's id of the request that ended the step. */
  requestId: string | null;
  finishReason: string | null;
  toolCallCount: number;
  fileCount: number;
  reasoningTokens: number;
  /** Output the provider counted, and the characters of it that reached us. */
  outputTokens: number;
  streamedOutputChars: number;
  /** The provider reported tokens or a cost for it. */
  metered: boolean;
  /** The model's next route served it mid-stream: billed as its own row. */
  failedOver: boolean;
}

export function classifyStep(step: {
  model: Pick<ChatModelOption, "apiProvider" | "creditCost">;
  finishReason: string | undefined;
  /** Visible text, a tool call or a file (helpers.ts stepProducedOutput). */
  producedOutput: boolean;
  /** Delivery of a step whose tool calls have all returned. */
  toolStepDelivery?: Delivery;
  /** Tool results were answered with nothing at all, not even hidden text. */
  emptyContinuation: boolean;
  /** This request delivered only a sidebar title and preview. */
  onlyThreadNaming?: boolean;
  /** The step answered tool results of a turn that already has a paid step. */
  continuesPaidTurn: boolean;
  metered: boolean;
  reportedCostUsd: number | null;
  failedOver: boolean;
  /** A native CLI turn is settled from its own meter, never absorbed here. */
  native: boolean;
}): StepOutcome {
  const { model, finishReason, emptyContinuation, metered } = step;
  const { apiProvider } = model;
  const refused = finishReason === "content-filter";
  if (refused && apiProvider === ApiProvider.GAB_AI && !emptyContinuation) {
    // Its refusal text is no answer. Without a receipt the plan fee covers it.
    return step.reportedCostUsd
      ? { kind: "absorbed", cause: "content-filter" }
      : { kind: "empty" };
  }
  if (
    !step.native &&
    typeof model.creditCost === "number" &&
    step.toolStepDelivery === "nothing"
  ) {
    return { kind: "waived", reason: "nothing-delivered" };
  }
  // A continuation that returned provider text can be metered even when the
  // UI shows none.
  const billable =
    !emptyContinuation &&
    (step.producedOutput ||
      (step.continuesPaidTurn &&
        metered &&
        (finishReason === "stop" || finishReason === "length")));
  if (!step.native) {
    // NanoGPT can include a tool call alongside a terminal content filter.
    // The tool-call part does not make the refused generation billable.
    // On providers whose attempts nobody else records, a metered refusal is
    // absorbed here or lost to the margin reconcile.
    if (
      refused &&
      (apiProvider === ApiProvider.NANO_GPT
        ? !step.failedOver
        : metered && !billable && !recordsOwnAttempts(apiProvider))
    ) {
      return { kind: "absorbed", cause: "content-filter" };
    }
    if (emptyContinuation) {
      return { kind: "absorbed", cause: "empty-after-tools" };
    }
    // UncensoredAI charges its flat fee for a completed empty answer, Venice
    // sends a receipt for one.
    if (
      finishReason === "stop" &&
      !billable &&
      (apiProvider === ApiProvider.UNCENSORED_AI
        ? typeof model.creditCost === "number" && metered
        : apiProvider === ApiProvider.VENICE_AI &&
          step.reportedCostUsd !== null)
    ) {
      return { kind: "absorbed", cause: "empty-stop" };
    }
    // Its own error, a malformed frame, or a stream it ended before the
    // completion event: the user pays nothing, last step or not.
    if (finishReason === "error") {
      return { kind: "absorbed", cause: "finish-error" };
    }
    if (step.onlyThreadNaming && !refused) {
      return { kind: "absorbed", cause: "thread-naming" };
    }
  }
  return billable ? { kind: "billed" } : { kind: "empty" };
}
