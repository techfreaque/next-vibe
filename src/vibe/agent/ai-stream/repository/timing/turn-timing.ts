import "server-only";

import type { StepResult, ToolSet } from "ai";
import { errorResponseSchema } from "next-vibe/core/route/error-response.schema";
import { type WidgetData, WidgetDataSchema } from "next-vibe/core/utils/json";
import { EXECUTE_TOOL_ALIAS } from "next-vibe/execute-tool/constants";
import { takeRemoteDispatchReceipt } from "next-vibe/execute-tool/repository/remote-dispatch-timing";
import type { ReceiptCall } from "next-vibe/execute-tool/repository/tool-call-receipts";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import type { EndpointLogger } from "next-vibe/logger/types";
import { loggedToolName } from "next-vibe/platforms/ai/tool-arguments";
import { z } from "zod";

import { ChatMessageRole } from "../../../chat/enum";
import {
  type MediaProviderAttempt,
  takeMediaToolTiming,
} from "../../../media/shared/media-tool-timing";
import {
  FETCH_URL_ALIAS,
  FETCH_URL_SHORT_ALIAS,
} from "../../../tools/fetch-url-content/constants";
import { takeFetchUrlTurnTiming } from "../../../tools/fetch-url-content/turn-timing-evidence";
import { RUN_CODE_ALIAS } from "../../../tools/run-code/constants";
import { takeRunCodeTurnTiming } from "../../../tools/run-code/turn-timing-evidence";
import { takeWebSearchTurnTiming } from "../../../tools/web-search/turn-timing-evidence";
import type { ChatModelId } from "../../models";
import { recordRouteWait } from "../../providers/routing/route-speed";
import { recordRouteOutput } from "../../providers/routing/route-stall-breaker";
import type {
  ProviderGateRelease,
  ProviderResponseTiming,
  WireOutputKind,
  WirePreludeKind,
  WireTextHold,
} from "../../providers/wire/stream-transport";
import type { HistoryPreparationTiming } from "../context/history";
import type { CompactionDecisionTiming } from "../context/token-budget";
import { modelDispatchControls } from "../tools/execute-tool-args";
import { SLOW_PHASE_MS } from "./expected-times";
import { watchOwnLoop } from "./own-loop-stall";
import { findSlowPhases } from "./slow-turn";
import { slowTurnLines } from "./slow-turn-report";
import {
  type AccessStage,
  type AttachmentBridgeCall,
  type Attempt,
  bridgeCallsByTime,
  type CompactionProviderTiming,
  MESSAGE_EMBED_WAIT_STAGE,
  type ModelCreditStage,
  type Step,
  type StreamOutputChars,
  type ThreadPreparationTiming,
  type TransportFailure,
  TurnEvidence,
} from "./turn-evidence";
import type {
  LedgerTurnTiming,
  ProviderFailureDetail,
  StepRequestSettings,
  TurnTimingMetadata,
} from "./turn-timing-schema";

type Phase = keyof TurnTimingMetadata["phases"];

type PreparationPhase = keyof NonNullable<Step["preparationBreakdown"]>;

const MAX_TIMED_STEPS = 64;
const MAX_TIMED_ATTEMPTS = 8;
const MAX_TIMED_TOOL_CALLS = 32;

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
  private readonly evidence = new TurnEvidence();
  private readonly phases: TurnTimingMetadata["phases"] = {};
  private readonly activePhases = new Map<Phase, number>();
  /** Ledger row only: the message's own timing is served to its readers. */
  private readonly providerFailures = new WeakMap<
    Attempt,
    ProviderFailureDetail
  >();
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
  /**
   * Tools the loop ran itself after the SDK refused the call (a tool name
   * the model was not offered, discovered-tool.ts). The SDK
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

  private toolContext: Pick<ReceiptCall, "threadId"> | undefined;
  constructor(
    private readonly startedAt: number,
    httpReceivedAt?: number,
  ) {
    if (httpReceivedAt !== undefined) {
      this.phases.httpIntake = Math.round(startedAt - httpReceivedAt);
      this.startedAt = httpReceivedAt;
    }
  }

  /** The turn's tool context: receipts are kept per thread and call. */
  bindToolContext(context: Pick<ReceiptCall, "threadId">): void {
    this.toolContext = context;
  }

  private receiptCall(callerToolCallId: string): ReceiptCall {
    return { threadId: this.toolContext?.threadId, callerToolCallId };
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
      stepIndex: this.evidence.steps.at(-1)?.index,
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
      this.evidence.accessStages[stage] =
        (this.evidence.accessStages[stage] ?? 0) +
        Math.round(performance.now() - start);
    }
  }

  recordModelCreditStage(stage: ModelCreditStage, elapsedMs: number): void {
    this.evidence.modelCreditStages[stage] =
      (this.evidence.modelCreditStages[stage] ?? 0) + Math.round(elapsedMs);
  }

  startStep(index: number): void {
    if (index >= MAX_TIMED_STEPS) {
      this.producerStep = undefined;
      return;
    }
    const previous = this.evidence.steps.at(-1);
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
    this.evidence.steps.push(step);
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
      this.evidence.providerGateReleases.set(attempt, route.gateRelease);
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
    let tailReadWaitMs = 0;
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
          this.evidence.providerRequestIds.set(attempt, requestId);
        }
        if (responseTiming) {
          this.evidence.providerResponseTiming.set(attempt, responseTiming);
        }
        if (failure) {
          this.providerFailures.set(attempt, failure);
        }
      },
      wireOutput: (kind) => {
        const receivedAtMs = this.offset();
        const reads = attempt.bodyReadCount ?? 0;
        const bytes = attempt.bodyBytes ?? 0;
        const observed = this.evidence.providerWireOutput.get(attempt);
        if (!observed) {
          recordOwnStall();
          attempt.firstOutputAtMs = receivedAtMs;
          if (attempt.pinnedEndpoint) {
            attempt.servingHost = attempt.pinnedEndpoint;
            this.evidence.providerServingHosts.set(
              attempt,
              attempt.pinnedEndpoint,
            );
          }
          if (attempt.apiProvider && attempt.providerModel) {
            recordRouteOutput(
              attempt.apiProvider,
              attempt.providerModel,
              receivedAtMs - attempt.sentAtMs,
            );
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
          this.evidence.providerWireOutput.set(attempt, {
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
        tailReadWaitMs = 0;
        gapComments = 0;
        gapControlFrames = 0;
      },
      wirePrelude: (kind) => {
        if (this.evidence.providerWireOutput.has(attempt)) {
          if (kind === "comment") {
            gapComments++;
          } else if (kind === "control") {
            gapControlFrames++;
          }
          return;
        }
        const eventAtMs = this.offset();
        const observed = this.evidence.providerWirePrelude.get(attempt) ?? {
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
        this.evidence.providerWirePrelude.set(attempt, observed);
      },
      responseId: (id) => {
        if (
          !this.evidence.providerStreamResponseIds.has(attempt) &&
          /^[a-z0-9._:-]{1,160}$/i.test(id)
        ) {
          this.evidence.providerStreamResponseIds.set(attempt, id);
        }
      },
      textHold: (hold) => {
        const longest = this.evidence.providerTextHolds.get(attempt);
        if (hold.heldChars > 0 && hold.heldChars > (longest?.heldChars ?? 0)) {
          this.evidence.providerTextHolds.set(attempt, {
            reason: hold.reason,
            heldChars: hold.heldChars,
            ...(hold.markupKind && { markupKind: hold.markupKind }),
          });
        }
      },
      servingHost: (host) => {
        if (
          !this.evidence.providerServingHosts.has(attempt) &&
          /^[a-z0-9 ._/-]{1,80}$/i.test(host)
        ) {
          this.evidence.providerServingHosts.set(attempt, host);
          attempt.servingHost = host;
        }
      },
      observeRead: (bytes, startedAt, result) => {
        if (attempt.endedAtMs !== undefined) {
          return;
        }
        const now = performance.now();
        const waitMs = now - startedAt;
        const wire = this.evidence.providerWireOutput.get(attempt);
        if (wire) {
          tailReadWaitMs += Math.max(
            0,
            now - Math.max(startedAt, this.startedAt + wire.lastOutputAtMs),
          );
        }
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
          const wire = this.evidence.providerWireOutput.get(attempt);
          if (reason === "eof" && wire && tailReadWaitMs >= 1) {
            wire.eofReadWaitMs = Math.round(tailReadWaitMs);
          }
          if (failure) {
            this.evidence.providerTransportFailures.set(attempt, failure);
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
    const step = this.evidence.steps[index];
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
          this.evidence.slowestToolCallIds.set(index, slowest.toolCallId);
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
          const remoteDispatch = takeRemoteDispatchReceipt(
            this.receiptCall(slowest.toolCallId),
          );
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
              const observed = takeFetchUrlTurnTiming(
                this.receiptCall(slowest.toolCallId),
              );
              if (observed) {
                step.longestToolFetchUrl = { ...returned, lanes: observed };
              } else {
                step.longestToolFetchUrl = returned;
              }
            }
            if (target === RUN_CODE_ALIAS) {
              // Recorded for this call by run_code, also when the program
              // stopped at a sandbox limit (an error with no wall time).
              const observed = takeRunCodeTurnTiming(
                this.receiptCall(slowest.toolCallId),
              );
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
    const step = this.evidence.steps[this.consumerStep];
    if (step) {
      step.meaningfulPartAtMs ??= this.offset();
    }
  }

  recordOutputChars(part: keyof StreamOutputChars, chars: number): void {
    const step = this.evidence.steps[this.consumerStep];
    if (!step || chars === 0) {
      return;
    }
    const counts = this.evidence.stepOutputChars.get(step);
    if (counts) {
      counts[part] += chars;
    } else {
      this.evidence.stepOutputChars.set(step, {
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
    const observed = this.evidence.sdkOutputWindows.get(step);
    if (!observed) {
      this.evidence.sdkOutputWindows.set(step, { lastAtMs: now });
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
    this.evidence.historyPreparation = preparation;
  }

  recordCompactionDecision(decision: CompactionDecisionTiming): void {
    this.evidence.compactionDecision = decision;
  }

  recordThreadPreparation(preparation: ThreadPreparationTiming): void {
    this.evidence.threadPreparation = preparation;
  }

  emittedText(): void {
    this.firstTextEmittedAtMs ??= this.offset();
    const step = this.evidence.steps[this.consumerStep];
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
      const step = this.evidence.steps[index];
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
    this.evidence.slowestToolCallIds.set(index, fallback.toolCallId);
    this.applyToolReceipts(index, fallback.toolCallId);
    const remoteDispatch = takeRemoteDispatchReceipt(
      this.receiptCall(fallback.toolCallId),
    );
    if (remoteDispatch) {
      step.longestToolRemote = true;
      step.longestToolRemoteDispatch = remoteDispatch;
    }
    if (
      fallback.toolName === FETCH_URL_ALIAS ||
      fallback.toolName === FETCH_URL_SHORT_ALIAS
    ) {
      const observed = takeFetchUrlTurnTiming(
        this.receiptCall(fallback.toolCallId),
      );
      if (observed) {
        step.longestToolFetchUrl = { lanes: observed };
      }
    }
    if (fallback.toolName === RUN_CODE_ALIAS) {
      const observed = takeRunCodeTurnTiming(
        this.receiptCall(fallback.toolCallId),
      );
      step.longestToolCodeWallMs = observed?.codeWallMs;
      step.longestToolCodeOutcome = observed?.outcome;
      step.longestToolCodeOverhead = observed?.overhead;
    }
  }

  private applyToolReceipts(index: number, toolCallId: string): void {
    const mediaTiming = takeMediaToolTiming(this.receiptCall(toolCallId));
    if (mediaTiming) {
      this.evidence.mediaToolTimings.set(index, mediaTiming);
    } else {
      this.evidence.mediaToolTimings.delete(index);
    }
    const webSearchTiming = takeWebSearchTurnTiming(
      this.receiptCall(toolCallId),
    );
    if (webSearchTiming) {
      this.evidence.webSearchTimings.set(index, webSearchTiming);
    } else {
      this.evidence.webSearchTimings.delete(index);
    }
  }

  toolPersistence(
    stage: "call" | "error" | "result",
    toolName: string,
  ): () => void {
    const step = this.evidence.steps[this.consumerStep];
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
    let messages = this.evidence.stepToolMessageIds.get(this.consumerStep);
    if (!messages) {
      messages = new Map();
      this.evidence.stepToolMessageIds.set(this.consumerStep, messages);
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
    const step = this.evidence.steps[this.consumerStep++];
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
    const step = this.evidence.steps[this.consumerStep - 1];
    const start = performance.now();
    return (attempts): void => {
      if (step) {
        step.finishStepSpeechMs =
          (step.finishStepSpeechMs ?? 0) +
          Math.round(performance.now() - start);
        if (attempts?.length) {
          this.evidence.stepSpeechAttempts.set(step.index, attempts);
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
    this.evidence.systemPromptStages.set(
      stage,
      Math.max(
        Math.round(elapsedMs),
        this.evidence.systemPromptStages.get(stage) ?? 0,
      ),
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
    this.evidence.attachmentBridgeCalls.push(sample);
  }

  recordCompactionProvider(sample: CompactionProviderTiming): void {
    if (this.activePhases.has("compaction")) {
      this.evidence.initialCompactionProviders.push(sample);
    } else if (this.nextStepPreparation) {
      const index = this.nextStepPreparation.index;
      const samples = this.evidence.stepCompactionProviders.get(index) ?? [];
      samples.push(sample);
      this.evidence.stepCompactionProviders.set(index, samples);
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
      steps: structuredClone(this.evidence.steps),
    };
  }

  /** Why the provider refused the latest request, when it answered an error. */
  latestProviderFailure(): ProviderFailureDetail | undefined {
    const attempt = this.evidence.steps.at(-1)?.attempts.at(-1);
    const failure = attempt && this.providerFailures.get(attempt);
    const requestId = attempt && this.evidence.providerRequestIds.get(attempt);
    return failure && requestId ? { ...failure, requestId } : failure;
  }

  /**
   * How long each provider request of the current step ran. A host that cuts
   * every answer at the same duration shows here, which the step's sum hides.
   */
  stepAttemptMs(): number[] {
    return (this.evidence.steps.at(-1)?.attempts ?? []).flatMap((attempt) =>
      attempt.endedAtMs === undefined
        ? []
        : [Math.round(attempt.endedAtMs - attempt.sentAtMs)],
    );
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
    const step = this.evidence.steps.at(-1);
    const attempt = step?.attempts.at(-1);
    if (!step || !attempt || attempt.endReason !== "body-read-failed") {
      return undefined;
    }
    return {
      stepIndex: step.index,
      requestId: this.evidence.providerRequestIds.get(attempt) ?? null,
      responseId: this.evidence.providerStreamResponseIds.get(attempt) ?? null,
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
    const history = this.evidence.historyPreparation;
    const files = history?.attachments ?? [];
    const embedWaitMs = this.evidence.systemPromptStages.get(
      MESSAGE_EMBED_WAIT_STAGE,
    );
    const vectorStageMs = this.evidence.systemPromptStages.get(
      "cortex:vector-search",
    );
    const helpers = bridgeCallsByTime(this.evidence);
    return {
      version: 1,
      totalMs: this.offset(),
      firstTextEmittedAtMs: this.firstTextEmittedAtMs,
      firstDeltaPublishedAtMs: this.firstDeltaPublishedAtMs,
      firstMeaningfulPartAtMs: this.firstMeaningfulPartAtMs,
      promptEstimate: this.promptEstimate,
      phases: { ...this.phases },
      ...(embedWaitMs !== undefined && { messageEmbedWaitMs: embedWaitMs }),
      ...(vectorStageMs !== undefined && {
        vectorSearchMs: Math.max(0, vectorStageMs - (embedWaitMs ?? 0)),
      }),
      ...((files.length > 0 || helpers.length > 0) && {
        attachmentPreparation: {
          firstTurn: history?.firstTurn,
          documentHistoryReadMs: history?.attachmentReadMs,
          files: files.slice(0, 64),
          helpers: helpers.slice(0, 64).map((call) => ({
            source: call.source,
            modality: call.modality,
            elapsedMs: call.elapsedMs,
            descriptionProviderMs:
              call.providerMs === undefined
                ? undefined
                : Math.max(0, call.providerMs - (call.sttMs ?? 0)),
            transcriptionProviderMs: call.sttMs,
          })),
        },
      }),
      attempts: this.evidence.steps.flatMap((step) =>
        step.attempts.map((attempt) => ({
          step: step.index,
          apiProvider: attempt.apiProvider,
          providerModel: attempt.providerModel,
          providerRequestId: this.evidence.providerRequestIds.get(attempt),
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
  log(
    logger: EndpointLogger,
    model: ChatModelId,
    provider: string,
    runId: string | undefined,
    /** Send, retry or edit: tells a person's repeats from ours by run id. */
    operation?: string,
  ): void {
    // The stream consumer and SDK step callbacks can observe the two halves
    // in either order. Decide once the provider and persistence work ends.
    for (const { receipt, report, stepsBefore } of this.toolValidationReports) {
      // Requests sent after the rejection: none means the turn ended before
      // the model could read it; some without the receipt means it was lost.
      const later = this.evidence.steps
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
    logger.info("[AI Stream] Turn timing", {
      model,
      provider,
      runId,
      operation,
      timing,
    });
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
    const slow = findSlowPhases(timing, this.evidence, model, provider);
    if (!slow.own && slow.upstream.size === 0 && slow.steady.length > 0) {
      logger.info(OperationalOutcome.AI_STEADY_LONG_GENERATION, {
        model,
        provider,
        runId,
        steadyGenerations: slow.steady,
      });
    }
    for (const { message, data } of slowTurnLines(slow, {
      timing,
      evidence: this.evidence,
      model,
      provider,
      runId,
    })) {
      logger.warn(message, data);
    }
  }
}
