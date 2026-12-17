import { expect, it } from "bun:test";
import type { WidgetData } from "next-vibe/core/utils/json";

import { recordStepToolCalls, repeatedToolCallNote } from "./tool-repetition";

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
