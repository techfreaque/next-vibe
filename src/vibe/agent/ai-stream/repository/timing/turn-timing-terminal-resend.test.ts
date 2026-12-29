import { expect, it, mock, spyOn } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import { ChatModelId } from "../../models";
import { TurnTiming } from "./turn-timing";

const logger = createEndpointLogger(false, defaultLocale);

it("attributes first output to the resend after a terminal error with no output", () => {
  let now = 0;
  const clock = spyOn(performance, "now").mockImplementation(() => now);
  try {
    const timing = new TurnTiming(now);
    timing.startStep(0);
    const first = timing.startAttempt();
    now = 10_121;
    first?.headers(200, "fixture-busy");
    first?.observeRead(500, now, "chunk");
    first?.wirePrelude("control");
    now = 20_160;
    first?.wirePrelude("terminal-error");
    now = 27_896;
    first?.end("eof");
    now = 29_398;
    const second = timing.startAttempt();
    now = 39_374;
    second?.headers(200, "fixture-retry");
    second?.observeRead(20, now, "chunk");
    now = 39_376;
    second?.wireOutput("text");
    now = 54_244;
    second?.end("eof");
    timing.sdkStepEnded(
      0,
      now,
      now,
      {},
      {
        toolCalls: [],
        content: [],
        providerCompletion: {
          finishReason: "stop",
          outputTokens: 700,
          hasText: true,
          firstOutputMs: 39_357,
        },
      },
    );
    const warn = mock<typeof logger.warn>(() => undefined);
    timing.log(
      { ...logger, warn },
      ChatModelId.GLM_5_3_UNCENSORED,
      "nano-gpt",
      "run-fixture",
    );
    expect(warn).not.toHaveBeenCalled();
  } finally {
    clock.mockRestore();
  }
});
