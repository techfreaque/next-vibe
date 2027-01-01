import { expect, it, mock } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import type { ScrapeAttempt } from "../../../tools/fetch-url-content/scraper/types";
import { recordFetchLaneTiming } from "../../../tools/fetch-url-content/turn-timing-evidence";
import { ChatModelId } from "../../models";
import { TurnTiming } from "./turn-timing";

it.each([true, false])(
  "counts a Scrappey headers deadline once (already recorded: %s)",
  (scrappeyDeadlineRecorded) => {
    const elapsedMs = 50_001;
    const startedAt = Date.now() - elapsedMs;
    const toolCallId = "scrappey-headers";
    const toolName = "execute-tool";
    const input = {
      toolName: "fetch-url",
      input: { url: "https://example.test/a" },
    };
    const lane: ScrapeAttempt = {
      mode: "browser",
      ok: false,
      startedAt: new Date(startedAt).toISOString(),
      elapsedMs,
      deadlineMs: 50_000,
      deadlineFired: true,
      failureStage: "proxy-headers",
    };
    recordFetchLaneTiming({
      call: { threadId: undefined, callerToolCallId: toolCallId },
      startedAt,
      phases: [lane],
      lane,
      winningLane: undefined,
      laneMemory: undefined,
      cacheLookupMs: 0,
      directLane: undefined,
      scrappeyDeadlineRecorded,
    });

    const timing = new TurnTiming(performance.now());
    timing.startStep(0);
    timing.sdkStepEnded(
      0,
      55_000,
      4_000,
      { [toolCallId]: 50_100 },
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
    if (scrappeyDeadlineRecorded) {
      expect(warn).not.toHaveBeenCalled();
    } else {
      expect(warn.mock.calls[0]?.[0]).toBe(
        "[AI Stream] Slow upstream wait: scrappey",
      );
      expect(warn.mock.calls[0]?.[1]).toMatchObject({ upstreamMs: elapsedMs });
    }
  },
);
