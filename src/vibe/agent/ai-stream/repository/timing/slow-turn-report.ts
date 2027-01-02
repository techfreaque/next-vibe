/** The log lines of a slow turn: what was slow, why, and the measurements behind it. */
import { createHash } from "node:crypto";

import type { LoggerMetadata } from "next-vibe/logger/types";

import type {
  MediaProviderAttempt,
  MediaToolTiming,
} from "../../../media/shared/media-tool-timing";
import type { ChatModelId } from "../../models";
import type { ProviderGateRelease } from "../../providers/wire/stream-transport";
import type { HistoryPreparationTiming } from "../context/history";
import type { CompactionDecisionTiming } from "../context/token-budget";
import type { SlowCandidate, SlowPhases } from "./slow-phases";
import {
  type AttachmentBridgeCall,
  type Attempt,
  bridgeCallsByTime,
  type CompactionProviderTiming,
  MESSAGE_EMBED_WAIT_STAGE,
  type Step,
  type TurnEvidence,
} from "./turn-evidence";
import type { TurnTimingMetadata } from "./turn-timing-schema";

type Turn = {
  timing: TurnTimingMetadata;
  evidence: TurnEvidence;
  model: ChatModelId;
  provider: string;
  runId: string | undefined;
};

type SlowTurnLine = { message: string; data: LoggerMetadata };

/** One line for our own slowest phase and one per slow vendor. */
export function slowTurnLines(slow: SlowPhases, turn: Turn): SlowTurnLine[] {
  return [...(slow.own ? [slow.own] : []), ...slow.upstream.values()].map(
    (candidate) => slowTurnLine(candidate, turn),
  );
}

function slowTurnLine(
  slow: SlowCandidate,
  { timing, evidence, model, provider, runId }: Turn,
): SlowTurnLine {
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
      ? evidence.slowestToolCallIds.get(slowStepIndex)
      : undefined;
  const toolMessageId =
    slowestToolCallId !== undefined && slowStepIndex !== undefined
      ? evidence.stepToolMessageIds.get(slowStepIndex)?.get(slowestToolCallId)
      : undefined;
  const providerStep =
    (slowPhase.startsWith("provider-") ||
      slowPhase === "held-output" ||
      slowPhase === "concurrency-gate-wait") &&
    slowStepIndex !== undefined
      ? evidence.steps[slowStepIndex]
      : undefined;
  // SDK output gaps can span a resend. Keep the two wire gaps separate
  // so the SDK's single maximum can be tied to the right request(s).
  const observedOutputGaps =
    providerStep !== undefined &&
    (slowPhase === "provider-output-gap" || providerStep.attempts.length > 1)
      ? wireOutputGaps(evidence, providerStep)
      : undefined;
  const providerAttempts =
    providerStep && attemptEvidence(providerStep, evidence, slowAttemptIndex);
  const bridgeCalls = bridgeCallsByTime(evidence);
  const unsent = timing.unsentStepPreparation;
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
  const slowStep = timing.steps.find((step) => step.index === slowStepIndex);
  const slowCause = findSlowCause({
    evidence,
    slowPhase,
    slowPhaseMs,
    slowStep,
    unsent: unsent?.index === slowStepIndex ? unsent : undefined,
    slowestBridgeCall: slowBridgeCalls?.[0],
    vendor,
  });
  const compactionRequests =
    slowPhase === "compaction"
      ? evidence.initialCompactionProviders
      : slowPhase === "step-compaction" && slowStepIndex !== undefined
        ? evidence.stepCompactionProviders.get(slowStepIndex)
        : undefined;
  const relevantCompactionRequests = compactionRequests?.filter(
    (sample) => vendor === undefined || vendor === sample.apiProvider,
  );
  const compactionProvider = relevantCompactionRequests?.reduce<
    CompactionProviderTiming | undefined
  >(
    (longest, sample) =>
      !longest || (sample.sdkProviderMs ?? 0) >= (longest.sdkProviderMs ?? 0)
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
    accessStages: slowPhase === "access" ? evidence.accessStages : undefined,
    modelCreditStages:
      slowPhase === "modelAndCredits" ? evidence.modelCreditStages : undefined,
    threadPreparation:
      slowPhase === "threadAndUserMessage"
        ? evidence.threadPreparation
        : undefined,
    // The pre-stream phases run one after the other; the row names only
    // the slowest, so each local breakdown is kept whenever its own phase
    // crossed the threshold (prod 8HalJ9ZzSJj7o0aD: history 63 s, bridge
    // 25 s and decision 73 s hid behind one row).
    historyPreparation:
      (timing.phases.history ?? 0) >= slowPhaseThresholdMs
        ? evidence.historyPreparation
        : undefined,
    compactionDecisionPreparation:
      (timing.phases.compactionDecision ?? 0) >= slowPhaseThresholdMs
        ? evidence.compactionDecision
        : undefined,
    otherSlowPhases: Object.entries(timing.phases)
      .filter(
        ([phase, ms]) =>
          phase !== slowPhase && ms !== undefined && ms >= slowPhaseThresholdMs,
      )
      .map(([phase, ms]) => ({ phase, ms })),
    providerAttempts: providerAttempts?.length ? providerAttempts : undefined,
    providerOutputChars: providerStep
      ? evidence.stepOutputChars.get(providerStep)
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
        ? evidence.mediaToolTimings.get(slowStepIndex)
        : undefined,
    webSearch:
      slowPhase === "tool-execution" && slowStepIndex !== undefined
        ? evidence.webSearchTimings.get(slowStepIndex)
        : undefined,
    speechAttempts:
      slowPhase === "step-finalization-speech" && slowStepIndex !== undefined
        ? evidence.stepSpeechAttempts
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
      evidence.stepCompactionProviders.size > 1
        ? {
            total: evidence.stepCompactionProviders.size,
            samples: [...evidence.stepCompactionProviders.entries()]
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
      slowPhase === "systemPrompt" && evidence.systemPromptStages.size > 0
        ? Object.fromEntries(
            [...evidence.systemPromptStages]
              .toSorted(([, a], [, b]) => b - a)
              .slice(0, 8),
          )
        : undefined,
    attachmentBridgeCalls: slowBridgeCalls?.length
      ? slowBridgeCalls
      : undefined,
    timing,
  };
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
      ? evidence.providerGateReleases.get(waitedAttempt)
      : undefined;
  const occurrence = occurrenceEvidence({
    slow,
    slowCause,
    slowStep,
    bridge: slowBridgeCalls?.[0],
    waitedAttempt,
    gateRelease,
    compactionProvider,
    compactionRequests: slowTurnTiming.compactionRequests,
    media: slowTurnTiming.mediaTool,
    history: slowTurnTiming.historyPreparation,
    decision: slowTurnTiming.compactionDecisionPreparation,
    turn: { timing, evidence, model, provider, runId },
  });
  return vendor === undefined
    ? {
        message: "[AI Stream] Slow turn phase",
        data: {
          model,
          provider,
          slowPhase,
          slowCause,
          slowTurnTiming,
          gateRelease,
          occurrenceEvidence: occurrence,
        },
      }
    : {
        message: `[AI Stream] Slow upstream wait: ${vendor}`,
        data: {
          model,
          provider,
          vendor,
          slowPhase,
          slowCause,
          upstreamMs: slow.upstreamMs,
          slowTurnTiming,
          occurrenceEvidence: occurrence,
        },
      };
}

/**
 * The row keeps only its newest sample. These signals are kept for the last 20
 * occurrences, so a group can be judged as a whole: which route and phase
 * waited, and how much of the wait was ours.
 */
function occurrenceEvidence({
  slow,
  slowCause,
  slowStep,
  bridge,
  waitedAttempt,
  gateRelease,
  compactionProvider,
  compactionRequests,
  media,
  history,
  decision,
  turn,
}: {
  slow: SlowCandidate;
  slowCause: string | undefined;
  slowStep: Step | undefined;
  bridge: AttachmentBridgeCall | undefined;
  waitedAttempt: Attempt | undefined;
  gateRelease: ProviderGateRelease | undefined;
  compactionProvider: CompactionProviderTiming | undefined;
  compactionRequests:
    | { total: number; samples: CompactionProviderTiming[] }
    | undefined;
  media: MediaToolTiming | undefined;
  history: HistoryPreparationTiming | undefined;
  decision: CompactionDecisionTiming | undefined;
  turn: Turn;
}): { [key: string]: LoggerMetadata } {
  const {
    phase: slowPhase,
    ms: slowPhaseMs,
    stepIndex: slowStepIndex,
    vendor,
  } = slow;
  const { timing, evidence, model } = turn;
  const responseTiming =
    waitedAttempt && evidence.providerResponseTiming.get(waitedAttempt);
  const transportFailure =
    waitedAttempt && evidence.providerTransportFailures.get(waitedAttempt);
  const wireOutput =
    waitedAttempt && evidence.providerWireOutput.get(waitedAttempt);
  const wireGap = wireOutput?.longestGap;
  const isCompaction =
    slowPhase === "compaction" || slowPhase === "step-compaction";
  const speechAttempts =
    slowPhase === "step-finalization-speech" && slowStepIndex !== undefined
      ? evidence.stepSpeechAttempts.get(slowStepIndex)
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
  const longestHistoryEncode = history?.media?.reduce<
    NonNullable<HistoryPreparationTiming["media"]>[number] | undefined
  >(
    (longest, item) =>
      !longest || item.encodeMs > longest.encodeMs ? item : longest,
    undefined,
  );
  const longestHistoryStorageRead = history?.attachments?.reduce(
    (longest, attachment) => Math.max(longest, attachment.storageMs),
    0,
  );
  return {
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
      (waitedAttempt && evidence.providerRequestIds.get(waitedAttempt))
    )?.match(/^[a-z0-9._:-]{1,120}$/i)?.[0],
    servingHost:
      longestMediaAttempt?.upstreamProvider ??
      (waitedAttempt && evidence.providerServingHosts.get(waitedAttempt)),
    providerEdgeId:
      compactionProvider?.edgeRequestId ??
      longestMediaAttempt?.edgeRequestId ??
      responseTiming?.edgeRequestId,
    ...(waitedAttempt && {
      pinnedEndpoint: waitedAttempt.pinnedEndpoint,
      providerResponseId: evidence.providerStreamResponseIds
        .get(waitedAttempt)
        ?.match(/^[a-z0-9._:-]{1,120}$/i)?.[0],
      providerHttpStatus: waitedAttempt.httpStatus,
      providerEndReason: waitedAttempt.endReason,
      providerHeadersWaitMs:
        waitedAttempt.headersAtMs === undefined
          ? undefined
          : waitedAttempt.headersAtMs - waitedAttempt.sentAtMs,
      providerFirstByteAfterHeadersMs:
        waitedAttempt.headersAtMs === undefined ||
        waitedAttempt.firstByteAtMs === undefined
          ? undefined
          : waitedAttempt.firstByteAtMs - waitedAttempt.headersAtMs,
      providerFirstWireOutputMs: wireOutput
        ? wireOutput.first.receivedAtMs - waitedAttempt.sentAtMs
        : undefined,
      providerWireGapMs: wireGap?.ms,
      providerWireGapBodyReads: wireGap?.bodyReads,
      providerWireGapBodyBytes: wireGap?.bodyBytes,
      providerWireGapCommentFrames: wireGap?.comments,
      providerWireGapControlFrames: wireGap?.controlFrames,
      providerWireGapKinds:
        wireGap && `${wireGap.previousKind}>${wireGap.nextKind}`,
      // Held output beside tool calls: was the end one run of fragments?
      providerToolInputEvents: wireOutput?.toolInputEvents,
      providerToolInputTailMs:
        wireOutput?.toolInputTailAtMs === undefined
          ? undefined
          : wireOutput.lastOutputAtMs - wireOutput.toolInputTailAtMs,
      providerQueueMs: responseTiming?.serverTiming?.find(
        ({ metric }) => metric === "queue",
      )?.duration,
      providerInferenceMs: responseTiming?.serverTiming?.find(
        ({ metric }) => metric === "inference",
      )?.duration,
      providerNativeErrorCode: transportFailure?.nativeErrorCode,
      providerNativeCauseCode: transportFailure?.nativeCauseCode,
      providerAbortReason: transportFailure?.abortReason,
      providerBodyWaitMs: waitedAttempt.bodyReadWaitMs,
      providerLongestReadMs: waitedAttempt.longestBodyReadWaitMs,
    }),
    ...(compactionRequests && {
      compactionRequestCount: compactionRequests.total,
      ...Object.fromEntries(
        compactionRequests.samples.flatMap<[string, LoggerMetadata]>(
          (sample, index) => {
            const key = `compactionRequest${index + 1}`;
            const requestId =
              sample.providerRequestId?.match(/^[a-z0-9._:-]{1,120}$/i)?.[0] ??
              null;
            return [
              [key, requestId],
              [`${key}Provider`, sample.apiProvider],
              [`${key}ElapsedMs`, sample.elapsedMs],
              [`${key}UpstreamMs`, sample.sdkProviderMs ?? null],
            ];
          },
        ),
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
      bridgeCreditWaitMs: bridge.creditWaitMs,
      bridgeVideoProbeMs: bridge.videoPreparation?.probeMs,
      bridgeVideoEncodeMs: bridge.videoPreparation?.encodeMs,
      bridgeEncoderWaitMs: bridge.videoPreparation?.encoderWaitMs,
      bridgeVideoBytes: bridge.videoPreparation?.inputBytes,
      bridgeVideoSource: bridge.videoPreparation?.encodeSource,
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
      videoSourceResolveMs: media.resolveMs,
      videoDownloadMs: media.downloadMs,
      videoTranscodeMs: media.transcodeMs,
      videoProbeMs: media.videoProbeMs,
      videoSource: media.encodeSource,
      videoWorkspaceWaitMs: media.workspaceWaitMs,
    }),
    // A queue of our own runs and one long program look the same from outside.
    ...(slowPhase === "tool-execution" &&
      slowStep?.longestToolCodeWallMs !== undefined && {
        codeWallMs: slowStep.longestToolCodeWallMs,
        codeSlotWaitMs: slowStep.longestToolCodeOverhead?.slotWaitMs,
        codeQueuePosition:
          slowStep.longestToolCodeOverhead?.initialQueuePosition,
        codeBootMs: slowStep.longestToolCodeOverhead?.bootMs,
        codeMountMs: slowStep.longestToolCodeOverhead?.mountMs,
      }),
    ...(media &&
      "loadMs" in media && {
        mediaLoadMs: media.loadMs,
        mediaProbeMs: "probeMs" in media ? media.probeMs : undefined,
        mediaEncodeMs: media.encodeMs,
        mediaOutputMs: "outputMs" in media ? media.outputMs : undefined,
        mediaStoreMs: media.storeMs,
        mediaWorkspaceWaitMs:
          "workspaceWaitMs" in media ? media.workspaceWaitMs : undefined,
      }),
    ...(decision && {
      decisionBranchReadMs: decision.branchReadMs,
      decisionConversionMs: decision.conversionMs,
      decisionEstimateMs: decision.estimateMs,
      decisionMessageCount: decision.convertedMessageCount,
    }),
    ...(history && {
      historySource: history.historySource,
      historyBranchReadMs: history.branchReadMs,
      historyAttachmentReadMs: history.attachmentReadMs,
      historyConversionMs: history.conversionMs,
      historyLongestAttachmentStorageMs: longestHistoryStorageRead,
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
}

function findSlowCause(args: {
  evidence: TurnEvidence;
  slowPhase: string;
  slowPhaseMs: number;
  slowStep: Step | undefined;
  unsent: TurnTimingMetadata["unsentStepPreparation"];
  slowestBridgeCall: AttachmentBridgeCall | undefined;
  vendor: string | undefined;
}): string | undefined {
  const { evidence, slowPhase, slowPhaseMs, slowStep, unsent, vendor } = args;
  const dominant = (ms: number | undefined): boolean =>
    ms !== undefined && ms * 2 >= slowPhaseMs;
  if (slowPhase === "systemPrompt") {
    return vendor ||
      dominant(evidence.systemPromptStages.get(MESSAGE_EMBED_WAIT_STAGE))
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
    const tool = slowStep?.longestToolTarget ?? slowStep?.longestToolName;
    // A tool that only the connected instance has: its work, not a gap in ours.
    return tool === "[unrecognized]" && slowStep?.longestToolRemote
      ? "remote-own-tool"
      : tool;
  }
  if (slowPhase === "attachmentBridge") {
    return args.slowestBridgeCall?.modality;
  }
  return undefined;
}

/** What each request of the step left behind, for the ones that left something. */
// oxlint-disable-next-line typescript/explicit-function-return-type -- the literal is the type
function attemptEvidence(
  step: Step,
  evidence: TurnEvidence,
  slowAttemptIndex: number | undefined,
) {
  return step.attempts.flatMap((attempt, index) => {
    const requestId = evidence.providerRequestIds.get(attempt);
    const streamResponseId = evidence.providerStreamResponseIds.get(attempt);
    const responseTiming = evidence.providerResponseTiming.get(attempt);
    const transportFailure = evidence.providerTransportFailures.get(attempt);
    const wireOutput = evidence.providerWireOutput.get(attempt);
    const wirePrelude = evidence.providerWirePrelude.get(attempt);
    const servingHost = evidence.providerServingHosts.get(attempt);
    const textHold = evidence.providerTextHolds.get(attempt);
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
  });
}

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

/** The longest quiet stretch inside one request, and between two of them. */
function wireOutputGaps(
  evidence: TurnEvidence,
  step: Step,
): {
  longestWithinAttemptMs: number | undefined;
  longestBetweenAttempts: BetweenAttemptOutputGap | undefined;
} {
  let longestWithinAttemptMs: number | undefined;
  let longestBetweenAttempts: BetweenAttemptOutputGap | undefined;
  let previous:
    | { index: number; lastOutputAtMs: number; endedAtMs: number | undefined }
    | undefined;
  for (const [index, attempt] of step.attempts.entries()) {
    const output = evidence.providerWireOutput.get(attempt);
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
