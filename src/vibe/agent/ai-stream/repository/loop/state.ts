/**
 * Shared state contract for the StreamLoop modules.
 *
 * StreamLoop's per-part / per-step logic lives in sibling modules that share
 * mutable instance state. StreamLoopState describes exactly the members those
 * extracted functions need; StreamLoop implements it (structurally) and passes
 * `this` as the first argument, so all state mutations land on the live loop
 * instance.
 */

import "server-only";

import type {
  LanguageModel,
  ModelMessage,
  streamText as aiStreamText,
} from "ai";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { CoreTool } from "next-vibe/platforms/ai/tools-loader";

import type { ToolExecutionContext } from "../../../../core/execution-context";
import type { ChatModelId, ChatModelOption } from "../../models";
import type { NativeTurnSession } from "../../providers/native-agent/session";
import type { OpenUncensoredCharge } from "../../providers/openuncensored/openuncensored";
import type { RouteFailoverCharge } from "../../providers/routing/route-failover";
import type { AiStreamT } from "../../stream/i18n";
import type { SystemPromptParams } from "../../system-prompt/builder";
import type { DailyLimit } from "../billing/credit-validator-handler";
import type { CreateRunMeter, RunMeter } from "../billing/run-meter";
import type { TokenCounters } from "../billing/token-accumulator";
import type { TurnSpendSeat } from "../billing/turn-spend";
import type { DecideCompaction } from "../compacting/notice";
import type { ProviderFactory } from "../model-choice/infra";
import type { ReasoningEffort } from "../reasoning-effort";
import type { ToolExecutionContextImpl } from "../run-state/stream";
import type { StreamingTTSHandler } from "../speech/streaming-tts";
import type { TurnTiming } from "../timing/turn-timing";
import type { FallbackToolOutputs } from "../tools/fallback-tool-outputs";
import type { TruncatedToolCalls } from "../tools/truncated-tool-calls";
import type { onStepFinish } from "./record-model-step";

export type ModelStepUsage = Pick<
  Parameters<typeof onStepFinish>[1],
  "usage" | "providerMetadata" | "files"
>;

/** Everything a StreamLoop needs, assembled by setup + the orchestrator. */
export interface StreamLoopParams {
  provider: ReturnType<typeof ProviderFactory.getProviderForModel>;
  modelConfig: ChatModelOption;
  shownPrice?: ChatModelOption;
  nativeSession?: NativeTurnSession | undefined;
  messages: ModelMessage[];
  streamAbortController: AbortController;
  systemPrompt: string;
  trailingSystemMessage?: string;
  tools: Record<string, CoreTool> | undefined;
  toolsConfig: Map<
    string,
    { requiresConfirmation?: boolean; credits: number; label: string }
  >;
  /** Set of tool names the model is allowed to execute. null = all allowed. */
  activeToolNames: Set<string> | null;
  ctx: ToolExecutionContextImpl;
  timing?: TurnTiming;
  threadId: string;
  model: ChatModelId;
  skill: string;
  isIncognito: boolean;
  /** This local interactive turn can be resumed from persisted history. */
  canCheckpointForDrain?: boolean;
  userId: string | undefined;
  emittedToolResultIds: Set<string> | undefined;
  ttsHandler: StreamingTTSHandler | null;
  user: JwtPayloadType;
  locale: CountryLanguage;
  logger: EndpointLogger;
  t: AiStreamT;
  toolExecutionContext: ToolExecutionContext;
  /**
   * Spendable credits (free + paid) when the turn started. The
   * stop-before-next-step check is bounded by this minus what the turn
   * already spent (core/output-cost-cap.ts); a step's output is not.
   */
  creditBalance: number;
  freeTierReservationId?: string;
  dailyLimit?: DailyLimit;
  /** Flat pre-check cost of the model (0 = free model: never capped). */
  modelCost: number;
  /** The meter of this run's route; by default the loop's own requests. */
  createMeter?: CreateRunMeter;
  /** Receives the SDK's final step usage, including steps with no visible output. */
  onModelStepUsage?:
    | ((step: ModelStepUsage, requestStartedAt: number | undefined) => void)
    | undefined;
  /** Saved chat limit on tool-call rounds. */
  turnStepLimit?: number;
  /** Saved chat limit on credits one turn may spend (undefined or 0 = no limit). */
  turnCreditLimit?: number;
  /**
   * Re-reads the user's saved turn limits between steps so Settings changes
   * saved mid-turn apply to the running turn and queued follow-up turns.
   */
  refreshTurnLimits?: () => Promise<{
    turnStepLimit?: number;
    turnCreditLimit?: number;
  } | null>;
  /** Explicit ai-run maxTurns override, including its final answer step. */
  maxToolCalls?: number;
  /** The effort this run was started with; undefined = the model's default. */
  reasoningEffort?: ReasoningEffort;
  imageSize?: string;
  imageQuality?: string;
  musicDuration?: string;
  /** Params to rebuild the system prompt per-step for fresh cortex context */
  systemPromptParams?: SystemPromptParams;
  /**
   * Real-token threshold (from API) above which mid-stream compacting fires in
   * prepareStep. Only set when tools are present (tool-loop sessions).
   * Computed as Math.min(effectiveCompactTrigger, floor(contextWindow *
   * COMPACT_TRIGGER_PERCENTAGE)) — the same logic as pre-stream compacting,
   * applied to real API-reported input token counts.
   */
  midStreamCompactingThreshold: number;
  /** Params forwarded to MidStreamCompactingHandler when mid-stream compacting triggers. */
  midStreamCompactingParams: {
    decideCompaction?: DecideCompaction;
    model: ChatModelId;
    skill: string;
    threadId: string;
    isIncognito: boolean;
    userId: string | undefined;
    user: JwtPayloadType;
    providerModel: Parameters<typeof aiStreamText>[0]["model"];
    t: AiStreamT;
  };
}

/** The most recent model request, sized and summarised for the log. */
export interface SentPrompt {
  messages: readonly ModelMessage[];
  step: number;
  system: string;
}

/** The turn left `modelConfig` for the next route after these counters. */
export interface ServedRouteSwitch {
  readonly modelConfig: ChatModelOption;
  readonly counters: TokenCounters;
  /** ctx.providerJobIds.length at the switch. */
  readonly providerJobCount: number;
}

/** Return type from assistant message preparation */
export interface AssistantPrepResult {
  currentAssistantMessageId: string | null;
  currentAssistantContent: string;
  isInReasoningBlock: boolean;
  currentParentId: string | null;
}

/**
 * The slice of StreamLoop that the extracted part/step/finalize modules
 * operate on. StreamLoop implements this interface; extracted functions take
 * it as their first argument.
 */
export interface StreamLoopState {
  readonly p: StreamLoopParams;
  /** Outcomes of discovered tools the loop runs itself (fallback-tool-outputs.ts). */
  readonly fallbackToolOutputs: FallbackToolOutputs;
  /** Tool calls cut off at the output limit this run (truncated-tool-calls.ts). */
  readonly truncatedToolCalls: TruncatedToolCalls;
  /** What the run may spend, spends and is charged. */
  readonly meter?: RunMeter;
  /** This run's place in the turn's shared credit count. */
  readonly spendSeat?: TurnSpendSeat;
  /** The model whose wire receipts set the charge, when its route has them. */
  readonly wireBillingModel?: LanguageModel;
  takeWireCharge?(): Promise<OpenUncensoredCharge | null>;
  /**
   * Charge rows of the requests a step-billed model (NanoGPT) failed over to
   * its next route mid-stream (route-failover.ts). Wire-billed models carry
   * theirs in `takeWireCharge().failoverCharges`.
   */
  takeRouteFailoverCharges?(): Promise<RouteFailoverCharge[]>;
  /**
   * Routes a refusal failover moved this turn OFF, oldest first
   * (route-refusal-failover.ts): each switch keeps the route that served the
   * steps before it, so every route gets its own charge row.
   */
  readonly servedRouteSwitches?: readonly ServedRouteSwitch[];
  /** Usage the watchdog saw before the last model dispatch it admitted. */
  readonly taskModelAdmission?: {
    completedModelSteps: number;
    accruedModelCredits: number;
  };
  /**
   * The step in flight was failed over to the model's next route: its
   * output is that route's own charge row, never a cut-off estimate here.
   */
  cutOffStepFailedOver?(): boolean;
  /**
   * Report the step whose model call finished while its tools ran (the turn
   * ended before the SDK reported it), so its real usage is billed. True
   * when such a step was settled: it is no cut-off step.
   */
  settleFinishedModelCall?(): boolean;

  advanceTip(messageId: string | null): void;

  ensureAssistantMessage(
    initialParentId: string | null,
  ): Promise<AssistantPrepResult>;

  finalizeAssistant(params: {
    currentAssistantMessageId: string;
    currentAssistantContent: string;
    isInReasoningBlock: boolean;
    finishReason: string | null | undefined;
    totalTokens: number | null | undefined;
    promptTokens: number | null | undefined;
    completionTokens: number | null | undefined;
  }): Promise<void>;
}
