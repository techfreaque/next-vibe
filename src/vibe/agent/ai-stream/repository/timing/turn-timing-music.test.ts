import { expect, it, mock } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import { recordMediaToolTiming } from "../../../media/shared/media-tool-timing";
import { ChatModelId } from "../../models";
import { expectedMediaAttemptMs, SLOW_PHASE_MS } from "./expected-times";
import { steadyBridgeVendor } from "./steady-generation";
import { TurnTiming } from "./turn-timing";

it.each([false, true])(
  "attributes music generation time to its provider (failed: %s)",
  (failed) => {
    const toolCallId = "music-render";
    const toolName = "execute-tool";
    const input = { toolName: "generate_music", input: {} };
    const attempts = [
      {
        provider: "modelslab",
        model: "music_gen",
        elapsedMs: 29_000,
        ...(failed && { outcome: "failed" as const }),
      },
    ];
    recordMediaToolTiming({ threadId: undefined, callerToolCallId: toolCallId }, { tool: "generate_music", attempts });

    const timing = new TurnTiming(0);
    timing.startStep(0);
    timing.sdkStepEnded(
      0,
      36_151,
      5_000,
      { [toolCallId]: 31_151 },
      {
        toolCalls: [{ toolCallId, toolName, input }],
        content: [
          { type: "tool-result", toolCallId, toolName, input, output: {} },
        ],
      },
    );
    const logger = createEndpointLogger(false, defaultLocale);
    const warn = mock<typeof logger.warn>(() => undefined);
    timing.log(
      { ...logger, warn },
      ChatModelId.GLM_5_3_UNCENSORED,
      "openuncensored",
      undefined,
    );

    if (failed) {
      expect(warn).not.toHaveBeenCalled();
    } else {
      expect(warn).toHaveBeenCalledTimes(1);
      expect(warn.mock.calls[0]?.[0]).toBe(
        "[AI Stream] Slow upstream wait: modelslab",
      );
      expect(warn.mock.calls[0]?.[1]).toMatchObject({
        slowPhase: "tool-execution",
        slowCause: "generate_music",
        upstreamMs: 29_000,
        slowTurnTiming: { mediaTool: { tool: "generate_music", attempts } },
      });
    }
  },
);

it("attributes slow sound-effect Venice wait (incl. content refusal) to venice-ai (DdkQYqjKiD5tCXwM)", () => {
  const toolCallId = "sound-fx-render";
  const toolName = "execute-tool";
  const input = { toolName: "generate_sound_effect", input: {} };
  const attempts = [
    {
      provider: "venice-ai",
      model: "elevenlabs-sound-effects-v2",
      elapsedMs: 121_000,
      outcome: "content-refusal" as const,
      requestId: "req-venice-sfx",
    },
  ];
  recordMediaToolTiming({ threadId: undefined, callerToolCallId: toolCallId }, {
    tool: "generate_sound_effect",
    attempts,
  });

  const timing = new TurnTiming(0);
  timing.startStep(0);
  timing.sdkStepEnded(
    0,
    123_681,
    2_409,
    { [toolCallId]: 121_261 },
    {
      toolCalls: [{ toolCallId, toolName, input }],
      content: [
        { type: "tool-result", toolCallId, toolName, input, output: {} },
      ],
    },
  );
  const logger = createEndpointLogger(false, defaultLocale);
  const warn = mock<typeof logger.warn>(() => undefined);
  timing.log(
    { ...logger, warn },
    ChatModelId.DEEPSEEK_V4_1_FLASH_1214_UNCENSORED,
    "nano-gpt",
    undefined,
  );

  expect(warn).toHaveBeenCalledTimes(1);
  expect(warn.mock.calls[0]?.[0]).toBe(
    "[AI Stream] Slow upstream wait: venice-ai",
  );
  expect(warn.mock.calls[0]?.[1]).toMatchObject({
    slowPhase: "tool-execution",
    slowCause: "generate_sound_effect",
    upstreamMs: 121_000,
    occurrenceEvidence: {
      vendor: "venice-ai",
      providerModel: "elevenlabs-sound-effects-v2",
      providerRequestId: "req-venice-sfx",
      mediaAttemptCount: 1,
      longestMediaAttemptMs: 121_000,
    },
    slowTurnTiming: {
      mediaTool: { tool: "generate_sound_effect", attempts },
    },
  });
});

it("allows speech the time its text takes to read (prod KdlX4oGZ)", () => {
  const attempt = { provider: "openrouter", model: "m", elapsedMs: 40_273 };
  const expected = (textChars: number): number =>
    expectedMediaAttemptMs({ ...attempt, textChars }, "text-to-speech");
  expect(expected(100)).toBe(SLOW_PHASE_MS);
  expect(expected(3_000)).toBe(80_000);
});

it("counts a short failed request into a long bridge description (prod AvCdlmip)", () => {
  const receipt = { model: "qwen-3.8-flash", provider: "openrouter", attempt: 1 };
  const judge = (failedMs: number): number | undefined =>
    steadyBridgeVendor(
      {
        source: "attachment",
        outcome: "described",
        modality: "video",
        bridgeModel: "qwen-3.8-flash",
        elapsedMs: 62_400,
        providerReceipts: [
          { ...receipt, elapsedMs: failedMs },
          { ...receipt, elapsedMs: 59_870, outputTokens: 2_663 },
        ],
      },
      "openrouter",
      failedMs + 59_870,
    )?.outputTokens;
  expect(judge(1_296)).toBe(2_663);
  // A failed request that was a slow phase by itself is still a wait.
  expect(judge(30_000)).toBeUndefined();
});

it("takes a Sonauto song of 33.6 s as its normal render time", () => {
  expect(
    expectedMediaAttemptMs(
      { provider: "modelslab", model: "sonauto_song", elapsedMs: 33_558 },
      "generate_music",
    ),
  ).toBeGreaterThan(33_558);
});

it("takes a Venice Qwen Image render of 20 s as normal (prod P-JKP_b8)", () => {
  expect(
    expectedMediaAttemptMs(
      { provider: "venice-ai", model: "qwen-image-3-5", elapsedMs: 19_960 },
      "generate_image",
    ),
  ).toBeGreaterThan(20_463);
});
