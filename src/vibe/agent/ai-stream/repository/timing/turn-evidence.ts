/** What is measured while a turn runs, before anybody judges it. */
import type {
  MediaProviderAttempt,
  MediaToolTiming,
} from "../../../media/shared/media-tool-timing";
import type { WebSearchTurnTiming } from "../../../tools/web-search/turn-timing-evidence";
import type {
  describeProviderTransportError,
  ProviderGateRelease,
  ProviderResponseTiming,
  WireOutputKind,
  WireTextHold,
} from "../../providers/wire/stream-transport";
import type {
  BridgeTextSource,
  BridgeVideoPreparation,
} from "../attachments/bridge-provider-time";
import type { HistoryPreparationTiming } from "../context/history";
import type { CompactionDecisionTiming } from "../context/token-budget";
import type { ReasoningEffort } from "../reasoning-effort";
import type { AbortReason, StreamAbortError } from "../run-state/constants";
import type { TurnTimingMetadata } from "./turn-timing-schema";

export type Step = TurnTimingMetadata["steps"][number];
export type Attempt = Step["attempts"][number];

/** Stage name the cortex prompt build reports for the embedding wait. */
export const MESSAGE_EMBED_WAIT_STAGE = "cortex:message-embed-wait";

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
  sttMs?: number;
  providerMsByVendor?: Record<string, number>;
  providerReceipts?: readonly MediaProviderAttempt[];
  videoPreparation?: BridgeVideoPreparation;
  creditWaitMs?: number;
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
  /** All chars streamed when a retry ran: usage counts the last attempt. */
  resentWrittenChars?: number;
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

export type AccessStage =
  | "threadNotification"
  | "modelSource"
  | "publicConsent"
  | "modelConsent"
  | "threadAccess"
  | "backgroundAdmission"
  | "headlessIntake"
  | "turnSettings"
  | "relayResolution"
  | "queueAdmission"
  | "remoteEventContext"
  | "incognitoHistoryAccess";

export type ModelCreditStage =
  | "fixtureReplay"
  | "quotaPromptHistory"
  | "creditValidation";

export type ThreadPreparationTiming = {
  operationMs: number;
  ensureThreadMs: number;
  userMessageMs: number;
  voiceTranscribed: boolean;
};

export type StreamOutputChars = {
  text: number;
  reasoning: number;
  toolInput: number;
};

export type TransportFailure = ReturnType<
  typeof describeProviderTransportError
> & {
  aborted: boolean;
  abortReason?: AbortReason | "signal_timeout";
  cancelSource?: StreamAbortError["cancelSource"];
  /** Class and name of an abort reason that is neither ours nor a timeout. */
  abortReasonName?: string;
};

export type WireOutputTiming = {
  first: { receivedAtMs: number; kind: WireOutputKind };
  lastOutputAtMs: number;
  lastKind: WireOutputKind;
  events: number;
  toolInputEvents: number;
  toolInputTailAtMs?: number;
  eofReadWaitMs?: number;
  longestGap?: {
    startingAtMs: number;
    ms: number;
    previousKind: WireOutputKind;
    nextKind: WireOutputKind;
    bodyReads: number;
    bodyBytes: number;
    comments: number;
    controlFrames: number;
  };
};

/** The raw measurements of one turn: turn-timing.ts writes them, the slow-turn files only read them. */
export class TurnEvidence {
  readonly accessStages: Partial<Record<AccessStage, number>> = {};
  readonly modelCreditStages: Partial<Record<ModelCreditStage, number>> = {};
  readonly steps: Step[] = [];
  /**
   * Kept off the message snapshot (users read message metadata): only the
   * slow-turn evidence and the ledger row carry the provider's request id.
   */
  readonly providerRequestIds = new WeakMap<Attempt, string>();
  readonly providerStreamResponseIds = new WeakMap<Attempt, string>();
  readonly providerResponseTiming = new WeakMap<
    Attempt,
    ProviderResponseTiming
  >();
  readonly providerTransportFailures = new WeakMap<Attempt, TransportFailure>();
  readonly providerWireOutput = new WeakMap<Attempt, WireOutputTiming>();
  readonly providerWirePrelude = new WeakMap<
    Attempt,
    {
      comments: number;
      controlFrames: number;
      firstEventAtMs: number;
      lastEventAtMs: number;
      terminalErrorAtMs?: number;
    }
  >();
  readonly providerServingHosts = new WeakMap<Attempt, string>();
  // The slot can belong to another turn, so only operator logs carry this receipt.
  readonly providerGateReleases = new WeakMap<Attempt, ProviderGateRelease>();
  /** Largest text hold of the stream processor per request (held-output). */
  readonly providerTextHolds = new WeakMap<Attempt, WireTextHold>();
  readonly stepOutputChars = new WeakMap<Step, StreamOutputChars>();
  readonly sdkOutputWindows = new WeakMap<
    Step,
    {
      lastAtMs: number;
      longest?: { startAtMs: number; endAtMs: number; endsAtToolCall: boolean };
    }
  >();
  readonly stepToolMessageIds = new Map<number, Map<string, string | null>>();
  readonly slowestToolCallIds = new Map<number, string>();
  readonly mediaToolTimings = new Map<number, MediaToolTiming>();
  readonly webSearchTimings = new Map<number, WebSearchTurnTiming>();
  readonly stepSpeechAttempts = new Map<
    number,
    readonly MediaProviderAttempt[]
  >();
  readonly initialCompactionProviders: CompactionProviderTiming[] = [];
  historyPreparation?: HistoryPreparationTiming;
  compactionDecision?: CompactionDecisionTiming;
  threadPreparation?: ThreadPreparationTiming;
  /** Longest time per stage inside the turn's system prompt build. */
  readonly systemPromptStages = new Map<string, number>();
  readonly attachmentBridgeCalls: AttachmentBridgeCall[] = [];
  readonly stepCompactionProviders = new Map<
    number,
    CompactionProviderTiming[]
  >();
}

/** The longest bridge call first. */
export function bridgeCallsByTime(
  evidence: TurnEvidence,
): AttachmentBridgeCall[] {
  return evidence.attachmentBridgeCalls.toSorted(
    (a, b) => b.elapsedMs - a.elapsedMs,
  );
}
