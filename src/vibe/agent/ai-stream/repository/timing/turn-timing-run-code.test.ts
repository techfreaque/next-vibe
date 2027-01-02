import { expect, it, mock, spyOn } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import {
  recordRunCodeStart,
  recordRunCodeTurnTiming,
} from "../../../tools/run-code/turn-timing-evidence";
import { ChatModelId } from "../../models";
import { TurnTiming } from "./turn-timing";

it("keeps the sandbox queue and file timings on a slow run_code warning", () => {
  const toolCallId = "queued-run";
  const input = { toolName: "run_code", input: { code: "print(1)" } };
  const overhead = {
    mountMs: 200,
    mountTiming: {
      workspaceIndexMs: 20,
      workspaceTextMs: 30,
      nativePathsMs: 0,
      virtualPathsMs: 0,
      storageUrlsMs: 150,
    },
    sandboxElapsedMs: 126_000,
    assetsMs: 100,
    slotWaitMs: 124_500,
    bootMs: 450,
    persistenceMs: 300,
    overtimeMs: 100,
    initialQueuePosition: 2,
  };
  recordRunCodeTurnTiming({ threadId: undefined, callerToolCallId: toolCallId }, {
    codeWallMs: 758,
    outcome: "finished",
    overhead,
  });
  const timing = new TurnTiming(0);
  timing.startStep(0);
  timing.sdkStepEnded(
    0,
    132_000,
    5_000,
    { [toolCallId]: 127_448 },
    {
      toolCalls: [{ toolCallId, toolName: "execute-tool", input }],
      content: [
        {
          type: "tool-result",
          toolCallId,
          toolName: "execute-tool",
          input,
          output: { result: { wallMs: 758 } },
        },
      ],
    },
  );
  const logger = createEndpointLogger(false, defaultLocale);
  const warn = mock<typeof logger.warn>(() => undefined);
  timing.log(
    { ...logger, warn, info: mock<typeof logger.info>(() => undefined) },
    ChatModelId.GLM_5_3_UNCENSORED,
    "openuncensored",
    undefined,
  );
  const warning = warn.mock.calls.find(
    ([message]) => message === "[AI Stream] Slow turn phase",
  );
  expect(warning?.[1]).toMatchObject({
    slowPhase: "tool-execution",
    slowCause: "run_code",
    occurrenceEvidence: {
      codeWallMs: 758,
      codeSlotWaitMs: 124_500,
      codeQueuePosition: 2,
      codeBootMs: 450,
      codeMountMs: 200,
    },
    slowTurnTiming: {
      slowPhaseMs: 126_690,
      timing: {
        steps: [
          {
            longestToolCodeWallMs: 758,
            longestToolCodeOverhead: overhead,
          },
        ],
      },
    },
  });
});

it("counts a program still running as its own time when the call left the turn (prod IXMP6GBH)", () => {
  const toolCallId = "moved-run";
  const input = { toolName: "run_code", input: { code: "while True: pass" } };
  const clock = spyOn(performance, "now").mockReturnValue(1_000);
  recordRunCodeStart(
    { threadId: undefined, callerToolCallId: toolCallId },
    undefined,
  );
  clock.mockReturnValue(116_000);
  const timing = new TurnTiming(0);
  timing.startStep(0);
  timing.sdkStepEnded(
    0,
    122_000,
    4_000,
    { [toolCallId]: 117_576 },
    {
      toolCalls: [{ toolCallId, toolName: "execute-tool", input }],
      content: [
        {
          type: "tool-result",
          toolCallId,
          toolName: "execute-tool",
          input,
          output: { result: { taskId: "task", hint: "moved" } },
        },
      ],
    },
  );
  clock.mockRestore();
  const logger = createEndpointLogger(false, defaultLocale);
  const warn = mock<typeof logger.warn>(() => undefined);
  timing.log(
    { ...logger, warn, info: mock<typeof logger.info>(() => undefined) },
    ChatModelId.GLM_5_3_UNCENSORED,
    "openuncensored",
    undefined,
  );
  expect(
    warn.mock.calls.filter(
      ([message]) => message === "[AI Stream] Slow turn phase",
    ),
  ).toEqual([]);
});
