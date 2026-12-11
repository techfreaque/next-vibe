import { expect, it, mock, spyOn } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import { createEndpointLogger } from "next-vibe/logger/server";

import { ChatModelId } from "../../models";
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
      ChatModelId.KIMI_K3_1_PRO_UNCENSORED,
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
  "keeps warning for %s and names that part",
  (_case, completion, slowPhase, slowPhaseMs) => {
    const { warn, info } = logProviderStep(97_066, completion);
    expect(warn).toHaveBeenCalledWith(
      "[AI Stream] Slow turn phase",
      expect.objectContaining({
        slowPhase,
        slowTurnTiming: expect.objectContaining({ slowPhaseMs }),
      }),
    );
    expect(info).not.toHaveBeenCalledWith(
      OperationalOutcome.AI_STEADY_LONG_GENERATION,
      expect.anything(),
    );
  },
);

it("counts a steady compaction summary and keeps warning when it stalled", () => {
  const run = (
    firstSummaryMs: number,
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
        providerModel: "anthropic/claude-sonnet-5.5",
        estimatedInputTokens: 38_926,
        inputMessageCount: 39,
        requestedReasoningEffort: null,
        elapsedMs: 26_717,
        sdkProviderMs: 26_262,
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
  const stalled = run(24_000);
  expect(stalled.warn).toHaveBeenCalledWith(
    "[AI Stream] Slow turn phase",
    expect.objectContaining({ slowPhase: "compaction" }),
  );
});

it("names the stages of a slow system prompt build", () => {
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
    now = 35_007;
    end();
    const warn = mock<typeof logger.warn>(() => undefined);
    timing.log(
      { ...logger, warn, info: mock<typeof logger.info>(() => undefined) },
      ChatModelId.GLM_5_3_UNCENSORED,
      "openuncensored",
      "run-fixture",
    );
    expect(warn).toHaveBeenCalledWith("[AI Stream] Slow turn phase", {
      model: ChatModelId.GLM_5_3_UNCENSORED,
      provider: "openuncensored",
      slowPhase: "systemPrompt",
      // The embedding API wait groups apart from our own prompt reads.
      slowCause: "message-embed-wait",
      slowTurnTiming: expect.objectContaining({
        slowPhaseMs: 35_007,
        systemPromptStages: {
          fragments: 34_900,
          "cortex:vector-search": 34_100,
          "cortex:message-embed-wait": 33_950,
          "cortex:memory-context": 40,
          "agent-context": 12,
        },
      }),
    });
    // Longest stage first.
    expect(JSON.stringify(warn.mock.calls[0])).toMatch(
      /"fragments":34900,"cortex:vector-search":34100,"cortex:message-embed-wait":33950/,
    );
  } finally {
    clock.mockRestore();
  }
});

it("names endLoop speech inside a slow step finalization (prod X81Ur0)", () => {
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
    speechDone();
    finish();
    const warn = mock<typeof logger.warn>(() => undefined);
    timing.log(
      { ...logger, warn },
      ChatModelId.KIMI_K3_1_PRO_UNCENSORED,
      "nano-gpt",
      "run-fixture",
    );
    expect(warn).toHaveBeenCalledWith(
      "[AI Stream] Slow turn phase",
      expect.objectContaining({ slowPhase: "step-finalization-speech" }),
    );
  } finally {
    clock.mockRestore();
  }
});

it("names the embedding wait inside a slow step preparation", () => {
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
    timing.log(
      { ...logger, warn, info: mock<typeof logger.info>(() => undefined) },
      ChatModelId.GLM_5_3_UNCENSORED,
      "openuncensored",
      "run-fixture",
    );
    expect(warn).toHaveBeenCalledWith(
      "[AI Stream] Slow turn phase",
      expect.objectContaining({
        slowPhase: "step-preparation",
        slowCause: "message-embed-wait",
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
