/** Which part of one step was slow: its tools, our own work around it, or the provider. */
import { AWAIT_TASK_ALIAS } from "next-vibe/execute-tool/await-task/constants";

import { CORTEX_EXEC_ALIAS } from "../../../cortex/constants";
import { ApiProvider } from "../../../models/models";
import { AI_RUN_ALIAS } from "../../run/constants";
import { AbortReason } from "../run-state/constants";
import {
  expectedOwnMediaToolMs,
  SCRAPPEY_FETCH_P99_MS,
  SLOW_PHASE_MS,
} from "./expected-times";
import { dominantSlowVendors, type SlowPhases } from "./slow-phases";
import {
  STEADY_OUTPUT_TOKENS_PER_SECOND,
  steadyOutput,
} from "./steady-generation";
import type { Attempt, Step, TurnEvidence } from "./turn-evidence";

/** Streamed chars per output token, for a dropped stream without usage. */
const CHARS_PER_OUTPUT_TOKEN = 4;

/**
 * Smallest average tool-input event that shows an upstream flushing buffered
 * tool-call arguments. Streamed arguments arrive in deltas of a few to a few
 * dozen chars; prod 2026-12-14 buffered flushes averaged 252-37,000 chars.
 */
const BUFFERED_TOOL_INPUT_EVENT_CHARS = 200;

type StepThresholds = {
  generationMs: number;
  firstByteMs: number;
  firstOutputMs: number;
};

/** `step` is the snapshot: receipts are keyed by the live step in `evidence`. */
export function considerStep(
  step: Step,
  evidence: TurnEvidence,
  thresholds: StepThresholds,
  provider: string,
  slow: SlowPhases,
): void {
  slow.consider("between-steps", step.betweenStepsUnattributedMs, {
    stepIndex: step.index,
  });
  considerTools(step, evidence, slow);
  considerOwnWork(step, evidence, slow);
  const writing = readStepWriting(step, evidence, thresholds.firstOutputMs);
  const waits = considerAttempts(
    step,
    writing,
    evidence,
    thresholds.firstByteMs,
    provider,
    slow,
  );
  considerOutput(step, writing, waits, evidence, thresholds, provider, slow);
}

function considerTools(
  step: Step,
  evidence: TurnEvidence,
  slow: SlowPhases,
): void {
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
  const media = evidence.mediaToolTimings.get(step.index);
  if (media && "attempts" in media && step.longestToolMs !== undefined) {
    slow.considerMedia(
      "tool-execution",
      step.longestToolMs,
      step.index,
      media.attempts,
      media.tool,
    );
  } else if (media && expectedOwnMediaToolMs(media) !== undefined) {
    slow.consider("tool-execution", step.longestToolMs, {
      stepIndex: step.index,
      minimumMs: expectedOwnMediaToolMs(media),
    });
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
    slow.consider("tool-execution", step.longestToolMs - externalMs, {
      stepIndex: step.index,
    });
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
        (waitMs < SCRAPPEY_FETCH_P99_MS || fetchLanes.scrappeyDeadlineRecorded)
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
      slow.consider("tool-execution", step.longestToolMs, {
        stepIndex: step.index,
        upstreamMs: waitMs,
        vendor,
        reportOwn: false,
      });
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
    slow.consider(
      "tool-execution",
      externalWorkTool || step.longestToolMs === undefined
        ? undefined
        : step.longestToolMs - codeMs,
      { stepIndex: step.index },
    );
  }
}

/** Our own work between the tools and the next request. */
function considerOwnWork(
  step: Step,
  evidence: TurnEvidence,
  slow: SlowPhases,
): void {
  const compactionMs = step.preparationBreakdown?.compaction ?? 0;
  const choiceWaitMs = step.preparationBreakdown?.compactionChoiceWait ?? 0;
  slow.considerCompaction(
    "step-compaction",
    compactionMs - choiceWaitMs,
    evidence.stepCompactionProviders.get(step.index) ?? [],
    step.index,
  );
  slow.consider("step-preparation", (step.prepareMs ?? 0) - compactionMs, {
    stepIndex: step.index,
    upstreamMs: step.preparationBreakdown?.cortexEmbedWait,
    vendor: ApiProvider.OPENROUTER,
  });
  slow.consider("step-credit-hold", step.creditHoldMs, {
    stepIndex: step.index,
  });
  slow.consider(
    "step-finalization",
    step.finishStepMs === undefined
      ? undefined
      : step.finishStepMs - (step.finishStepSpeechMs ?? 0),
    { stepIndex: step.index },
  );
  if (step.finishStepSpeechMs !== undefined) {
    slow.considerMedia(
      "step-finalization-speech",
      step.finishStepSpeechMs,
      step.index,
      evidence.stepSpeechAttempts.get(step.index) ?? [],
    );
  }
  slow.consider("tool-persistence", step.toolPersistenceMs, {
    stepIndex: step.index,
  });
}

type StepWriting = {
  completion: Step["providerCompletion"];
  timedStep: Step | undefined;
  singleAttempt: Attempt | undefined;
  sdkProviderMs: number | undefined;
  sdkFirstOutputMs: number | undefined;
  /** Tokens the model wrote over all requests of the step. */
  writtenTokens: number | undefined;
  steadyWriting: boolean;
  bufferedToolInputChars: number;
  bufferedQuiet: (quietMs: number | undefined) => boolean;
  hiddenReasoningTokens: number;
  firstOutputThreshold: number;
  observedResend: boolean;
};

/** How the model wrote in this step, and which quiet stretches that explains. */
function readStepWriting(
  step: Step,
  evidence: TurnEvidence,
  firstOutputBaseMs: number,
): StepWriting {
  const completion = step.providerCompletion;
  const timedStep = evidence.steps.find(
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
    ? evidence.stepOutputChars.get(timedStep)
    : undefined;
  // A stream the upstream dropped reports no usage, or only the retry's,
  // also when the re-send recovered and the step ends cleanly. Prod 12-11
  // 08:59 (w15dH4): Uncensored LM wrote 10,166 chars in 108 s (~23 tok/s),
  // then closed the body; prod 2027-01-02 (agUTYEGd): Venice cut DeepSeek
  // after 107,687 reasoning chars in 290 s, usage counted the re-send's 525
  // tokens. The drop has its own rows; the streamed chars (~4 per token)
  // give the writing rate.
  const dropped = completion?.finishReason === "error";
  const resent = (timedStep?.attempts.length ?? 0) > 1;
  const writtenTokens =
    (dropped || resent) && streamedChars
      ? Math.max(
          completion?.outputTokens ?? 0,
          Math.floor(
            (streamedChars.text +
              streamedChars.reasoning +
              streamedChars.toolInput) /
              CHARS_PER_OUTPUT_TOKEN,
          ),
        )
      : completion?.outputTokens;
  const steadyWriting =
    sdkProviderMs !== undefined &&
    steadyOutput({
      providerMs: sdkProviderMs,
      outputTokens: writtenTokens,
      firstOutputMs: sdkFirstOutputMs,
      finishReason:
        dropped && streamedChars ? "stop" : completion?.finishReason,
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
        sum + (evidence.providerWireOutput.get(attempt)?.toolInputEvents ?? 0),
      0,
    ) ?? 0;
  const bufferedToolInputChars =
    streamedChars &&
    toolInputEvents > 0 &&
    streamedChars.toolInput / toolInputEvents >= BUFFERED_TOOL_INPUT_EVENT_CHARS
      ? streamedChars.toolInput
      : 0;
  const bufferedToolInputMs =
    (bufferedToolInputChars /
      CHARS_PER_OUTPUT_TOKEN /
      STEADY_OUTPUT_TOKENS_PER_SECOND) *
    1000;
  const bufferedQuiet = (quietMs: number | undefined): boolean =>
    steadyWriting && quietMs !== undefined && quietMs <= bufferedToolInputMs;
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
    firstOutputBaseMs +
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
        evidence.providerWireOutput.has(attempt) ||
        evidence.providerWirePrelude.get(attempt)?.terminalErrorAtMs !==
          undefined ||
        (attempt.httpStatus ?? 0) >= 400 ||
        (attempt.endReason !== undefined && attempt.headersAtMs === undefined),
    );
  return {
    completion,
    timedStep,
    singleAttempt,
    sdkProviderMs,
    sdkFirstOutputMs,
    writtenTokens,
    steadyWriting,
    bufferedToolInputChars,
    bufferedQuiet,
    hiddenReasoningTokens,
    firstOutputThreshold,
    observedResend,
  };
}

type AttemptWaits = {
  hasSlowProviderWait: boolean;
  hasSlowResendPreparation: boolean;
};

/** Every request of the step on its own clocks. */
function considerAttempts(
  step: Step,
  {
    timedStep,
    bufferedQuiet,
    firstOutputThreshold,
    observedResend,
  }: StepWriting,
  evidence: TurnEvidence,
  firstByteThreshold: number,
  provider: string,
  slow: SlowPhases,
): AttemptWaits {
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
      const waitFailure = evidence.providerTransportFailures.get(
        timedStep?.attempts[attemptIndex] ?? attempt,
      );
      const abortedWaiting =
        waitFailure?.aborted === true &&
        (waitFailure.abortReason === AbortReason.USER_CANCELLED ||
          waitFailure.abortReason === AbortReason.CLIENT_DISCONNECTED ||
          waitFailure.abortReason === AbortReason.PROVIDER_FIRST_TOKEN_TIMEOUT);
      const answered =
        attempt.firstByteAtMs !== undefined ||
        attempt.headersAtMs !== undefined ||
        abortedWaiting;
      slow.consider(
        attempt.firstByteAtMs !== undefined
          ? "provider-first-byte"
          : attempt.headersAtMs !== undefined
            ? "provider-response-headers"
            : "provider-request-failed",
        elapsedMs,
        {
          stepIndex: step.index,
          attemptIndex,
          minimumMs,

          // Request sent to first answer (or to the stop that ended the
          // wait) is the provider's time, less what our own event loop was
          // blocked. A request that failed with no answer on its own stays
          // our warning.
          upstreamMs: answered
            ? Math.max(0, elapsedMs - (attempt.ownStallMs ?? 0))
            : undefined,
          vendor: attempt.apiProvider ?? provider,
        },
      );
    }
    // Our own concurrency gate held the request before it was sent.
    slow.consider("concurrency-gate-wait", attempt.providerGateWaitMs, {
      stepIndex: step.index,
      attemptIndex,
    });
    const bodyWaitMs = attempt.longestBodyReadWaitMs ?? 0;
    if (
      (attempt.bodyReadCount ?? 0) > 1 &&
      bodyWaitMs >= SLOW_PHASE_MS &&
      !bufferedQuiet(bodyWaitMs)
    ) {
      hasSlowProviderWait = true;
      const wireAttempt = timedStep?.attempts[attemptIndex];
      const firstWireOutput = wireAttempt
        ? evidence.providerWireOutput.get(wireAttempt)?.first.receivedAtMs
        : undefined;
      // A keep-alive can arrive before the first output. A later body
      // read that waits for that output is still a first-output wait.
      const readStartedAt = attempt.longestBodyReadStartedAtMs;
      const beforeFirstOutput =
        firstWireOutput !== undefined &&
        readStartedAt !== undefined &&
        readStartedAt < firstWireOutput;
      slow.consider(
        beforeFirstOutput ? "provider-first-output" : "provider-body-read",
        bodyWaitMs,
        {
          stepIndex: step.index,
          attemptIndex,
          upstreamMs: bodyWaitMs,
          vendor: attempt.apiProvider ?? provider,
        },
      );
    }
    const previous = step.attempts[attemptIndex - 1];
    const previousEnd = previous?.endedAtMs;
    if (previousEnd !== undefined) {
      // The gate wait before the resend is reported on its own.
      const resendPreparationMs =
        attempt.sentAtMs - previousEnd - (attempt.providerGateWaitMs ?? 0);
      hasSlowResendPreparation ||= resendPreparationMs >= SLOW_PHASE_MS;
      // The provider's Retry-After sets this part of the wait, not our code.
      const livePrevious = timedStep?.attempts[attemptIndex - 1];
      slow.consider("provider-resend-preparation", resendPreparationMs, {
        stepIndex: step.index,
        attemptIndex,
        upstreamMs:
          livePrevious &&
          evidence.providerResponseTiming.get(livePrevious)?.retryAfterMs,
        vendor: previous?.apiProvider ?? provider,
      });
    }
    if (observedResend) {
      const wireAttempt = timedStep?.attempts[attemptIndex];
      const wire = wireAttempt
        ? evidence.providerWireOutput.get(wireAttempt)
        : undefined;
      if (!wire) {
        continue;
      }
      const firstOutputMs = wire.first.receivedAtMs - attempt.sentAtMs;
      const gapMs = wire.longestGap?.ms;
      const vendor = attempt.apiProvider ?? provider;
      hasSlowProviderWait ||= firstOutputMs >= firstOutputThreshold;
      slow.consider("provider-first-output", firstOutputMs, {
        stepIndex: step.index,
        attemptIndex,
        minimumMs: firstOutputThreshold,
        upstreamMs: firstOutputMs,
        vendor,
      });
      if (gapMs !== undefined && !bufferedQuiet(gapMs)) {
        hasSlowProviderWait ||= gapMs >= SLOW_PHASE_MS;
        slow.consider("provider-output-gap", gapMs, {
          stepIndex: step.index,
          attemptIndex,
          upstreamMs: gapMs,
          vendor,
        });
      }
    }
  }
  return { hasSlowProviderWait, hasSlowResendPreparation };
}

/** The step's output as the SDK saw it, when no single request explains the wait. */
function considerOutput(
  step: Step,
  {
    completion,
    timedStep,
    singleAttempt,
    sdkProviderMs,
    sdkFirstOutputMs,
    writtenTokens,
    steadyWriting,
    bufferedToolInputChars,
    bufferedQuiet,
    hiddenReasoningTokens,
    firstOutputThreshold,
    observedResend,
  }: StepWriting,
  { hasSlowProviderWait, hasSlowResendPreparation }: AttemptWaits,
  evidence: TurnEvidence,
  {
    generationMs: generationThreshold,
    firstByteMs: firstByteThreshold,
  }: StepThresholds,
  provider: string,
  slow: SlowPhases,
): void {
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
          outputTokens: writtenTokens,
          firstOutputMs: sdkFirstOutputMs,
          longestOutputGapMs: outputGapMs,
          finishReason: completion?.finishReason,
          firstOutputThresholdMs: firstOutputThreshold,
        })
      : undefined;
  if (steadyStream) {
    slow.steady.push({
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
        slow.consider("provider-stream", generationMs, {
          stepIndex: step.index,
          attemptIndex,
          minimumMs: generationThreshold,
          upstreamMs: generationMs,
          vendor: attempt.apiProvider ?? provider,
        });
      }
    }
  } else if (
    !hasSlowProviderWait &&
    !hasSlowResendPreparation &&
    !observedResend &&
    sdkProviderMs !== undefined &&
    (slowFirstOutput || slowOutputGap || sdkProviderMs >= generationThreshold)
  ) {
    // A measured output pause identifies the wait. The full generation
    // duration includes productive work and would always outscore it.
    // Use the full duration only when neither measured output pause
    // explains the slow generation.
    if (!steadyWriting && !slowFirstOutput && !slowOutputGap) {
      slow.consider("provider-stream", sdkProviderMs, {
        stepIndex: step.index,
        minimumMs: generationThreshold,
        upstreamMs: sdkProviderMs,
      });
    }
    // The SDK's first output is after our own stream processing. When
    // the single request's first output is on the wire, the time between
    // the two is ours: text held back while it could still become a
    // prompt-format tool call or an echoed tool result. Prod 2026-12-19
    // 4P9fw0YC: Uncensored LM sent text 3.7 s after the request, the
    // turn showed it 31 s later, and the warning blamed the vendor.
    const singleWire = singleAttempt
      ? evidence.providerWireOutput.get(singleAttempt)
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
    const wroteToolCalls =
      completion?.finishReason === "tool-calls" &&
      (singleWire?.longestGap?.ms ?? 0) < SLOW_PHASE_MS;
    // A model without native calls writes the whole call as text. A step
    // with no text outside it held nothing but that call (prod 2027-01-01
    // Qrep9CwC: Arya, no tool-input event, wire gaps at most 453 ms).
    const callWrittenFromMs = !wroteToolCalls
      ? undefined
      : (singleWire?.toolInputTailAtMs ??
        (!completion?.hasText ? singleWire?.first.receivedAtMs : undefined));
    const argumentsWrittenMs =
      singleWire &&
      callWrittenFromMs !== undefined &&
      sdkFirstOutputAtMs !== undefined
        ? Math.max(
            0,
            Math.min(sdkFirstOutputAtMs, singleWire.lastOutputAtMs) -
              callWrittenFromMs,
          )
        : 0;
    const heldOutputMs = Math.max(0, wireToSdkOutputMs - argumentsWrittenMs);
    // A complete tool call can reach the SDK only after its last
    // argument fragment. Use the first wire fragment for provider wait.
    const vendorFirstOutputMs =
      singleAttempt && singleWire?.first.kind === "tool-input"
        ? Math.max(0, singleWire.first.receivedAtMs - singleAttempt.sentAtMs)
        : sdkFirstOutputMs === undefined
          ? undefined
          : sdkFirstOutputMs - wireToSdkOutputMs;
    slow.consider("provider-first-output", vendorFirstOutputMs, {
      stepIndex: step.index,
      minimumMs: firstOutputThreshold,
      upstreamMs:
        vendorFirstOutputMs === undefined
          ? undefined
          : Math.max(0, vendorFirstOutputMs - (singleAttempt?.ownStallMs ?? 0)),
    });
    // Same split for the longest pause: the vendor's share is what the
    // single request's wire showed; the rest is output we held. Prod
    // 2026-12-19 Uptw-GH32ZPzfpbB: Uncensored LM streamed 819 events
    // with at most 1.1 s between them, but its `<tool_calls>` text was
    // held as a markup candidate, so the SDK saw a 23 s gap and the
    // warning blamed uncensored-ai.
    const sdkGap = timedStep
      ? evidence.sdkOutputWindows.get(timedStep)?.longest
      : undefined;
    const wireGapMs = singleWire?.longestGap?.ms ?? 0;
    // The last tool call can reach the SDK only after the provider's final
    // frame. Keep the part of its terminal read wait inside this SDK gap.
    // Time between reads and time after EOF can still be our own buffering.
    const eofWaitInGapMs =
      singleWire?.eofReadWaitMs !== undefined &&
      singleAttempt?.endedAtMs !== undefined &&
      sdkGap?.endsAtToolCall
        ? Math.max(
            0,
            singleWire.eofReadWaitMs -
              Math.max(0, sdkGap.startAtMs - singleWire.lastOutputAtMs) -
              Math.max(0, singleAttempt.endedAtMs - sdkGap.endAtMs),
          )
        : 0;
    const vendorOutputGapMs =
      outputGapMs !== undefined && singleWire
        ? Math.min(outputGapMs, Math.max(wireGapMs, eofWaitInGapMs))
        : outputGapMs;
    const heldGapMs =
      outputGapMs !== undefined && vendorOutputGapMs !== undefined
        ? outputGapMs - vendorOutputGapMs
        : 0;
    // The SDK receives a validated call after its last fragment. A
    // continuous final run of wire argument fragments, or of the text a
    // call is written in, is productive generation, even when it fills
    // most of the SDK's longest pause. Everything in a pause that ends at
    // a tool call went into that call: held prose would end it as text.
    // Bound our share by the time outside it, retaining any time the
    // assembly actually took after the last fragment.
    const callTailStart = !wroteToolCalls
      ? undefined
      : (singleWire?.toolInputTailAtMs ??
        (sdkGap?.endsAtToolCall ? sdkGap.startAtMs : undefined));
    const callTailEnd = singleWire?.lastOutputAtMs;
    let callHeldUpperBound = heldGapMs;
    if (callTailStart !== undefined && callTailEnd !== undefined) {
      callHeldUpperBound = Math.max(
        0,
        sdkProviderMs - (callTailEnd - callTailStart),
      );
      if (sdkGap && outputGapMs !== undefined) {
        const sdkGapMs = sdkGap.endAtMs - sdkGap.startAtMs;
        if (Math.abs(sdkGapMs - outputGapMs) <= wireGapMs) {
          const overlap = sdkGap.endsAtToolCall
            ? Math.max(
                0,
                Math.min(sdkGap.endAtMs, callTailEnd) -
                  Math.max(sdkGap.startAtMs, callTailStart),
              )
            : 0;
          callHeldUpperBound = sdkGapMs - overlap;
        }
      }
    }
    const heldOutsideArgumentTailMs = Math.min(heldGapMs, callHeldUpperBound);
    slow.consider(
      "held-output",
      Math.max(heldOutputMs, heldOutsideArgumentTailMs),
      { stepIndex: step.index },
    );
    slow.consider("provider-output-gap", vendorOutputGapMs, {
      stepIndex: step.index,
      upstreamMs: vendorOutputGapMs,
    });
  }
}
