import { expect, it, mock } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import { recordMediaToolTiming } from "../../../shared/media-tool-timing";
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
    recordMediaToolTiming(toolCallId, { tool: "generate_music", attempts });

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
