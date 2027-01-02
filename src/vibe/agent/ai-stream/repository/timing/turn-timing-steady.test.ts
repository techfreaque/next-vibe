import { expect, it, mock, spyOn } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import { createEndpointLogger } from "next-vibe/logger/server";
import { recordRemoteDispatchReceipt } from "next-vibe/execute-tool/repository/remote-dispatch-timing";

import { recordFetchUrlTurnTiming } from "../../../tools/fetch-url-content/turn-timing-evidence";
import { recordRunCodeTurnTiming } from "../../../tools/run-code/turn-timing-evidence";
import {
  type MediaToolTiming,
  recordMediaToolTiming,
} from "../../../media/shared/media-tool-timing";
import { SearchProvider } from "../../../tools/web-search/enum";
import { recordWebSearchTurnTiming } from "../../../tools/web-search/turn-timing-evidence";
import { ChatModelId } from "../../models";
import type { ProviderGateRelease } from "../../providers/wire/stream-transport";
import { classifySdkOutputChunk } from "../loop/helpers";
import { expectedOwnMediaToolMs, expectedVideoClipMs } from "./expected-times";
import { watchOwnLoop } from "./own-loop-stall";
import { TurnTiming } from "./turn-timing";

const logger = createEndpointLogger(false, defaultLocale);

type Completion = {
  outputTokens: number;
  firstOutputMs: number;
  longestOutputGapMs: number;
};

function logProviderStep(
  providerMs: number,
  completion: Completion,
  model: ChatModelId = ChatModelId.KIMI_K3_1_PRO_UNCENSORED,
): { warn: ReturnType<typeof mock>; info: ReturnType<typeof mock> } {
  let now = 0;
  const clock = spyOn(performance, "now").mockImplementation(() => now);
  try {
    const timing = new TurnTiming(now);
    timing.startStep(0);
    now = providerMs;
    timing.sdkStepEnded(
      0,
      providerMs,
      providerMs,
      {},
      {
        toolCalls: [],
        content: [],
        providerCompletion: {
          finishReason: "stop",
          reasoningTokens: 0,
          hasText: true,
          ...completion,
        },
      },
    );
    const warn = mock<typeof logger.warn>(() => undefined);
    const info = mock<typeof logger.info>(() => undefined);
    timing.log(
      { ...logger, warn, info },
      model,
      "nano-gpt",
      "run-fixture",
    );
    return { warn, info };
  } finally {
    clock.mockRestore();
  }
}

it("counts a long answer written at a steady model rate instead of warning", () => {
  // Prod 2026-12-06 (w15dH4): Kimi wrote 2,657 tokens in 97 s, first output
  // after 2.6 s, longest gap 2.1 s.
  const { warn, info } = logProviderStep(97_066, {
    outputTokens: 2_657,
    firstOutputMs: 2_611,
    longestOutputGapMs: 2_086,
  });
  expect(warn).not.toHaveBeenCalled();
  expect(info).toHaveBeenCalledWith(
    OperationalOutcome.AI_STEADY_LONG_GENERATION,
    expect.objectContaining({
      runId: "run-fixture",
      steadyGenerations: [
        expect.objectContaining({
          phase: "provider-stream",
          stepIndex: 0,
          outputTokens: 2_657,
          outputTokensPerSecond: 28.1,
        }),
      ],
    }),
  );
});

it.each([
  [
    "a slow first output",
    { outputTokens: 2_657, firstOutputMs: 30_000, longestOutputGapMs: 2_000 },
    "provider-first-output",
    30_000,
  ],
  [
    "a stall inside the stream",
    { outputTokens: 2_657, firstOutputMs: 2_000, longestOutputGapMs: 25_000 },
    "provider-output-gap",
    25_000,
  ],
  [
    "a trickle below the steady rate",
    { outputTokens: 400, firstOutputMs: 2_000, longestOutputGapMs: 3_000 },
    "provider-stream",
    97_066,
  ],
] satisfies [string, Completion, string, number][])(
  "counts %s as an upstream wait and names that part",
  (_case, completion, slowPhase, slowPhaseMs) => {
    const { warn, info } = logProviderStep(97_066, completion);
    // All of it was measured inside the provider call: nothing of ours was slow.
    expect(warn).toHaveBeenCalledWith(
      expect.stringMatching(/^\[AI Stream\] Slow upstream wait: /),
      expect.objectContaining({
        slowPhase,
        upstreamMs: slowPhaseMs,
        slowTurnTiming: expect.objectContaining({ slowPhaseMs }),
      }),
    );
    expect(info).not.toHaveBeenCalledWith(
      OperationalOutcome.AI_STEADY_LONG_GENERATION,
      expect.anything(),
    );
  },
);

it("measures a Gemini 4 Argon step against its measured p99 (88.2 s)", () => {
  // Prod 2026-12-01..15 (n=80): p50 15.5 s, p90 45.6 s, p99 88.2 s. The flat
  // 60 s generation minimum reported normal Argon steps as vendor stalls.
  const trickle = {
    outputTokens: 400,
    firstOutputMs: 2_000,
    longestOutputGapMs: 3_000,
  };
  expect(
    logProviderStep(80_000, trickle, ChatModelId.GEMINI_4_ARGON).warn,
  ).not.toHaveBeenCalled();
  // The same step on a model without a measured baseline still warns.
  expect(logProviderStep(80_000, trickle).warn).toHaveBeenCalledWith(
    expect.stringMatching(/^\[AI Stream\] Slow upstream wait: /),
    expect.objectContaining({ slowPhase: "provider-stream" }),
  );
  // Above the p99 it warns and names the vendor.
  expect(
    logProviderStep(95_000, trickle, ChatModelId.GEMINI_4_ARGON).warn,
  ).toHaveBeenCalledWith(
    expect.stringMatching(/^\[AI Stream\] Slow upstream wait: /),
    expect.objectContaining({ slowPhase: "provider-stream", upstreamMs: 95_000 }),
  );
});

it("reports the observed output pause even when a long generation wrote slowly overall", () => {
  const { warn } = logProviderStep(310_105, {
    outputTokens: 2_682,
    firstOutputMs: 29_502,
    longestOutputGapMs: 34_931,
  });
  expect(warn).toHaveBeenCalledWith(
    "[AI Stream] Slow upstream wait: nano-gpt",
    expect.objectContaining({
      slowPhase: "provider-output-gap",
      upstreamMs: 34_931,
    }),
  );
});

it("reports a slow first output when the complete generation falls below its threshold", () => {
  const { warn } = logProviderStep(42_000, {
    outputTokens: 550,
    firstOutputMs: 35_000,
    longestOutputGapMs: 100,
  });
  expect(warn).toHaveBeenCalledWith(
    "[AI Stream] Slow upstream wait: nano-gpt",
    expect.objectContaining({
      slowPhase: "provider-first-output",
      upstreamMs: 35_000,
    }),
  );
});

it("counts a steady compaction summary and a stalled one as an upstream wait", () => {
  const run = (
    firstSummaryMs: number,
    sdkLongestOutputGapMs?: number,
  ): {
    warn: ReturnType<typeof mock>;
    info: ReturnType<typeof mock>;
  } => {
    let now = 0;
    const clock = spyOn(performance, "now").mockImplementation(() => now);
    try {
      const timing = new TurnTiming(now);
      const stop = timing.phase("compaction");
      // Prod 2026-12-06 (r1VohP): a 3,974-token Sonnet summary in 26 s.
      timing.recordCompactionProvider({
        apiProvider: "openrouter",
        providerModel: "anthropic/claude-sonnet-5.5",
        estimatedInputTokens: 38_926,
        inputMessageCount: 39,
        requestedReasoningEffort: null,
        elapsedMs: 26_717,
        sdkProviderMs: 26_262,
        sdkLongestOutputGapMs,
        firstReasoningMs: firstSummaryMs,
        firstSummaryMs,
        outputTokens: 3_974,
        reasoningTokens: 937,
        summaryChars: 7_819,
        finishReason: "stop",
      });
      now = 26_819;
      stop();
      const warn = mock<typeof logger.warn>(() => undefined);
      const info = mock<typeof logger.info>(() => undefined);
      timing.log(
        { ...logger, warn, info },
        ChatModelId.CLAUDE_SONNET_5_5,
        "openrouter",
        undefined,
      );
      return { warn, info };
    } finally {
      clock.mockRestore();
    }
  };
  const steady = run(6_255);
  expect(steady.warn).not.toHaveBeenCalled();
  expect(steady.info).toHaveBeenCalledWith(
    OperationalOutcome.AI_STEADY_LONG_GENERATION,
    expect.objectContaining({
      steadyGenerations: [expect.objectContaining({ phase: "compaction" })],
    }),
  );
  // Prod 2026-12-10 (r1VohP): 182k input tokens, first summary token after
  // 125 s; 0.5 s of the phase was outside the provider call.
  expect(run(1_000, 22_000).warn).toHaveBeenCalledWith(
    "[AI Stream] Slow upstream wait: openrouter",
    expect.objectContaining({
      slowPhase: "compaction",
      slowTurnTiming: expect.objectContaining({
        compactionProvider: expect.objectContaining({
          sdkLongestOutputGapMs: 22_000,
        }),
      }),
    }),
  );
  const stalled = run(24_000);
  expect(stalled.warn).toHaveBeenCalledWith(
    // Names the vendor, never the timing object (prod b2faa373).
    "[AI Stream] Slow upstream wait: openrouter",
    expect.objectContaining({
      vendor: "openrouter",
      slowPhase: "compaction",
      upstreamMs: 26_262,
      slowTurnTiming: expect.objectContaining({
        compactionProvider: expect.objectContaining({ firstSummaryMs: 24_000 }),
      }),
    }),
  );
});

it("counts a system prompt build that waited on the embedding API, with its stages", () => {
  // Prod 2026-12-04..12-07 (mtBg6t): the system prompt phase took 35 s and the
  // row named no stage.
  let now = 0;
  const clock = spyOn(performance, "now").mockImplementation(() => now);
  try {
    const timing = new TurnTiming(now);
    // Outside the phase: a mid-loop prompt refresh is not this phase's work.
    timing.recordSystemPromptStage("cortex:vector-search", 90_000);
    const end = timing.phase("systemPrompt");
    timing.recordSystemPromptStage("agent-context", 12);
    timing.recordSystemPromptStage("cortex:message-embed-wait", 33_950);
    timing.recordSystemPromptStage("cortex:vector-search", 34_100);
    timing.recordSystemPromptStage("cortex:memory-context", 40);
    timing.recordSystemPromptStage("fragments", 34_900);
    timing.recordSystemPromptStage("cortex:user-message-embed:import", 46);
    timing.recordSystemPromptStage("cortex:user-message-embed:generate", 33_900);
    timing.recordSystemPromptStage("cortex:user-message-embed:persist", 55);
    now = 35_007;
    end();
    const warn = mock<typeof logger.warn>(() => undefined);
    const info = mock<typeof logger.info>(() => undefined);
    timing.log(
      { ...logger, warn, info },
      ChatModelId.GLM_5_3_UNCENSORED,
      "openuncensored",
      "run-fixture",
    );
    // Prod 2026-12-08 (mtBg6t): 24.5 of 24.6 s were the OpenRouter embedding
    // call; our own prompt reads took milliseconds.
    expect(warn).toHaveBeenCalledWith(
      "[AI Stream] Slow upstream wait: openrouter",
      {
        vendor: "openrouter",
        model: ChatModelId.GLM_5_3_UNCENSORED,
        provider: "openuncensored",
        slowPhase: "systemPrompt",
        slowCause: "message-embed-wait",
        upstreamMs: 33_950,
        occurrenceEvidence: expect.objectContaining({
          phase: "systemPrompt",
          upstreamMs: 33_950,
        }),
        slowTurnTiming: expect.objectContaining({
          slowPhaseMs: 35_007,
          systemPromptStages: {
            fragments: 34_900,
            "cortex:vector-search": 34_100,
            "cortex:message-embed-wait": 33_950,
            "cortex:user-message-embed:generate": 33_900,
            "cortex:user-message-embed:persist": 55,
            "cortex:user-message-embed:import": 46,
            "cortex:memory-context": 40,
            "agent-context": 12,
          },
        }),
      },
    );
    // Longest stage first.
    expect(JSON.stringify(warn.mock.calls.at(-1))).toMatch(
      /"fragments":34900,"cortex:vector-search":34100,"cortex:message-embed-wait":33950/,
    );
  } finally {
    clock.mockRestore();
  }
});

it("names work within a slow model and credit preparation phase", () => {
  let now = 0;
  const clock = spyOn(performance, "now").mockImplementation(() => now);
  try {
    const timing = new TurnTiming(now);
    const end = timing.phase("modelAndCredits");
    timing.recordModelCreditStage("fixtureReplay", 7);
    timing.recordModelCreditStage("fixtureReplay", 13);
    timing.recordModelCreditStage("quotaPromptHistory", 32);
    timing.recordModelCreditStage("creditValidation", 21_370);
    now = 21_430;
    end();
    const warn = mock<typeof logger.warn>();
    timing.log(
      { ...logger, warn },
      ChatModelId.GLM_5_3_UNCENSORED,
      "openuncensored",
      "run-fixture",
    );
    expect(warn).toHaveBeenCalledWith(
      "[AI Stream] Slow turn phase",
      expect.objectContaining({
        slowPhase: "modelAndCredits",
        slowTurnTiming: expect.objectContaining({
          modelCreditStages: {
            fixtureReplay: 20,
            quotaPromptHistory: 32,
            creditValidation: 21_370,
          },
        }),
      }),
    );
  } finally {
    clock.mockRestore();
  }
});

it.each(["compaction", "step-compaction"] as const)(
  "attributes every staged request to its provider during %s",
  (phase) => {
    let now = 0;
    const clock = spyOn(performance, "now").mockImplementation(() => now);
    try {
      const timing = new TurnTiming(now);
      const midStream = phase === "step-compaction";
      const prepared = midStream ? timing.stepPreparation(1, "prepareMs") : undefined;
      const stop = midStream
        ? timing.stepPreparationPhase(1, "compaction")
        : timing.phase("compaction");
      for (const [index, providerMs] of [64_000, 61_000, 33_445].entries()) {
        now += providerMs;
        timing.recordCompactionProvider({
          apiProvider: "openuncensored",
          providerModel: "fixture-model",
          providerRequestId: `fixture-stage-${index}`,
          estimatedInputTokens: 64_000,
          inputMessageCount: 150,
          requestedReasoningEffort: null,
          elapsedMs: providerMs,
          sdkProviderMs: providerMs,
          summaryChars: 4_500,
        });
      }
      now += 1_000;
      stop?.();
      prepared?.();
      if (midStream) {
        timing.startStep(1);
      }
      const warn = mock<typeof logger.warn>(() => undefined);
      timing.log(
        { ...logger, warn },
        ChatModelId.GLM_5_3_UNCENSORED,
        "openuncensored",
        undefined,
      );
      expect(warn).toHaveBeenCalledTimes(1);
      expect(warn).toHaveBeenCalledWith(
        "[AI Stream] Slow upstream wait: openuncensored",
        expect.objectContaining({
          slowPhase: phase,
          upstreamMs: 158_445,
          occurrenceEvidence: expect.objectContaining({
            providerRequestId: "fixture-stage-0",
            compactionRequestCount: 3,
            compactionRequest1: "fixture-stage-0",
            compactionRequest1Provider: "openuncensored",
            compactionRequest1UpstreamMs: 64_000,
            compactionRequest2: "fixture-stage-1",
            compactionRequest2ElapsedMs: 61_000,
            compactionRequest2UpstreamMs: 61_000,
            compactionRequest3: "fixture-stage-2",
            compactionRequest3UpstreamMs: 33_445,
          }),
        }),
      );
    } finally {
      clock.mockRestore();
    }
  },
);

it.each([true, false])(
  "measures an attended compaction pause separately with step dispatched = %s",
  (dispatched) => {
    let now = 0;
    const clock = spyOn(performance, "now").mockImplementation(() => now);
    try {
      const timing = new TurnTiming(now);
      const prepared = timing.stepPreparation(1, "prepareMs");
      const compacted = timing.stepPreparationPhase(1, "compaction");
      const chose = timing.compactionChoiceWait();
      now = 1_129_000;
      chose();
      now += 16_823;
      timing.recordCompactionProvider({
        apiProvider: "nano-gpt",
        providerModel: "fixture-model",
        estimatedInputTokens: 54_925,
        inputMessageCount: 30,
        requestedReasoningEffort: null,
        elapsedMs: 16_823,
        sdkProviderMs: 16_823,
        summaryChars: 4_500,
      });
      compacted?.();
      prepared?.();
      if (dispatched) {
        timing.startStep(1);
      }
      const warn = mock<typeof logger.warn>(() => undefined);
      timing.log(
        { ...logger, warn },
        ChatModelId.GLM_5_3_UNCENSORED,
        "nano-gpt",
        undefined,
      );
      expect(warn).not.toHaveBeenCalled();
      expect(timing.snapshot().phases.compactionChoiceWait).toBe(1_129_000);
    } finally {
      clock.mockRestore();
    }
  },
);

it("keeps receipts for repeated compactions on the same slow turn", () => {
  let now = 0;
  const clock = spyOn(performance, "now").mockImplementation(() => now);
  try {
    const timing = new TurnTiming(now);
    timing.startStep(0);
    const partition = {
      triggerTokens: 32_000,
      fixedContextTokens: 4_000,
      priorSummaryTokens: 2_000,
      middleTokens: 24_000,
      recentTokens: 9_000,
    };
    for (const { stepIndex, elapsedMs } of [
      { stepIndex: 1, elapsedMs: 21_000 },
      { stepIndex: 2, elapsedMs: 73_000 },
    ]) {
      const prepared = timing.stepPreparation(stepIndex, "prepareMs");
      const compacted = timing.stepPreparationPhase(stepIndex, "compaction");
      now += elapsedMs;
      timing.recordCompactionProvider({
        apiProvider: "nano-gpt",
        providerModel: "fixture-model",
        providerRequestId: `fixture-compaction-${stepIndex}`,
        estimatedInputTokens: 30_000,
        inputMessageCount: 10,
        requestedReasoningEffort: null,
        elapsedMs,
        sdkProviderMs: elapsedMs,
        sdkTimeToFirstOutputMs: 2000,
        inputTokens: 25_201,
        outputTokens: 1_847,
        summaryChars: 4_000,
        midStreamPartition: partition,
      });
      compacted?.();
      prepared?.();
      timing.startStep(stepIndex);
    }
    const warn = mock<typeof logger.warn>(() => undefined);
    timing.log(
      { ...logger, warn },
      ChatModelId.GLM_5_3_UNCENSORED,
      "nano-gpt",
      "run-fixture",
    );
    expect(warn).toHaveBeenCalledWith(
      "[AI Stream] Slow upstream wait: nano-gpt",
      expect.objectContaining({
        slowPhase: "step-compaction",
        occurrenceEvidence: expect.objectContaining({
          providerModel: "fixture-model",
          firstOutputMs: 2000,
          promptTokens: 25_201,
          outputTokens: 1_847,
          requestBytes: null,
          ownStallMs: null,
        }),
        slowTurnTiming: expect.objectContaining({
          stepCompactions: {
            total: 2,
            samples: [
              expect.objectContaining({ stepIndex: 2, midStreamPartition: partition }),
              expect.objectContaining({ stepIndex: 1, providerRequestId: "fixture-compaction-1" }),
            ],
          },
        }),
      }),
    );
  } finally {
    clock.mockRestore();
  }
});

it.each([undefined, "eden-ai-tts"])("attributes endLoop speech inside a slow step finalization (%s)", (vendor) => {
  let now = 0;
  const clock = spyOn(performance, "now").mockImplementation(() => now);
  try {
    const timing = new TurnTiming(now);
    timing.startStep(0);
    now = 5_800;
    timing.sdkStepEnded(0, 5_800, 5_800, {}, { toolCalls: [], content: [] });
    const finish = timing.finishStep();
    now += 80;
    const speechDone = timing.finishStepSpeech();
    now += 23_300;
    const attempts = vendor ? [{
      provider: vendor,
      model: "nova",
      elapsedMs: 22_100,
      requestId: "fixture-speech-receipt",
    }] : undefined;
    speechDone(attempts);
    finish();
    const warn = mock<typeof logger.warn>(() => undefined);
    timing.log(
      { ...logger, warn },
      ChatModelId.KIMI_K3_1_PRO_UNCENSORED,
      "nano-gpt",
      "run-fixture",
    );
    expect(warn).toHaveBeenCalledWith(
      vendor ? `[AI Stream] Slow upstream wait: ${vendor}` : "[AI Stream] Slow turn phase",
      expect.objectContaining({
        slowPhase: "step-finalization-speech",
        ...(vendor && {
          upstreamMs: 22_100,
          occurrenceEvidence: expect.objectContaining({
            vendor,
            providerRequestId: "fixture-speech-receipt",
            providerModel: "nova",
            mediaAttemptCount: 1,
            longestMediaAttemptMs: 22_100,
          }),
          slowTurnTiming: expect.objectContaining({ speechAttempts: attempts }),
        }),
      }),
    );
    expect(JSON.stringify(timing.snapshot())).not.toContain("fixture-speech-receipt");
  } finally {
    clock.mockRestore();
  }
});

it("counts a step preparation that waited on the embedding API", () => {
  // Prod 2026-12-10 (nVhlry): step preparation took 21.7 s, all of it the
  // cortex refresh waiting on a 24 s OpenRouter embedding call.
  let now = 0;
  const clock = spyOn(performance, "now").mockImplementation(() => now);
  try {
    const timing = new TurnTiming(now);
    timing.startStep(0);
    now = 1_000;
    timing.sdkStepEnded(
      0,
      1_000,
      1_000,
      {},
      { toolCalls: [], content: [] },
    );
    const prepared = timing.stepPreparation(1, "prepareMs");
    const refreshed = timing.stepPreparationPhase(1, "cortexRefresh");
    // Another step's refresh is not this preparation's wait.
    timing.recordStepPreparationStage(0, "cortex:message-embed-wait", 90_000);
    timing.recordStepPreparationStage(1, "cortex:memory-context", 40);
    timing.recordStepPreparationStage(1, "cortex:message-embed-wait", 21_600);
    now = 22_659;
    refreshed?.();
    prepared?.();
    timing.startStep(1);
    const warn = mock<typeof logger.warn>(() => undefined);
    const info = mock<typeof logger.info>(() => undefined);
    timing.log(
      { ...logger, warn, info },
      ChatModelId.GLM_5_3_UNCENSORED,
      "openuncensored",
      "run-fixture",
    );
    expect(warn).toHaveBeenCalledWith(
      expect.stringMatching(/^\[AI Stream\] Slow upstream wait: /),
      expect.objectContaining({
        slowPhase: "step-preparation",
        slowCause: "message-embed-wait",
        upstreamMs: 21_600,
      }),
    );
  } finally {
    clock.mockRestore();
  }
});

it("names the slowest attachment bridge call of a slow bridge phase", () => {
  // Prod 2026-12-10 (kz4O5L): the attachment bridge took 47 s with no call,
  // model or outcome named.
  let now = 0;
  const clock = spyOn(performance, "now").mockImplementation(() => now);
  try {
    const timing = new TurnTiming(now);
    const end = timing.phase("attachmentBridge");
    timing.recordAttachmentBridgeCall({
      source: "attachment",
      modality: "image",
      bridgeModel: "image-model",
      elapsedMs: 3_000,
      outcome: "described",
    });
    timing.recordAttachmentBridgeCall({
      source: "attachment",
      modality: "video",
      bridgeModel: "video-model",
      elapsedMs: 47_000,
      outcome: "failed",
      failReason: "refused",
    });
    now = 47_241;
    end();
    const warn = mock<typeof logger.warn>(() => undefined);
    timing.log(
      { ...logger, warn, info: mock<typeof logger.info>(() => undefined) },
      ChatModelId.GLM_5_3_UNCENSORED,
      "openuncensored",
      "run-fixture",
    );
    expect(warn).toHaveBeenCalledWith(
      "[AI Stream] Slow turn phase",
      expect.objectContaining({
        slowPhase: "attachmentBridge",
        slowCause: "video",
        slowTurnTiming: expect.objectContaining({
          attachmentBridgeCalls: [
            expect.objectContaining({ modality: "video", elapsedMs: 47_000 }),
            expect.objectContaining({ modality: "image", elapsedMs: 3_000 }),
          ],
        }),
      }),
    );
  } finally {
    clock.mockRestore();
  }
});

it("rates a dropped stream without usage by its streamed chars", () => {
  // Prod 2026-12-11 08:59 (w15dH4): Uncensored LM wrote 10,166 chars in
  // 108 s, then the upstream closed the body (finish "error", no usage). The
  // drop has its own rows; the writing rate was normal, not a slow stream.
  let now = 0;
  const clock = spyOn(performance, "now").mockImplementation(() => now);
  try {
    const timing = new TurnTiming(now);
    timing.startStep(0);
    timing.recordOutputChars("text", 10_166);
    now = 121_059;
    timing.sdkStepEnded(
      0,
      121_059,
      121_059,
      {},
      {
        toolCalls: [],
        content: [],
        providerCompletion: {
          finishReason: "error",
          reasoningTokens: 0,
          hasText: true,
          firstOutputMs: 12_771,
          longestOutputGapMs: 1_206,
        },
      },
    );
    const warn = mock<typeof logger.warn>(() => undefined);
    timing.log(
      { ...logger, warn },
      ChatModelId.KIMI_K3_1_PRO_UNCENSORED,
      "uncensored-ai",
      "run-fixture",
    );
    expect(warn).not.toHaveBeenCalled();
  } finally {
    clock.mockRestore();
  }
});

it("keeps warning when our own share of a system prompt build is slow", () => {
  let now = 0;
  const clock = spyOn(performance, "now").mockImplementation(() => now);
  try {
    const timing = new TurnTiming(now);
    const end = timing.phase("systemPrompt");
    timing.recordSystemPromptStage("cortex:message-embed-wait", 10_000);
    timing.recordSystemPromptStage("fragments", 34_900);
    now = 35_007;
    end();
    const warn = mock<typeof logger.warn>(() => undefined);
    const info = mock<typeof logger.info>(() => undefined);
    timing.log(
      { ...logger, warn, info },
      ChatModelId.GLM_5_3_UNCENSORED,
      "openuncensored",
      "run-fixture",
    );
    // 25 s of the build were ours, not the embedding API's.
    expect(warn).toHaveBeenCalledWith(
      "[AI Stream] Slow turn phase",
      expect.objectContaining({ slowPhase: "systemPrompt", slowCause: undefined }),
    );
    expect(warn).not.toHaveBeenCalledWith(
      expect.stringMatching(/^\[AI Stream\] Slow upstream wait: /),
      expect.anything(),
    );
  } finally {
    clock.mockRestore();
  }
});

it("counts a slow provider first byte, and an own slow phase in the same turn still warns", () => {
  // Prod 2026-12-11 13:44 (K9_Tmd): OpenUncensored GLM 5.3 answered the first
  // byte after 71 s; every phase of ours took under 200 ms.
  const run = (finalizationMs: number): {
    warn: ReturnType<typeof mock>;
    info: ReturnType<typeof mock>;
  } => {
    let now = 0;
    const clock = spyOn(performance, "now").mockImplementation(() => now);
    try {
      const timing = new TurnTiming(now);
      timing.startStep(0);
      now = 520;
      const attempt = timing.startAttempt();
      now = 71_493;
      attempt?.headers(200);
      attempt?.observeRead(64, now, "chunk");
      now = 94_999;
      attempt?.observeRead(0, now, "eof");
      attempt?.end("eof");
      timing.sdkStepEnded(0, 94_485, 94_485, {}, {
        toolCalls: [],
        content: [],
        providerCompletion: {
          finishReason: "stop",
          outputTokens: 1_841,
          reasoningTokens: 1_810,
          hasText: true,
          firstOutputMs: 70_978,
          longestOutputGapMs: 958,
        },
      });
      const finish = timing.finishStep();
      now += finalizationMs;
      finish();
      const warn = mock<typeof logger.warn>(() => undefined);
      const info = mock<typeof logger.info>(() => undefined);
      timing.log(
        { ...logger, warn, info },
        ChatModelId.GLM_5_3_UNCENSORED,
        "openuncensored",
        "run-fixture",
      );
      return { warn, info };
    } finally {
      clock.mockRestore();
    }
  };
  const upstream = run(5);
  expect(upstream.warn).toHaveBeenCalledWith(
    expect.stringMatching(/^\[AI Stream\] Slow upstream wait: /),
    expect.objectContaining({
      provider: "openuncensored",
      slowPhase: "provider-first-byte",
      upstreamMs: 70_973,
      slowTurnTiming: expect.objectContaining({ slowPhaseMs: 70_973 }),
    }),
  );
  const own = run(25_000);
  expect(own.warn).toHaveBeenCalledWith(
    "[AI Stream] Slow turn phase",
    expect.objectContaining({ slowPhase: "step-finalization" }),
  );
  expect(own.warn).toHaveBeenCalledWith(
    "[AI Stream] Slow upstream wait: openuncensored",
    expect.objectContaining({ slowPhase: "provider-first-byte" }),
  );
});

it.each([
  {
    model: ChatModelId.QWEN4_UNCENSORED_TEE,
    provider: "nano-gpt",
    headersMs: 82_412,
    firstByteMs: 82_435,
    providerMs: 82_780,
    firstOutputMs: 82_482,
    outputTokens: 205,
    reasoningTokens: 125,
    reasoningChars: 550,
    longestOutputGapMs: 250,
    hasText: false,
    finishReason: "tool-calls",
    slowPhase: "provider-first-byte",
    upstreamMs: 82_435,
  },
  {
    model: ChatModelId.GLM_5_3_UNCENSORED,
    provider: "openuncensored",
    headersMs: 15_117,
    firstByteMs: 15_117,
    providerMs: 33_779,
    firstOutputMs: 20_452,
    outputTokens: 478,
    reasoningTokens: 60,
    reasoningChars: 226,
    longestOutputGapMs: 642,
    hasText: true,
    finishReason: "stop",
    slowPhase: "provider-first-output",
    upstreamMs: 20_452,
  },
] as const)("replays the serving route's latency on a completed $model turn", (receipt) => {
  let now = 0;
  const clock = spyOn(performance, "now").mockImplementation(() => now);
  try {
    const timing = new TurnTiming(now);
    timing.startStep(0);
    const attempt = timing.startAttempt();
    now = receipt.headersMs;
    attempt?.headers(200);
    now = receipt.firstByteMs;
    attempt?.observeRead(64, now, "chunk");
    now = receipt.providerMs;
    attempt?.observeRead(0, now, "eof");
    attempt?.end("eof");
    timing.recordOutputChars("reasoning", receipt.reasoningChars);
    timing.sdkStepEnded(0, now, now, {}, {
      toolCalls: [],
      content: [],
      providerCompletion: {
        finishReason: receipt.finishReason,
        outputTokens: receipt.outputTokens,
        reasoningTokens: receipt.reasoningTokens,
        hasText: receipt.hasText,
        firstOutputMs: receipt.firstOutputMs,
        longestOutputGapMs: receipt.longestOutputGapMs,
      },
    });
    const warn = mock<typeof logger.warn>(() => undefined);
    timing.log({ ...logger, warn }, receipt.model, receipt.provider, "run-fixture");
    expect(warn).toHaveBeenCalledWith(
      `[AI Stream] Slow upstream wait: ${receipt.provider}`,
      expect.objectContaining({
        slowPhase: receipt.slowPhase,
        upstreamMs: receipt.upstreamMs,
      }),
    );
    expect(warn).not.toHaveBeenCalledWith("[AI Stream] Slow turn phase", expect.anything());
  } finally {
    clock.mockRestore();
  }
});

it("keeps the upstream warning when a DeepSeek stream stops without output", () => {
  let now = 0;
  const clock = spyOn(performance, "now").mockImplementation(() => now);
  try {
    const timing = new TurnTiming(now);
    timing.startStep(0);
    const attempt = timing.startAttempt();
    now = 13_171;
    attempt?.headers(200);
    attempt?.observeRead(64, now, "chunk");
    now = 63_590;
    attempt?.end("completed");
    timing.sdkStepEnded(0, now, now, {}, {
      toolCalls: [],
      content: [],
      providerCompletion: { finishReason: "error", hasText: false },
    });
    const warn = mock<typeof logger.warn>(() => undefined);
    const info = mock<typeof logger.info>(() => undefined);
    timing.log(
      { ...logger, warn, info },
      ChatModelId.DEEPSEEK_V4_1_FLASH_1214_UNCENSORED,
      "nano-gpt",
      "run-fixture",
    );
    expect(warn).toHaveBeenCalledWith(
      "[AI Stream] Slow upstream wait: nano-gpt",
      expect.objectContaining({ slowPhase: "provider-stream", upstreamMs: 63_590 }),
    );
  } finally {
    clock.mockRestore();
  }
});

it("counts a bridge phase spent in the bridge model's request", () => {
  // Prod 2026-12-11 07:23 (jU6Xpk): GLM 5.3 Flash described a video in 25.9 s.
  const run = (providerMs: number | undefined, otherCalls = 0): {
    warn: ReturnType<typeof mock>;
    info: ReturnType<typeof mock>;
  } => {
    let now = 0;
    const clock = spyOn(performance, "now").mockImplementation(() => now);
    try {
      const timing = new TurnTiming(now);
      const end = timing.phase("attachmentBridge");
      timing.recordAttachmentBridgeCall({
        source: "attachment",
        modality: "video",
        bridgeModel: "video-model",
        elapsedMs: 25_901,
        providerMs,
        providerMsByVendor: providerMs ? { "nano-gpt": providerMs } : undefined,
        providerReceipts: providerMs ? [{
          provider: "nano-gpt",
          model: "video-model",
          elapsedMs: providerMs,
          requestId: "fixture-attachment-receipt",
        }] : undefined,
        outcome: "described",
      });
      for (let index = 0; index < otherCalls; index++) {
        timing.recordAttachmentBridgeCall({
          source: "attachment",
          modality: "image",
          bridgeModel: null,
          elapsedMs: 26_000,
          outcome: "described",
        });
      }
      now = otherCalls ? 26_010 : 25_911;
      end();
      const warn = mock<typeof logger.warn>(() => undefined);
      const info = mock<typeof logger.info>(() => undefined);
      timing.log(
        { ...logger, warn, info },
        ChatModelId.GLM_5_3_UNCENSORED,
        "openuncensored",
        "run-fixture",
      );
      return { warn, info };
    } finally {
      clock.mockRestore();
    }
  };
  const measured = run(25_640);
  expect(measured.warn).toHaveBeenCalledWith(
    "[AI Stream] Slow upstream wait: nano-gpt",
    expect.objectContaining({
      slowPhase: "attachmentBridge",
      slowCause: "video",
      upstreamMs: 25_640,
      slowTurnTiming: expect.objectContaining({
        attachmentBridgeCalls: [expect.objectContaining({
          providerReceipts: [expect.objectContaining({ requestId: "fixture-attachment-receipt" })],
        })],
      }),
    }),
  );
  expect(run(25_640, 8).warn).toHaveBeenCalledWith(
    "[AI Stream] Slow upstream wait: nano-gpt",
    expect.objectContaining({
      slowPhase: "attachmentBridge",
      slowCause: "video",
      slowTurnTiming: expect.objectContaining({
        attachmentBridgeCalls: expect.arrayContaining([
          expect.objectContaining({
            providerReceipts: [
              expect.objectContaining({ requestId: "fixture-attachment-receipt" }),
            ],
          }),
        ]),
      }),
    }),
  );
  // Without a measured model call the phase stays our warning.
  expect(run(undefined).warn).toHaveBeenCalledWith(
    "[AI Stream] Slow turn phase",
    expect.objectContaining({ slowPhase: "attachmentBridge" }),
  );
  const dominatedByLocalWork = run(10_735);
  expect(dominatedByLocalWork.warn).toHaveBeenCalledWith(
    "[AI Stream] Slow turn phase",
    expect.objectContaining({
      slowPhase: "attachmentBridge",
      slowCause: "video",
    }),
  );
  expect(dominatedByLocalWork.warn).not.toHaveBeenCalledWith(
    "[AI Stream] Slow upstream wait: nano-gpt",
    expect.anything(),
  );
});

it("counts a fetch-url call spent at the scraping supplier", () => {
  // Prod 2026-12-11 08:32 (ppUNMV): 20.6 s tool, 19.7 s of it the supplier's
  // browser lane after its request lane failed; 108 ms of our own work.
  const run = (
    ownMs: number,
    directLaneMs?: number,
    fetchMs = 19_845,
    directOutcome?: "deadline",
  ): {
    warn: ReturnType<typeof mock>;
    info: ReturnType<typeof mock>;
  } => {
    const timing = new TurnTiming(performance.now());
    timing.startStep(0);
    recordFetchUrlTurnTiming({ threadId: undefined, callerToolCallId: "slow" }, {
      winningLane: "browser",
      laneMemory: "none",
      fetchMs,
      ownMs,
      waitBeforeWinningLaneMs: 1,
      supplierMs: 17_094,
      supplierTransitMs: 2_642,
      directLaneMs,
      ...(directOutcome && {
        directLane: {
          outcome: directOutcome,
          phase: "robots-request",
          deadlineMs: 25_000,
          robotsRequestsStarted: 1,
          robotsHeadersReceived: 0,
          robotsLastRequestMs: 24_988,
        },
      }),
      otherLane: { mode: "request", outcome: "failed" },
    });
    timing.sdkStepEnded(0, fetchMs + 3_652, 2_892, { slow: fetchMs + 752 }, {
      toolCalls: [
        {
          toolCallId: "slow",
          toolName: "execute-tool",
          input: { toolName: "fetch-url", input: { url: "private URL" } },
        },
      ],
      content: [
        {
          type: "tool-result",
          toolCallId: "slow",
          toolName: "execute-tool",
          input: {},
          output: {
            result: { statusCode: 200, timeElapsed: 17_094, content: "page" },
          },
        },
      ],
    });
    const warn = mock<typeof logger.warn>(() => undefined);
    const info = mock<typeof logger.info>(() => undefined);
    timing.log(
      { ...logger, warn, info },
      ChatModelId.GLM_5_3_UNCENSORED,
      "openuncensored",
      undefined,
    );
    return { warn, info };
  };
  // 19.7 s at Scrappey is inside its normal time (prod p50 23.6 s, p99 49.9 s).
  const normal = run(108);
  expect(normal.warn).not.toHaveBeenCalledWith(
    "[AI Stream] Slow upstream wait: scrappey",
    expect.anything(),
  );
  expect(normal.warn).not.toHaveBeenCalledWith(
    "[AI Stream] Slow turn phase",
    expect.anything(),
  );
  const supplier = run(108, undefined, 52_000);
  expect(supplier.warn).toHaveBeenCalledWith(
    "[AI Stream] Slow upstream wait: scrappey",
    expect.objectContaining({
      slowPhase: "tool-execution",
      slowCause: "fetch-url",
      upstreamMs: 51_892,
    }),
  );
  // Our own HTML conversion taking most of the fetch stays a warning.
  expect(run(19_500).warn).toHaveBeenCalledWith(
    "[AI Stream] Slow turn phase",
    expect.objectContaining({
      slowPhase: "tool-execution",
      slowCause: "fetch-url",
    }),
  );
  const direct = run(108, 19_500);
  expect(direct.warn).not.toHaveBeenCalledWith(
    "[AI Stream] Slow upstream wait: scrappey",
    expect.anything(),
  );
  expect(direct.warn).not.toHaveBeenCalledWith(
    "[AI Stream] Slow turn phase",
    expect.anything(),
  );
  expect(direct.warn).toHaveBeenCalledWith(
    "[AI Stream] Slow upstream wait: direct-fetch",
    expect.objectContaining({
      slowPhase: "tool-execution",
      slowCause: "fetch-url",
      upstreamMs: 19_500,
    }),
  );
  // Prod 2026-12-17 23:27 (JZVb): robots.txt hung for the whole 25 s direct
  // lane; the fetch failed and its "Fetch URL error" row is the record.
  const deadline = run(13, 25_000, 25_013, "deadline");
  expect(deadline.warn).not.toHaveBeenCalledWith(
    "[AI Stream] Slow upstream wait: direct-fetch",
    expect.anything(),
  );
  expect(deadline.warn).not.toHaveBeenCalledWith(
    "[AI Stream] Slow turn phase",
    expect.anything(),
  );
});

it("keeps a slow image tool warning on the supplier's measured generation", () => {
  // Above OpenRouter Seedream 5.5's normal 37.3 s (P99 of delivered images).
  const timing = new TurnTiming(performance.now());
  timing.startStep(0);
  recordMediaToolTiming({ threadId: undefined, callerToolCallId: "slow-image" }, {
    tool: "generate_image",
    referenceMs: 200,
    referenceTiming: { resolveMs: 15, fetchMs: 150, normalizeMs: 35 },
    deliveryMs: 1_000,
    attempts: [{
      provider: "openrouter",
      model: "bytedance-seed/seedream-5-5",
      elapsedMs: 48_919,
      requestId: "fixture-seedream-receipt",
    }],
  });
  timing.sdkStepEnded(0, 55_000, 4_633, { "slow-image": 50_367 }, {
    toolCalls: [{ toolCallId: "slow-image", toolName: "generate_image", input: {} }],
    content: [],
  });
  const warn = mock<typeof logger.warn>(() => undefined);
  timing.log({ ...logger, warn }, ChatModelId.GLM_5_3_UNCENSORED, "openuncensored", undefined);
  expect(warn).toHaveBeenCalledWith(
    "[AI Stream] Slow upstream wait: openrouter",
    expect.objectContaining({
      slowPhase: "tool-execution",
      upstreamMs: 48_919,
      occurrenceEvidence: expect.objectContaining({
        mediaReferenceMs: 200,
        referenceResolveMs: 15,
        referenceFetchMs: 150,
        referenceNormalizeMs: 35,
      }),
      slowTurnTiming: expect.objectContaining({
        mediaTool: expect.objectContaining({ tool: "generate_image" }),
      }),
    }),
  );
  expect(warn).not.toHaveBeenCalledWith("[AI Stream] Slow turn phase", expect.anything());
  expect(JSON.stringify(timing.snapshot())).not.toContain("fixture-seedream-receipt");
});

it("leaves a nested AI run's length to its own turn timing", () => {
  // Prod 2026-12-11 16:24 (6132f843): a 154 s ai-run tool reported as this
  // turn's slow tool execution; the inner run logs its own slow phases.
  const run = (toolName: string): ReturnType<typeof mock> => {
    const timing = new TurnTiming(performance.now());
    timing.startStep(0);
    timing.sdkStepEnded(0, 156_000, 1_500, { nested: 154_000 }, {
      toolCalls: [{ toolCallId: "nested", toolName, input: {} }],
      content: [
        {
          type: "tool-result",
          toolCallId: "nested",
          toolName,
          input: {},
          output: { result: { text: "done" } },
        },
      ],
    });
    const warn = mock<typeof logger.warn>(() => undefined);
    timing.log(
      { ...logger, warn, info: mock<typeof logger.info>(() => undefined) },
      ChatModelId.GLM_5_3_UNCENSORED,
      "openuncensored",
      undefined,
    );
    return warn;
  };
  expect(run("ai-run")).not.toHaveBeenCalled();
  // Any other tool that long is still our slow tool execution.
  expect(run("cortex-search")).toHaveBeenCalledWith(
    "[AI Stream] Slow turn phase",
    expect.objectContaining({ slowPhase: "tool-execution" }),
  );
});

it("attributes slow audio description to the provider that actually described it", () => {
  const timing = new TurnTiming(performance.now());
  timing.startStep(0);
  const attempts = [
    { provider: "venice-ai", model: "fixture-primary", elapsedMs: 4_000 },
    {
      provider: "nano-gpt",
      model: "fixture-fallback",
      elapsedMs: 38_000,
      requestId: "fixture-audio-receipt",
    },
  ];
  recordMediaToolTiming({ threadId: undefined, callerToolCallId: "audio-call" }, {
    tool: "describe_audio",
    resolveMs: 1_000,
    downloadMs: 500,
    attempts,
  });
  timing.sdkStepEnded(0, 47_000, 2_000, { "audio-call": 45_000 }, {
    toolCalls: [{ toolCallId: "audio-call", toolName: "describe_audio", input: {} }],
    content: [],
  });
  const warn = mock<typeof logger.warn>(() => undefined);
  timing.log(
    { ...logger, warn, info: mock<typeof logger.info>(() => undefined) },
    ChatModelId.GLM_5_3_UNCENSORED,
    "openuncensored",
    undefined,
  );
  expect(warn).toHaveBeenCalledWith(
    "[AI Stream] Slow upstream wait: nano-gpt",
    expect.objectContaining({
      slowPhase: "tool-execution",
      slowCause: "describe_audio",
      upstreamMs: 38_000,
      slowTurnTiming: expect.objectContaining({
        mediaTool: expect.objectContaining({ attempts }),
      }),
    }),
  );
  expect(warn).not.toHaveBeenCalledWith(
    "[AI Stream] Slow turn phase",
    expect.anything(),
  );
  expect(JSON.stringify(timing.snapshot())).not.toContain("fixture-audio-receipt");
});

it("attributes slow video generation to the video provider with job timing", () => {
  const timing = new TurnTiming(performance.now());
  timing.startStep(0);
  const attempts = [
    {
      provider: "aimlapi",
      model: "google/veo-3.1-t2v-fast",
      // Above the 70 s video floor: Veo normally needs about a minute.
      elapsedMs: 92_000,
      requestId: "fixture-video-receipt",
      jobTiming: {
        submitMs: 420,
        pollDelayMs: 90_000,
        pollRequestMs: 1_580,
        pollCount: 5,
        failedPollCount: 0,
        initialEtaSeconds: null,
        providerGenerationTime: null,
      },
    },
  ];
  recordMediaToolTiming({ threadId: undefined, callerToolCallId: "video-call" }, {
    tool: "generate_video",
    referenceMs: 100,
    deliveryMs: 2_400,
    downloadMs: 1_800,
    storageMs: 600,
    attempts,
  });
  timing.sdkStepEnded(
    0,
    100_000,
    5_500,
    { "video-call": 94_500 },
    {
      toolCalls: [
        {
          toolCallId: "video-call",
          toolName: "execute-tool",
          input: { toolName: "generate_video", input: { prompt: "fixture" } },
        },
      ],
      content: [],
    },
  );
  const warn = mock<typeof logger.warn>(() => undefined);
  timing.log(
    { ...logger, warn, info: mock<typeof logger.info>(() => undefined) },
    ChatModelId.GLM_5_3_UNCENSORED,
    "nano-gpt",
    undefined,
  );
  expect(warn).toHaveBeenCalledWith(
    "[AI Stream] Slow upstream wait: aimlapi",
    expect.objectContaining({
      slowPhase: "tool-execution",
      slowCause: "generate_video",
      upstreamMs: 92_000,
      slowTurnTiming: expect.objectContaining({
        mediaTool: expect.objectContaining({
          tool: "generate_video",
          downloadMs: 1_800,
          storageMs: 600,
          attempts,
        }),
      }),
    }),
  );
  expect(warn).not.toHaveBeenCalledWith(
    "[AI Stream] Slow turn phase",
    expect.anything(),
  );
  expect(JSON.stringify(timing.snapshot())).not.toContain("fixture-video-receipt");
});

it("attributes a slow fallback attachment bridge to the dominant vendor, not the fast fallback", () => {
  let now = 0;
  const clock = spyOn(performance, "now").mockImplementation(() => now);
  try {
    const timing = new TurnTiming(now);
    const end = timing.phase("attachmentBridge");
    timing.recordAttachmentBridgeCall({
      source: "attachment",
      modality: "image",
      outcome: "described",
      elapsedMs: 22_244,
      providerMs: 21_860,
      providerMsByVendor: {
        "nano-gpt": 14_368,
        "venice-ai": 7_492,
      },
      bridgeModel: "venice-deepseek-v4.1-flash-uncensored",
      servingModel: "glm-5.3-flash-uncensored",
    });
    now = 22_248;
    end();
    const warn = mock<typeof logger.warn>(() => undefined);
    timing.log(
      { ...logger, warn, info: mock<typeof logger.info>(() => undefined) },
      ChatModelId.GLM_5_3_UNCENSORED,
      "nano-gpt",
      undefined,
    );
    expect(warn).toHaveBeenCalledWith(
      "[AI Stream] Slow upstream wait: nano-gpt",
      expect.objectContaining({
        slowPhase: "attachmentBridge",
        upstreamMs: 14_368,
      }),
    );
    expect(warn).not.toHaveBeenCalledWith(
      "[AI Stream] Slow upstream wait: venice-ai",
      expect.anything(),
    );
  } finally {
    clock.mockRestore();
  }
});

it("does not flag a long-running cortex-exec shell command as slow framework tool execution", () => {
  const timing = new TurnTiming(0);
  timing.startStep(0);
  timing.sdkStepEnded(
    0,
    65_000,
    4_440,
    { "exec-call": 60_560 },
    {
      toolCalls: [
        {
          toolCallId: "exec-call",
          toolName: "execute-tool",
          input: {
            toolName: "cortex-exec",
            input: { path: "/ssh/box", command: "sleep 60" },
          },
        },
      ],
      content: [],
    },
  );
  const warn = mock<typeof logger.warn>(() => undefined);
  timing.log(
    { ...logger, warn, info: mock<typeof logger.info>(() => undefined) },
    ChatModelId.GLM_5_3_UNCENSORED,
    "openuncensored",
    undefined,
  );
  expect(warn).not.toHaveBeenCalledWith(
    "[AI Stream] Slow turn phase",
    expect.anything(),
  );
});

it.each([
  ["execute-tool", { toolName: "await-task", input: { taskId: "task-1" } }],
  ["await-task", { taskId: "task-1" }],
] as const)(
  "does not flag waiting for a background task (%s) as slow framework tool execution",
  (toolName, input) => {
    // Prod 2026-12-17 (92utfsQ3): a 262 s await-task warned as our own slow
    // tool execution; the awaited task's work is timed by its own run.
    const timing = new TurnTiming(0);
    timing.startStep(0);
    timing.sdkStepEnded(
      0,
      267_000,
      4_900,
      { "await-call": 262_091 },
      {
        toolCalls: [{ toolCallId: "await-call", toolName, input }],
        content: [],
      },
    );
    const warn = mock<typeof logger.warn>(() => undefined);
    timing.log(
      { ...logger, warn, info: mock<typeof logger.info>(() => undefined) },
      ChatModelId.GLM_5_3_UNCENSORED,
      "nano-gpt",
      undefined,
    );
    expect(warn).not.toHaveBeenCalledWith(
      "[AI Stream] Slow turn phase",
      expect.anything(),
    );
  },
);

function logMediaTool(
  attempt: {
    provider: string;
    model: string;
    elapsedMs: number;
    initialEtaSeconds?: number;
    outcome?: "failed";
    clip?: { seconds: number; resolution?: string };
    outputTokens?: number;
  },
  tool:
    | "generate_image"
    | "generate_video"
    | "describe_video"
    | "describe_image" = "generate_image",
): ReturnType<typeof mock> {
  const timing = new TurnTiming(performance.now());
  timing.startStep(0);
  const attempts = [
    {
      provider: attempt.provider,
      model: attempt.model,
      elapsedMs: attempt.elapsedMs,
      ...(attempt.outcome && { outcome: attempt.outcome }),
      ...(attempt.clip && { clip: attempt.clip }),
      ...(attempt.outputTokens !== undefined && {
        outputTokens: attempt.outputTokens,
      }),
      ...(attempt.initialEtaSeconds !== undefined && {
        jobTiming: {
          submitMs: 1_300,
          pollDelayMs: attempt.elapsedMs - 8_000,
          pollRequestMs: 6_700,
          pollCount: 10,
          failedPollCount: 0,
          initialEtaSeconds: attempt.initialEtaSeconds,
          providerGenerationTime: null,
        },
      }),
    },
  ];
  recordMediaToolTiming(
    { threadId: undefined, callerToolCallId: "media-call" },
    tool === "describe_video" || tool === "describe_image"
      ? { tool, resolveMs: 30, downloadMs: 0, attempts }
      : { tool, referenceMs: 30, deliveryMs: 700, attempts },
  );
  const toolMs = attempt.elapsedMs + 900;
  timing.sdkStepEnded(0, toolMs + 3_000, 3_000, { "media-call": toolMs }, {
    toolCalls: [
      {
        toolCallId: "media-call",
        toolName: "execute-tool",
        input: { toolName: tool, input: { prompt: "fixture" } },
      },
    ],
    content: [],
  });
  const warn = mock<typeof logger.warn>(() => undefined);
  timing.log(
    { ...logger, warn, info: mock<typeof logger.info>(() => undefined) },
    ChatModelId.GLM_5_3_UNCENSORED,
    "openuncensored",
    undefined,
  );
  return warn;
}

it("keeps an image generation within its model's normal time out of the slow warnings", () => {
  // Prod 2026-12-14: AI/ML API Seedream 5.5 normally takes 20-69 s
  // (_XAgLU0d 44.4 s, J0SZr2gk 23.3 s), OpenRouter Seedream 5.5 up to 37 s.
  expect(
    logMediaTool({
      provider: "aimlapi",
      model: "aimlapi/seedream-5.5-uncensored",
      elapsedMs: 44_428,
    }),
  ).not.toHaveBeenCalled();
  expect(
    logMediaTool({
      provider: "openrouter",
      model: "bytedance-seed/seedream-5-5",
      elapsedMs: 21_015,
    }),
  ).not.toHaveBeenCalled();
  // Above the model's normal time the vendor wait still warns (r6gT4MIe:
  // headers after 60 s, image after 117.8 s).
  expect(
    logMediaTool({
      provider: "aimlapi",
      model: "aimlapi/seedream-5.5-uncensored",
      elapsedMs: 117_824,
    }),
  ).toHaveBeenCalledWith(
    "[AI Stream] Slow upstream wait: aimlapi",
    expect.objectContaining({
      slowPhase: "tool-execution",
      upstreamMs: 117_824,
      slowTurnTiming: expect.objectContaining({
        slowPhaseThresholdMs: 70_000,
      }),
    }),
  );
  // GPT Image 2.6 Sunburst on AI/ML API: OpenAI refuses after the full
  // render (prod 2026-12-19 cwbkerRYMFI849JF, 31.1 s) and is normal there.
  expect(
    logMediaTool({
      provider: "aimlapi",
      model: "openai/gpt-image-2.6-sunburst",
      elapsedMs: 31_074,
    }),
  ).not.toHaveBeenCalled();
  // A model without a measured baseline keeps the flat threshold.
  expect(
    logMediaTool({
      provider: "aimlapi",
      model: "google/gemini-nano-banana-3",
      elapsedMs: 45_705,
    }),
  ).toHaveBeenCalledWith(
    "[AI Stream] Slow upstream wait: aimlapi",
    expect.objectContaining({ upstreamMs: 45_705 }),
  );
});

function logOwnMediaTool(
  media: MediaToolTiming,
  toolMs: number,
): ReturnType<typeof mock> {
  const timing = new TurnTiming(performance.now());
  timing.startStep(0);
  recordMediaToolTiming({ threadId: undefined, callerToolCallId: "own-media-call" }, media);
  timing.sdkStepEnded(0, toolMs + 3_000, 3_000, { "own-media-call": toolMs }, {
    toolCalls: [
      {
        toolCallId: "own-media-call",
        toolName: "execute-tool",
        input: { toolName: media.tool, input: {} },
      },
    ],
    content: [],
  });
  const warn = mock<typeof logger.warn>(() => undefined);
  timing.log(
    { ...logger, warn, info: mock<typeof logger.info>(() => undefined) },
    ChatModelId.GLM_5_3_FLASH_UNCENSORED,
    "openuncensored",
    undefined,
  );
  return warn;
}

it("keeps local frame extraction timing in the slow occurrence", () => {
  expect(
    logOwnMediaTool({
      tool: "extract_video_frame",
      loadMs: 16_000,
      workspaceWaitMs: 4_000,
      probeMs: 450,
      encodeMs: 550,
      outputMs: 200,
      storeMs: 146,
    }, 21_346),
  ).toHaveBeenCalledWith(
    "[AI Stream] Slow turn phase",
    expect.objectContaining({
      occurrenceEvidence: expect.objectContaining({
        cause: "extract_video_frame",
        mediaLoadMs: 16_000,
        mediaWorkspaceWaitMs: 4_000,
        mediaProbeMs: 450,
        mediaEncodeMs: 550,
        mediaOutputMs: 200,
        mediaStoreMs: 146,
      }),
    }),
  );
});

it("retains Describe Video source and download times on a slow tool occurrence", () => {
  const warn = logOwnMediaTool(
    {
      tool: "describe_video",
      resolveMs: 120_000,
      downloadMs: 7_000,
      transcodeMs: 5_000,
      attempts: [],
    },
    133_000,
  );
  expect(warn).toHaveBeenCalledWith(
    "[AI Stream] Slow turn phase",
    expect.objectContaining({
      slowCause: "describe_video",
      occurrenceEvidence: expect.objectContaining({
        videoSourceResolveMs: 120_000,
        videoDownloadMs: 7_000,
        videoTranscodeMs: 5_000,
      }),
    }),
  );
});

it("measures our ffmpeg tools against the length of the video they write", () => {
  // Prod 2026-12-18 LO7y: a 1,106 s 1072x1920 video from a picture and a
  // voice track (encode 25.7 s, tool 34.0 s) warned against the flat 20 s.
  const stillVideo: MediaToolTiming = {
    tool: "image_audio_to_video",
    loadMs: 703,
    workspaceWaitMs: 5_732,
    probeMs: 204,
    encodeMs: 25_706,
    outputMs: 64,
    storeMs: 1_559,
    width: 1072,
    height: 1920,
    durationSeconds: 1106.625,
  };
  expect(logOwnMediaTool(stillVideo, 34_006)).not.toHaveBeenCalled();
  expect(expectedOwnMediaToolMs(stillVideo)).toBe(75_331);
  // QpaZ: 11 clips joined with a re-encode in 42.4 s (tool 45.1 s).
  const joined: MediaToolTiming = {
    tool: "concat_video",
    loadMs: 763,
    probeMs: 470,
    encodeMs: 42_362,
    outputMs: 57,
    storeMs: 1_390,
    reencoded: true,
    clipCount: 11,
  };
  expect(logOwnMediaTool(joined, 45_114)).not.toHaveBeenCalled();
  // A short job that still takes long is our slow tool code.
  expect(
    logOwnMediaTool(
      { ...joined, clipCount: 2, durationSeconds: 8, reencoded: false },
      45_114,
    ),
  ).toHaveBeenCalledWith(
    "[AI Stream] Slow turn phase",
    expect.objectContaining({
      slowPhase: "tool-execution",
      slowTurnTiming: expect.objectContaining({
        slowPhaseThresholdMs: 20_160,
      }),
    }),
  );
});

it("measures a video description against the video description floor", () => {
  // Prod 2026-12-17 CXvZdYIINA5gVwkk: every completed describe_video call
  // took 50-73 s and each warned against the flat 20 s threshold.
  expect(
    logMediaTool(
      { provider: "openrouter", model: "qwen/qwen3.8-flash", elapsedMs: 65_654 },
      "describe_video",
    ),
  ).not.toHaveBeenCalled();
  expect(
    logMediaTool(
      { provider: "openrouter", model: "qwen/qwen3.8-flash", elapsedMs: 120_000 },
      "describe_video",
    ),
  ).toHaveBeenCalledWith(
    "[AI Stream] Slow upstream wait: openrouter",
    expect.objectContaining({
      upstreamMs: 120_000,
      slowTurnTiming: expect.objectContaining({ slowPhaseThresholdMs: 80_000 }),
    }),
  );
});

it("measures an image description against its length", () => {
  // Prod 2026-12-19 00:08 5-5Ktyu21vcy4eeR: a 559-token description took
  // 22.7 s on NanoGPT DeepSeek Flash (chat p90 at that length 21.8 s) and
  // warned against the flat 20 s threshold.
  const model = "openuncensored/deepseek-v4.1-flash-1214-uncensored";
  expect(
    logMediaTool(
      { provider: "nano-gpt", model, elapsedMs: 22_728, outputTokens: 559 },
      "describe_image",
    ),
  ).not.toHaveBeenCalled();
  expect(
    logMediaTool(
      { provider: "nano-gpt", model, elapsedMs: 45_000, outputTokens: 559 },
      "describe_image",
    ),
  ).toHaveBeenCalledWith(
    "[AI Stream] Slow upstream wait: nano-gpt",
    expect.objectContaining({
      upstreamMs: 45_000,
      slowTurnTiming: expect.objectContaining({ slowPhaseThresholdMs: 30_360 }),
    }),
  );
  // No token count: the flat threshold stays.
  expect(
    logMediaTool({ provider: "nano-gpt", model, elapsedMs: 22_728 }, "describe_image"),
  ).toHaveBeenCalled();
});

it("measures a video job without a measured baseline against the video floor", () => {
  // Prod 2026-12-18 cBhadXFBYXOHnjVb: AI/ML API Veo 3.1 Fast refused after
  // 23 s and was reported against the flat 20 s threshold.
  expect(
    logMediaTool(
      { provider: "aimlapi", model: "google/veo-3.1-t2v-fast", elapsedMs: 22_971 },
      "generate_video",
    ),
  ).not.toHaveBeenCalled();
  expect(
    logMediaTool(
      { provider: "aimlapi", model: "google/veo-3.1-t2v-fast", elapsedMs: 95_000 },
      "generate_video",
    ),
  ).toHaveBeenCalledWith(
    "[AI Stream] Slow upstream wait: aimlapi",
    expect.objectContaining({
      upstreamMs: 95_000,
      slowTurnTiming: expect.objectContaining({ slowPhaseThresholdMs: 70_000 }),
    }),
  );
});

it("measures a full Seedance 2.5 render against its clip length and resolution", () => {
  // Prod 2026-12-18 ksy23IzPW5CfJBv5: a 15 s 720p clip took 236 s on AI/ML
  // API and was reported against the 70 s Flash/Veo floor.
  const model = { provider: "aimlapi", model: "aimlapi/seedance-2.5-uncensored" };
  expect(
    expectedVideoClipMs({ ...model, clip: { seconds: 15, resolution: "720p" } }),
  ).toBe(290_625);
  expect(expectedVideoClipMs({ ...model, clip: { seconds: 6 } })).toBe(228_750);
  expect(
    expectedVideoClipMs({ ...model, clip: { seconds: 6, resolution: "1080p" } }),
  ).toBe(Math.round((150_000 + 5_500 * 6 * 2.25) * 1.25));
  expect(expectedVideoClipMs({ ...model })).toBeUndefined();
  expect(
    logMediaTool(
      { ...model, elapsedMs: 235_735, clip: { seconds: 15, resolution: "720p" } },
      "generate_video",
    ),
  ).not.toHaveBeenCalled();
  expect(
    logMediaTool(
      { ...model, elapsedMs: 188_000, clip: { seconds: 6, resolution: "720p" } },
      "generate_video",
    ),
  ).not.toHaveBeenCalled();
  // Clearly above the expectation still warns.
  expect(
    logMediaTool(
      { ...model, elapsedMs: 400_000, clip: { seconds: 6, resolution: "720p" } },
      "generate_video",
    ),
  ).toHaveBeenCalledWith(
    "[AI Stream] Slow upstream wait: aimlapi",
    expect.objectContaining({
      slowTurnTiming: expect.objectContaining({ slowPhaseThresholdMs: 228_750 }),
    }),
  );
});

it("leaves a failed video job's wait to the provider's own error row", () => {
  // Prod 2026-12-17 17:44 (4Rlp + WUX8): a ModelsLab Hailuo job sat in
  // "processing" for 300 polls (1,043 s); the client logged "Poll timed out
  // without video bytes" and the turn timing warned for the same wait.
  const failed = logMediaTool(
    {
      provider: "modelslab",
      model: "Hailuo-2.3-Fast-i2v",
      elapsedMs: 1_042_898,
      outcome: "failed",
    },
    "generate_video",
  );
  expect(failed).not.toHaveBeenCalledWith(
    "[AI Stream] Slow upstream wait: modelslab",
    expect.anything(),
  );
  expect(failed).not.toHaveBeenCalledWith(
    "[AI Stream] Slow turn phase",
    expect.anything(),
  );
});

it("measures a ModelsLab job against the ETA the vendor gave for it", () => {
  // Prod 2026-12-14 (JUWEnXYl): Z-Image finished in 36 s of an 80 s ETA.
  expect(
    logMediaTool({
      provider: "modelslab",
      model: "z-image-base",
      elapsedMs: 36_104,
      initialEtaSeconds: 80,
    }),
  ).not.toHaveBeenCalled();
  // 3NviiO8D: Flux Pro took 49.6 s of a 10.9 s ETA.
  expect(
    logMediaTool({
      provider: "modelslab",
      model: "flux-pro-1.1",
      elapsedMs: 49_556,
      initialEtaSeconds: 10.9,
    }),
  ).toHaveBeenCalledWith(
    "[AI Stream] Slow upstream wait: modelslab",
    expect.objectContaining({ upstreamMs: 49_556 }),
  );
});

function logWiredProviderStep(sample: {
  provider: string;
  model?: ChatModelId;
  sdkProviderMs: number;
  firstByteMs: number;
  headersMs?: number;
  firstWireKind?: "reasoning" | "text" | "tool-input";
  longestReadWaitMs?: number;
  toolInputEvents: number;
  toolInputSpacingMs?: number;
  chars: { text: number; reasoning: number; toolInput: number };
  completion: {
    hasText?: boolean;
    finishReason: "stop" | "tool-calls" | "error";
    outputTokens?: number;
    reasoningTokens: number;
    firstOutputMs: number;
    longestOutputGapMs: number;
  };
}): { warn: ReturnType<typeof mock>; info: ReturnType<typeof mock> } {
  let now = 0;
  const clock = spyOn(performance, "now").mockImplementation(() => now);
  try {
    const timing = new TurnTiming(now);
    timing.startStep(0);
    const attempt = timing.startAttempt();
    now = sample.headersMs ?? sample.firstByteMs;
    attempt?.headers(200, "req_fixture");
    const firstReadStartedAt = now;
    now = sample.firstByteMs;
    attempt?.observeRead(512, firstReadStartedAt, "chunk");
    attempt?.wireOutput(sample.firstWireKind ?? "reasoning");
    if (sample.longestReadWaitMs !== undefined) {
      const readStartedAt = now;
      now += sample.longestReadWaitMs;
      attempt?.observeRead(4_104, readStartedAt, "chunk");
    }
    for (let event = 0; event < sample.toolInputEvents; event++) {
      now += sample.toolInputSpacingMs ?? 0;
      attempt?.wireOutput("tool-input");
    }
    now = sample.sdkProviderMs;
    attempt?.observeRead(0, now, "eof");
    attempt?.end("eof");
    timing.recordOutputChars("text", sample.chars.text);
    timing.recordOutputChars("reasoning", sample.chars.reasoning);
    timing.recordOutputChars("toolInput", sample.chars.toolInput);
    timing.sdkStepEnded(0, sample.sdkProviderMs, sample.sdkProviderMs, {}, {
      toolCalls: [],
      content: [],
      providerCompletion: { hasText: true, ...sample.completion },
    });
    const warn = mock<typeof logger.warn>(() => undefined);
    const info = mock<typeof logger.info>(() => undefined);
    timing.log(
      { ...logger, warn, info },
      sample.model ?? ChatModelId.GLM_5_3_UNCENSORED,
      sample.provider,
      "run-fixture",
    );
    return { warn, info };
  } finally {
    clock.mockRestore();
  }
}

it("counts a quiet stretch that ended in flushed tool-call arguments as writing", () => {
  // Prod 2026-12-14 (ZEQyjUTk): NanoGPT GLM sent nothing for 28 s, then all
  // 12,020 tool-input chars in one event; 7,089 tokens in 77 s overall.
  const zeqy = {
    provider: "nano-gpt",
    sdkProviderMs: 81_136,
    firstByteMs: 4_400,
    // The wire itself was quiet for the 28 s (vendor-side pause).
    longestReadWaitMs: 27_997,
    chars: { text: 581, reasoning: 12_677, toolInput: 12_020 },
    completion: {
      finishReason: "tool-calls" as const,
      outputTokens: 7_089,
      reasoningTokens: 3_327,
      firstOutputMs: 4_422,
      longestOutputGapMs: 27_997,
    },
  };
  const buffered = logWiredProviderStep({ ...zeqy, toolInputEvents: 1 });
  expect(buffered.warn).not.toHaveBeenCalled();
  expect(buffered.info).toHaveBeenCalledWith(
    OperationalOutcome.AI_STEADY_LONG_GENERATION,
    expect.objectContaining({
      steadyGenerations: [
        expect.objectContaining({
          longestOutputGapMs: 27_997,
          bufferedToolInputChars: 12_020,
        }),
      ],
    }),
  );
  // The same gap with arguments streamed in small deltas is a real stall.
  const streamed = logWiredProviderStep({ ...zeqy, toolInputEvents: 120 });
  // The wire's own 28 s read wait and the output gap are the same pause.
  expect(streamed.warn).toHaveBeenCalledWith(
    "[AI Stream] Slow upstream wait: nano-gpt",
    expect.objectContaining({
      slowPhase: expect.stringMatching(/^provider-(?:output-gap|body-read)$/),
      upstreamMs: 27_997,
      occurrenceEvidence: expect.objectContaining({
        providerWireGapMs: 27_997,
        providerWireGapBodyReads: 1,
        providerWireGapBodyBytes: 4_104,
        providerWireGapCommentFrames: 0,
        providerWireGapControlFrames: 0,
        providerWireGapKinds: expect.stringMatching(/^(text|reasoning|tool-input)>(text|reasoning|tool-input)$/),
        providerToolInputEvents: 120,
      }),
    }),
  );
});

it("counts a first output that is the flushed tool-call arguments as writing", () => {
  // Prod 2026-12-18 (SoAvbBPG): NanoGPT DeepSeek V4.1 Flash 1214 answered
  // headers after 9 s, 7 keep-alive frames, then both tool calls (4,306
  // chars, 1,859 tokens) in one event at 38 s. ja86gW2W: 16,842 chars after
  // 85 s, 6,453 tokens.
  const soav = {
    provider: "nano-gpt",
    model: ChatModelId.DEEPSEEK_V4_1_FLASH,
    sdkProviderMs: 38_417,
    firstByteMs: 9_300,
    headersMs: 5_000,
    toolInputEvents: 1,
    chars: { text: 0, reasoning: 0, toolInput: 4_306 },
    completion: {
      finishReason: "tool-calls" as const,
      outputTokens: 1_859,
      reasoningTokens: 0,
      firstOutputMs: 38_412,
      longestOutputGapMs: 2,
    },
  };
  expect(logWiredProviderStep(soav).warn).not.toHaveBeenCalled();
  // A short call flushed after the same kind of wait is still a stall.
  const stalled = logWiredProviderStep({
    ...soav,
    sdkProviderMs: 90_005,
    chars: { text: 0, reasoning: 0, toolInput: 400 },
    completion: { ...soav.completion, outputTokens: 100, firstOutputMs: 90_000 },
  });
  expect(stalled.warn).toHaveBeenCalledWith(
    "[AI Stream] Slow upstream wait: nano-gpt",
    expect.objectContaining({
      slowPhase: "provider-first-output",
      occurrenceEvidence: expect.objectContaining({
        providerHeadersWaitMs: 5_000,
        providerFirstByteAfterHeadersMs: 4_300,
        providerFirstWireOutputMs: 9_300,
      }),
    }),
  );
});

it("attributes response wait to the provider that served the replacement attempt", () => {
  let now = 0;
  const clock = spyOn(performance, "now").mockImplementation(() => now);
  try {
    const timing = new TurnTiming(now);
    timing.startStep(0);
    const original = timing.startAttempt(undefined, { apiProvider: "nano-gpt" });
    now = 1_000;
    original?.headers(200, "fixture-original");
    original?.end("eof");
    const replacement = timing.startAttempt(undefined, {
      apiProvider: "openuncensored",
    });
    now = 27_000;
    replacement?.headers(200, "fixture-replacement", {
      responseClock: {
        sentAt: "2000-01-01T00:00:00.000Z",
        receivedAt: "2000-01-01T00:00:26.000Z",
        responseDate: null,
      },
      serverTiming: [
        { metric: "queue", duration: 22_000 },
        { metric: "inference", duration: 2_500 },
      ],
    });
    replacement?.observeRead(512, now, "chunk");
    now = 64_000;
    replacement?.observeRead(512, 27_000, "chunk");
    replacement?.end("eof");
    timing.sdkStepEnded(0, now, now, {}, { toolCalls: [], content: [] });
    const warn = mock<typeof logger.warn>(() => undefined);
    timing.log({ ...logger, warn }, ChatModelId.GLM_5_3_UNCENSORED, "nano-gpt", "fixture");
    expect(warn.mock.calls).toEqual([
      [
        "[AI Stream] Slow upstream wait: openuncensored",
        expect.objectContaining({
          upstreamMs: 37_000,
          slowPhase: "provider-body-read",
          slowTurnTiming: expect.objectContaining({ slowAttemptIndex: 1 }),
          occurrenceEvidence: expect.objectContaining({
            providerRequestId: "fixture-replacement",
            providerHeadersWaitMs: 26_000,
            providerFirstByteAfterHeadersMs: 0,
            providerQueueMs: 22_000,
            providerInferenceMs: 2_500,
          }),
        }),
      ],
    ]);
  } finally {
    clock.mockRestore();
  }
});

it("attributes a slow read after a keep-alive to first output", () => {
  let now = 0;
  const clock = spyOn(performance, "now").mockImplementation(() => now);
  try {
    const timing = new TurnTiming(now);
    timing.startStep(0);
    const attempt = timing.startAttempt(undefined, { apiProvider: "nano-gpt" });
    now = 1000;
    attempt?.headers(200, "fixture-keep-alive");
    attempt?.observeRead(64, now, "chunk");
    now = 38_000;
    attempt?.observeRead(64, 1000, "chunk");
    attempt?.wireOutput("text");
    attempt?.end("eof");
    timing.sdkStepEnded(0, now, now, {}, { toolCalls: [], content: [] });

    const warn = mock<typeof logger.warn>(() => undefined);
    timing.log({ ...logger, warn }, ChatModelId.GLM_5_3_UNCENSORED, "nano-gpt", "fixture");
    expect(warn.mock.calls).toEqual([
      [
        "[AI Stream] Slow upstream wait: nano-gpt",
        expect.objectContaining({
          slowPhase: "provider-first-output",
          occurrenceEvidence: expect.objectContaining({
            providerLongestReadMs: 37_000,
            providerRequestId: "fixture-keep-alive",
          }),
        }),
      ],
    ]);
  } finally {
    clock.mockRestore();
  }
});

it("attributes the first output of a resend to its serving provider", () => {
  let now = 0;
  const clock = spyOn(performance, "now").mockImplementation(() => now);
  try {
    const timing = new TurnTiming(now);
    timing.startStep(0);
    const first = timing.startAttempt();
    now = 1_000;
    first?.headers(200, "fixture-first");
    first?.observeRead(500, now, "chunk");
    first?.wireOutput("reasoning");
    now = 2_000;
    first?.wireOutput("reasoning");
    now = 3_000;
    first?.end("eof");
    now = 10_000;
    const second = timing.startAttempt(undefined, {
      apiProvider: "openuncensored",
    });
    now = 12_000;
    second?.headers(200, "fixture-retry");
    second?.observeRead(20, now, "chunk");
    now = 53_000;
    second?.wireOutput("text");
    now = 70_000;
    second?.end("eof");
    timing.sdkStepEnded(0, now, now, {}, {
      toolCalls: [],
      content: [],
      providerCompletion: {
        finishReason: "stop",
        outputTokens: 7_000,
        hasText: true,
        firstOutputMs: 1_000,
        longestOutputGapMs: 51_000,
      },
    });
    const warn = mock<typeof logger.warn>(() => undefined);
    timing.log({ ...logger, warn }, ChatModelId.GLM_5_3_UNCENSORED, "nano-gpt", "run-fixture");
    expect(warn).toHaveBeenCalledWith(
      "[AI Stream] Slow upstream wait: openuncensored",
      expect.objectContaining({
        slowPhase: "provider-first-output",
        upstreamMs: 43_000,
        slowTurnTiming: expect.objectContaining({
          slowAttemptIndex: 1,
          observedOutputGaps: {
            longestWithinAttemptMs: 1_000,
            longestBetweenAttempts: {
              ms: 51_000,
              previousAttemptIndex: 0,
              nextAttemptIndex: 1,
              previousLastOutputAtMs: 2_000,
              previousEndedAtMs: 3_000,
              nextSentAtMs: 10_000,
              nextFirstOutputAtMs: 53_000,
              nextHeadersAtMs: 12_000,
              previousTailMs: 1_000,
              betweenRequestsMs: 7_000,
              nextHeaderWaitMs: 2_000,
              nextOutputAfterHeadersMs: 41_000,
            },
          },
        }),
      }),
    );
    expect(warn).toHaveBeenCalledTimes(1);
  } finally {
    clock.mockRestore();
  }
});

// Prod 2026-12-29: OpenRouter refused with 429 and Retry-After 30.
it.each([
  { retryAfterMs: 30_000, message: "[AI Stream] Slow upstream wait: openrouter" },
  { retryAfterMs: undefined, message: "[AI Stream] Slow turn phase" },
])("names the provider for a resend wait it asked for ($retryAfterMs ms)", ({ retryAfterMs, message }) => {
  let now = 0;
  const clock = spyOn(performance, "now").mockImplementation(() => now);
  try {
    const timing = new TurnTiming(now);
    timing.startStep(0);
    const refused = timing.startAttempt(undefined, { apiProvider: "openrouter" });
    now = 500;
    refused?.headers(429, undefined, {
      responseClock: {
        sentAt: "2000-01-01T00:00:00.000Z",
        receivedAt: "2000-01-01T00:00:00.500Z",
        responseDate: null,
      },
      retryAfterMs,
    });
    refused?.end("eof");
    now = 30_510;
    const second = timing.startAttempt(undefined, { apiProvider: "openrouter" });
    now = 31_000;
    second?.headers(200);
    second?.observeRead(20, now, "chunk");
    second?.wireOutput("text");
    now = 32_000;
    second?.end("eof");
    timing.sdkStepEnded(0, now, now, {}, { toolCalls: [], content: [] });
    const warn = mock<typeof logger.warn>(() => undefined);
    timing.log({ ...logger, warn }, ChatModelId.GLM_5_3_UNCENSORED, "openrouter", "fixture");
    expect(warn.mock.calls).toEqual([
      [message, expect.objectContaining({ slowPhase: "provider-resend-preparation" })],
    ]);
  } finally {
    clock.mockRestore();
  }
});

it.each([true, false])("reports slow resend preparation (first attempt had output: %s)", (hadOutput) => {
  let now = 0;
  const clock = spyOn(performance, "now").mockImplementation(() => now);
  try {
    const timing = new TurnTiming(now);
    timing.startStep(0);
    const first = timing.startAttempt(undefined, { apiProvider: "nano-gpt" });
    now = 1_000;
    first?.headers(hadOutput ? 200 : 503);
    if (hadOutput) {
      first?.observeRead(500, now, "chunk");
      first?.wireOutput("reasoning");
    }
    now = 3_000;
    first?.end("eof");
    now = 48_000;
    const second = timing.startAttempt(undefined, {
      apiProvider: "openuncensored",
    });
    now = 49_000;
    second?.headers(200);
    second?.observeRead(20, now, "chunk");
    second?.wireOutput("text");
    now = 50_000;
    second?.end("eof");
    timing.sdkStepEnded(0, now, now, {}, {
      toolCalls: [],
      content: [],
      providerCompletion: {
        finishReason: "stop",
        outputTokens: 150,
        hasText: true,
        firstOutputMs: hadOutput ? 1_000 : 49_000,
        longestOutputGapMs: hadOutput ? 48_000 : undefined,
      },
    });
    const warn = mock<typeof logger.warn>(() => undefined);
    timing.log({ ...logger, warn }, ChatModelId.GLM_5_3_UNCENSORED, "nano-gpt", "fixture");
    expect(warn.mock.calls).toEqual([
      [
        "[AI Stream] Slow turn phase",
        expect.objectContaining({
          slowPhase: "provider-resend-preparation",
          slowTurnTiming: expect.objectContaining({ slowPhaseMs: 45_000 }),
        }),
      ],
    ]);
  } finally {
    clock.mockRestore();
  }
});

it("counts a body-read wait the flushed tool-call arguments explain as writing", () => {
  // Prod 2026-12-14 (ilJ01k7D): OpenUncensored GLM, one 36.8 s read wait,
  // then 11,898 tool-input chars in two events; 4,358 tokens in 37 s.
  const sample = {
    provider: "openuncensored",
    sdkProviderMs: 39_097,
    firstByteMs: 1_800,
    longestReadWaitMs: 36_792,
    chars: { text: 30, reasoning: 93, toolInput: 11_898 },
    completion: {
      finishReason: "tool-calls" as const,
      outputTokens: 4_358,
      reasoningTokens: 29,
      firstOutputMs: 1_802,
      longestOutputGapMs: 36_811,
    },
  };
  expect(
    logWiredProviderStep({ ...sample, toolInputEvents: 2 }).warn,
  ).not.toHaveBeenCalled();
  // Without the flushed arguments the read wait is the provider's stall.
  expect(
    logWiredProviderStep({
      ...sample,
      toolInputEvents: 2,
      chars: { ...sample.chars, toolInput: 300 },
    }).warn,
  ).toHaveBeenCalledWith(
    "[AI Stream] Slow upstream wait: openuncensored",
    expect.objectContaining({ slowPhase: "provider-body-read" }),
  );
});

it("counts the wait for the first output as writing when the reasoning was never streamed", () => {
  // Prod 2026-12-14 (ECWl7r2V): Venice Qwen 3.6 Plus reported 6,381
  // reasoning tokens, streamed none, first visible output after 117 s.
  const hidden = logWiredProviderStep({
    provider: "venice-ai",
    sdkProviderMs: 126_281,
    firstByteMs: 9_800,
    toolInputEvents: 0,
    chars: { text: 499, reasoning: 0, toolInput: 1_227 },
    completion: {
      finishReason: "tool-calls",
      outputTokens: 6_900,
      reasoningTokens: 6_381,
      firstOutputMs: 117_474,
      longestOutputGapMs: 7_008,
    },
  });
  expect(hidden.warn).not.toHaveBeenCalled();
  expect(hidden.info).toHaveBeenCalledWith(
    OperationalOutcome.AI_STEADY_LONG_GENERATION,
    expect.objectContaining({
      steadyGenerations: [
        expect.objectContaining({ hiddenReasoningTokens: 6_381 }),
      ],
    }),
  );
  // AWv-UYRr: the reasoning was streamed; 34 s before it is a queue wait.
  const queued = logWiredProviderStep({
    provider: "openuncensored",
    model: ChatModelId.GLM_5_3_FLASH_UNCENSORED,
    sdkProviderMs: 61_932,
    firstByteMs: 15_500,
    toolInputEvents: 14,
    chars: { text: 132, reasoning: 2_236, toolInput: 1_681 },
    completion: {
      finishReason: "tool-calls",
      outputTokens: 1_502,
      reasoningTokens: 696,
      firstOutputMs: 34_344,
      longestOutputGapMs: 13_102,
    },
  });
  expect(queued.warn).toHaveBeenCalledWith(
    "[AI Stream] Slow upstream wait: openuncensored",
    expect.objectContaining({ slowPhase: "provider-first-output" }),
  );
});

it("rates a dropped stream by its streamed chars when usage covers only the retry", () => {
  // Prod 2026-12-14 (TyZ9BLtn): NanoGPT GLM streamed 13,823 reasoning chars,
  // the body dropped, the retry's usage reported 546 tokens.
  const { warn } = logWiredProviderStep({
    provider: "nano-gpt",
    sdkProviderMs: 72_164,
    firstByteMs: 10_500,
    toolInputEvents: 0,
    chars: { text: 164, reasoning: 13_823, toolInput: 0 },
    completion: {
      finishReason: "error",
      outputTokens: 546,
      reasoningTokens: 0,
      firstOutputMs: 16_593,
      longestOutputGapMs: 16_722,
    },
  });
  expect(warn).not.toHaveBeenCalled();
});

it("counts a bridge description written at a model rate as writing, not a vendor wait", () => {
  // Prod 2026-12-15 (qEpnwMyT): GLM 5.3 Flash described a video in 2,140
  // output tokens over 40.2 s. A call without usage, or one that wrote far
  // too little for its time, stays the vendor's slow wait.
  const run = (outputTokens: number | undefined): {
    warn: ReturnType<typeof mock>;
    info: ReturnType<typeof mock>;
  } => {
    let now = 0;
    const clock = spyOn(performance, "now").mockImplementation(() => now);
    try {
      const timing = new TurnTiming(now);
      const end = timing.phase("attachmentBridge");
      timing.recordAttachmentBridgeCall({
        source: "attachment",
        modality: "video",
        bridgeModel: "glm-5.3-flash",
        elapsedMs: 40_258,
        providerMs: 40_171,
        providerMsByVendor: { openrouter: 40_171 },
        providerReceipts: [{
          provider: "openrouter",
          model: "glm-5.3-flash",
          elapsedMs: 40_171,
          requestId: "fixture-bridge-receipt",
          ...(outputTokens !== undefined && { outputTokens }),
        }],
        outcome: "described",
      });
      now = 40_260;
      end();
      const warn = mock<typeof logger.warn>(() => undefined);
      const info = mock<typeof logger.info>(() => undefined);
      timing.log(
        { ...logger, warn, info },
        ChatModelId.KIMI_K3_1_PRO_UNCENSORED,
        "openuncensored",
        "run-fixture",
      );
      return { warn, info };
    } finally {
      clock.mockRestore();
    }
  };
  const steady = run(2_140);
  expect(steady.warn).not.toHaveBeenCalled();
  expect(steady.info).toHaveBeenCalledWith(
    OperationalOutcome.AI_STEADY_LONG_GENERATION,
    expect.objectContaining({
      steadyGenerations: [expect.objectContaining({
        phase: "attachmentBridge",
        vendor: "openrouter",
        outputTokens: 2_140,
      })],
    }),
  );
  expect(run(undefined).warn).toHaveBeenCalledWith(
    "[AI Stream] Slow upstream wait: openrouter",
    expect.objectContaining({ slowPhase: "attachmentBridge" }),
  );
  expect(run(200).warn).toHaveBeenCalledWith(
    "[AI Stream] Slow upstream wait: openrouter",
    expect.objectContaining({ slowPhase: "attachmentBridge" }),
  );
});

it("names a peer that never answered inside the inline wait as the slow tool's cause", () => {
  // Prod 2026-12-15 (cGBthecg): a 90.2 s cortex-tree step was a connected
  // peer that never answered; the model passed no instanceId.
  const timing = new TurnTiming(0);
  timing.startStep(0);
  recordRemoteDispatchReceipt({ threadId: undefined, callerToolCallId: "peer-call" }, {
    instanceId: "peer-fixture",
    outcome: "wait-upgraded",
    requestTransport: "reverse-ws",
    resultTransport: "direct-http",
    inlineTimeoutMs: 90_000,
    waitMs: 90_005,
  });
  timing.sdkStepEnded(0, 97_041, 6_824, { "peer-call": 90_209 }, {
    toolCalls: [
      {
        toolCallId: "peer-call",
        toolName: "execute-tool",
        input: { toolName: "cortex-tree", input: {} },
      },
    ],
    content: [],
  });
  const warn = mock<typeof logger.warn>(() => undefined);
  timing.log(
    { ...logger, warn, info: mock<typeof logger.info>(() => undefined) },
    ChatModelId.GLM_5_3_UNCENSORED,
    "nano-gpt",
    undefined,
  );
  expect(warn).toHaveBeenCalledWith(
    "[AI Stream] Slow turn phase",
    expect.objectContaining({
      slowPhase: "tool-execution",
      slowCause: "remote-wait-upgraded",
      slowTurnTiming: expect.objectContaining({
        timing: expect.objectContaining({
          steps: [expect.objectContaining({
            longestToolRemote: true,
            longestToolRemoteDispatch: expect.objectContaining({
              instanceId: "peer-fixture",
              outcome: "wait-upgraded",
              requestTransport: "reverse-ws",
            }),
          })],
        }),
      }),
    }),
  );
});

it("names a tool that only the connected instance has as that instance's work", () => {
  // Prod 2026-12-31 (mFaIkUUI): 47 s in a tool of the person's own instance
  // stood as "[unrecognized]" in the row.
  const timing = new TurnTiming(0);
  timing.startStep(0);
  recordRemoteDispatchReceipt({ threadId: undefined, callerToolCallId: "own-tool-call" }, {
    instanceId: "peer-fixture",
    outcome: "result",
    requestTransport: "reverse-ws",
    resultTransport: "direct-http",
    inlineTimeoutMs: 90_000,
    waitMs: 47_106,
  });
  timing.sdkStepEnded(0, 50_000, 2_800, { "own-tool-call": 47_200 }, {
    toolCalls: [
      {
        toolCallId: "own-tool-call",
        toolName: "execute-tool",
        input: { toolName: "tool-of-the-peer", input: {} },
      },
    ],
    content: [],
  });
  const warn = mock<typeof logger.warn>(() => undefined);
  timing.log(
    { ...logger, warn, info: mock<typeof logger.info>(() => undefined) },
    ChatModelId.GLM_5_3_UNCENSORED,
    "nano-gpt",
    undefined,
  );
  expect(warn).toHaveBeenCalledWith(
    "[AI Stream] Slow turn phase",
    expect.objectContaining({
      slowPhase: "tool-execution",
      slowCause: "remote-own-tool",
    }),
  );
});

it("keeps an interrupted body's supplier receipt before any step finishes", () => {
  const timing = new TurnTiming(performance.now());
  timing.startStep(0);
  const primary = timing.startAttempt();
  primary?.headers(200, "first-attempt");
  primary?.end("cancelled");
  const replacement = timing.startAttempt();
  replacement?.headers(200, "replacement-http");
  replacement?.responseId("replacement-stream");
  replacement?.observeRead(4096, performance.now(), "chunk");
  replacement?.observeRead(0, performance.now(), "failed");
  replacement?.end("body-read-failed");

  expect(timing.latestBodyReadFailure()).toEqual({
    stepIndex: 0,
    requestId: "replacement-http",
    responseId: "replacement-stream",
    status: 200,
    bodyBytes: 4096,
    bodyReadCount: 2,
  });

  timing.startStep(1);
  expect(timing.latestBodyReadFailure()).toBeUndefined();
});

it("counts a bridge description under the vendor threshold written at a model rate as writing", () => {
  // Prod 2026-12-18 INa-HcF-H8LKzBG6: eight parallel image descriptions on
  // NanoGPT DeepSeek Flash 1214, 700-860 output tokens each in 19.8-24.5 s.
  // The one at 19.8 s provider time plus 3 s of our own overhead crossed
  // 20 s and was blamed on the vendor although it wrote 41 tok/s.
  const run = (outputTokens: number): ReturnType<typeof mock> => {
    let now = 0;
    const clock = spyOn(performance, "now").mockImplementation(() => now);
    try {
      const timing = new TurnTiming(now);
      const end = timing.phase("attachmentBridge");
      const call = (
        elapsedMs: number,
        providerMs: number,
        tokens: number,
        requestId: string,
      ): void =>
        timing.recordAttachmentBridgeCall({
          source: "attachment",
          modality: "image",
          bridgeModel: "deepseek-v4.1-flash-1214-uncensored",
          elapsedMs,
          providerMs,
          providerMsByVendor: { "nano-gpt": providerMs },
          providerReceipts: [{
            provider: "nano-gpt",
            model: "deepseek-v4.1-flash-1214-uncensored",
            elapsedMs: providerMs,
            requestId,
            outputTokens: tokens,
          }],
          outcome: "described",
        });
      call(25_489, 24_504, 806, "fixture-bridge-critical");
      call(22_775, 19_804, outputTokens, "fixture-bridge-under-threshold");
      now = 25_504;
      end();
      const warn = mock<typeof logger.warn>(() => undefined);
      timing.log(
        { ...logger, warn, info: mock<typeof logger.info>(() => undefined) },
        ChatModelId.KIMI_K3_1_PRO_UNCENSORED,
        "uncensored-ai",
        "run-fixture",
      );
      return warn;
    } finally {
      clock.mockRestore();
    }
  };
  expect(run(820)).not.toHaveBeenCalled();
  // Too little output for the time stays the vendor's slow wait.
  expect(run(40)).toHaveBeenCalledWith(
    "[AI Stream] Slow upstream wait: nano-gpt",
    expect.objectContaining({ slowPhase: "attachmentBridge" }),
  );
});

it("times a tool the loop ran after the SDK refused the call as tool execution, not persistence", () => {
  // Prod u9h65j7L90EUXHEN 2026-12-18: the model called fetch-url directly
  // (not offered); the loop's fallback ran it for 34 s inside the tool-error
  // persistence, reported as our own 35.6 s "tool-persistence".
  let now = 0;
  const clock = spyOn(performance, "now").mockImplementation(() => now);
  try {
    const timing = new TurnTiming(now);
    timing.startStep(0);
    now = 3_000;
    timing.sdkStepEnded(0, 3_000, 2_900, {}, {
      toolCalls: [],
      content: [],
      providerCompletion: {
        finishReason: "tool-calls",
        outputTokens: 50,
        reasoningTokens: 0,
        hasText: false,
        firstOutputMs: 800,
        longestOutputGapMs: 300,
      },
    });
    recordFetchUrlTurnTiming({ threadId: undefined, callerToolCallId: "fallback-call" }, {
      winningLane: "browser",
      laneMemory: "none",
      fetchMs: 34_000,
      ownMs: 100,
      waitBeforeWinningLaneMs: 1,
      supplierMs: 33_000,
      supplierTransitMs: 500,
      directLaneMs: 0,
      otherLane: { mode: "request", outcome: "failed" },
    });
    const endPersistence = timing.toolPersistence("error", "fetch-url");
    const endFallback = timing.fallbackToolExecution(
      "fallback-call",
      "fetch-url",
    );
    now = 37_000;
    endFallback();
    now = 37_050;
    endPersistence();
    timing.startStep(1);
    expect(timing.snapshot().steps[1]).toMatchObject({
      betweenStepsMs: 34_050,
      betweenStepsFallbackToolsMs: 34_000,
      betweenStepsUnattributedMs: 50,
    });
    const warn = mock<typeof logger.warn>(() => undefined);
    const info = mock<typeof logger.info>(() => undefined);
    timing.log(
      { ...logger, warn, info },
      ChatModelId.GLM_5_3_UNCENSORED,
      "nano-gpt",
      "run-fixture",
    );
    // 33.9 s at Scrappey is inside its normal time: no row at all.
    expect(warn).not.toHaveBeenCalledWith(
      "[AI Stream] Slow turn phase",
      expect.anything(),
    );
    expect(warn).not.toHaveBeenCalledWith(
      "[AI Stream] Slow upstream wait: scrappey",
      expect.anything(),
    );
  } finally {
    clock.mockRestore();
  }
});

it("keeps local time between steps outside overlapping fallback tools", () => {
  let now = 0;
  const clock = spyOn(performance, "now").mockImplementation(() => now);
  try {
    const timing = new TurnTiming(now);
    timing.startStep(0);
    const endFirst = timing.fallbackToolExecution("first", "generate_image");
    now = 100;
    timing.sdkStepEnded(0, 100, 100, {});
    const endPersistence = timing.toolPersistence("error", "generate_image");
    now = 125;
    const endSecond = timing.fallbackToolExecution("second", "generate_image");
    now = 300;
    endFirst();
    now = 400;
    endSecond();
    now = 450;
    endPersistence();
    expect(timing.snapshot().steps[0]?.toolPersistenceMs).toBe(50);
    now = 25_400;
    timing.startStep(1);
    expect(timing.snapshot().steps[1]).toMatchObject({
      betweenStepsMs: 25_300,
      betweenStepsFallbackToolsMs: 300,
      betweenStepsUnattributedMs: 25_000,
    });
  } finally {
    clock.mockRestore();
  }
});

it("keeps a slow fallback image warning on the supplier after the next step starts", () => {
  let now = 0;
  const clock = spyOn(performance, "now").mockImplementation(() => now);
  try {
    const timing = new TurnTiming(now);
    timing.startStep(0);
    now = 3_000;
    timing.sdkStepEnded(0, 3_000, 2_900, {});
    const endFallback = timing.fallbackToolExecution("fallback-image", "generate_image");
    recordMediaToolTiming({ threadId: undefined, callerToolCallId: "fallback-image" }, {
      tool: "generate_image",
      referenceMs: 200,
      deliveryMs: 1_000,
      attempts: [{
        provider: "openrouter",
        model: "bytedance-seed/seedream-5-5",
        elapsedMs: 87_000,
      }],
    });
    now = 91_424;
    endFallback();
    now = 91_442;
    timing.startStep(1);
    expect(timing.snapshot().steps[1]).toMatchObject({
      betweenStepsMs: 88_442,
      betweenStepsFallbackToolsMs: 88_424,
      betweenStepsUnattributedMs: 18,
    });
    const warn = mock<typeof logger.warn>(() => undefined);
    timing.log({ ...logger, warn }, ChatModelId.GLM_5_3_UNCENSORED, "openuncensored", undefined);
    expect(warn).toHaveBeenCalledWith(
      "[AI Stream] Slow upstream wait: openrouter",
      expect.objectContaining({ slowPhase: "tool-execution", upstreamMs: 87_000 }),
    );
    expect(warn).not.toHaveBeenCalledWith("[AI Stream] Slow turn phase", expect.anything());
  } finally {
    clock.mockRestore();
  }
});

it("records what the turn was doing when the client closed the request", () => {
  let now = 1_000;
  const clock = spyOn(performance, "now").mockImplementation(() => now);
  try {
    const timing = new TurnTiming(now);
    const endPrompt = timing.phase("systemPrompt");
    now += 20_500;
    timing.clientClosed();
    now += 1_000;
    timing.clientClosed();
    now += 2_500;
    endPrompt();
    expect(timing.snapshot().clientClosed).toEqual({
      atMs: 20_500,
      activePhases: ["systemPrompt"],
      stepIndex: undefined,
    });
    expect(timing.snapshot().phases.systemPrompt).toBe(24_000);
  } finally {
    clock.mockRestore();
  }
});

it.each([
  [38_842, false],
  [2_000, true],
] as const)(
  "counts only run_code time outside the model's own program (code ran %d ms, warns %p)",
  (wallMs, warns) => {
    // Prod 2026-12-19 IXMP6GBH: a 43 s run_code call whose program ran
    // 38.8 s at 38.5 CPU seconds warned as our slow tool execution.
    const timing = new TurnTiming(0);
    timing.startStep(0);
    const input = { toolName: "run_code", input: { code: "print(1)" } };
    timing.sdkStepEnded(
      0,
      48_000,
      4_900,
      { "code-call": 43_036 },
      {
        toolCalls: [
          { toolCallId: "code-call", toolName: "execute-tool", input },
        ],
        content: [
          {
            type: "tool-result",
            toolCallId: "code-call",
            toolName: "execute-tool",
            input,
            output: { result: { ok: true, stdout: "1\n", wallMs } },
          },
        ],
      },
    );
    const warn = mock<typeof logger.warn>(() => undefined);
    timing.log(
      { ...logger, warn, info: mock<typeof logger.info>(() => undefined) },
      ChatModelId.GLM_5_3_UNCENSORED,
      "openuncensored",
      undefined,
    );
    if (warns) {
      expect(warn).toHaveBeenCalledWith(
        "[AI Stream] Slow turn phase",
        expect.objectContaining({ slowPhase: "tool-execution" }),
      );
    } else {
      expect(warn).not.toHaveBeenCalledWith(
        "[AI Stream] Slow turn phase",
        expect.anything(),
      );
    }
  },
);

it("counts a run_code program stopped at its CPU limit as the model's work (prod 12-19 10:02 IXMP6GBH)", () => {
  // The run stopped after 120 CPU seconds (121 s wall) and returned an error
  // without wallMs; the whole 127 s call warned as our tool execution.
  recordRunCodeTurnTiming({ threadId: undefined, callerToolCallId: "stopped-call" }, {
    codeWallMs: 121_075,
    outcome: "cpu-limit",
  });
  const timing = new TurnTiming(0);
  timing.startStep(0);
  const input = { toolName: "run_code", input: { code: "print(1)" } };
  timing.sdkStepEnded(
    0,
    139_823,
    12_830,
    { "stopped-call": 126_983 },
    {
      toolCalls: [
        { toolCallId: "stopped-call", toolName: "execute-tool", input },
      ],
      content: [
        {
          type: "tool-result",
          toolCallId: "stopped-call",
          toolName: "execute-tool",
          input,
          output: {
            success: false,
            message: "Stopped after 120 CPU seconds.",
            errorType: {
              errorKey: "errorTypes.bad_request",
              errorCode: 400,
            },
          },
        },
      ],
    },
  );
  const warn = mock<typeof logger.warn>(() => undefined);
  timing.log(
    { ...logger, warn, info: mock<typeof logger.info>(() => undefined) },
    ChatModelId.GLM_5_3_UNCENSORED,
    "openuncensored",
    undefined,
  );
  expect(warn).not.toHaveBeenCalledWith(
    "[AI Stream] Slow turn phase",
    expect.anything(),
  );
});

it("measures first output from the first tool fragment, before tool assembly", () => {
  const { warn } = logWiredProviderStep({
    provider: "venice-ai",
    model: ChatModelId.VENICE_UNCENSORED,
    sdkProviderMs: 29_634,
    firstByteMs: 4_034,
    firstWireKind: "tool-input",
    longestReadWaitMs: 688,
    toolInputEvents: 50,
    chars: { text: 0, reasoning: 0, toolInput: 8_097 },
    completion: {
      finishReason: "tool-calls",
      outputTokens: 2_024,
      reasoningTokens: 0,
      firstOutputMs: 29_634,
      longestOutputGapMs: 0,
    },
  });
  expect(warn).not.toHaveBeenCalledWith(
    "[AI Stream] Slow upstream wait: venice-ai",
    expect.anything(),
  );
});

it.each([
  { prelude: "reasoning", lag: false },
  { prelude: "reasoning", lag: true },
  { prelude: "text", lag: false },
  { prelude: "text", lag: true },
] satisfies { prelude: "reasoning" | "text"; lag: boolean }[])("distinguishes sustained native tool fragments from assembly lag: %o", ({ prelude, lag }) => {
  const { warn } = logWiredProviderStep({
    provider: "openrouter",
    model: ChatModelId.KIMI_K3,
    sdkProviderMs: lag ? 72_426 : 42_426,
    firstByteMs: 1_512,
    firstWireKind: prelude,
    toolInputEvents: 150,
    toolInputSpacingMs: 203,
    chars: {
      text: prelude === "text" ? 127 : 0,
      reasoning: prelude === "reasoning" ? 3_518 : 0,
      toolInput: 6_235,
    },
    completion: {
      hasText: prelude === "text",
      finishReason: "tool-calls",
      outputTokens: 3_349,
      reasoningTokens: 760,
      firstOutputMs: 1_518,
      longestOutputGapMs: lag ? 60_628 : 30_628,
    },
  });
  if (lag) {
    expect(warn).toHaveBeenCalledWith(
      "[AI Stream] Slow turn phase",
      expect.objectContaining({ slowPhase: "held-output" }),
    );
  } else {
    expect(warn).not.toHaveBeenCalled();
  }
});

it.each([false, true])(
  "attributes the longest SDK gap to the observed native argument range only when they overlap (earlier hold %s)",
  (earlierHold) => {
    let now = 0;
    const clock = spyOn(performance, "now").mockImplementation(() => now);
    try {
      const timing = new TurnTiming(now);
      timing.startStep(0);
      const attempt = timing.startAttempt();
      now = 801;
      attempt?.headers(200, "req_native_argument_tail");
      attempt?.observeRead(512, now, "chunk");
      for (now = 1297; now < 497_226; now += 827) {
        attempt?.wireOutput("reasoning");
      }
      for (now = 497_226; now < 773_804; now += 25) {
        attempt?.wireOutput("tool-input");
      }
      now = 773_804;
      attempt?.wireOutput("tool-input");
      attempt?.end("eof");
      if (earlierHold) {
        for (now of [1297, 277_899, 497_202, 620_000]) {
          timing.recordSdkOutput(false);
        }
      } else {
        now = 497_202;
        timing.recordSdkOutput(false);
      }
      now = 773_804;
      timing.recordSdkOutput(true);
      timing.recordOutputChars("text", 127);
      timing.recordOutputChars("reasoning", 100_000);
      timing.recordOutputChars("toolInput", 90_000);
      timing.sdkStepEnded(0, 774_125, 773_683, {}, {
        toolCalls: [],
        content: [],
        providerCompletion: {
          hasText: true,
          finishReason: "tool-calls",
          outputTokens: 71_918,
          reasoningTokens: 41_610,
          firstOutputMs: 1_145,
          longestOutputGapMs: 276_602,
        },
      });
      const warn = mock<typeof logger.warn>(() => undefined);
      timing.log(
        { ...logger, warn, info: mock<typeof logger.info>(() => undefined) },
        ChatModelId.KIMI_K3,
        "openrouter",
        "run-fixture",
      );
      if (earlierHold) {
        expect(warn).toHaveBeenCalledWith(
          "[AI Stream] Slow turn phase",
          expect.objectContaining({ slowPhase: "held-output" }),
        );
      } else {
        expect(warn).not.toHaveBeenCalled();
      }
    } finally {
      clock.mockRestore();
    }
  },
);

it("attributes a buffered native tool call whose SDK gap ends on tool-input-delta before tool-call (Qrep9CwCN3rTtskA)", () => {
  let now = 0;
  const clock = spyOn(performance, "now").mockImplementation(() => now);
  try {
    const timing = new TurnTiming(now);
    timing.startStep(0);
    const attempt = timing.startAttempt(undefined, {
      apiProvider: "openrouter",
      providerModel: "moonshotai/kimi-k3",
    });
    now = 1_317;
    attempt?.headers(200, "gen-1797982158-fixture");
    attempt?.observeRead(512, now, "chunk");
    for (now = 1_852; now < 78_149; now += 350) {
      attempt?.wireOutput("reasoning");
      const flag = classifySdkOutputChunk({
        type: "reasoning-delta",
        text: "r",
      });
      if (flag !== null) {
        timing.recordSdkOutput(flag);
      }
    }
    for (now = 78_149; now <= 109_759; now += 25) {
      attempt?.wireOutput("tool-input");
    }
    attempt?.end("eof");
    // Buffered tool-call flush emits tool-input-delta immediately before tool-call.
    now = 109_811;
    const deltaFlag = classifySdkOutputChunk({
      type: "tool-input-delta",
      delta: '{"toolName":"cortex-write","input":{}}',
    });
    expect(deltaFlag).toBe(true);
    timing.recordSdkOutput(deltaFlag ?? false);
    now = 109_812;
    const callFlag = classifySdkOutputChunk({ type: "tool-call" });
    expect(callFlag).toBe(true);
    timing.recordSdkOutput(callFlag ?? false);

    timing.recordOutputChars("reasoning", 19_214);
    timing.recordOutputChars("toolInput", 6_106);
    timing.sdkStepEnded(0, 109_906, 109_823, {}, {
      toolCalls: [],
      content: [],
      providerCompletion: {
        hasText: false,
        finishReason: "tool-calls",
        outputTokens: 8_813,
        reasoningTokens: 6_139,
        firstOutputMs: 1_852,
        longestOutputGapMs: 31_668,
      },
    });
    const warn = mock<typeof logger.warn>(() => undefined);
    timing.log(
      { ...logger, warn, info: mock<typeof logger.info>(() => undefined) },
      ChatModelId.KIMI_K3,
      "openrouter",
      "run-fixture",
    );
    expect(warn).not.toHaveBeenCalled();
  } finally {
    clock.mockRestore();
  }
});

it("names text we held back as our slow phase, not the vendor's first output", () => {
  // Prod 2026-12-19 4P9fw0YC: Uncensored LM sent text 3.7 s after the
  // request; the turn showed it at 34.8 s and blamed uncensored-ai.
  const { warn } = logWiredProviderStep({
    provider: "uncensored-ai",
    model: ChatModelId.UNCENSORED_LM_V1_2,
    sdkProviderMs: 40_893,
    firstByteMs: 3_719,
    firstWireKind: "text",
    toolInputEvents: 0,
    chars: { text: 1_141, reasoning: 0, toolInput: 0 },
    completion: {
      finishReason: "stop",
      outputTokens: 1_112,
      reasoningTokens: 0,
      firstOutputMs: 34_765,
      longestOutputGapMs: 1_071,
    },
  });
  expect(warn).toHaveBeenCalledWith(
    "[AI Stream] Slow turn phase",
    expect.objectContaining({ slowPhase: "held-output" }),
  );
  expect(warn).not.toHaveBeenCalledWith(
    "[AI Stream] Slow upstream wait: uncensored-ai",
    expect.anything(),
  );
});

it("keeps a held tool-markup pause off the vendor when its wire kept streaming (prod 12-19 Uptw-GH32ZPzfpbB)", () => {
  // Uncensored LM streamed text from 3.7 s with at most ~1 s between wire
  // events; its tool-call markup was held, so the SDK saw a 23 s gap.
  const { warn } = logWiredProviderStep({
    provider: "uncensored-ai",
    model: ChatModelId.UNCENSORED_LM_V1_2,
    sdkProviderMs: 34_400,
    firstByteMs: 3_656,
    firstWireKind: "text",
    longestReadWaitMs: 1_078,
    toolInputEvents: 0,
    chars: { text: 634, reasoning: 0, toolInput: 622 },
    completion: {
      finishReason: "tool-calls",
      outputTokens: 820,
      reasoningTokens: 0,
      firstOutputMs: 3_663,
      longestOutputGapMs: 23_161,
    },
  });
  expect(warn).toHaveBeenCalledWith(
    "[AI Stream] Slow turn phase",
    expect.objectContaining({ slowPhase: "held-output" }),
  );
  expect(warn).not.toHaveBeenCalledWith(
    "[AI Stream] Slow upstream wait: uncensored-ai",
    expect.anything(),
  );
});

it("reports which local work dominated a slow history phase", () => {
  let now = 0;
  const clock = spyOn(performance, "now").mockImplementation(() => now);
  try {
    const timing = new TurnTiming(now);
    const endHistory = timing.phase("history");
    const preparation = {
      historySource: "database",
      historyMessageCount: 18,
      branchReadMs: 200,
      attachmentReadMs: 150_000,
      attachmentReadCount: 6,
      conversionMs: 2_500,
      convertedMessageCount: 19,
      attachments: [
        {
          kind: "image",
          bytes: 530,
          firstMessage: false,
          nameMs: 12,
          storageMs: 730,
          conversionMs: 22,
        },
        {
          kind: "image",
          bytes: 850,
          firstMessage: false,
          nameMs: 40,
          storageMs: 1_100,
          conversionMs: 8,
        },
      ],
    } satisfies Parameters<typeof timing.recordHistoryPreparation>[0];
    now = 155_000;
    timing.recordHistoryPreparation(preparation);
    endHistory();
    const warn = mock<typeof logger.warn>(() => undefined);
    timing.log(
      { ...logger, warn, info: mock<typeof logger.info>(() => undefined) },
      ChatModelId.UNCENSORED_LM_V1_2,
      "uncensored-ai",
      "run-fixture",
    );
    expect(warn).toHaveBeenCalledWith(
      "[AI Stream] Slow turn phase",
      expect.objectContaining({
        slowPhase: "history",
        occurrenceEvidence: expect.objectContaining({
          historySource: "database",
          historyBranchReadMs: 200,
          historyAttachmentReadMs: 150_000,
          historyConversionMs: 2_500,
          historyLongestAttachmentStorageMs: 1_100,
        }),
        slowTurnTiming: expect.objectContaining({
          slowPhaseMs: 155_000,
          historyPreparation: preparation,
        }),
      }),
    );
  } finally {
    clock.mockRestore();
  }
});

it("keeps the breakdown of every slow pre-stream phase, not only the slowest", () => {
  let now = 0;
  const clock = spyOn(performance, "now").mockImplementation(() => now);
  try {
    const timing = new TurnTiming(now);
    const endHistory = timing.phase("history");
    now = 63_000;
    timing.recordHistoryPreparation({
      historySource: "database",
      historyMessageCount: 40,
      branchReadMs: 61_000,
      conversionMs: 1_500,
      convertedMessageCount: 41,
    });
    endHistory();
    const endDecision = timing.phase("compactionDecision");
    now = 135_000;
    timing.recordCompactionDecision({
      branchReadMs: 70_000,
      branchMessageCount: 40,
      conversionMs: 1_800,
      convertedMessageCount: 41,
      estimateMs: 900,
    });
    endDecision();
    const warn = mock<typeof logger.warn>(() => undefined);
    timing.log(
      { ...logger, warn, info: mock<typeof logger.info>(() => undefined) },
      ChatModelId.UNCENSORED_LM_V1_2,
      "uncensored-ai",
      "run-fixture",
    );
    expect(warn).toHaveBeenCalledWith(
      "[AI Stream] Slow turn phase",
      expect.objectContaining({
        slowPhase: "compactionDecision",
        slowTurnTiming: expect.objectContaining({
          compactionDecisionPreparation: expect.objectContaining({
            branchReadMs: 70_000,
          }),
          historyPreparation: expect.objectContaining({ branchReadMs: 61_000 }),
          otherSlowPhases: [{ phase: "history", ms: 63_000 }],
        }),
        occurrenceEvidence: expect.objectContaining({
          decisionBranchReadMs: 70_000,
        }),
      }),
    );
  } finally {
    clock.mockRestore();
  }
});

it("keeps local access stage durations in the slow warning", async () => {
  let now = 0;
  const clock = spyOn(performance, "now").mockImplementation(() => now);
  try {
    const timing = new TurnTiming(now);
    const endAccess = timing.phase("access");
    const threadAccess = await timing.timeAccessStage("threadAccess", async () => {
      now += 22_000;
      return "thread-access-result";
    });
    await timing.timeAccessStage("queueAdmission", async () => {
      now += 100;
    });
    await timing.timeAccessStage("queueAdmission", async () => {
      now += 200;
    });
    endAccess();
    expect(threadAccess).toBe("thread-access-result");
    expect(timing.snapshot()).not.toHaveProperty("accessStages");

    const warn = mock<typeof logger.warn>(() => undefined);
    timing.log(
      { ...logger, warn, info: mock<typeof logger.info>(() => undefined) },
      ChatModelId.UNCENSORED_LM_V1_2,
      "uncensored-ai",
      "run-fixture",
    );
    expect(warn).toHaveBeenCalledWith(
      "[AI Stream] Slow turn phase",
      expect.objectContaining({
        slowPhase: "access",
        slowTurnTiming: expect.objectContaining({
          slowPhaseMs: 22_300,
          accessStages: { threadAccess: 22_000, queueAdmission: 300 },
        }),
      }),
    );
  } finally {
    clock.mockRestore();
  }
});

it("includes the provider and local stages of a slow wrapped Web Search", () => {
  let now = 0;
  const clock = spyOn(performance, "now").mockImplementation(() => now);
  try {
    const timing = new TurnTiming(now);
    timing.startStep(0);
    const webSearch = {
      totalMs: 39_062,
      preferenceMs: 103,
      settlementMs: 278,
      attempts: [
        {
          provider: SearchProvider.BRAVE,
          startMs: 103,
          admissionMs: 15,
          adapterMs: 38_666,
          outcome: "served",
        },
      ],
    } satisfies Parameters<typeof recordWebSearchTurnTiming>[1];
    recordWebSearchTurnTiming({ threadId: undefined, callerToolCallId: "search" }, webSearch);
    now = 46_286;
    timing.sdkStepEnded(0, now, 7_224, { search: 39_062 }, {
      toolCalls: [
        {
          toolCallId: "search",
          toolName: "execute-tool",
          input: { toolName: "web-search", input: { query: "fixture" } },
        },
      ],
      content: [],
    });
    const warn = mock<typeof logger.warn>(() => undefined);
    timing.log(
      { ...logger, warn, info: mock<typeof logger.info>(() => undefined) },
      ChatModelId.DEEPSEEK_V4_1_FLASH,
      "nano-gpt",
      "run-fixture",
    );
    expect(warn).toHaveBeenCalledWith(
      "[AI Stream] Slow turn phase",
      expect.objectContaining({
        slowPhase: "tool-execution",
        slowCause: "web-search",
        slowTurnTiming: expect.objectContaining({ webSearch }),
      }),
    );
  } finally {
    clock.mockRestore();
  }
});

it("reports which thread preparation stage delayed the turn", () => {
  let now = 0;
  const clock = spyOn(performance, "now").mockImplementation(() => now);
  try {
    const timing = new TurnTiming(now);
    const endThreadPreparation = timing.phase("threadAndUserMessage");
    const threadPreparation = {
      operationMs: 180,
      ensureThreadMs: 680,
      userMessageMs: 86_389,
      voiceTranscribed: false,
    };
    now = 87_249;
    timing.recordThreadPreparation(threadPreparation);
    endThreadPreparation();

    const warn = mock<typeof logger.warn>(() => undefined);
    timing.log(
      { ...logger, warn, info: mock<typeof logger.info>(() => undefined) },
      ChatModelId.DEEPSEEK_V4_1_FLASH,
      "nano-gpt",
      "run-fixture",
    );
    expect(timing.snapshot()).not.toHaveProperty("threadPreparation");
    expect(warn).toHaveBeenCalledWith(
      "[AI Stream] Slow turn phase",
      expect.objectContaining({
        slowPhase: "threadAndUserMessage",
        slowTurnTiming: expect.objectContaining({
          slowPhaseMs: 87_249,
          threadPreparation,
        }),
      }),
    );
  } finally {
    clock.mockRestore();
  }
});

it("does not call a tool call written as text held output while its arguments arrive", () => {
  // Prod 2026-12-26 Qrep9CwCN3rTtskA: an 11-character opener, then 171
  // argument fragments over 17 s. The SDK got the call 20.3 s after the opener.
  let now = 0;
  const clock = spyOn(performance, "now").mockImplementation(() => now);
  try {
    const timing = new TurnTiming(now);
    timing.startStep(0);
    const attempt = timing.startAttempt();
    now = 9_214;
    attempt?.headers(200, "req_fixture");
    now = 19_207;
    attempt?.observeRead(64, now, "chunk");
    attempt?.wireOutput("text");
    attempt?.textHold({
      reason: "tool-markup-candidate",
      heldChars: 11,
      markupKind: "partial-opener",
    });
    for (now = 22_550; now < 39_523; now += 1_000) {
      attempt?.wireOutput("tool-input");
    }
    now = 39_523;
    attempt?.wireOutput("tool-input");
    attempt?.end("completed");
    timing.sdkStepEnded(
      0,
      39_551,
      39_551,
      {},
      {
        toolCalls: [],
        content: [],
        providerCompletion: {
          hasText: false,
          finishReason: "tool-calls",
          outputTokens: 150,
          reasoningTokens: 0,
          firstOutputMs: 39_551,
          longestOutputGapMs: 1,
        },
      },
    );
    const warn = mock<typeof logger.warn>(() => undefined);
    timing.log(
      { ...logger, warn, info: mock<typeof logger.info>(() => undefined) },
      ChatModelId.UNCENSORED_LM_V1_2,
      "uncensored-ai",
      "run-fixture",
    );
    expect(warn).not.toHaveBeenCalledWith(
      "[AI Stream] Slow turn phase",
      expect.anything(),
    );
  } finally {
    clock.mockRestore();
  }
});

it("keeps provider receipts, request size and our own share per slow occurrence", () => {
  let now = 0;
  const clock = spyOn(performance, "now").mockImplementation(() => now);
  try {
    const timing = new TurnTiming(now);
    timing.startStep(0);
    const attempt = timing.startAttempt([], {
      apiProvider: "nano-gpt",
      providerModel: "vendor/model",
      requestBytes: 6_547_107,
    });
    now = 26_000;
    attempt?.headers(200, "req_fixture", {
      edgeRequestId: "edge-fixture",
      responseClock: {
        sentAt: "2026-01-01T00:00:00.000Z",
        receivedAt: "2026-01-01T00:00:26.000Z",
        responseDate: null,
      },
    });
    attempt?.servingHost("fixture-host");
    attempt?.responseId("chatcmpl-fixture");
    attempt?.observeRead(64, now, "chunk");
    attempt?.wireOutput("text");
    now = 27_000;
    attempt?.end("eof");
    timing.sdkStepEnded(
      0,
      27_000,
      27_000,
      {},
      {
        toolCalls: [],
        content: [],
        providerCompletion: {
          hasText: true,
          finishReason: "stop",
          outputTokens: 20,
          reasoningTokens: 0,
          firstOutputMs: 26_000,
          longestOutputGapMs: 10,
        },
      },
    );
    expect(timing.ledgerSummary().attempts[0]).toMatchObject({
      requestBytes: 6_547_107,
    });
    const warn = mock<typeof logger.warn>(() => undefined);
    timing.log(
      { ...logger, warn, info: mock<typeof logger.info>(() => undefined) },
      ChatModelId.DEEPSEEK_V4_1_FLASH,
      "nano-gpt",
      "run-fixture",
    );
    expect(warn).toHaveBeenCalledWith(
      "[AI Stream] Slow upstream wait: nano-gpt",
      expect.objectContaining({
        occurrenceEvidence: expect.objectContaining({
          providerModel: "vendor/model",
          providerRequestId: "req_fixture",
          providerResponseId: "chatcmpl-fixture",
          providerEdgeId: "edge-fixture",
          servingHost: "fixture-host",
          firstOutputMs: 26_000,
          requestBytes: 6_547_107,
          ownStallMs: 0,
        }),
      }),
    );
  } finally {
    clock.mockRestore();
  }
});

it("measures how long our own event loop was blocked during a wait", async () => {
  const stop = watchOwnLoop();
  await new Promise((resolve) => {
    setTimeout(resolve, 300);
  });
  const quiet = watchOwnLoop();
  expect(quiet()).toBe(0);
  const until = Date.now() + 700;
  while (Date.now() < until) {
    // Blocks the loop on purpose.
  }
  const blocked = stop();
  expect(blocked).toBeGreaterThan(300);
  expect(blocked).toBeLessThan(1_500);
  expect(stop()).toBe(blocked);
});

it.each([
  { name: "prose, then the call", prose: true, endsAtToolCall: true },
  { name: "the call alone", prose: false, endsAtToolCall: true },
  { name: "held prose shown at the end", prose: true, endsAtToolCall: false },
])(
  "counts a tool call written as text as the model writing it (prod 2027-01-01 Qrep9CwCN3rTtskA): $name",
  ({ prose, endsAtToolCall }) => {
    let now = 0;
    const clock = spyOn(performance, "now").mockImplementation(() => now);
    try {
      const timing = new TurnTiming(now);
      timing.startStep(0);
      const attempt = timing.startAttempt();
      now = 972;
      attempt?.headers(200, "req_text_call");
      // Arya: text only, never more than 453 ms apart.
      for (now = 10_858; now <= 35_858; now += 400) {
        attempt?.observeRead(512, now, "chunk");
        attempt?.wireOutput("text");
        // The prose before the call reaches the SDK at once.
        if (prose && now === 12_458) {
          timing.recordSdkOutput(false);
        }
      }
      now = 36_000;
      attempt?.end("eof");
      timing.recordSdkOutput(endsAtToolCall);
      timing.recordOutputChars("text", 300);
      timing.sdkStepEnded(0, 36_100, 36_000, {}, {
        toolCalls: [],
        content: [],
        providerCompletion: {
          hasText: prose,
          finishReason: "tool-calls",
          outputTokens: 309,
          reasoningTokens: 102,
          firstOutputMs: prose ? 12_458 : 36_000,
          longestOutputGapMs: prose ? 23_542 : 0,
        },
      });
      const warn = mock<typeof logger.warn>(() => undefined);
      timing.log(
        { ...logger, warn, info: mock<typeof logger.info>(() => undefined) },
        ChatModelId.GAB_AI_ARYA,
        "gab-ai",
        "run-fixture",
      );
      const held = [
        "[AI Stream] Slow turn phase",
        expect.objectContaining({ slowPhase: "held-output" }),
      ] as const;
      if (endsAtToolCall) {
        expect(warn).not.toHaveBeenCalledWith(...held);
      } else {
        expect(warn).toHaveBeenCalledWith(...held);
      }
    } finally {
      clock.mockRestore();
    }
  },
);

it("names why the text was held in the held-output warning", () => {
  let now = 0;
  const clock = spyOn(performance, "now").mockImplementation(() => now);
  try {
    const timing = new TurnTiming(now);
    timing.startStep(0);
    const attempt = timing.startAttempt();
    now = 3_719;
    attempt?.headers(200, "req_fixture");
    attempt?.observeRead(512, now, "chunk");
    attempt?.wireOutput("text");
    attempt?.textHold({ reason: "tool-markup-candidate", heldChars: 120 });
    attempt?.textHold({
      reason: "tool-markup-candidate",
      heldChars: 980,
      markupKind: "fence",
    });
    attempt?.textHold({ reason: "echoed-tool-result", heldChars: 40 });
    now = 40_893;
    attempt?.observeRead(0, now, "eof");
    attempt?.end("eof");
    timing.recordOutputChars("text", 1_141);
    timing.sdkStepEnded(0, 40_893, 40_893, {}, {
      toolCalls: [],
      content: [],
      providerCompletion: {
        hasText: true,
        finishReason: "stop",
        outputTokens: 1_112,
        reasoningTokens: 0,
        firstOutputMs: 34_765,
        longestOutputGapMs: 1_071,
      },
    });
    const warn = mock<typeof logger.warn>(() => undefined);
    timing.log(
      { ...logger, warn, info: mock<typeof logger.info>(() => undefined) },
      ChatModelId.UNCENSORED_LM_V1_2,
      "uncensored-ai",
      "run-fixture",
    );
    expect(warn).toHaveBeenCalledWith(
      "[AI Stream] Slow turn phase",
      expect.objectContaining({
        slowPhase: "held-output",
        slowTurnTiming: expect.objectContaining({
          providerAttempts: [
            expect.objectContaining({
              textHold: {
                reason: "tool-markup-candidate",
                heldChars: 980,
                markupKind: "fence",
              },
            }),
          ],
        }),
      }),
    );
  } finally {
    clock.mockRestore();
  }
});

it.each([true, false])(
  "distinguishes terminal provider reads from a local hold before final tool output (%s)",
  (waitedForUpstream) => {
    let now = 0;
    const clock = spyOn(performance, "now").mockImplementation(() => now);
    try {
      const timing = new TurnTiming(now);
      timing.startStep(0);
      const attempt = timing.startAttempt();
      now = 1_584;
      attempt?.headers(200, "req_terminal_tool_output");
      now = 10_748;
      attempt?.observeRead(512, 1_584, "chunk");
      attempt?.wireOutput("reasoning");
      timing.recordSdkOutput(false);
      now = 11_747;
      timing.recordSdkOutput(false);
      now = 11_979;
      attempt?.wireOutput("text");
      now = 26_977;
      attempt?.observeRead(64, waitedForUpstream ? 11_979 : now, "chunk");
      now = 37_386;
      attempt?.observeRead(0, waitedForUpstream ? 26_977 : now, "eof");
      attempt?.end("eof");
      timing.recordSdkOutput(true);
      timing.sdkStepEnded(0, now, now, {}, {
        toolCalls: [],
        content: [],
        providerCompletion: {
          hasText: true,
          finishReason: "tool-calls",
          outputTokens: 327,
          reasoningTokens: 115,
          firstOutputMs: 10_622,
          longestOutputGapMs: 25_639,
        },
      });
      const warn = mock<typeof logger.warn>(() => undefined);
      timing.log(
        { ...logger, warn, info: mock<typeof logger.info>(() => undefined) },
        ChatModelId.GAB_AI_ARYA,
        "gab-ai",
        "run-fixture",
      );
      if (waitedForUpstream) {
        expect(warn).toHaveBeenCalledWith(
          "[AI Stream] Slow upstream wait: gab-ai",
          expect.objectContaining({
            slowPhase: "provider-output-gap",
            upstreamMs: 25_407,
          }),
        );
        expect(warn).not.toHaveBeenCalledWith(
          "[AI Stream] Slow turn phase",
          expect.objectContaining({ slowPhase: "held-output" }),
        );
      } else {
        expect(warn).toHaveBeenCalledWith(
          "[AI Stream] Slow turn phase",
          expect.objectContaining({ slowPhase: "held-output" }),
        );
      }
    } finally {
      clock.mockRestore();
    }
  },
);

it("counts a new assistant message's content in message-created as the turn's first delta", () => {
  const timing = new TurnTiming(performance.now());
  // A tool row's creation carries no answer content: not a delta.
  expect(
    timing.observePublish("message-created", {
      messages: [{ role: "tool", content: "" }],
    }),
  ).toBeUndefined();
  const published = timing.observePublish("message-created", {
    messages: [{ role: "assistant", content: "<think>" }],
  });
  expect(published).toBeDefined();
  published?.();
  // Only the first one counts.
  expect(timing.observePublish("content-delta")).toBeUndefined();
  expect(timing.snapshot().firstDeltaPublishedAtMs).toEqual(expect.any(Number));
});

it("names a wait in our provider concurrency gate as our own phase, never the vendor's", () => {
  let now = 0;
  const clock = spyOn(performance, "now").mockImplementation(() => now);
  try {
    const timing = new TurnTiming(now);
    timing.startStep(0);
    // The request waited 30 s for a free provider slot, then was sent.
    now = 30_000;
    const gateRelease: ProviderGateRelease = {
      model: "fixture-previous-model",
      heldMs: 35_000,
      requestId: "fixture-released-slot",
      httpStatus: 200,
      reason: "body-ended",
    };
    const attempt = timing.startAttempt(undefined, {
      apiProvider: "uncensored-ai",
      gateWaitMs: 30_000,
      gateRelease,
    });
    now = 31_000;
    attempt?.headers(200, "fixture-gated");
    attempt?.observeRead(512, now, "chunk");
    now = 32_000;
    attempt?.end("eof");
    timing.sdkStepEnded(0, now, now, {}, {
      toolCalls: [],
      content: [],
      providerCompletion: {
        finishReason: "stop",
        hasText: true,
        firstOutputMs: 31_000,
      },
    });
    expect(timing.snapshot().steps[0]?.attempts[0]?.providerGateWaitMs).toBe(30_000);
    expect(JSON.stringify(timing.snapshot())).not.toContain(gateRelease.requestId);
    expect(JSON.stringify(timing.ledgerSummary())).not.toContain(
      gateRelease.requestId,
    );
    const warn = mock<typeof logger.warn>(() => undefined);
    timing.log({ ...logger, warn }, ChatModelId.GLM_5_3_UNCENSORED, "uncensored-ai", "fixture");
    expect(warn).toHaveBeenCalledWith(
      "[AI Stream] Slow turn phase",
      expect.objectContaining({
        slowPhase: "concurrency-gate-wait",
        gateRelease,
        occurrenceEvidence: expect.objectContaining({
          gateWaitMs: 30_000,
          gateReleaseReason: "body-ended",
          gateReleaseRequestId: "fixture-released-slot",
        }),
      }),
    );
    expect(
      warn.mock.calls.some(([message]) => String(message).startsWith("[AI Stream] Slow upstream wait")),
    ).toBe(false);
  } finally {
    clock.mockRestore();
  }
});

it("rates a re-sent step by the chars of both requests, not by the re-send's usage", () => {
  // Prod 2027-01-02 (agUTYEGd): Venice cut a DeepSeek stream after 290 s of
  // reasoning (~93 tok/s), the re-send reported 525 tokens for its 5 s.
  const run = (reasoningChars: number): ReturnType<typeof mock> => {
    let now = 0;
    const clock = spyOn(performance, "now").mockImplementation(() => now);
    try {
      const timing = new TurnTiming(now);
      timing.startStep(0);
      for (const [sentAtMs, endedAtMs] of [
        [3_574, 293_849],
        [295_355, 300_725],
      ]) {
        now = sentAtMs;
        const attempt = timing.startAttempt();
        now = sentAtMs + 2_265;
        attempt?.headers(200, "req_fixture");
        attempt?.observeRead(512, now, "chunk");
        attempt?.wireOutput("reasoning");
        now = endedAtMs;
        attempt?.observeRead(0, now, "eof");
        attempt?.end("eof");
      }
      timing.recordOutputChars("reasoning", reasoningChars);
      now = 300_888;
      timing.sdkStepEnded(0, 300_888, 297_181, {}, {
        toolCalls: [],
        content: [],
        providerCompletion: {
          finishReason: "tool-calls",
          hasText: false,
          outputTokens: 525,
          reasoningTokens: 393,
          firstOutputMs: 2_271,
          longestOutputGapMs: 2_616,
        },
      });
      const warn = mock<typeof logger.warn>(() => undefined);
      timing.log(
        { ...logger, warn, info: mock<typeof logger.info>(() => undefined) },
        ChatModelId.DEEPSEEK_V4_1_FLASH,
        "venice-ai",
        "run-fixture",
      );
      return warn;
    } finally {
      clock.mockRestore();
    }
  };
  expect(run(107_687)).not.toHaveBeenCalled();
  // A cut stream that had only trickled stays the vendor's slow wait.
  expect(run(4_000)).toHaveBeenCalledWith(
    "[AI Stream] Slow upstream wait: venice-ai",
    expect.objectContaining({ slowPhase: "provider-stream" }),
  );
});

it("rates a re-sent compaction summary by the chars of both attempts", () => {
  // The re-send's usage covers 525 tokens of a 60 s phase (agUTYEGd's shape).
  const run = (resentWrittenChars: number): ReturnType<typeof mock> => {
    let now = 0;
    const clock = spyOn(performance, "now").mockImplementation(() => now);
    try {
      const timing = new TurnTiming(now);
      const stop = timing.phase("compaction");
      timing.recordCompactionProvider({
        apiProvider: "venice-ai",
        providerModel: "fixture-model",
        estimatedInputTokens: 38_926,
        inputMessageCount: 39,
        requestedReasoningEffort: null,
        elapsedMs: 60_000,
        sdkProviderMs: 60_000,
        firstSummaryMs: 2_000,
        outputTokens: 525,
        summaryChars: 2_100,
        summaryRetries: 1,
        resentWrittenChars,
        finishReason: "stop",
      });
      now = 60_100;
      stop();
      const warn = mock<typeof logger.warn>(() => undefined);
      timing.log(
        { ...logger, warn, info: mock<typeof logger.info>(() => undefined) },
        ChatModelId.CLAUDE_SONNET_5_5,
        "venice-ai",
        undefined,
      );
      return warn;
    } finally {
      clock.mockRestore();
    }
  };
  expect(run(20_000)).not.toHaveBeenCalled();
  expect(run(2_100)).toHaveBeenCalledWith(
    "[AI Stream] Slow upstream wait: venice-ai",
    expect.objectContaining({ slowPhase: "compaction" }),
  );
});
