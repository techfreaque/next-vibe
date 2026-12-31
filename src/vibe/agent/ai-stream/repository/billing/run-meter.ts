/**
 * What one run may spend, spends and is charged. The loop asks these
 * questions without knowing who counts: we do, request by request
 * (ProviderRunMeter), or an agent that sends its own requests
 * (providers/native-agent/billing/subscription-run-meter.ts).
 */

import type { ErrorResponseType } from "next-vibe/core/route/response.schema";
import type { CoreTool } from "next-vibe/platforms/ai/tools-loader";

import type { UsageRequestType } from "@/credits/db";

import type { ToolExecutionContext } from "../../../../core/execution-context";
import type { ChatModelOption } from "../../models";
import {
  type OpenUncensoredCharge,
  takeOpenUncensoredCharge,
} from "../../providers/openuncensored/openuncensored";
import type { StreamLoopParams, StreamLoopState } from "../loop/state";
import { type RequestHoldOutcome, TurnCreditHolds } from "./credit-holds";

/** The first request of a run, and what the turn can still pay. */
export interface RunReservation {
  inputTokens: number;
  /** What the first request is expected to cost. */
  expectedCredits: number;
  budgetModel: ChatModelOption;
  remainingCredits: number;
  /** What the turn's own credit limit leaves; undefined without a limit. */
  turnCreditsRemaining?: number;
}

/** Usage a run measured itself, for the whole turn. */
export interface MeasuredUsage {
  inputTokens: number;
  outputTokens: number;
  cachedInputTokens: number;
  cacheWriteTokens: number;
  requestCount: number;
}

export interface StepTokens {
  inputTokens: number;
  outputTokens: number;
  cachedInputTokens: number;
  cacheWriteTokens: number;
  hourWriteTokens: number;
}

export interface RunMeter {
  /** Credits held for the requests in flight. */
  readonly holds: TurnCreditHolds;
  /** Whether the run may start; the refusal is already shown in the chat. */
  admit(): Promise<ErrorResponseType | null>;
  /** Hold the credits the run starts with. */
  reserve(first: RunReservation): Promise<RequestHoldOutcome>;
  /** The turn's own measurement; null when the loop counts its steps. */
  measured(): MeasuredUsage | null;
  /** A finished step's usage, as the SDK reports it. */
  observeStep(usage: StepTokens): void;
  /** Lets a tool the run calls spend from the same credits. */
  wrapTool(tool: CoreTool): CoreTool;
  toolFinished(toolCallId: string, stopping: boolean): Promise<void>;
  /**
   * The model charge when a receipt or a measurement sets it, the same one on
   * every call. null: the finished steps are charged as counted.
   */
  charge(requestType: UsageRequestType): Promise<OpenUncensoredCharge | null>;
  /** Free what the charge did not settle. */
  finish(): Promise<void>;
}

/** What a meter reads from the loop it belongs to. */
export type RunMeterState = Pick<
  StreamLoopState,
  "servedRouteSwitches" | "wireBillingModel"
> & {
  p: Pick<
    StreamLoopParams,
    | "ctx"
    | "locale"
    | "logger"
    | "maxToolCalls"
    | "model"
    | "modelConfig"
    | "modelCost"
    | "streamAbortController"
    | "t"
    | "threadId"
    | "toolExecutionContext"
    | "user"
  >;
};

export type CreateRunMeter = (state: RunMeterState) => RunMeter;

/** Requests the loop sends itself: one hold each, charged by step or receipt. */
export class ProviderRunMeter implements RunMeter {
  readonly holds: TurnCreditHolds;
  private receipt?: Promise<OpenUncensoredCharge | null>;

  constructor(private readonly state: RunMeterState) {
    this.holds = new TurnCreditHolds(state);
  }

  admit(): Promise<null> {
    return Promise.resolve(null);
  }

  reserve({
    inputTokens,
    expectedCredits,
    budgetModel,
    remainingCredits,
  }: RunReservation): Promise<RequestHoldOutcome> {
    return this.holds.reserve({
      inputTokens,
      expectedCredits,
      budgetModel,
      remainingCredits,
    });
  }

  measured(): null {
    return null;
  }

  observeStep(): void {
    // The loop's token counters read every step.
  }

  wrapTool(tool: CoreTool): CoreTool {
    return tool;
  }

  toolFinished(): Promise<void> {
    return Promise.resolve();
  }

  charge(requestType: UsageRequestType): Promise<OpenUncensoredCharge | null> {
    const { p, servedRouteSwitches, wireBillingModel } = this.state;
    // A wire receipt belongs to one route. Finished steps from earlier routes
    // are settled by the route split using their recorded step costs.
    if (
      !wireBillingModel ||
      servedRouteSwitches?.some(({ counters }) => counters.tokenStepCount > 0)
    ) {
      return Promise.resolve(null);
    }
    this.receipt ??= takeOpenUncensoredCharge(
      wireBillingModel,
      requestType,
      p.ctx.measuredPrompt,
      p.ctx.unchargedRequests,
      p.ctx.shownPrice,
    );
    return this.receipt;
  }

  finish(): Promise<void> {
    return this.holds.releaseAll();
  }
}

/** What the ledger calls a request of this turn. */
export function turnRequestType(
  toolExecutionContext: ToolExecutionContext,
): "cron-turn" | "headless-turn" | "chat-turn" {
  return toolExecutionContext.cronTaskId
    ? "cron-turn"
    : toolExecutionContext.headless
      ? "headless-turn"
      : "chat-turn";
}
