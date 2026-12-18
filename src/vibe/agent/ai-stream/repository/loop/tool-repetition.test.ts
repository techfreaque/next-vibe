import { InvalidToolInputError } from "ai";
import { expect, it } from "bun:test";
import type { WidgetData } from "next-vibe/core/utils/json";

import {
  recordStepToolCalls,
  REPEATED_TOOL_CALL_STOP_AT,
  REPEATED_TOOL_CALLS_TURN_STOP_AT,
  repeatedToolCallNote,
  turnRepeatTotals,
} from "./tool-repetition";

function fetchStep(
  url: string,
  output: WidgetData,
): Parameters<typeof recordStepToolCalls>[1] {
  const toolCallId = crypto.randomUUID();
  const toolName = "execute-tool";
  const input = { toolName: "fetch-url", input: { url } };
  return {
    toolCalls: [
      { type: "tool-call", toolCallId, toolName, input, dynamic: true },
    ],
    content: [
      {
        type: "tool-result",
        toolCallId,
        toolName,
        input,
        output,
        dynamic: true,
      },
    ],
  };
}

function fetchFailure(statusCode: number, timeElapsed: number): WidgetData {
  return {
    result: { statusCode, timeElapsed, message: "Authorization required" },
  };
}

it("counts identical failed fetches even when their timings differ", () => {
  const counts = new Map<string, number>();
  const url = "https://example.test/manifest";
  expect(
    recordStepToolCalls(counts, fetchStep(url, fetchFailure(401, 200))),
  ).toBeNull();
  expect(
    recordStepToolCalls(counts, fetchStep(url, fetchFailure(403, 300))),
  ).toBeNull();
  expect(
    recordStepToolCalls(
      counts,
      fetchStep(`${url}/other`, fetchFailure(401, 300)),
    ),
  ).toBeNull();
  const repeat = recordStepToolCalls(
    counts,
    fetchStep(url, fetchFailure(401, 500)),
  );
  expect(repeat).toEqual({
    toolName: "fetch-url",
    count: 2,
    failure: "HTTP 401",
  });
  if (repeat) {
    expect(repeatedToolCallNote(repeat)).toContain(
      "failed 2 times this turn with identical arguments (HTTP 401)",
    );
  }
});

it("keeps changed successful results and pending calls out of failure repetition", () => {
  const counts = new Map<string, number>();
  const url = "https://example.test/status";
  const progress = fetchStep(url, { statusCode: 200, content: "Processing" });
  const ready = fetchStep(url, { statusCode: 200, content: "Ready" });
  expect(recordStepToolCalls(counts, { ...progress, content: [] })).toBeNull();
  expect(recordStepToolCalls(counts, { ...progress, content: [] })).toBeNull();
  expect(recordStepToolCalls(counts, progress)).toBeNull();
  expect(recordStepToolCalls(counts, ready)).toBeNull();
  expect(recordStepToolCalls(counts, ready)).toEqual({
    toolName: "fetch-url",
    count: 2,
  });
});

it("recognizes a tool-reported failure inside a completed dispatch", () => {
  const counts = new Map<string, number>();
  const url = "https://example.test/manifest";
  expect(
    recordStepToolCalls(
      counts,
      fetchStep(url, {
        result: { ok: false, wallMs: 200 },
      }),
    ),
  ).toBeNull();
  expect(
    recordStepToolCalls(
      counts,
      fetchStep(url, {
        result: { ok: false, wallMs: 500 },
      }),
    ),
  ).toEqual({
    toolName: "fetch-url",
    count: 2,
    failure: "the tool reported a failure",
  });
});

it("points the model to the wrapped tool when repeated invalid arguments never execute", () => {
  const counts = new Map<string, number>();
  const toolCallId = "fixture-repeat";
  const toolName = "execute-tool";
  const input = '{"toolName":"generate_image","input":{}}';
  const error = new InvalidToolInputError({
    toolName,
    toolInput: input,
    cause: new Error("Missing required prompt"),
  });
  const step = {
    toolCalls: [{
      type: "tool-call",
      dynamic: true,
      toolCallId,
      toolName,
      input,
      error,
      invalid: true,
    }],
    content: [{ type: "tool-error", dynamic: true, toolCallId, toolName, input, error }],
  } satisfies Parameters<typeof recordStepToolCalls>[1];

  expect(recordStepToolCalls(counts, step)).toBeNull();
  const repeated = recordStepToolCalls(counts, step);
  expect(repeated).toEqual({
    toolName: "generate_image",
    count: 2,
    failure: "the arguments failed validation and the tool did not run",
  });
  expect(repeated && repeatedToolCallNote(repeated)).toContain(
    '"generate_image" failed 2 times this turn',
  );
});


it("pauses identical successful run_code results with different sandbox timings", () => {
  const counts = new Map<string, number>();
  for (let attempt = 1; attempt <= REPEATED_TOOL_CALL_STOP_AT; attempt++) {
    const repeat = recordStepToolCalls(
      counts,
      runCodeStep("print(42)", "42", attempt),
    );
    expect(repeat).toEqual(attempt === 1 ? null : {
      toolName: "run_code",
      count: attempt,
    });
  }
  expect(recordStepToolCalls(counts, runCodeStep("print(42)", "43", 20))).toBeNull();
  expect(recordStepToolCalls(counts, runCodeStep("print(6 * 7)", "42", 20))).toBeNull();
});

function runCodeStep(
  code: string,
  stdout: string,
  wallMs: number,
): Parameters<typeof recordStepToolCalls>[1] {
  const toolCallId = crypto.randomUUID();
  const toolName = "execute-tool";
  const input = { toolName: "run_code", input: { code } };
  return {
    toolCalls: [{ type: "tool-call", toolCallId, toolName, input, dynamic: true }],
    content: [{
      type: "tool-result",
      toolCallId,
      toolName,
      input,
      output: {
        result: { ok: true, stdout, stderr: "", outputFiles: [], cpuSeconds: wallMs / 1000, wallMs },
      },
      dynamic: true,
    }],
  };
}

// T-137 (prod 2026-12-18): 14 repeats over 9 different reads, none at 4.
it("adds up repeats across different calls of one turn", () => {
  const counts = new Map<string, number>();
  const urls = ["a", "b", "c", "d", "e", "f", "g", "h", "i"];
  // Every read twice, then five of them a third time.
  for (const url of [...urls, ...urls, ...urls.slice(0, 5)]) {
    recordStepToolCalls(
      counts,
      fetchStep(`https://example.com/${url}`, { result: { round: 1 } }),
    );
  }

  expect(Math.max(...counts.values())).toBeLessThan(REPEATED_TOOL_CALL_STOP_AT);
  const totals = turnRepeatTotals(counts);
  expect(totals).toEqual({ repeats: 14, repeatedCalls: 9 });
  expect(totals.repeats).toBeGreaterThanOrEqual(
    REPEATED_TOOL_CALLS_TURN_STOP_AT,
  );
});
