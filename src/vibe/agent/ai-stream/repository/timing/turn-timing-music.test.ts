import { expect, it, mock } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import { recordMediaToolTiming } from "../../../media/shared/media-tool-timing";
import { ChatModelId } from "../../models";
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
