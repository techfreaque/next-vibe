import "server-only";

import { createHash } from "node:crypto";

import type { StepResult, ToolSet } from "ai";
import { errorResponseSchema } from "next-vibe/core/route/error-response.schema";
import { type WidgetData, WidgetDataSchema } from "next-vibe/core/utils/json";
import { AWAIT_TASK_ALIAS } from "next-vibe/execute-tool/await-task/constants";
import { EXECUTE_TOOL_ALIAS } from "next-vibe/execute-tool/constants";
import { takeRemoteDispatchReceipt } from "next-vibe/execute-tool/repository/remote-dispatch-timing";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import type { EndpointLogger } from "next-vibe/logger/types";
import { loggedToolName } from "next-vibe/platforms/ai/tool-arguments";
import { z } from "zod";

import { ChatMessageRole } from "../../../chat/enum";
import { CORTEX_EXEC_ALIAS } from "../../../cortex/constants";
import {
  type MediaProviderAttempt,
  type MediaToolTiming,
  takeMediaToolTiming,
} from "../../../media/shared/media-tool-timing";
import { ApiProvider } from "../../../models/models";
import {
  FETCH_URL_ALIAS,
  FETCH_URL_SHORT_ALIAS,
} from "../../../tools/fetch-url-content/constants";
import { takeFetchUrlTurnTiming } from "../../../tools/fetch-url-content/turn-timing-evidence";
import { RUN_CODE_ALIAS } from "../../../tools/run-code/constants";
import { takeRunCodeTurnTiming } from "../../../tools/run-code/turn-timing-evidence";
import {
  takeWebSearchTurnTiming,
  type WebSearchTurnTiming,
} from "../../../tools/web-search/turn-timing-evidence";
import type { ChatModelId } from "../../models";
import { recordRouteWait } from "../../providers/routing/route-speed";
import type {
  describeProviderTransportError,
  ProviderGateRelease,
  ProviderResponseTiming,
  WireOutputKind,
  WirePreludeKind,
  WireTextHold,
} from "../../providers/wire/stream-transport";
import { AI_RUN_ALIAS } from "../../run/constants";
import type { HistoryPreparationTiming } from "../context/history";
import type { CompactionDecisionTiming } from "../context/token-budget";
import { AbortReason, type StreamAbortError } from "../run-state/constants";
import { modelDispatchControls } from "../tools/execute-tool-args";
import {
  expectedMediaAttemptMs,
  expectedOwnMediaToolMs,
  MODEL_STEP_P99_MS,
  OPENUNCENSORED_TIMING_P99,
  SCRAPPEY_FETCH_P99_MS,
  SLOW_GENERATION_MS,
  SLOW_PHASE_MS,
} from "./expected-times";
import { watchOwnLoop } from "./own-loop-stall";
import {
  STEADY_OUTPUT_TOKENS_PER_SECOND,
  type SteadyBridgeGeneration,
  steadyBridgeVendor,
  steadyCompaction,
  type SteadyGeneration,
  steadyOutput,
} from "./steady-generation";
import type {
  AttachmentBridgeCall,
  Attempt,
  CompactionProviderTiming,
  Step,
} from "./turn-evidence";
import type {
  LedgerTurnTiming,
  ProviderFailureDetail,
  StepRequestSettings,
  TurnTimingMetadata,
} from "./turn-timing-schema";

type Phase = keyof TurnTimingMetadata["phases"];
type AccessStage =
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

type ThreadPreparationTiming = {
  operationMs: number;
  ensureThreadMs: number;
  userMessageMs: number;
  voiceTranscribed: boolean;
};
type PreparationPhase = keyof NonNullable<Step["preparationBreakdown"]>;
type StreamOutputChars = {
  text: number;
  reasoning: number;
  toolInput: number;
};
type TransportFailure = ReturnType<typeof describeProviderTransportError> & {
  aborted: boolean;
  abortReason?: AbortReason | "signal_timeout";
  cancelSource?: StreamAbortError["cancelSource"];
  /** Class and name of an abort reason that is neither ours nor a timeout. */
  abortReasonName?: string;
};
type WireOutputTiming = {
  first: { receivedAtMs: number; kind: WireOutputKind };
  lastOutputAtMs: number;
  lastKind: WireOutputKind;
  events: number;
  toolInputEvents: number;
  toolInputTailAtMs?: number;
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
type BetweenAttemptOutputGap = {
  ms: number;
  previousAttemptIndex: number;
  nextAttemptIndex: number;
  previousLastOutputAtMs: number;
  previousEndedAtMs: number | undefined;
  nextSentAtMs: number;
  nextFirstOutputAtMs: number;
  nextHeadersAtMs: number | undefined;
  previousTailMs: number | undefined;
  betweenRequestsMs: number | undefined;
  nextHeaderWaitMs: number | undefined;
  nextOutputAfterHeadersMs: number | undefined;
};

const MAX_TIMED_STEPS = 64;
const MAX_TIMED_ATTEMPTS = 8;
const MAX_TIMED_TOOL_CALLS = 32;
/** Streamed chars per output token, for a dropped stream without usage. */
const CHARS_PER_OUTPUT_TOKEN = 4;

function dominantSlowVendors(
  entries: ReadonlyArray<readonly [string, number]>,
  thresholdMs: number,
): ReadonlyArray<readonly [string, number]> {
  const positive = entries.filter(([, waitMs]) => waitMs > 0);
  const overThreshold = positive.filter(([, waitMs]) => waitMs >= thresholdMs);
  if (overThreshold.length > 0) {
    return overThreshold;
  }
  let dominant: readonly [string, number] | undefined;
  for (const entry of positive) {
    if (!dominant || entry[1] > dominant[1]) {
      dominant = entry;
    }
  }
  return dominant ? [dominant] : [];
}

/** Stage name the cortex prompt build reports for the embedding wait. */
const MESSAGE_EMBED_WAIT_STAGE = "cortex:message-embed-wait";

type SlowCandidate = {
  phase: string;
  ms: number;
  stepIndex: number | undefined;
  attemptIndex: number | undefined;
  thresholdMs: number;
  /** Part of the phase spent waiting on an upstream service. */
  upstreamMs: number | undefined;
  vendor?: string;
  bridgeCall?: AttachmentBridgeCall;
};

const fetchUrlTiming = z
  .object({
    statusCode: z.literal(200),
    timeElapsed: z.number().nonnegative(),
    content: z.string(),
  })
  .transform(({ timeElapsed, content }) => ({
    successfulAttemptMs: timeElapsed,
    returnedContentChars: content.length,
  }));
const wrappedFetchUrlTiming = z.object({ result: fetchUrlTiming });
/** run_code reports how long the model's code itself ran in the sandbox. */
const runCodeTiming = z.object({ wallMs: z.number().nonnegative() });
const wrappedRunCodeTiming = z.object({ result: runCodeTiming });

/**
 * Smallest average tool-input event that shows an upstream flushing buffered
 * tool-call arguments. Streamed arguments arrive in deltas of a few to a few
 * dozen chars; prod 2026-12-14 buffered flushes averaged 252-37,000 chars.
 */
const BUFFERED_TOOL_INPUT_EVENT_CHARS = 200;

/** Delivery decision for one tool validation error, made at turn end. */
export type ToolValidationReport = (
  delivered: boolean,
  evidence: {
    laterProviderRequests: number;
    laterSuccessfulRequests: number;
    laterRequestsCarryingValidation: number;
    /** Later 2xx requests that carried THIS validation error to the model. */
    laterSuccessfulRequestsCarryingReceipt: number;
  },
) => void;

const assistantCreationSchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.literal(ChatMessageRole.ASSISTANT),
        content: z.string().min(1),
      }),
    )
    .min(1),
});

/**
 * A new assistant message's first content (opening <think> or first words)
 * travels inside message-created, so that publication is the turn's first
 * delta for the timing too.
 */
function createsAssistantWithContent(
  event: string,
  responseData: WidgetData | undefined,
): boolean {
  return (
    event === "message-created" &&
    assistantCreationSchema.safeParse(responseData).success
  );
}

export class TurnTiming {
  private readonly phases: TurnTimingMetadata["phases"] = {};
  private readonly accessStages: Partial<Record<AccessStage, number>> = {};
  private readonly modelCreditStages: Partial<
    Record<ModelCreditStage, number>
  > = {};
  private readonly activePhases = new Map<Phase, number>();
  private readonly steps: Step[] = [];
  /**
   * Kept off the message snapshot (users read message metadata): only the
   * slow-turn evidence and the ledger row carry the provider's request id.
   */
  private readonly providerRequestIds = new WeakMap<Attempt, string>();
  private readonly providerStreamResponseIds = new WeakMap<Attempt, string>();
  private readonly providerResponseTiming = new WeakMap<
    Attempt,
    ProviderResponseTiming
  >();
  /** Ledger row only: the message's own timing is served to its readers. */
  private readonly providerFailures = new WeakMap<
    Attempt,
    ProviderFailureDetail
  >();
  private readonly providerTransportFailures = new WeakMap<
    Attempt,
    TransportFailure
  >();
  private readonly providerWireOutput = new WeakMap<
    Attempt,
    WireOutputTiming
  >();
  private readonly providerWirePrelude = new WeakMap<
    Attempt,
    {
      comments: number;
      controlFrames: number;
      firstEventAtMs: number;
      lastEventAtMs: number;
      terminalErrorAtMs?: number;
    }
  >();
  private readonly providerServingHosts = new WeakMap<Attempt, string>();
  // The slot can belong to another turn, so only operator logs carry this receipt.
  private readonly providerGateReleases = new WeakMap<
    Attempt,
    ProviderGateRelease
  >();
  /** Largest text hold of the stream processor per request (held-output). */
  private readonly providerTextHolds = new WeakMap<Attempt, WireTextHold>();
  private readonly attemptValidationReceipts = new WeakMap<
    Attempt,
    readonly string[]
  >();
  private readonly deliveredValidationReceipts = new Set<string>();
  private readonly toolValidationReports: Array<{
    receipt: string;
    report: ToolValidationReport;
    /** Steps up to and including the one whose call was rejected. */
    stepsBefore: number;
  }> = [];
  private readonly stepOutputChars = new WeakMap<Step, StreamOutputChars>();
  private readonly sdkOutputWindows = new WeakMap<
    Step,
    {
      lastAtMs: number;
      longest?: { startAtMs: number; endAtMs: number; endsAtToolCall: boolean };
    }
  >();
  private readonly stepToolMessageIds = new Map<
    number,
    Map<string, string | null>
  >();
  private readonly slowestToolCallIds = new Map<number, string>();
  /**
   * Tools the loop ran itself after the SDK refused the call (a tool name
   * the model was not offered, tool-parts.ts executeFallbackTool). The SDK
   * times them as 0 ms; their run happened inside the tool-error persistence
   * (prod u9h65j7L90EUXHEN 2026-12-18: three direct fetch-url calls, 17-34 s
   * of Scrappey each, reported as 35 s of our own "tool-persistence").
   */
  private readonly fallbackTools = new Map<
    number,
    { toolCallId: string; toolName: string; ms: number }
  >();
  private readonly fallbackToolSpans = new Map<
    number,
    { startedAtMs: number; endedAtMs: number }[]
  >();
  private readonly mediaToolTimings = new Map<number, MediaToolTiming>();
  private readonly webSearchTimings = new Map<number, WebSearchTurnTiming>();
  private readonly stepSpeechAttempts = new Map<
    number,
    readonly MediaProviderAttempt[]
  >();
  private readonly initialCompactionProviders: CompactionProviderTiming[] = [];
  private historyPreparation?: HistoryPreparationTiming;
  private compactionDecision?: CompactionDecisionTiming;
  private threadPreparation?: ThreadPreparationTiming;
  /** Longest time per stage inside the turn's system prompt build. */
  private readonly systemPromptStages = new Map<string, number>();
  private readonly attachmentBridgeCalls: AttachmentBridgeCall[] = [];
  private readonly stepCompactionProviders = new Map<
    number,
    CompactionProviderTiming[]
  >();
  private producerStep: Step | undefined;
  private consumerStep = 0;
  private nextStepPreparation: TurnTimingMetadata["unsentStepPreparation"];
  private firstTextEmittedAtMs: number | undefined;
  private clientClosedAt: TurnTimingMetadata["clientClosed"];
  private promptEstimate: TurnTimingMetadata["promptEstimate"];
  private firstMeaningfulPartAtMs: number | undefined;
  private firstDeltaQueuedAtMs: number | undefined;
  private firstDeltaPublishedAtMs: number | undefined;
  private reportLatePublication:
    | ((publishedAtMs: number, queueMs: number) => void)
    | undefined;

  constructor(
    private readonly startedAt: number,
    httpReceivedAt?: number,
  ) {
    if (httpReceivedAt !== undefined) {
      this.phases.httpIntake = Math.round(startedAt - httpReceivedAt);
      this.startedAt = httpReceivedAt;
    }
  }

  private offset(): number {
    return Math.round(performance.now() - this.startedAt);
  }

  /** The client closed the request; the turn may keep running server-side. */
  clientClosed(): void {
    if (this.clientClosedAt) {
      return;
    }
    this.clientClosedAt = {
      atMs: this.offset(),
      activePhases: [...this.activePhases.keys()],
      stepIndex: this.steps.at(-1)?.index,
    };
  }

  /** Phases open right now (where the turn is waiting), oldest first. */
  openPhases(): Phase[] {
    return [...this.activePhases.keys()];
  }

  phase(phase: Phase): () => void {
    const start = performance.now();
    this.activePhases.set(phase, start);
    return (): void => {
      this.activePhases.delete(phase);
      this.phases[phase] =
        (this.phases[phase] ?? 0) + Math.round(performance.now() - start);
    };
  }

  compactionChoiceWait(): () => void {
    const end = this.phase("compactionChoiceWait");
    const preparing = this.nextStepPreparation;
    const endStep = preparing
      ? this.stepPreparationPhase(preparing.index, "compactionChoiceWait")
      : undefined;
    return (): void => {
      endStep?.();
      end();
    };
  }

  async timeAccessStage<T>(
    stage: AccessStage,
    work: () => PromiseLike<T>,
  ): Promise<T> {
    const start = performance.now();
    try {
      return await work();
    } finally {
      this.accessStages[stage] =
        (this.accessStages[stage] ?? 0) + Math.round(performance.now() - start);
    }
  }

  recordModelCreditStage(stage: ModelCreditStage, elapsedMs: number): void {
    this.modelCreditStages[stage] =
      (this.modelCreditStages[stage] ?? 0) + Math.round(elapsedMs);
  }

  startStep(index: number): void {
    if (index >= MAX_TIMED_STEPS) {
      this.producerStep = undefined;
      return;
    }
    const previous = this.steps.at(-1);
    const startedAtMs = this.offset();
    const preparation =
      this.nextStepPreparation?.index === index
        ? this.nextStepPreparation
        : undefined;
    this.nextStepPreparation = undefined;
    const step: Step = { ...preparation, index, startedAtMs, attempts: [] };
    if (previous?.sdkEndedAtMs !== undefined) {
      step.betweenStepsMs = startedAtMs - previous.sdkEndedAtMs;
      const fallbackMs = this.fallbackToolTimeBetween(
        previous.index,
        previous.sdkEndedAtMs,
        startedAtMs,
      );
      if (fallbackMs > 0) {
        step.betweenStepsFallbackToolsMs = fallbackMs;
      }
      step.betweenStepsUnattributedMs = Math.max(
        0,
        step.betweenStepsMs -
          (step.prepareMs ?? 0) -
          (step.creditHoldMs ?? 0) -
          fallbackMs,
      );
    }
    this.steps.push(step);
    this.producerStep = step;
  }

  /** The settings and sizes the step in flight sent (never its content). */
  recordStepRequest(request: StepRequestSettings): void {
    if (this.producerStep) {
      this.producerStep.request = request;
    }
  }

  startAttempt(
    validationReceipts: readonly string[] = [],
    route?: {
      apiProvider?: string;
      providerModel?: string;
      pinnedEndpoint?: string;
      /** Time spent in our provider concurrency gate before the send. */
      gateWaitMs?: number;
      gateRelease?: ProviderGateRelease;
      /** Size of the request body we upload. */
      requestBytes?: number;
      /** Pictures in the request body (count only). */
      requestImages?: number;
    },
  ):
    | {
        headers: (
          status: number,
          requestId?: string,
          responseTiming?: ProviderResponseTiming,
          failure?: ProviderFailureDetail,
        ) => void;
        wireOutput: (kind: WireOutputKind) => void;
        wirePrelude: (kind: WirePreludeKind) => void;
        servingHost: (host: string) => void;
        responseId: (id: string) => void;
        textHold: (hold: WireTextHold) => void;
        observeRead: (
          bytes: number,
          startedAt: number,
          result: NonNullable<Attempt["longestBodyReadResult"]>,
        ) => void;
        end: (
          reason: NonNullable<Attempt["endReason"]>,
          failure?: TransportFailure,
        ) => void;
      }
    | undefined {
    const step = this.producerStep;
    if (!step || step.attempts.length >= MAX_TIMED_ATTEMPTS) {
      return undefined;
    }
    const attempt: Attempt = {
      ...(route?.apiProvider && { apiProvider: route.apiProvider }),
      ...(route?.providerModel && {
        providerModel: route.providerModel.slice(0, 160),
      }),
      ...(route?.pinnedEndpoint && { pinnedEndpoint: route.pinnedEndpoint }),
      sentAtMs: this.offset(),
      ...(route?.gateWaitMs !== undefined &&
        route.gateWaitMs > 0 && {
          providerGateWaitMs: Math.round(route.gateWaitMs),
        }),
      ...(route?.requestBytes !== undefined && {
        requestBytes: route.requestBytes,
      }),
      ...(route?.requestImages !== undefined && {
        requestImages: route.requestImages,
      }),
    };
    if (route?.gateRelease) {
      this.providerGateReleases.set(attempt, route.gateRelease);
    }
    // Our share of the wait for the first output. Kept only when the loop was
    // blocked at all.
    const stopLoopWatch = watchOwnLoop();
    const recordOwnStall = (): void => {
      const ownStallMs = stopLoopWatch();
      if (ownStallMs > 0) {
        attempt.ownStallMs = ownStallMs;
      }
    };
    let readWaitMs = 0;
    let longestReadWaitMs = -1;
    let readsAtOutput = 0;
    let bytesAtOutput = 0;
    let gapComments = 0;
    let gapControlFrames = 0;
    step.attempts.push(attempt);
    if (validationReceipts.length > 0) {
      this.attemptValidationReceipts.set(attempt, validationReceipts);
    }
    return {
      headers: (status, requestId, responseTiming, failure) => {
        attempt.headersAtMs = this.offset();
        attempt.httpStatus = status;
        if (requestId && /^[a-z0-9._:-]{1,160}$/i.test(requestId)) {
          this.providerRequestIds.set(attempt, requestId);
        }
        if (responseTiming) {
          this.providerResponseTiming.set(attempt, responseTiming);
        }
        if (failure) {
          this.providerFailures.set(attempt, failure);
        }
      },
      wireOutput: (kind) => {
        const receivedAtMs = this.offset();
        const reads = attempt.bodyReadCount ?? 0;
        const bytes = attempt.bodyBytes ?? 0;
        const observed = this.providerWireOutput.get(attempt);
        if (!observed) {
          recordOwnStall();
          attempt.firstOutputAtMs = receivedAtMs;
          if (attempt.pinnedEndpoint) {
            attempt.servingHost = attempt.pinnedEndpoint;
            this.providerServingHosts.set(attempt, attempt.pinnedEndpoint);
          }
          if (attempt.apiProvider && attempt.providerModel) {
            recordRouteWait(
              {
                apiProvider: attempt.apiProvider,
                providerModel: attempt.providerModel,
                endpoint: attempt.pinnedEndpoint,
              },
              // The host's own time, without a stall of our process.
              receivedAtMs - attempt.sentAtMs - (attempt.ownStallMs ?? 0),
            );
          }
          this.providerWireOutput.set(attempt, {
            first: { receivedAtMs, kind },
            lastOutputAtMs: receivedAtMs,
            lastKind: kind,
            events: 1,
            toolInputEvents: kind === "tool-input" ? 1 : 0,
            ...(kind === "tool-input" && { toolInputTailAtMs: receivedAtMs }),
          });
        } else {
          const gapMs = receivedAtMs - observed.lastOutputAtMs;
          if (!observed.longestGap || gapMs > observed.longestGap.ms) {
            attempt.longestWireOutputGapMs = gapMs;
            observed.longestGap = {
              startingAtMs: observed.lastOutputAtMs,
              ms: gapMs,
              previousKind: observed.lastKind,
              nextKind: kind,
              bodyReads: reads - readsAtOutput,
              bodyBytes: bytes - bytesAtOutput,
              comments: gapComments,
              controlFrames: gapControlFrames,
            };
          }
          if (kind === "tool-input") {
            observed.toolInputEvents++;
            observed.toolInputTailAtMs ??= receivedAtMs;
          } else {
            delete observed.toolInputTailAtMs;
          }
          observed.lastOutputAtMs = receivedAtMs;
          observed.lastKind = kind;
          observed.events++;
        }
        readsAtOutput = reads;
        bytesAtOutput = bytes;
        gapComments = 0;
        gapControlFrames = 0;
      },
      wirePrelude: (kind) => {
        if (this.providerWireOutput.has(attempt)) {
          if (kind === "comment") {
            gapComments++;
          } else if (kind === "control") {
            gapControlFrames++;
          }
          return;
        }
        const eventAtMs = this.offset();
        const observed = this.providerWirePrelude.get(attempt) ?? {
          comments: 0,
          controlFrames: 0,
          firstEventAtMs: eventAtMs,
          lastEventAtMs: eventAtMs,
        };
        if (kind === "comment") {
          observed.comments++;
        } else if (kind === "control") {
          observed.controlFrames++;
        } else {
          observed.terminalErrorAtMs = eventAtMs;
        }
        observed.lastEventAtMs = eventAtMs;
        this.providerWirePrelude.set(attempt, observed);
      },
      responseId: (id) => {
        if (
          !this.providerStreamResponseIds.has(attempt) &&
          /^[a-z0-9._:-]{1,160}$/i.test(id)
        ) {
          this.providerStreamResponseIds.set(attempt, id);
        }
      },
      textHold: (hold) => {
        const longest = this.providerTextHolds.get(attempt);
        if (hold.heldChars > 0 && hold.heldChars > (longest?.heldChars ?? 0)) {
          this.providerTextHolds.set(attempt, {
            reason: hold.reason,
            heldChars: hold.heldChars,
            ...(hold.markupKind && { markupKind: hold.markupKind }),
          });
        }
      },
      servingHost: (host) => {
        if (
          !this.providerServingHosts.has(attempt) &&
          /^[a-z0-9 ._/-]{1,80}$/i.test(host)
        ) {
          this.providerServingHosts.set(attempt, host);
          attempt.servingHost = host;
        }
      },
      observeRead: (bytes, startedAt, result) => {
        if (attempt.endedAtMs !== undefined) {
          return;
        }
        const now = performance.now();
        const waitMs = now - startedAt;
        readWaitMs += waitMs;
        attempt.bodyReadCount = (attempt.bodyReadCount ?? 0) + 1;
        attempt.bodyBytes = (attempt.bodyBytes ?? 0) + bytes;
        attempt.bodyReadWaitMs = Math.round(readWaitMs);
        if (waitMs > longestReadWaitMs) {
          longestReadWaitMs = waitMs;
          attempt.longestBodyReadWaitMs = Math.round(waitMs);
          attempt.longestBodyReadStartedAtMs = Math.round(
            startedAt - this.startedAt,
          );
          attempt.longestBodyReadResult = result;
        }
        if (bytes > 0) {
          const receivedAtMs = Math.round(now - this.startedAt);
          attempt.firstByteAtMs ??= receivedAtMs;
          attempt.lastByteAtMs = receivedAtMs;
        }
      },
      end: (reason, failure) => {
        if (attempt.endedAtMs === undefined) {
          recordOwnStall();
          attempt.endedAtMs = this.offset();
          attempt.endReason = reason;
          if (failure) {
            this.providerTransportFailures.set(attempt, failure);
          }
        }
      },
    };
  }

  reportToolValidation(receipt: string, report: ToolValidationReport): void {
    // The consumer reports while it persists its step; the SDK may already
    // have sent the next request, which counts as a later one.
    this.toolValidationReports.push({
      receipt,
      report,
      stepsBefore: this.consumerStep + 1,
    });
  }

  sdkStepEnded(
    index: number,
    durationMs: number,
    providerMs: number,
    tools: Readonly<Record<string, number>>,
    result?: {
      toolCalls: readonly {
        readonly toolCallId: string;
        readonly toolName: string;
        readonly input: Parameters<typeof WidgetDataSchema.safeParse>[0];
      }[];
      content: readonly StepResult<ToolSet>["content"][number][];
      providerCompletion?: Step["providerCompletion"];
    },
  ): void {
    const step = this.steps[index];
    if (step) {
      if (this.producerStep === step) {
        this.producerStep = undefined;
      }
      const attempt = step.attempts.at(-1);
      const finish = result?.providerCompletion?.finishReason;
      if (
        attempt &&
        attempt.httpStatus !== undefined &&
        attempt.httpStatus >= 200 &&
        attempt.httpStatus < 300 &&
        (finish === "stop" || finish === "tool-calls" || finish === "length") &&
        result?.content.some(
          (part) =>
            part.type === "tool-call" ||
            ((part.type === "text" || part.type === "reasoning") &&
              part.text.trim().length > 0),
        )
      ) {
        for (const receipt of this.attemptValidationReceipts.get(attempt) ??
          []) {
          this.deliveredValidationReceipts.add(receipt);
        }
      }
      step.sdkEndedAtMs = this.offset();
      step.sdkStepMs = Math.round(durationMs);
      step.sdkProviderMs = Math.round(providerMs);
      step.providerCompletion = result?.providerCompletion;
      const times = Object.values(tools);
      step.toolCount = times.length;
      step.longestToolMs = Math.round(Math.max(0, ...times));
      step.toolExecutionMs = times
        .slice(0, MAX_TIMED_TOOL_CALLS)
        .map((ms) => Math.round(ms));
      this.applyFallbackTool(index, step);
      if (step.longestToolMs >= SLOW_PHASE_MS) {
        const slowest = result?.toolCalls.find(
          (call) =>
            Object.hasOwn(tools, call.toolCallId) &&
            Math.round(tools[call.toolCallId] ?? 0) === step.longestToolMs,
        );
        if (slowest) {
          this.slowestToolCallIds.set(index, slowest.toolCallId);
          const dispatchControls =
            slowest.toolName === EXECUTE_TOOL_ALIAS
              ? modelDispatchControls(
                  slowest.toolName,
                  WidgetDataSchema.safeParse(slowest.input).data,
                )
              : undefined;
          const wrappedTarget = dispatchControls?.wrappedToolName;
          // The dispatch's own receipt also covers a peer chosen without an
          // instanceId in the model's arguments (prod 12-15: 90 s cortex-tree
          // and ssh-connections-list steps were peer waits with no remote flag).
          const remoteDispatch = takeRemoteDispatchReceipt(slowest.toolCallId);
          if (dispatchControls?.remoteInstance || remoteDispatch) {
            step.longestToolRemote = true;
          }
          if (remoteDispatch) {
            step.longestToolRemoteDispatch = remoteDispatch;
          }
          step.longestToolName = loggedToolName(slowest.toolName);
          step.longestToolTarget = wrappedTarget
            ? loggedToolName(wrappedTarget)
            : undefined;
          this.applyToolReceipts(index, slowest.toolCallId);
          const outcome = result?.content.find(
            (part) =>
              (part.type === "tool-error" || part.type === "tool-result") &&
              part.toolCallId === slowest.toolCallId,
          );
          if (outcome?.type === "tool-error") {
            step.longestToolOutcome = "sdk-error";
          } else if (outcome?.type === "tool-result") {
            const error = errorResponseSchema.safeParse(outcome.output).data;
            step.longestToolOutcome = error ? "endpoint-error" : "result";
            step.longestToolErrorKey = error?.errorType.errorKey;
            const target = wrappedTarget ?? slowest.toolName;
            if (
              target === FETCH_URL_ALIAS ||
              target === FETCH_URL_SHORT_ALIAS
            ) {
              // The successful scrape attempt reports its own elapsed time.
              // Keep it beside the complete tool time, including in incognito.
              const returned = error
                ? undefined
                : (wrappedFetchUrlTiming.safeParse(outcome.output).data
                    ?.result ?? fetchUrlTiming.safeParse(outcome.output).data);
              // Supplier time (rendering, anti-bot challenge) apart from our
              // own time, recorded by fetch-url for this exact tool call.
              // A site refusal (403, 504 ...) returns no page but its lanes
              // still say whose time it was (prod ppUNMVzo 12-11 16:41).
              const observed = takeFetchUrlTurnTiming(slowest.toolCallId);
              if (observed) {
                step.longestToolFetchUrl = { ...returned, lanes: observed };
              } else {
                step.longestToolFetchUrl = returned;
              }
            }
            if (target === RUN_CODE_ALIAS) {
              // Recorded for this call by run_code, also when the program
              // stopped at a sandbox limit (an error with no wall time).
              const observed = takeRunCodeTurnTiming(slowest.toolCallId);
              step.longestToolCodeWallMs =
                observed?.codeWallMs ??
                (error
                  ? undefined
                  : (
                      wrappedRunCodeTiming.safeParse(outcome.output).data
                        ?.result ?? runCodeTiming.safeParse(outcome.output).data
                    )?.wallMs);
              step.longestToolCodeOutcome = observed?.outcome;
              step.longestToolCodeOverhead = observed?.overhead;
            }
          }
        }
      }
    }
  }

  receivedPart(): void {
    this.firstMeaningfulPartAtMs ??= this.offset();
    const step = this.steps[this.consumerStep];
    if (step) {
      step.meaningfulPartAtMs ??= this.offset();
    }
  }

  recordOutputChars(part: keyof StreamOutputChars, chars: number): void {
    const step = this.steps[this.consumerStep];
    if (!step || chars === 0) {
      return;
    }
    const counts = this.stepOutputChars.get(step);
    if (counts) {
      counts[part] += chars;
    } else {
      this.stepOutputChars.set(step, {
        text: 0,
        reasoning: 0,
        toolInput: 0,
        [part]: chars,
      });
    }
  }

  recordSdkOutput(toolCall: boolean): void {
    const step = this.producerStep;
    if (!step) {
      return;
    }
    const now = this.offset();
    const observed = this.sdkOutputWindows.get(step);
    if (!observed) {
      this.sdkOutputWindows.set(step, { lastAtMs: now });
      return;
    }
    const longest = observed.longest;
    if (
      !longest ||
      now - observed.lastAtMs > longest.endAtMs - longest.startAtMs
    ) {
      observed.longest = {
        startAtMs: observed.lastAtMs,
        endAtMs: now,
        endsAtToolCall: toolCall,
      };
    }
    observed.lastAtMs = now;
  }

  /** The pre-call context check's estimate of the first request's prompt. */
  recordPromptEstimate(
    estimate: NonNullable<TurnTimingMetadata["promptEstimate"]>,
  ): void {
    this.promptEstimate = { ...estimate };
  }

  recordHistoryPreparation(preparation: HistoryPreparationTiming): void {
    this.historyPreparation = preparation;
  }

  recordCompactionDecision(decision: CompactionDecisionTiming): void {
    this.compactionDecision = decision;
  }

  recordThreadPreparation(preparation: ThreadPreparationTiming): void {
    this.threadPreparation = preparation;
  }

  emittedText(): void {
    this.firstTextEmittedAtMs ??= this.offset();
    const step = this.steps[this.consumerStep];
    if (step) {
      step.textEmittedAtMs ??= this.offset();
    }
  }

  observePublish(
    event: string,
    responseData?: WidgetData,
  ): (() => void) | undefined {
    if (
      this.firstDeltaQueuedAtMs !== undefined ||
      !(
        event === "content-delta" ||
        createsAssistantWithContent(event, responseData)
      )
    ) {
      return undefined;
    }
    const queuedAtMs = this.offset();
    this.firstDeltaQueuedAtMs = queuedAtMs;
    return (): void => {
      const publishedAtMs = this.offset();
      this.firstDeltaPublishedAtMs = publishedAtMs;
      this.reportLatePublication?.(publishedAtMs, publishedAtMs - queuedAtMs);
    };
  }

  /** Time a tool the loop runs itself after the SDK refused the call. */
  fallbackToolExecution(toolCallId: string, toolName: string): () => void {
    const index = this.consumerStep;
    const startedAtMs = this.offset();
    return (): void => {
      const endedAtMs = this.offset();
      const ms = endedAtMs - startedAtMs;
      const span = { startedAtMs, endedAtMs };
      const spans = this.fallbackToolSpans.get(index);
      if (spans) {
        spans.push(span);
      } else {
        this.fallbackToolSpans.set(index, [span]);
      }
      const previous = this.fallbackTools.get(index);
      if (!previous || ms > previous.ms) {
        this.fallbackTools.set(index, { toolCallId, toolName, ms });
      }
      const step = this.steps[index];
      if (step?.sdkEndedAtMs !== undefined) {
        this.applyFallbackTool(index, step);
      }
    };
  }

  /** Count only the part of tool work inside this gap, once for parallel calls. */
  private fallbackToolTimeBetween(
    index: number,
    fromMs: number,
    toMs: number,
  ): number {
    let coveredUntilMs = fromMs;
    let totalMs = 0;
    const spans = this.fallbackToolSpans.get(index) ?? [];
    for (const span of spans.toSorted(
      (a, b) => a.startedAtMs - b.startedAtMs,
    )) {
      const startMs = Math.max(coveredUntilMs, span.startedAtMs);
      const endMs = Math.min(toMs, span.endedAtMs);
      if (endMs > startMs) {
        totalMs += endMs - startMs;
        coveredUntilMs = endMs;
      }
    }
    return totalMs;
  }

  /** The step's slowest tool, counting tools the loop ran itself. */
  private applyFallbackTool(index: number, step: Step): void {
    const fallback = this.fallbackTools.get(index);
    if (!fallback || fallback.ms <= (step.longestToolMs ?? -1)) {
      return;
    }
    step.longestToolMs = fallback.ms;
    step.toolExecutionMs = [...(step.toolExecutionMs ?? []), fallback.ms].slice(
      0,
      MAX_TIMED_TOOL_CALLS,
    );
    step.longestToolName = loggedToolName(fallback.toolName);
    step.longestToolTarget = undefined;
    step.longestToolRemote = undefined;
    step.longestToolRemoteDispatch = undefined;
    step.longestToolOutcome = undefined;
    step.longestToolErrorKey = undefined;
    step.longestToolFetchUrl = undefined;
    step.longestToolCodeWallMs = undefined;
    step.longestToolCodeOutcome = undefined;
    step.longestToolCodeOverhead = undefined;
    if (fallback.ms < SLOW_PHASE_MS) {
      return;
    }
    this.slowestToolCallIds.set(index, fallback.toolCallId);
    this.applyToolReceipts(index, fallback.toolCallId);
    const remoteDispatch = takeRemoteDispatchReceipt(fallback.toolCallId);
    if (remoteDispatch) {
      step.longestToolRemote = true;
      step.longestToolRemoteDispatch = remoteDispatch;
    }
    if (
      fallback.toolName === FETCH_URL_ALIAS ||
      fallback.toolName === FETCH_URL_SHORT_ALIAS
    ) {
      const observed = takeFetchUrlTurnTiming(fallback.toolCallId);
      if (observed) {
        step.longestToolFetchUrl = { lanes: observed };
      }
    }
    if (fallback.toolName === RUN_CODE_ALIAS) {
      const observed = takeRunCodeTurnTiming(fallback.toolCallId);
      step.longestToolCodeWallMs = observed?.codeWallMs;
      step.longestToolCodeOutcome = observed?.outcome;
      step.longestToolCodeOverhead = observed?.overhead;
    }
  }

  private applyToolReceipts(index: number, toolCallId: string): void {
    const mediaTiming = takeMediaToolTiming(toolCallId);
    if (mediaTiming) {
      this.mediaToolTimings.set(index, mediaTiming);
    } else {
      this.mediaToolTimings.delete(index);
    }
    const webSearchTiming = takeWebSearchTurnTiming(toolCallId);
    if (webSearchTiming) {
      this.webSearchTimings.set(index, webSearchTiming);
    } else {
      this.webSearchTimings.delete(index);
    }
  }

  toolPersistence(
    stage: "call" | "error" | "result",
    toolName: string,
  ): () => void {
    const step = this.steps[this.consumerStep];
    const startedAtMs = this.offset();
    return (): void => {
      if (step) {
        // A fallback tool run inside this window is tool execution.
        const endedAtMs = this.offset();
        const fallbackMs = this.fallbackToolTimeBetween(
          step.index,
          startedAtMs,
          endedAtMs,
        );
        const elapsed = endedAtMs - startedAtMs - fallbackMs;
        step.toolPersistenceMs = (step.toolPersistenceMs ?? 0) + elapsed;
        if (elapsed > (step.longestToolPersistence?.ms ?? -1)) {
          step.longestToolPersistence = { stage, toolName, ms: elapsed };
        }
      }
    };
  }

  recordToolMessage(toolCallId: string, messageId: string): void {
    if (this.consumerStep >= MAX_TIMED_STEPS) {
      return;
    }
    let messages = this.stepToolMessageIds.get(this.consumerStep);
    if (!messages) {
      messages = new Map();
      this.stepToolMessageIds.set(this.consumerStep, messages);
    }
    if (messages.has(toolCallId)) {
      // The SDK reports timing by raw ID, which can collapse duplicate calls.
      messages.set(toolCallId, null);
    } else if (messages.size < MAX_TIMED_TOOL_CALLS) {
      messages.set(toolCallId, messageId);
    }
  }

  // The SDK can prepare a new step while the consumer still persists the
  // previous one. Attribute consumer-side work to the consumed step.
  finishStep(): () => void {
    const step = this.steps[this.consumerStep++];
    const start = performance.now();
    return (): void => {
      if (step) {
        step.finishStepMs = Math.round(performance.now() - start);
      }
    };
  }

  /**
   * Speech flushed inside the finishing step's own finalization (an endLoop
   * step stops the turn there). Prod X81Ur0 (12-07): a 23.4 s
   * step-finalization could not say whether speech or persistence took it.
   */
  finishStepSpeech(): (attempts?: readonly MediaProviderAttempt[]) => void {
    const step = this.steps[this.consumerStep - 1];
    const start = performance.now();
    return (attempts): void => {
      if (step) {
        step.finishStepSpeechMs =
          (step.finishStepSpeechMs ?? 0) +
          Math.round(performance.now() - start);
        if (attempts?.length) {
          this.stepSpeechAttempts.set(step.index, attempts);
        }
      }
    };
  }

  stepPreparation(
    index: number,
    phase: "prepareMs" | "creditHoldMs",
  ): (() => void) | undefined {
    if (index >= MAX_TIMED_STEPS) {
      return undefined;
    }
    const preparation: NonNullable<
      TurnTimingMetadata["unsentStepPreparation"]
    > =
      this.nextStepPreparation?.index === index
        ? this.nextStepPreparation
        : { index };
    this.nextStepPreparation = preparation;
    const start = performance.now();
    return (): void => {
      preparation[phase] = Math.round(performance.now() - start);
    };
  }

  stepPreparationPhase(
    index: number,
    phase: PreparationPhase,
  ): (() => void) | undefined {
    const preparation = this.nextStepPreparation;
    if (preparation?.index !== index) {
      return undefined;
    }
    const start = performance.now();
    return (): void => {
      preparation.preparationBreakdown ??= {};
      preparation.preparationBreakdown[phase] = Math.round(
        performance.now() - start,
      );
    };
  }

  /**
   * One stage of the turn's system prompt build (agent context, each cortex
   * read, the wait for the user message embedding). Prod 12-04..12-07
   * (mtBg6t, 7 rows): the phase took 35 s with nothing naming the stage.
   * Mid-loop prompt refreshes run outside the phase and are not recorded.
   */
  recordSystemPromptStage(stage: string, elapsedMs: number): void {
    if (!this.activePhases.has("systemPrompt")) {
      return;
    }
    this.systemPromptStages.set(
      stage,
      Math.max(Math.round(elapsedMs), this.systemPromptStages.get(stage) ?? 0),
    );
  }

  /**
   * The message-embedding wait inside a mid-loop cortex refresh. Prod 12-10
   * (nVhlry): step preparation took 21.7 s with only "cortexRefresh" named;
   * the OpenRouter embedding call of that minute took 24 s.
   */
  recordStepPreparationStage(
    index: number,
    stage: string,
    elapsedMs: number,
  ): void {
    const preparation = this.nextStepPreparation;
    if (stage !== MESSAGE_EMBED_WAIT_STAGE || preparation?.index !== index) {
      return;
    }
    preparation.preparationBreakdown ??= {};
    preparation.preparationBreakdown.cortexEmbedWait = Math.max(
      Math.round(elapsedMs),
      preparation.preparationBreakdown.cortexEmbedWait ?? 0,
    );
  }

  /**
   * One attachment bridge call (vision/audio description for a model that
   * cannot read the file). Prod 12-10 (kz4O5L): the attachmentBridge phase
   * took 47 s with nothing naming the call, its model or its outcome.
   */
  recordAttachmentBridgeCall(sample: AttachmentBridgeCall): void {
    if (!this.activePhases.has("attachmentBridge")) {
      return;
    }
    this.attachmentBridgeCalls.push(sample);
  }

  recordCompactionProvider(sample: CompactionProviderTiming): void {
    if (this.activePhases.has("compaction")) {
      this.initialCompactionProviders.push(sample);
    } else if (this.nextStepPreparation) {
      const index = this.nextStepPreparation.index;
      const samples = this.stepCompactionProviders.get(index) ?? [];
      samples.push(sample);
      this.stepCompactionProviders.set(index, samples);
    }
  }

  snapshot(): TurnTimingMetadata {
    const phases = { ...this.phases };
    const now = performance.now();
    for (const [phase, startedAt] of this.activePhases) {
      phases[phase] = (phases[phase] ?? 0) + Math.round(now - startedAt);
    }
    return {
      version: 1,
      totalMs: this.offset(),
      firstTextEmittedAtMs: this.firstTextEmittedAtMs,
      firstMeaningfulPartAtMs: this.firstMeaningfulPartAtMs,
      promptEstimate: this.promptEstimate,
      firstDeltaPublishedAtMs: this.firstDeltaPublishedAtMs,
      unsentStepPreparation: structuredClone(this.nextStepPreparation),
      firstDeltaPublishQueueMs:
        this.firstDeltaPublishedAtMs !== undefined &&
        this.firstDeltaQueuedAtMs !== undefined
          ? this.firstDeltaPublishedAtMs - this.firstDeltaQueuedAtMs
          : undefined,
      clientClosed: this.clientClosedAt && { ...this.clientClosedAt },
      phases,
      steps: structuredClone(this.steps),
    };
  }

  /** Why the provider refused the latest request, when it answered an error. */
  latestProviderFailure(): ProviderFailureDetail | undefined {
    const attempt = this.steps.at(-1)?.attempts.at(-1);
    const failure = attempt && this.providerFailures.get(attempt);
    const requestId = attempt && this.providerRequestIds.get(attempt);
    return failure && requestId ? { ...failure, requestId } : failure;
  }

  /** The current attempt's receipt before the SDK has delivered a finish. */
  latestBodyReadFailure():
    | {
        stepIndex: number;
        requestId: string | null;
        responseId: string | null;
        status: number | null;
        bodyBytes: number;
        bodyReadCount: number;
      }
    | undefined {
    const step = this.steps.at(-1);
    const attempt = step?.attempts.at(-1);
    if (!step || !attempt || attempt.endReason !== "body-read-failed") {
      return undefined;
    }
    return {
      stepIndex: step.index,
      requestId: this.providerRequestIds.get(attempt) ?? null,
      responseId: this.providerStreamResponseIds.get(attempt) ?? null,
      status: attempt.httpStatus ?? null,
      bodyBytes: attempt.bodyBytes ?? 0,
      bodyReadCount: attempt.bodyReadCount ?? 0,
    };
  }

  /**
   * The turn's request timing for its credit ledger row: per attempt the
   * route that served it and when headers, first byte and first answer
   * output arrived. Incognito turns store no message, so this is their only
   * latency record. Numbers, ids and provider names only.
   */
  ledgerSummary(): LedgerTurnTiming {
    return {
      version: 1,
      totalMs: this.offset(),
      firstTextEmittedAtMs: this.firstTextEmittedAtMs,
      firstMeaningfulPartAtMs: this.firstMeaningfulPartAtMs,
      promptEstimate: this.promptEstimate,
      phases: { ...this.phases },
      attempts: this.steps.flatMap((step) =>
        step.attempts.map((attempt) => ({
          step: step.index,
          apiProvider: attempt.apiProvider,
          providerModel: attempt.providerModel,
          providerRequestId: this.providerRequestIds.get(attempt),
          sentAtMs: attempt.sentAtMs,
          headersAtMs: attempt.headersAtMs,
          httpStatus: attempt.httpStatus,
          firstByteAtMs: attempt.firstByteAtMs,
          firstOutputAtMs: attempt.firstOutputAtMs,
          endedAtMs: attempt.endedAtMs,
          endReason: attempt.endReason,
          providerGateWaitMs: attempt.providerGateWaitMs,
          requestBytes: attempt.requestBytes,
          requestImages: attempt.requestImages,
          ownStallMs: attempt.ownStallMs,
          failure: this.providerFailures.get(attempt),
        })),
      ),
    };
  }

  /**
   * What the slow phase waited on, when the phase alone does not say it: the
   * message-embedding API inside a prompt build, the tool a slow tool step
   * ran, the media kind an attachment bridge described. Groups the warning by
   * cause, so an upstream embedding stall never shares a row with our own
   * slow query (fingerprint-evidence.ts).
   */
  private slowCause(args: {
    slowPhase: string;
    slowPhaseMs: number;
    slowStep: Step | undefined;
    unsent: TurnTimingMetadata["unsentStepPreparation"];
    slowestBridgeCall: AttachmentBridgeCall | undefined;
    vendor: string | undefined;
  }): string | undefined {
    const { slowPhase, slowPhaseMs, slowStep, unsent, vendor } = args;
    const dominant = (ms: number | undefined): boolean =>
      ms !== undefined && ms * 2 >= slowPhaseMs;
    if (slowPhase === "systemPrompt") {
      return vendor ||
        dominant(this.systemPromptStages.get(MESSAGE_EMBED_WAIT_STAGE))
        ? "message-embed-wait"
        : undefined;
    }
    if (slowPhase === "step-preparation") {
      const breakdown =
        slowStep?.preparationBreakdown ?? unsent?.preparationBreakdown;
      return vendor || dominant(breakdown?.cortexEmbedWait)
        ? "message-embed-wait"
        : undefined;
    }
    if (slowPhase === "tool-execution") {
      // A peer that never answered inside the inline wait is one cause
      // whatever tool it was asked to run: group it apart from slow tools.
      const remoteOutcome = slowStep?.longestToolRemoteDispatch?.outcome;
      if (
        remoteOutcome === "wait-upgraded" ||
        remoteOutcome === "peer-lost" ||
        remoteOutcome === "result-channel-lost"
      ) {
        return `remote-${remoteOutcome}`;
      }
      return slowStep?.longestToolTarget ?? slowStep?.longestToolName;
    }
    if (slowPhase === "attachmentBridge") {
      return args.slowestBridgeCall?.modality;
    }
    return undefined;
  }

  log(
    logger: EndpointLogger,
    model: ChatModelId,
    provider: string,
    runId: string | undefined,
  ): void {
    // The stream consumer and SDK step callbacks can observe the two halves
    // in either order. Decide once the provider and persistence work ends.
    for (const { receipt, report, stepsBefore } of this.toolValidationReports) {
      // Requests sent after the rejection: none means the turn ended before
      // the model could read it; some without the receipt means it was lost.
      const later = this.steps
        .slice(stepsBefore)
        .flatMap((step) => step.attempts);
      report(this.deliveredValidationReceipts.has(receipt), {
        laterProviderRequests: later.length,
        laterSuccessfulRequests: later.filter(
          (attempt) =>
            attempt.httpStatus !== undefined &&
            attempt.httpStatus >= 200 &&
            attempt.httpStatus < 300,
        ).length,
        laterRequestsCarryingValidation: later.filter((attempt) =>
          this.attemptValidationReceipts.has(attempt),
        ).length,
        laterSuccessfulRequestsCarryingReceipt: later.filter(
          (attempt) =>
            attempt.httpStatus !== undefined &&
            attempt.httpStatus >= 200 &&
            attempt.httpStatus < 300 &&
            (this.attemptValidationReceipts.get(attempt) ?? []).includes(
              receipt,
            ),
        ).length,
      });
    }
    this.toolValidationReports.length = 0;
    this.deliveredValidationReceipts.clear();
    const timing = this.snapshot();
    logger.info("[AI Stream] Turn timing", { model, provider, runId, timing });
    if (
      this.firstDeltaQueuedAtMs !== undefined &&
      this.firstDeltaPublishedAtMs === undefined
    ) {
      this.reportLatePublication = (
        firstDeltaPublishedAtMs,
        firstDeltaPublishQueueMs,
      ): void => {
        const evidence = {
          runId,
          firstDeltaPublishedAtMs,
          firstDeltaPublishQueueMs,
        };
        logger.info("[AI Stream] First delta published", {
          model,
          provider,
          ...evidence,
        });
        if (firstDeltaPublishQueueMs >= SLOW_PHASE_MS) {
          logger.warn("[AI Stream] Slow turn phase", {
            model,
            provider,
            slowPhase: "ws-publish",
            slowTurnTiming: evidence,
          });
        }
      };
    }
    // A slow phase is either our own time (prompt build, DB, step
    // preparation, publishing, our tool code) or a wait on an upstream
    // service measured around its request: the model provider, the embedding
    // API, the scraping supplier, a bridge model. Our own slow phase always
    // warns. A slow phase whose time outside the upstream wait stays under
    // SLOW_PHASE_MS is a provider/supplier latency. Keep the longest warning
    // for each vendor even when another phase of the same turn is slow.
    let ownSlow: SlowCandidate | undefined;
    const upstreamSlow = new Map<string, SlowCandidate>();
    const consider = (
      phase: string,
      ms: number | undefined,
      stepIndex?: number,
      attemptIndex?: number,
      minimumMs = SLOW_PHASE_MS,
      upstreamMs?: number,
      vendor = phase.startsWith("provider-") ? provider : undefined,
      reportOwn = true,
      bridgeCall?: AttachmentBridgeCall,
    ): void => {
      if (ms === undefined || ms < minimumMs) {
        return;
      }
      const measuredWait = Math.max(0, Math.min(ms, upstreamMs ?? 0));
      const ownMs = ms - measuredWait;
      const candidate: SlowCandidate = {
        phase,
        ms,
        stepIndex,
        attemptIndex,
        thresholdMs: minimumMs,
        upstreamMs: upstreamMs === undefined ? undefined : measuredWait,
        bridgeCall,
      };
      if (
        vendor &&
        measuredWait > 0 &&
        (measuredWait >= minimumMs || ownMs < SLOW_PHASE_MS)
      ) {
        const best = upstreamSlow.get(vendor);
        if (measuredWait >= (best?.upstreamMs ?? 0)) {
          upstreamSlow.set(vendor, { ...candidate, vendor });
        }
      }
      const ownWarningMs = vendor ? ownMs : ms;
      const ownThreshold = measuredWait > 0 ? SLOW_PHASE_MS : minimumMs;
      if (
        reportOwn &&
        ownWarningMs >= ownThreshold &&
        ownWarningMs >= (ownSlow?.ms ?? 0)
      ) {
        ownSlow = { ...candidate, ms: ownWarningMs, thresholdMs: ownThreshold };
      }
    };
    const considerSequentialMedia = (
      phase: string,
      elapsed: number,
      stepIndex: number,
      attempts: readonly MediaProviderAttempt[],
      tool?: string,
    ): void => {
      const byVendor = new Map<
        string,
        { waitMs: number; expectedMs: number }
      >();
      let providerMs = 0;
      for (const attempt of attempts) {
        // A failed attempt's wait is on the provider's own error row (prod
        // 2026-12-15..17 o-lE, WUX8, ZjmG: ModelsLab Hailuo / AI/ML API Veo
        // jobs that never finished, each also "[ModelsLab Video] Poll timed
        // out without video bytes" or "[VideoGen] Provider route failed").
        // It is provider time, not ours, and not a second row.
        if (attempt.outcome === "failed") {
          providerMs += attempt.elapsedMs;
          continue;
        }
        if (attempt.requestCount !== 0) {
          const entry = byVendor.get(attempt.provider);
          byVendor.set(attempt.provider, {
            waitMs: (entry?.waitMs ?? 0) + attempt.elapsedMs,
            expectedMs: Math.max(
              entry?.expectedMs ?? 0,
              expectedMediaAttemptMs(attempt, tool),
            ),
          });
          providerMs += attempt.elapsedMs;
        }
      }
      consider(phase, elapsed - providerMs, stepIndex);
      // A vendor within its model's normal generation time is not slow, and
      // is never blamed as the dominant wait either.
      const vendorWaits: Array<readonly [string, number]> = [];
      for (const [name, { waitMs, expectedMs }] of byVendor) {
        if (expectedMs <= SLOW_PHASE_MS || waitMs >= expectedMs) {
          vendorWaits.push([name, waitMs]);
        }
      }
      for (const [vendor, elapsedMs] of dominantSlowVendors(
        vendorWaits,
        SLOW_PHASE_MS,
      )) {
        consider(
          phase,
          elapsed,
          stepIndex,
          undefined,
          byVendor.get(vendor)?.expectedMs ?? SLOW_PHASE_MS,
          elapsedMs,
          vendor,
          false,
        );
      }
    };
    const bridgeCalls = this.attachmentBridgeCalls.toSorted(
      (a, b) => b.elapsedMs - a.elapsedMs,
    );
    const steadyGenerations: Array<SteadyGeneration | SteadyBridgeGeneration> =
      [];
    const considerCompaction = (
      phase: "compaction" | "step-compaction",
      elapsed: number | undefined,
      requests: readonly CompactionProviderTiming[],
      stepIndex?: number,
      allowSteady = true,
    ): void => {
      if (elapsed === undefined || elapsed < SLOW_PHASE_MS) {
        return;
      }
      if (requests.length <= 1) {
        const sample = requests[0];
        const steady = allowSteady
          ? steadyCompaction(sample, elapsed)
          : undefined;
        if (steady) {
          steadyGenerations.push({ phase, stepIndex, ...steady });
        } else {
          consider(
            phase,
            elapsed,
            stepIndex,
            undefined,
            SLOW_PHASE_MS,
            sample?.sdkProviderMs,
            sample?.apiProvider,
          );
        }
        return;
      }
      // A staged summary makes sequential requests. Their combined wait
      // belongs to the provider, even if the last stage itself was fast.
      const waits = new Map<string, number>();
      let providerMs = 0;
      for (const request of requests) {
        const wait = request.sdkProviderMs ?? 0;
        providerMs += wait;
        waits.set(
          request.apiProvider,
          (waits.get(request.apiProvider) ?? 0) + wait,
        );
      }
      consider(phase, elapsed - providerMs, stepIndex);
      for (const [vendor, wait] of waits) {
        consider(
          phase,
          elapsed,
          stepIndex,
          undefined,
          SLOW_PHASE_MS,
          wait,
          vendor,
          false,
        );
      }
    };
    for (const [phase, ms] of Object.entries(timing.phases)) {
      // The hub waits for an attended chat's choice before dispatching any
      // summary request. Keep that duration in the turn evidence.
      if (phase === "compactionChoiceWait") {
        continue;
      }
      if (phase === "compaction") {
        considerCompaction(phase, ms, this.initialCompactionProviders);
        continue;
      }
      if (phase === "attachmentBridge") {
        // Bridge calls run in parallel. Use the critical call's total wait
        // for the local overhead and the separate measurements per vendor.
        const criticalCall = bridgeCalls[0];
        const bridgeOwnMs =
          ms === undefined ? undefined : ms - (criticalCall?.providerMs ?? 0);
        consider(phase, bridgeOwnMs);
        for (const call of bridgeCalls) {
          const providerTotalMs = call.providerMs ?? 0;
          const ownDominates =
            call.elapsedMs - providerTotalMs > providerTotalMs;
          // A slow bridge can spend most of its time before dispatch, even
          // though neither its overhead nor the provider crosses the threshold.
          if (
            call === criticalCall &&
            ownDominates &&
            providerTotalMs < SLOW_PHASE_MS
          ) {
            consider(phase, call.elapsedMs);
          }
          for (const [vendor, providerMs] of dominantSlowVendors(
            Object.entries(call.providerMsByVendor ?? {}),
            SLOW_PHASE_MS,
          )) {
            if (ownDominates && providerMs < SLOW_PHASE_MS) {
              continue;
            }
            // Rate every vendor wait, also one just under the threshold
            // that our own overhead pushed over it (prod 2026-12-18
            // INa-HcF-H8LKzBG6: 820 tokens in 19.8 s plus 3 s own work).
            const steadyBridge = steadyBridgeVendor(call, vendor, providerMs);
            if (steadyBridge) {
              steadyGenerations.push(steadyBridge);
              continue;
            }
            consider(
              phase,
              call.elapsedMs,
              undefined,
              undefined,
              SLOW_PHASE_MS,
              providerMs,
              vendor,
              false,
              call,
            );
          }
        }
        continue;
      }
      consider(
        phase,
        ms,
        undefined,
        undefined,
        SLOW_PHASE_MS,
        phase === "systemPrompt"
          ? this.systemPromptStages.get(MESSAGE_EMBED_WAIT_STAGE)
          : undefined,
        phase === "systemPrompt" ? ApiProvider.OPENROUTER : undefined,
      );
    }
    consider("ws-publish", timing.firstDeltaPublishQueueMs);
    const unsent = timing.unsentStepPreparation;
    if (unsent) {
      const compactionMs = unsent.preparationBreakdown?.compaction ?? 0;
      const choiceWaitMs =
        unsent.preparationBreakdown?.compactionChoiceWait ?? 0;
      considerCompaction(
        "step-compaction",
        compactionMs - choiceWaitMs,
        this.stepCompactionProviders.get(unsent.index) ?? [],
        unsent.index,
        false,
      );
      consider(
        "step-preparation",
        (unsent.prepareMs ?? 0) - compactionMs,
        unsent.index,
        undefined,
        SLOW_PHASE_MS,
        unsent.preparationBreakdown?.cortexEmbedWait,
        ApiProvider.OPENROUTER,
      );
    }
    consider("step-credit-hold", unsent?.creditHoldMs, unsent?.index);
    const upstreamP99 =
      provider === "openuncensored"
        ? OPENUNCENSORED_TIMING_P99.get(model)
        : undefined;
    const generationThreshold = Math.max(
      SLOW_GENERATION_MS,
      upstreamP99?.generationMs ?? 0,
      MODEL_STEP_P99_MS.get(model) ?? 0,
    );
    const firstByteThreshold = Math.max(
      SLOW_PHASE_MS,
      upstreamP99?.firstByteMs ?? 0,
    );
    for (const step of timing.steps) {
      consider("between-steps", step.betweenStepsUnattributedMs, step.index);
      const fetchLanes = step.longestToolFetchUrl?.lanes;
      // A nested AI run or admin shell command (cortex-exec) is external work
      // the model asked to execute, not our framework tool-dispatch overhead
      // (prod 6132f843: 154 s ai-run; prod 6h9T3b_PLJxG34OK: 60.5 s cortex-exec).
      // await-task waits for a background task the model started; that
      // task's work is timed by its own run (prod 2026-12-17 92utfsQ3: 262 s
      // await-task warned as our slow tool execution).
      const toolTarget = step.longestToolTarget ?? step.longestToolName;
      const externalWorkTool =
        toolTarget === AI_RUN_ALIAS ||
        toolTarget === CORTEX_EXEC_ALIAS ||
        toolTarget === AWAIT_TASK_ALIAS;
      const media = this.mediaToolTimings.get(step.index);
      if (media && "attempts" in media && step.longestToolMs !== undefined) {
        considerSequentialMedia(
          "tool-execution",
          step.longestToolMs,
          step.index,
          media.attempts,
          media.tool,
        );
      } else if (media && expectedOwnMediaToolMs(media) !== undefined) {
        consider(
          "tool-execution",
          step.longestToolMs,
          step.index,
          undefined,
          expectedOwnMediaToolMs(media),
        );
      } else if (
        fetchLanes &&
        !externalWorkTool &&
        step.longestToolMs !== undefined
      ) {
        // Split scraping supplier time and direct-fetch target time apart from
        // our local cache lookup and HTML conversion.
        const scrappeyMs = Math.max(
          0,
          fetchLanes.fetchMs -
            fetchLanes.ownMs -
            (fetchLanes.directLaneMs ?? 0) -
            (fetchLanes.scrapingBeeMs ?? 0),
        );
        const directMs = Math.max(0, fetchLanes.directLaneMs ?? 0);
        const scrapingBeeMs = Math.max(0, fetchLanes.scrapingBeeMs ?? 0);
        const externalMs = Math.min(
          step.longestToolMs,
          scrappeyMs + directMs + scrapingBeeMs,
        );
        consider("tool-execution", step.longestToolMs - externalMs, step.index);
        const fetchWaits: Array<readonly [string, number]> = [];
        if (scrappeyMs > 0) {
          fetchWaits.push(["scrappey", scrappeyMs]);
        }
        if (directMs > 0) {
          fetchWaits.push(["direct-fetch", directMs]);
        }
        if (scrapingBeeMs > 0) {
          fetchWaits.push(["scrapingbee", scrapingBeeMs]);
        }
        for (const [vendor, waitMs] of dominantSlowVendors(
          fetchWaits,
          SLOW_PHASE_MS,
        )) {
          // A supplier wait inside its normal time is not a stall, even when
          // it fills most of the tool call. A terminal proxy deadline already
          // has the Fetch URL error row for that same wait.
          if (
            vendor === "scrappey" &&
            (waitMs < SCRAPPEY_FETCH_P99_MS ||
              fetchLanes.scrappeyDeadlineRecorded)
          ) {
            continue;
          }
          // Our direct lane ran into its own deadline: the site never
          // answered and the fetch failed, which the tool's "Fetch URL
          // error" row already records with the lane, phase and elapsed
          // time. One failed fetch, one row (prod 2026-12-17/18 EQzH, JZVb,
          // zpqp, PTRu, 4riq: robots.txt or the page hung for the full
          // 25 s lane, each also an error row of its own).
          if (
            vendor === "direct-fetch" &&
            fetchLanes.directLane?.outcome === "deadline"
          ) {
            continue;
          }
          consider(
            "tool-execution",
            step.longestToolMs,
            step.index,
            undefined,
            SLOW_PHASE_MS,
            waitMs,
            vendor,
            false,
          );
        }
      } else {
        // run_code: the model's own program ran for wallMs (prod 12-19
        // IXMP6GBH: 43 s call, 38.8 s of it the code at 38.5 CPU seconds).
        // That is work the model asked for, like cortex-exec; the sandbox
        // queue, boot and our persistence around it stay ours.
        const codeMs = Math.min(
          step.longestToolMs ?? 0,
          step.longestToolCodeWallMs ?? 0,
        );
        consider(
          "tool-execution",
          externalWorkTool || step.longestToolMs === undefined
            ? undefined
            : step.longestToolMs - codeMs,
          step.index,
        );
      }
      const compactionMs = step.preparationBreakdown?.compaction ?? 0;
      const choiceWaitMs = step.preparationBreakdown?.compactionChoiceWait ?? 0;
      considerCompaction(
        "step-compaction",
        compactionMs - choiceWaitMs,
        this.stepCompactionProviders.get(step.index) ?? [],
        step.index,
      );
      consider(
        "step-preparation",
        (step.prepareMs ?? 0) - compactionMs,
        step.index,
        undefined,
        SLOW_PHASE_MS,
        step.preparationBreakdown?.cortexEmbedWait,
        ApiProvider.OPENROUTER,
      );
      consider("step-credit-hold", step.creditHoldMs, step.index);
      consider(
        "step-finalization",
        step.finishStepMs === undefined
          ? undefined
          : step.finishStepMs - (step.finishStepSpeechMs ?? 0),
        step.index,
      );
      if (step.finishStepSpeechMs !== undefined) {
        considerSequentialMedia(
          "step-finalization-speech",
          step.finishStepSpeechMs,
          step.index,
          this.stepSpeechAttempts.get(step.index) ?? [],
        );
      }
      consider("tool-persistence", step.toolPersistenceMs, step.index);
      const completion = step.providerCompletion;
      const timedStep = this.steps.find(
        (candidate) => candidate.index === step.index,
      );
      const singleAttempt =
        timedStep?.attempts.length === 1 ? timedStep.attempts[0] : undefined;
      // SDK timing starts before admission. Keep the queue in its local
      // warning instead of attributing it again to the provider.
      const gateWaitMs = singleAttempt?.providerGateWaitMs ?? 0;
      const sdkProviderMs =
        step.sdkProviderMs === undefined
          ? undefined
          : Math.max(0, step.sdkProviderMs - gateWaitMs);
      const sdkFirstOutputMs =
        completion?.firstOutputMs === undefined
          ? undefined
          : Math.max(0, completion.firstOutputMs - gateWaitMs);
      const streamedChars = timedStep
        ? this.stepOutputChars.get(timedStep)
        : undefined;
      // A stream the upstream dropped reports no usage, or only the retry's.
      // Prod 12-11 08:59 (w15dH4): Uncensored LM wrote 10,166 chars in 108 s
      // (~23 tok/s), then closed the body; prod 12-14 (TyZ9BLtn): GLM wrote
      // 13,823 reasoning chars before the drop, usage counted 546 retry
      // tokens. The drop has its own rows; the streamed chars (~4 per token)
      // give the writing rate.
      const droppedStreamTokens =
        completion?.finishReason === "error" && streamedChars
          ? Math.max(
              completion.outputTokens ?? 0,
              Math.floor(
                (streamedChars.text +
                  streamedChars.reasoning +
                  streamedChars.toolInput) /
                  CHARS_PER_OUTPUT_TOKEN,
              ),
            )
          : undefined;
      const steadyWriting =
        sdkProviderMs !== undefined &&
        steadyOutput({
          providerMs: sdkProviderMs,
          outputTokens: droppedStreamTokens ?? completion?.outputTokens,
          firstOutputMs: sdkFirstOutputMs,
          finishReason:
            droppedStreamTokens === undefined
              ? completion?.finishReason
              : "stop",
          firstOutputThresholdMs: Number.POSITIVE_INFINITY,
        }) !== undefined;
      // Some upstreams hold tool-call arguments back and flush them in one
      // event: the wire goes quiet while the model writes them. Prod 12-14
      // (ZEQyjUTk, ilJ01k7D): GLM went 28-37 s without a byte, then sent
      // 12,020 / 11,898 tool-input chars in one or two events, at 92-117
      // tok/s over the call. A quiet stretch the flushed arguments explain at
      // the steady-rate floor is the model writing, when the call as a whole
      // wrote at a model rate.
      const toolInputEvents =
        timedStep?.attempts.reduce(
          (sum, attempt) =>
            sum + (this.providerWireOutput.get(attempt)?.toolInputEvents ?? 0),
          0,
        ) ?? 0;
      const bufferedToolInputChars =
        streamedChars &&
        toolInputEvents > 0 &&
        streamedChars.toolInput / toolInputEvents >=
          BUFFERED_TOOL_INPUT_EVENT_CHARS
          ? streamedChars.toolInput
          : 0;
      const bufferedToolInputMs =
        (bufferedToolInputChars /
          CHARS_PER_OUTPUT_TOKEN /
          STEADY_OUTPUT_TOKENS_PER_SECOND) *
        1000;
      const bufferedQuiet = (quietMs: number | undefined): boolean =>
        steadyWriting &&
        quietMs !== undefined &&
        quietMs <= bufferedToolInputMs;
      // Reasoning the upstream counted but never streamed is written before
      // the first visible output. Prod 12-14 (ECWl7r2V): Venice Qwen 3.6 Plus
      // reported 6,381 reasoning tokens, streamed none, first output 117 s.
      const hiddenReasoningTokens = Math.max(
        0,
        Math.floor(
          (completion?.reasoningTokens ?? 0) -
            (streamedChars?.reasoning ?? 0) / CHARS_PER_OUTPUT_TOKEN,
        ),
      );
      // A step whose only output is tool-call arguments the upstream flushed
      // at the end shows its first output when the model has written the
      // whole call. Prod 2026-12-18 (SoAvbBPG): NanoGPT DeepSeek V4.1 Flash
      // 1214 sent headers after 9 s, then only keep-alive frames until two
      // tool calls (4,306 chars, 1,859 tokens) arrived in one event at 38 s;
      // ja86gW2W: 16,842 chars (6,453 tokens) in one event at 85 s.
      // That wait is the model writing the arguments, not the vendor stalling:
      // the flushed arguments extend the first-output allowance at the
      // steady-rate floor, as they do for a quiet stretch (bufferedQuiet).
      const flushedToolInputOnlyMs =
        streamedChars &&
        streamedChars.text === 0 &&
        streamedChars.reasoning === 0 &&
        bufferedToolInputChars > 0 &&
        steadyWriting
          ? bufferedToolInputMs
          : 0;
      const firstOutputThreshold =
        firstByteThreshold +
        (hiddenReasoningTokens / STEADY_OUTPUT_TOKENS_PER_SECOND) * 1000 +
        flushedToolInputOnlyMs;
      // SDK output timestamps include discarded attempts and time between
      // requests. When both sides of a resend are observed on the wire, use
      // the clocks and serving provider of each request. An in-stream error
      // can terminate an attempt before its first output even with HTTP 200.
      const observedResend =
        timedStep !== undefined &&
        timedStep.attempts.length > 1 &&
        timedStep.attempts.every(
          (attempt) =>
            this.providerWireOutput.has(attempt) ||
            this.providerWirePrelude.get(attempt)?.terminalErrorAtMs !==
              undefined ||
            (attempt.httpStatus ?? 0) >= 400 ||
            (attempt.endReason !== undefined &&
              attempt.headersAtMs === undefined),
        );
      let hasSlowProviderWait = false;
      let hasSlowResendPreparation = false;
      for (const [attemptIndex, attempt] of step.attempts.entries()) {
        const firstResponse =
          attempt.firstByteAtMs ?? attempt.headersAtMs ?? attempt.endedAtMs;
        if (firstResponse !== undefined) {
          const elapsedMs = firstResponse - attempt.sentAtMs;
          const minimumMs =
            attempt.firstByteAtMs !== undefined
              ? firstByteThreshold
              : SLOW_PHASE_MS;
          hasSlowProviderWait ||= elapsedMs >= minimumMs;
          // A request still waiting for the provider's headers when the
          // user stopped (or the client left) ended on that wait: the time
          // is the provider's (prod 2026-12-18 59qu: NanoGPT Qwen4 TEE sent
          // nothing for 47 s, then the user stopped).
          const waitFailure = this.providerTransportFailures.get(
            timedStep?.attempts[attemptIndex] ?? attempt,
          );
          const abortedWaiting =
            waitFailure?.aborted === true &&
            (waitFailure.abortReason === AbortReason.USER_CANCELLED ||
              waitFailure.abortReason === AbortReason.CLIENT_DISCONNECTED ||
              waitFailure.abortReason ===
                AbortReason.PROVIDER_FIRST_TOKEN_TIMEOUT);
          const answered =
            attempt.firstByteAtMs !== undefined ||
            attempt.headersAtMs !== undefined ||
            abortedWaiting;
          consider(
            attempt.firstByteAtMs !== undefined
              ? "provider-first-byte"
              : attempt.headersAtMs !== undefined
                ? "provider-response-headers"
                : "provider-request-failed",
            elapsedMs,
            step.index,
            attemptIndex,
            minimumMs,
            // Request sent to first answer (or to the stop that ended the
            // wait) is the provider's time, less what our own event loop was
            // blocked. A request that failed with no answer on its own stays
            // our warning.
            answered
              ? Math.max(0, elapsedMs - (attempt.ownStallMs ?? 0))
              : undefined,
            attempt.apiProvider ?? provider,
          );
        }
        // Our own concurrency gate held the request before it was sent.
        consider(
          "concurrency-gate-wait",
          attempt.providerGateWaitMs,
          step.index,
          attemptIndex,
        );
        const bodyWaitMs = attempt.longestBodyReadWaitMs ?? 0;
        if (
          (attempt.bodyReadCount ?? 0) > 1 &&
          bodyWaitMs >= SLOW_PHASE_MS &&
          !bufferedQuiet(bodyWaitMs)
        ) {
          hasSlowProviderWait = true;
          const wireAttempt = timedStep?.attempts[attemptIndex];
          const firstWireOutput = wireAttempt
            ? this.providerWireOutput.get(wireAttempt)?.first.receivedAtMs
            : undefined;
          // A keep-alive can arrive before the first output. A later body
          // read that waits for that output is still a first-output wait.
          const readStartedAt = attempt.longestBodyReadStartedAtMs;
          const beforeFirstOutput =
            firstWireOutput !== undefined &&
            readStartedAt !== undefined &&
            readStartedAt < firstWireOutput;
          consider(
            beforeFirstOutput ? "provider-first-output" : "provider-body-read",
            bodyWaitMs,
            step.index,
            attemptIndex,
            SLOW_PHASE_MS,
            bodyWaitMs,
            attempt.apiProvider ?? provider,
          );
        }
        const previousEnd = step.attempts[attemptIndex - 1]?.endedAtMs;
        if (previousEnd !== undefined) {
          // The gate wait before the resend is reported on its own.
          const resendPreparationMs =
            attempt.sentAtMs - previousEnd - (attempt.providerGateWaitMs ?? 0);
          hasSlowResendPreparation ||= resendPreparationMs >= SLOW_PHASE_MS;
          consider(
            "provider-resend-preparation",
            resendPreparationMs,
            step.index,
            attemptIndex,
          );
        }
        if (observedResend) {
          const wireAttempt = timedStep.attempts[attemptIndex];
          const wire = wireAttempt
            ? this.providerWireOutput.get(wireAttempt)
            : undefined;
          if (!wire) {
            continue;
          }
          const firstOutputMs = wire.first.receivedAtMs - attempt.sentAtMs;
          const gapMs = wire.longestGap?.ms;
          const vendor = attempt.apiProvider ?? provider;
          hasSlowProviderWait ||= firstOutputMs >= firstOutputThreshold;
          consider(
            "provider-first-output",
            firstOutputMs,
            step.index,
            attemptIndex,
            firstOutputThreshold,
            firstOutputMs,
            vendor,
          );
          if (gapMs !== undefined && !bufferedQuiet(gapMs)) {
            hasSlowProviderWait ||= gapMs >= SLOW_PHASE_MS;
            consider(
              "provider-output-gap",
              gapMs,
              step.index,
              attemptIndex,
              SLOW_PHASE_MS,
              gapMs,
              vendor,
            );
          }
        }
      }
      const outputGapMs = bufferedQuiet(completion?.longestOutputGapMs)
        ? undefined
        : completion?.longestOutputGapMs;
      const slowFirstOutput = (sdkFirstOutputMs ?? 0) >= firstOutputThreshold;
      const slowOutputGap = (outputGapMs ?? 0) >= SLOW_PHASE_MS;
      const steadyStream =
        !hasSlowProviderWait &&
        !hasSlowResendPreparation &&
        sdkProviderMs !== undefined &&
        sdkProviderMs >= generationThreshold
          ? steadyOutput({
              providerMs: sdkProviderMs,
              outputTokens: completion?.outputTokens,
              firstOutputMs: sdkFirstOutputMs,
              longestOutputGapMs: outputGapMs,
              finishReason: completion?.finishReason,
              firstOutputThresholdMs: firstOutputThreshold,
            })
          : undefined;
      if (steadyStream) {
        steadyGenerations.push({
          phase: "provider-stream",
          stepIndex: step.index,
          ...steadyStream,
          ...(outputGapMs !== completion?.longestOutputGapMs && {
            longestOutputGapMs: completion?.longestOutputGapMs,
            bufferedToolInputChars,
          }),
          ...(sdkFirstOutputMs !== undefined &&
            sdkFirstOutputMs > firstByteThreshold && {
              hiddenReasoningTokens,
            }),
        });
      } else if (
        !hasSlowProviderWait &&
        !hasSlowResendPreparation &&
        observedResend &&
        !steadyWriting
      ) {
        for (const [attemptIndex, attempt] of step.attempts.entries()) {
          if (attempt.endedAtMs !== undefined) {
            const generationMs = attempt.endedAtMs - attempt.sentAtMs;
            consider(
              "provider-stream",
              generationMs,
              step.index,
              attemptIndex,
              generationThreshold,
              generationMs,
              attempt.apiProvider ?? provider,
            );
          }
        }
      } else if (
        !hasSlowProviderWait &&
        !hasSlowResendPreparation &&
        !observedResend &&
        sdkProviderMs !== undefined &&
        (slowFirstOutput ||
          slowOutputGap ||
          sdkProviderMs >= generationThreshold)
      ) {
        // A measured output pause identifies the wait. The full generation
        // duration includes productive work and would always outscore it.
        // Use the full duration only when neither measured output pause
        // explains the slow generation.
        if (!steadyWriting && !slowFirstOutput && !slowOutputGap) {
          consider(
            "provider-stream",
            sdkProviderMs,
            step.index,
            undefined,
            generationThreshold,
            sdkProviderMs,
          );
        }
        // The SDK's first output is after our own stream processing. When
        // the single request's first output is on the wire, the time between
        // the two is ours: text held back while it could still become a
        // prompt-format tool call or an echoed tool result. Prod 2026-12-19
        // 4P9fw0YC: Uncensored LM sent text 3.7 s after the request, the
        // turn showed it 31 s later, and the warning blamed the vendor.
        const singleWire = singleAttempt
          ? this.providerWireOutput.get(singleAttempt)
          : undefined;
        const sdkFirstOutputAtMs =
          completion?.firstOutputMs === undefined
            ? undefined
            : step.startedAtMs + completion.firstOutputMs;
        const wireToSdkOutputMs =
          singleWire?.first.kind === "text" && sdkFirstOutputAtMs !== undefined
            ? Math.max(0, sdkFirstOutputAtMs - singleWire.first.receivedAtMs)
            : 0;
        // That text can be the opener of a tool call written as text. The
        // SDK then gets the call when the model has written all of it: the
        // argument fragments arriving in between are the model writing, not
        // text we held back. Prod 2026-12-26 Qrep9CwC: Uncensored LM sent an
        // 11-character opener, then 171 argument fragments over 17 s at most
        // 1.3 s apart, and the warning reported 20 s of held output.
        const argumentsWrittenMs =
          completion?.finishReason === "tool-calls" &&
          singleWire?.toolInputTailAtMs !== undefined &&
          (singleWire.longestGap?.ms ?? 0) < SLOW_PHASE_MS &&
          sdkFirstOutputAtMs !== undefined
            ? Math.max(
                0,
                Math.min(sdkFirstOutputAtMs, singleWire.lastOutputAtMs) -
                  singleWire.toolInputTailAtMs,
              )
            : 0;
        const heldOutputMs = Math.max(
          0,
          wireToSdkOutputMs - argumentsWrittenMs,
        );
        // A complete tool call can reach the SDK only after its last
        // argument fragment. Use the first wire fragment for provider wait.
        const vendorFirstOutputMs =
          singleAttempt && singleWire?.first.kind === "tool-input"
            ? Math.max(
                0,
                singleWire.first.receivedAtMs - singleAttempt.sentAtMs,
              )
            : sdkFirstOutputMs === undefined
              ? undefined
              : sdkFirstOutputMs - wireToSdkOutputMs;
        consider(
          "provider-first-output",
          vendorFirstOutputMs,
          step.index,
          undefined,
          firstOutputThreshold,
          vendorFirstOutputMs === undefined
            ? undefined
            : Math.max(
                0,
                vendorFirstOutputMs - (singleAttempt?.ownStallMs ?? 0),
              ),
        );
        // Same split for the longest pause: the vendor's share is what the
        // single request's wire showed; the rest is output we held. Prod
        // 2026-12-19 Uptw-GH32ZPzfpbB: Uncensored LM streamed 819 events
        // with at most 1.1 s between them, but its `<tool_calls>` text was
        // held as a markup candidate, so the SDK saw a 23 s gap and the
        // warning blamed uncensored-ai.
        const wireGapMs = singleWire
          ? (singleWire.longestGap?.ms ?? 0)
          : undefined;
        const vendorOutputGapMs =
          outputGapMs !== undefined && wireGapMs !== undefined
            ? Math.min(outputGapMs, wireGapMs)
            : outputGapMs;
        const heldGapMs =
          outputGapMs !== undefined && vendorOutputGapMs !== undefined
            ? outputGapMs - vendorOutputGapMs
            : 0;
        // The SDK receives a validated native call after its last fragment.
        // A continuous final run of wire argument fragments is productive
        // generation, even when it fills most of the SDK's longest pause.
        // A text prelude does not stop that final run being productive.
        // Bound our share by the time outside it, retaining any time the
        // assembly actually took after the last fragment.
        const nativeTailStart =
          completion?.finishReason === "tool-calls" &&
          singleWire?.toolInputTailAtMs !== undefined &&
          (wireGapMs ?? 0) < SLOW_PHASE_MS
            ? singleWire.toolInputTailAtMs
            : undefined;
        const nativeTailEnd = singleWire?.lastOutputAtMs;
        const sdkGap = timedStep
          ? this.sdkOutputWindows.get(timedStep)?.longest
          : undefined;
        let nativeHeldUpperBound = heldGapMs;
        if (nativeTailStart !== undefined && nativeTailEnd !== undefined) {
          nativeHeldUpperBound = Math.max(
            0,
            sdkProviderMs - (nativeTailEnd - nativeTailStart),
          );
          if (sdkGap && outputGapMs !== undefined) {
            const sdkGapMs = sdkGap.endAtMs - sdkGap.startAtMs;
            if (Math.abs(sdkGapMs - outputGapMs) <= (wireGapMs ?? 0)) {
              const overlap = sdkGap.endsAtToolCall
                ? Math.max(
                    0,
                    Math.min(sdkGap.endAtMs, nativeTailEnd) -
                      Math.max(sdkGap.startAtMs, nativeTailStart),
                  )
                : 0;
              nativeHeldUpperBound = sdkGapMs - overlap;
            }
          }
        }
        const heldOutsideArgumentTailMs = Math.min(
          heldGapMs,
          nativeHeldUpperBound,
        );
        consider(
          "held-output",
          Math.max(heldOutputMs, heldOutsideArgumentTailMs),
          step.index,
        );
        consider(
          "provider-output-gap",
          vendorOutputGapMs,
          step.index,
          undefined,
          SLOW_PHASE_MS,
          vendorOutputGapMs,
        );
      }
    }
    if (!ownSlow && upstreamSlow.size === 0 && steadyGenerations.length > 0) {
      logger.info(OperationalOutcome.AI_STEADY_LONG_GENERATION, {
        model,
        provider,
        runId,
        steadyGenerations,
      });
    }
    for (const slow of [
      ...(ownSlow ? [ownSlow] : []),
      ...upstreamSlow.values(),
    ]) {
      const {
        phase: slowPhase,
        ms: slowPhaseMs,
        stepIndex: slowStepIndex,
        attemptIndex: slowAttemptIndex,
        thresholdMs: slowPhaseThresholdMs,
        vendor,
      } = slow;
      const slowestToolCallId =
        slowPhase === "tool-execution" && slowStepIndex !== undefined
          ? this.slowestToolCallIds.get(slowStepIndex)
          : undefined;
      const toolMessageId =
        slowestToolCallId !== undefined && slowStepIndex !== undefined
          ? this.stepToolMessageIds.get(slowStepIndex)?.get(slowestToolCallId)
          : undefined;
      const providerStep =
        (slowPhase.startsWith("provider-") ||
          slowPhase === "held-output" ||
          slowPhase === "concurrency-gate-wait") &&
        slowStepIndex !== undefined
          ? this.steps[slowStepIndex]
          : undefined;
      // SDK output gaps can span a resend. Keep the two wire gaps separate
      // so the SDK's single maximum can be tied to the right request(s).
      const observedOutputGaps =
        providerStep !== undefined &&
        (slowPhase === "provider-output-gap" ||
          providerStep.attempts.length > 1)
          ? this.wireOutputGaps(providerStep)
          : undefined;
      const providerAttempts = providerStep?.attempts.flatMap(
        (attempt, index) => {
          const requestId = this.providerRequestIds.get(attempt);
          const streamResponseId = this.providerStreamResponseIds.get(attempt);
          const responseTiming = this.providerResponseTiming.get(attempt);
          const transportFailure = this.providerTransportFailures.get(attempt);
          const wireOutput = this.providerWireOutput.get(attempt);
          const wirePrelude = this.providerWirePrelude.get(attempt);
          const servingHost = this.providerServingHosts.get(attempt);
          const textHold = this.providerTextHolds.get(attempt);
          const failedStatus =
            attempt.httpStatus !== undefined && attempt.httpStatus >= 400
              ? attempt.httpStatus
              : undefined;
          return requestId ||
            streamResponseId ||
            responseTiming ||
            transportFailure ||
            wireOutput ||
            wirePrelude ||
            servingHost ||
            textHold ||
            index === slowAttemptIndex
            ? [
                {
                  index,
                  requestId,
                  apiProvider: attempt.apiProvider,
                  providerModel: attempt.providerModel,
                  headersWaitMs:
                    attempt.headersAtMs === undefined
                      ? undefined
                      : attempt.headersAtMs - attempt.sentAtMs,
                  firstByteAfterHeadersMs:
                    attempt.headersAtMs === undefined ||
                    attempt.firstByteAtMs === undefined
                      ? undefined
                      : attempt.firstByteAtMs - attempt.headersAtMs,
                  ...(streamResponseId && { streamResponseId }),
                  ...(servingHost && { servingHost }),
                  ...(failedStatus !== undefined && {
                    httpStatus: failedStatus,
                  }),
                  ...(responseTiming && { responseTiming }),
                  ...(transportFailure && {
                    transportFailure: {
                      ...transportFailure,
                      apiProvider: attempt.apiProvider,
                      providerModel: attempt.providerModel,
                    },
                  }),
                  ...(wireOutput && { wireOutput }),
                  ...(wirePrelude && { wirePrelude }),
                  ...(textHold && { textHold }),
                },
              ]
            : [];
        },
      );
      const slowBridgeCalls =
        slowPhase === "attachmentBridge"
          ? slow.bridgeCall
            ? [
                slow.bridgeCall,
                ...bridgeCalls
                  .filter((call) => call !== slow.bridgeCall)
                  .slice(0, 7),
              ]
            : bridgeCalls.slice(0, 8)
          : undefined;
      const slowCause = this.slowCause({
        slowPhase,
        slowPhaseMs,
        slowStep: timing.steps.find((step) => step.index === slowStepIndex),
        unsent: unsent?.index === slowStepIndex ? unsent : undefined,
        slowestBridgeCall: slowBridgeCalls?.[0],
        vendor,
      });
      const isCompaction =
        slowPhase === "compaction" || slowPhase === "step-compaction";
      const compactionRequests =
        slowPhase === "compaction"
          ? this.initialCompactionProviders
          : slowPhase === "step-compaction" && slowStepIndex !== undefined
            ? this.stepCompactionProviders.get(slowStepIndex)
            : undefined;
      const relevantCompactionRequests = compactionRequests?.filter(
        (sample) => vendor === undefined || vendor === sample.apiProvider,
      );
      const compactionProvider = relevantCompactionRequests?.reduce<
        CompactionProviderTiming | undefined
      >(
        (longest, sample) =>
          !longest ||
          (sample.sdkProviderMs ?? 0) >= (longest.sdkProviderMs ?? 0)
            ? sample
            : longest,
        undefined,
      );
      const slowTurnTiming = {
        runId,
        slowPhaseMs,
        slowPhaseThresholdMs,
        slowStepIndex,
        slowAttemptIndex,
        accessStages: slowPhase === "access" ? this.accessStages : undefined,
        modelCreditStages:
          slowPhase === "modelAndCredits" ? this.modelCreditStages : undefined,
        threadPreparation:
          slowPhase === "threadAndUserMessage"
            ? this.threadPreparation
            : undefined,
        // The pre-stream phases run one after the other; the row names only
        // the slowest, so each local breakdown is kept whenever its own phase
        // crossed the threshold (prod 8HalJ9ZzSJj7o0aD: history 63 s, bridge
        // 25 s and decision 73 s hid behind one row).
        historyPreparation:
          (timing.phases.history ?? 0) >= slowPhaseThresholdMs
            ? this.historyPreparation
            : undefined,
        compactionDecisionPreparation:
          (timing.phases.compactionDecision ?? 0) >= slowPhaseThresholdMs
            ? this.compactionDecision
            : undefined,
        otherSlowPhases: Object.entries(timing.phases)
          .filter(
            ([phase, ms]) =>
              phase !== slowPhase &&
              ms !== undefined &&
              ms >= slowPhaseThresholdMs,
          )
          .map(([phase, ms]) => ({ phase, ms })),
        providerAttempts: providerAttempts?.length
          ? providerAttempts
          : undefined,
        providerOutputChars: providerStep
          ? this.stepOutputChars.get(providerStep)
          : undefined,
        observedOutputGaps,
        toolMessageTag: toolMessageId
          ? createHash("sha256")
              .update(toolMessageId)
              .digest("base64url")
              .slice(0, 12)
          : undefined,
        mediaTool:
          slowPhase === "tool-execution" && slowStepIndex !== undefined
            ? this.mediaToolTimings.get(slowStepIndex)
            : undefined,
        webSearch:
          slowPhase === "tool-execution" && slowStepIndex !== undefined
            ? this.webSearchTimings.get(slowStepIndex)
            : undefined,
        speechAttempts:
          slowPhase === "step-finalization-speech" &&
          slowStepIndex !== undefined
            ? this.stepSpeechAttempts
                .get(slowStepIndex)
                ?.toSorted((a, b) => b.elapsedMs - a.elapsedMs)
                .slice(0, 32)
            : undefined,
        compactionProvider,
        compactionRequests:
          compactionRequests && compactionRequests.length > 1
            ? {
                total: compactionRequests.length,
                samples: compactionRequests
                  .toSorted((a, b) => b.elapsedMs - a.elapsedMs)
                  .slice(0, 5),
              }
            : undefined,
        stepCompactions:
          slowPhase === "step-compaction" &&
          this.stepCompactionProviders.size > 1
            ? {
                total: this.stepCompactionProviders.size,
                samples: [...this.stepCompactionProviders.entries()]
                  .flatMap(([stepIndex, requests]) =>
                    requests.map(
                      (sample) =>
                        [stepIndex, sample] satisfies [
                          number,
                          CompactionProviderTiming,
                        ],
                    ),
                  )
                  .toSorted(([, a], [, b]) => b.elapsedMs - a.elapsedMs)
                  .slice(0, 5)
                  .map(([stepIndex, sample]) => ({
                    stepIndex,
                    apiProvider: sample.apiProvider,
                    providerRequestId: sample.providerRequestId,
                    elapsedMs: sample.elapsedMs,
                    midStreamPartition: sample.midStreamPartition,
                  })),
              }
            : undefined,
        systemPromptStages:
          slowPhase === "systemPrompt" && this.systemPromptStages.size > 0
            ? Object.fromEntries(
                [...this.systemPromptStages]
                  .toSorted(([, a], [, b]) => b - a)
                  .slice(0, 8),
              )
            : undefined,
        attachmentBridgeCalls: slowBridgeCalls?.length
          ? slowBridgeCalls
          : undefined,
        timing,
      };
      // The row keeps only its newest sample. These signals are kept for the
      // last 20 occurrences, so a group can be judged as a whole: which
      // route and phase waited, and how much of the wait was ours.
      const slowStep = timing.steps.find(
        (step) => step.index === slowStepIndex,
      );
      // The provider receipt maps are keyed by the live attempt. The timing
      // snapshot clones attempts and cannot be used to look up those receipts.
      const waitedAttempt =
        slowAttemptIndex !== undefined
          ? providerStep?.attempts[slowAttemptIndex]
          : providerStep?.attempts.length === 1
            ? providerStep.attempts[0]
            : undefined;
      const gateRelease =
        slowPhase === "concurrency-gate-wait" && waitedAttempt
          ? this.providerGateReleases.get(waitedAttempt)
          : undefined;
      const bridge = slowBridgeCalls?.[0];
      const media = slowTurnTiming.mediaTool;
      const speechAttempts =
        slowPhase === "step-finalization-speech" && slowStepIndex !== undefined
          ? this.stepSpeechAttempts.get(slowStepIndex)
          : undefined;
      const mediaAttempts =
        bridge?.providerReceipts ??
        speechAttempts ??
        (media && "attempts" in media ? media.attempts : undefined);
      const vendorAttempts = mediaAttempts?.filter(
        (attempt) => vendor === undefined || attempt.provider === vendor,
      );
      const longestMediaAttempt = vendorAttempts?.reduce<
        MediaProviderAttempt | undefined
      >(
        (longest, attempt) =>
          !longest || attempt.elapsedMs > longest.elapsedMs ? attempt : longest,
        undefined,
      );
      const history = slowTurnTiming.historyPreparation;
      const longestHistoryEncode = history?.media?.reduce<
        NonNullable<HistoryPreparationTiming["media"]>[number] | undefined
      >(
        (longest, item) =>
          !longest || item.encodeMs > longest.encodeMs ? item : longest,
        undefined,
      );
      const occurrence = {
        phase: slowPhase,
        cause: slowCause,
        vendor,
        slowPhaseMs,
        upstreamMs: slow.upstreamMs ?? null,
        stepIndex: slowStepIndex ?? null,
        model,
        providerModel:
          compactionProvider?.providerModel ??
          longestMediaAttempt?.model ??
          waitedAttempt?.providerModel ??
          null,
        providerRequestId: (
          compactionProvider?.providerRequestId ??
          longestMediaAttempt?.requestId ??
          (waitedAttempt && this.providerRequestIds.get(waitedAttempt))
        )?.match(/^[a-z0-9._:-]{1,120}$/i)?.[0],
        servingHost:
          longestMediaAttempt?.upstreamProvider ??
          (waitedAttempt && this.providerServingHosts.get(waitedAttempt)),
        providerEdgeId:
          compactionProvider?.edgeRequestId ??
          longestMediaAttempt?.edgeRequestId ??
          (waitedAttempt &&
            this.providerResponseTiming.get(waitedAttempt)?.edgeRequestId),
        ...(waitedAttempt && {
          pinnedEndpoint: waitedAttempt.pinnedEndpoint,
          providerResponseId: this.providerStreamResponseIds
            .get(waitedAttempt)
            ?.match(/^[a-z0-9._:-]{1,120}$/i)?.[0],
          providerHttpStatus: waitedAttempt.httpStatus,
          providerEndReason: waitedAttempt.endReason,
          providerBodyWaitMs: waitedAttempt.bodyReadWaitMs,
          providerLongestReadMs: waitedAttempt.longestBodyReadWaitMs,
        }),
        ...(slowTurnTiming.compactionRequests && {
          compactionRequestCount: slowTurnTiming.compactionRequests.total,
          ...Object.fromEntries(
            slowTurnTiming.compactionRequests.samples.map<
              [string, string | null]
            >((sample, index) => [
              `compactionRequest${index + 1}`,
              sample.providerRequestId?.match(/^[a-z0-9._:-]{1,120}$/i)?.[0] ??
                null,
            ]),
          ),
        }),
        ...(mediaAttempts && {
          mediaAttemptCount: vendorAttempts?.length,
          longestMediaAttemptMs: longestMediaAttempt?.elapsedMs,
          mediaAttemptHeadersMs: longestMediaAttempt?.responseHeadersMs,
        }),
        ...(bridge && {
          bridgeModality: bridge.modality,
          bridgeOutcome: bridge.outcome,
          bridgeOwnMs: bridge.elapsedMs - (bridge.providerMs ?? 0),
        }),
        ...((media?.tool === "generate_image" ||
          media?.tool === "generate_video") && {
          mediaReferenceMs: media.referenceMs,
          referenceResolveMs: media.referenceTiming?.resolveMs,
          referenceFetchMs: media.referenceTiming?.fetchMs,
          referenceNormalizeMs: media.referenceTiming?.normalizeMs,
          referenceValidateMs: media.referenceTiming?.validateMs,
        }),
        ...(media?.tool === "describe_video" && {
          videoTranscodeMs: media.transcodeMs,
          videoProbeMs: media.videoProbeMs,
          videoWorkspaceWaitMs: media.workspaceWaitMs,
        }),
        ...(slowTurnTiming.compactionDecisionPreparation && {
          decisionBranchReadMs:
            slowTurnTiming.compactionDecisionPreparation.branchReadMs,
          decisionConversionMs:
            slowTurnTiming.compactionDecisionPreparation.conversionMs,
          decisionEstimateMs:
            slowTurnTiming.compactionDecisionPreparation.estimateMs,
          decisionMessageCount:
            slowTurnTiming.compactionDecisionPreparation.convertedMessageCount,
        }),
        ...(history && {
          historySource: history.historySource,
          historyBranchReadMs: history.branchReadMs,
          historyAttachmentReadMs: history.attachmentReadMs,
          historyConversionMs: history.conversionMs,
          historyMediaKind: longestHistoryEncode?.kind,
          historyMediaEncodeMs: longestHistoryEncode?.encodeMs,
          historyMediaEncoderWaitMs: longestHistoryEncode?.encoderWaitMs,
        }),
        firstOutputMs:
          compactionProvider?.sdkTimeToFirstOutputMs ??
          (waitedAttempt?.firstOutputAtMs === undefined
            ? null
            : waitedAttempt.firstOutputAtMs - waitedAttempt.sentAtMs),
        requestBytes: waitedAttempt?.requestBytes ?? null,
        requestImages: waitedAttempt?.requestImages ?? null,
        ownStallMs: waitedAttempt ? (waitedAttempt.ownStallMs ?? 0) : null,
        gateWaitMs: waitedAttempt?.providerGateWaitMs ?? null,
        gateReleaseReason: gateRelease?.reason,
        gateReleaseRequestId: gateRelease?.requestId,
        promptTokens: isCompaction
          ? (compactionProvider?.inputTokens ?? null)
          : (timing.promptEstimate?.tokens ?? null),
        outputTokens: isCompaction
          ? (compactionProvider?.outputTokens ?? null)
          : (slowStep?.providerCompletion?.outputTokens ?? null),
      };
      if (vendor === undefined) {
        logger.warn("[AI Stream] Slow turn phase", {
          model,
          provider,
          slowPhase,
          slowCause,
          slowTurnTiming,
          gateRelease,
          occurrenceEvidence: occurrence,
        });
      } else {
        logger.warn(`[AI Stream] Slow upstream wait: ${vendor}`, {
          model,
          provider,
          vendor,
          slowPhase,
          slowCause,
          upstreamMs: slow.upstreamMs,
          slowTurnTiming,
          occurrenceEvidence: occurrence,
        });
      }
    }
  }

  private wireOutputGaps(step: Step): {
    longestWithinAttemptMs: number | undefined;
    longestBetweenAttempts: BetweenAttemptOutputGap | undefined;
  } {
    let longestWithinAttemptMs: number | undefined;
    let longestBetweenAttempts: BetweenAttemptOutputGap | undefined;
    let previous:
      | { index: number; lastOutputAtMs: number; endedAtMs: number | undefined }
      | undefined;
    for (const [index, attempt] of step.attempts.entries()) {
      const output = this.providerWireOutput.get(attempt);
      if (!output) {
        continue;
      }
      if (output.longestGap) {
        longestWithinAttemptMs = Math.max(
          longestWithinAttemptMs ?? 0,
          output.longestGap.ms,
        );
      }
      if (previous) {
        const ms = output.first.receivedAtMs - previous.lastOutputAtMs;
        if (ms > (longestBetweenAttempts?.ms ?? 0)) {
          longestBetweenAttempts = {
            ms,
            previousAttemptIndex: previous.index,
            nextAttemptIndex: index,
            previousLastOutputAtMs: previous.lastOutputAtMs,
            previousEndedAtMs: previous.endedAtMs,
            nextSentAtMs: attempt.sentAtMs,
            nextFirstOutputAtMs: output.first.receivedAtMs,
            nextHeadersAtMs: attempt.headersAtMs,
            previousTailMs:
              previous.endedAtMs !== undefined
                ? Math.max(0, previous.endedAtMs - previous.lastOutputAtMs)
                : undefined,
            betweenRequestsMs:
              previous.endedAtMs !== undefined
                ? Math.max(0, attempt.sentAtMs - previous.endedAtMs)
                : undefined,
            nextHeaderWaitMs:
              attempt.headersAtMs !== undefined
                ? attempt.headersAtMs - attempt.sentAtMs
                : undefined,
            nextOutputAfterHeadersMs:
              attempt.headersAtMs !== undefined
                ? output.first.receivedAtMs - attempt.headersAtMs
                : undefined,
          };
        }
      }
      previous = {
        index,
        lastOutputAtMs: output.lastOutputAtMs,
        endedAtMs: attempt.endedAtMs,
      };
    }
    return { longestWithinAttemptMs, longestBetweenAttempts };
  }
}
