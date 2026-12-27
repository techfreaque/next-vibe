/**
 * What a finished model step was. Decided once per step, from protocol facts
 * (finish reason, tool calls, files, whether any visible text arrived, usage,
 * receipt), never from what the text says. onStepFinish (steps.ts) books the
 * step by it, with or without tools, and complete() reads the last one.
 */

import "server-only";

import { ApiProvider } from "../../../models/models";
import type { ChatModelOption } from "../../models";
import { type ProviderCutStep, recordsOwnAttempts } from "./provider-cut";

export type StepOutcome =
  /** Delivered something, or continued a paid tool turn: the user pays. */
  | { kind: "billed" }
  /** Refused by a provider that states a price for its refusals (Gab). */
  | { kind: "refusal-receipt" }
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
  /** Tool results were answered with nothing at all, not even hidden text. */
  emptyContinuation: boolean;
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
    return { kind: "refusal-receipt" };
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
  }
  return billable ? { kind: "billed" } : { kind: "empty" };
}
