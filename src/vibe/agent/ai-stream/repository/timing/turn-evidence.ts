/** What is measured while a turn runs, before anybody judges it. */
import type { MediaProviderAttempt } from "../../../media/shared/media-tool-timing";
import type { BridgeTextSource } from "../attachments/bridge-provider-time";
import type { ReasoningEffort } from "../reasoning-effort";
import type { AbortReason } from "../run-state/constants";
import type { TurnTimingMetadata } from "./turn-timing-schema";

export type Step = TurnTimingMetadata["steps"][number];
export type Attempt = Step["attempts"][number];

export type AttachmentBridgeCall = {
  /** "attachment" = a user upload, "tool-media" = a generated media result. */
  source: "attachment" | "tool-media";
  modality: string;
  /** Bridge model resolved for the modality (a fallback may have answered). */
  bridgeModel: string | null;
  /** Model that actually succeeded when a fallback replaced `bridgeModel`. */
  servingModel?: string;
  elapsedMs: number;
  /**
   * Time inside the bridge models' requests (every attempt, fallbacks
   * included), measured around each provider call. Undefined when the bridge
   * made no measured model call.
   */
  providerMs?: number;
  providerMsByVendor?: Record<string, number>;
  providerReceipts?: readonly MediaProviderAttempt[];
  outcome: "described" | "failed" | "cancelled" | "unchanged";
  failReason?: string;
  /** Audio attachments: stt (dedicated route) or llm-bridge produced the text. */
  textPath?: BridgeTextSource["path"];
  textReason?: BridgeTextSource["reason"];
  textProvider?: string;
  textModel?: string;
  /** Why an audio attachment fell back from STT to the LLM bridge. */
  sttFallback?: "stt-failed" | "no-speech" | "stt-unavailable";
};

export type CompactionProviderTiming = {
  /** Vendor that ran the compaction call (names the slow-wait row). */
  apiProvider: string;
  providerModel: string;
  estimatedInputTokens: number;
  inputMessageCount: number;
  requestedReasoningEffort: ReasoningEffort | null;
  elapsedMs: number;
  preparationMs?: number;
  sdkProviderMs?: number;
  sdkRequestCount?: number;
  lastSdkRequestStartMs?: number;
  sdkTimeToFirstOutputMs?: number;
  sdkLongestOutputGapMs?: number;
  sdkStepEndMs?: number;
  finishPartMs?: number;
  settlementMs?: number;
  persistenceMs?: number;
  releaseHoldMs?: number;
  providerRequestId?: string;
  requestStartedAt?: string;
  providerResponseDate?: string;
  edgeRequestId?: string;
  firstReasoningMs?: number;
  firstSummaryMs?: number;
  lastSummaryMs?: number;
  summaryDeltaCount?: number;
  longestSummaryGapMs?: number;
  /** Provider attempts replaced mid-summary by the wrapper's retry. */
  summaryRetries?: number;
  midStreamPartition?: {
    triggerTokens: number;
    fixedContextTokens: number;
    priorSummaryTokens: number;
    middleTokens: number;
    recentTokens: number;
  };
  inputTokens?: number;
  outputTokens?: number;
  reasoningTokens?: number;
  summaryChars: number;
  finishReason?: NonNullable<Step["providerCompletion"]>["finishReason"];
  interruption?: "outer-stream" | "stream-abort" | null;
  outerAbortReason?: AbortReason;
};
