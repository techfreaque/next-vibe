import { createHash } from "node:crypto";

import { getErrorMessage } from "@ai-sdk/provider";
import { stepCountIs, streamText, tool } from "ai";
import { expect, it, type Mock, mock, spyOn } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { createEndpointLogger } from "next-vibe/logger/server";
import { z } from "zod";

import { ApiProvider } from "../../../models/models";
import { ChatModelId } from "../../models";
import { observeNanoGptBodyEnd } from "../../provider-costs/nano-gpt-receipts";
import { AbortReason, StreamAbortError } from "../../repository/run-state/constants";
import { observeChatBody } from "../../provider-costs/estimated-attempts";
import { toolValidationReceipt } from "../../repository/tools/tool-validation-delivery";
import {
  type ToolValidationReport,
  TurnTiming,
} from "../../repository/timing/turn-timing";
import { createOpenUncensored } from "../openuncensored/openuncensored";
import {
  bindProviderRequestBody,
  reportWireOutput,
  SseEndMarkerScanner,
  waitForProviderResponse,
  waitForProviderStream,
} from "./stream-transport";
import { processStreamingResponseWithToolCalls } from "./streaming-tool-call-processor";
import { withBufferedToolCalls } from "./tool-call-delta-buffer";
import { fetchWithReplacement } from "../openrouter/replacement-attempts";

const logger = createEndpointLogger(false, defaultLocale);
const encoder = new TextEncoder();
const sseHeaders = { "content-type": "text/event-stream" };
const input = "https://provider.example/v1/chat/completions";

function fixtureFetch(
  respond: (init?: BunFetchRequestInit) => Promise<Response>,
): Mock<(url: RequestInfo | URL, init?: BunFetchRequestInit) => Promise<Response>> &
  Pick<typeof globalThis.fetch, "preconnect"> {
  return Object.assign(
    mock((...[, init]: [RequestInfo | URL, BunFetchRequestInit?]) => respond(init)),
    { preconnect: fetch.preconnect },
  );
}

function toolArgs(args: string): Uint8Array {
  return encoder.encode(
    `data: ${JSON.stringify({
      choices: [
        {
          index: 0,
          delta: {
            tool_calls: [
              {
                index: 0,
                id: "call-fixture",
                type: "function",
                function: { name: "write", arguments: args },
              },
            ],
          },
        },
      ],
    })}\n\n`,
  );
}

it("keeps the transport open for a delayed streaming response and preserves cancellation", async () => {
  const headers = Promise.withResolvers<Response>();
  const fetcher = fixtureFetch(() => headers.promise);
  const abort = new AbortController();
  const guarded = waitForProviderStream(fetcher);
  const result = guarded(input, {
    method: "POST",
    body: '{"stream":true}',
    signal: abort.signal,
  });

  expect(fetcher).toHaveBeenCalledWith(
    input,
    expect.objectContaining({ timeout: false, signal: abort.signal }),
  );
  expect(fetcher).toHaveBeenCalledTimes(1);
  headers.resolve(new Response());
  await expect(result).resolves.toBeInstanceOf(Response);
});

it.each([
  ["fixture-proxy-request", "fixture-proxy-request"],
  ["invalid trace value", "fixture-edge-fallback"],
])("correlates UncensoredAI wire timing with its validated proxy receipt", async (proxyId, expectedId) => {
  let now = 0;
  const clock = spyOn(performance, "now").mockImplementation(() => now);
  try {
    const timing = new TurnTiming(now);
    timing.startStep(0);
    const fetcher = fixtureFetch(async () => {
      now = 30_000;
      return new Response(null, {
        headers: {
          "sb-request-id": proxyId,
          "cf-ray": "fixture-edge-fallback",
        },
      });
    });
    await waitForProviderStream(fetcher, timing, ApiProvider.UNCENSORED_AI)(input, {
      method: "POST",
      body: '{"stream":true}',
    });

    const warn = mock<typeof logger.warn>(() => undefined);
    timing.log({ ...logger, warn }, ChatModelId.UNCENSORED_LM_V1_2, ApiProvider.UNCENSORED_AI, undefined);
    expect(warn).toHaveBeenCalledWith(
      "[AI Stream] Slow upstream wait: uncensored-ai",
      expect.objectContaining({
        slowTurnTiming: expect.objectContaining({
          providerAttempts: [expect.objectContaining({ requestId: expectedId })],
        }),
      }),
    );
  } finally {
    clock.mockRestore();
  }
});

it.each([false, true])(
  "keeps the first prompt-encoded stream ID through the cost wrapper: %s",
  async (recordCost) => {
  let now = 0;
  const clock = spyOn(performance, "now").mockImplementation(() => now);
  try {
    const timing = new TurnTiming(now);
    timing.startStep(0);
    const frames = ["fixture-first", "fixture-later"];
    const fetcher = fixtureFetch(async () => {
      now = 30_000;
      const body = new ReadableStream<Uint8Array>({
        pull(controller) {
          const id = frames.shift();
          if (!id) {
            controller.error(new Error("fixture connection reset"));
            return;
          }
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ id, choices: [] })}\n\n`),
          );
        },
      }, { highWaterMark: 0 });
      return new Response(body, {
        headers: { ...sseHeaders, "x-request-id": "fixture-http-id" },
      });
    });
    const response = await waitForProviderStream(fetcher, timing, ApiProvider.VENICE_AI)(input, {
      method: "POST",
      body: '{"stream":true}',
    });
    const accounting = mock(() => undefined);
    const observed = recordCost && response.body
      ? new Response(observeChatBody(response.body, {
          signal: undefined,
          onUnreported: accounting,
        }), { headers: response.headers })
      : response;
    const processed = await processStreamingResponseWithToolCalls(observed, logger, "Venice.ai");
    await processed.text().catch(() => undefined);
    expect(accounting).toHaveBeenCalledTimes(recordCost ? 1 : 0);
    expect(timing.snapshot().steps[0]?.attempts[0]?.endReason).toBe("body-read-failed");
    const warn = mock<typeof logger.warn>(() => undefined);
    timing.log({ ...logger, warn }, ChatModelId.KIMI_K3_1_PRO_OBLITERATUS, ApiProvider.VENICE_AI, undefined);
    expect(warn).toHaveBeenCalledWith(
      "[AI Stream] Slow upstream wait: venice-ai",
      expect.objectContaining({
        slowTurnTiming: expect.objectContaining({
          providerAttempts: [expect.objectContaining({
            requestId: "fixture-http-id",
            streamResponseId: "fixture-first",
          })],
        }),
      }),
    );
  } finally {
    clock.mockRestore();
  }
});

it("keeps Gab's completion ID separate from its HTTP request ID through the tool buffer", async () => {
  const timing = new TurnTiming(performance.now());
  timing.startStep(0);
  const ids = ["fixture-gab-answer", "fixture-gab-later"];
  const body = new ReadableStream<Uint8Array>({
    pull(controller): void {
      const id = ids.shift();
      if (!id) {
        controller.error(new Error("fixture body failure"));
        return;
      }
      controller.enqueue(encoder.encode(`data: ${JSON.stringify({
        id,
        choices: [{ index: 0, delta: { content: "fixture answer" } }],
      })}\n\n`));
    },
  }, { highWaterMark: 0 });
  const fetcher = fixtureFetch(async () => new Response(body, {
    headers: { ...sseHeaders, "x-request-id": "fixture-gab-request" },
  }));
  const response = await waitForProviderStream(fetcher, timing, ApiProvider.GAB_AI)(
    input,
    { method: "POST", body: '{"stream":true,"model":"arya"}' },
  );
  await withBufferedToolCalls(response, {
    provider: "GabAI",
    logger: { ...logger, error: mock(() => undefined) },
  })
    .text()
    .catch(() => undefined);

  expect(timing.latestBodyReadFailure()).toMatchObject({
    requestId: "fixture-gab-request",
    responseId: "fixture-gab-answer",
  });
  expect(JSON.stringify(timing.snapshot())).not.toContain("fixture-gab-answer");
});

it("records a cancel after the [DONE] marker as completed, also when the marker spans two chunks", async () => {
  for (const chunks of [
    ['data: {"choices":[{"index":0,"delta":{"content":"hi"}}]}\n\n', "data: [DONE]\n\n"],
    ['data: {"choices":[{"index":0,"delta":{"content":"hi"}}]}\n\ndata: [DO', "NE]\n\n"],
  ]) {
    const timing = new TurnTiming(performance.now());
    timing.startStep(0);
    const queue = [...chunks];
    // The gateway leaves the body open after DONE: no EOF ever arrives.
    const body = new ReadableStream<Uint8Array>(
      {
        pull(controller): void {
          const next = queue.shift();
          if (next !== undefined) {
            controller.enqueue(encoder.encode(next));
          }
        },
      },
      { highWaterMark: 0 },
    );
    const fetcher = fixtureFetch(() => Promise.resolve(new Response(body, { headers: sseHeaders })));
    const response = await waitForProviderStream(fetcher, timing)(input, {
      method: "POST",
      body: '{"stream":true}',
    });
    const reader = response.body?.getReader();
    await reader?.read();
    await reader?.read();
    await reader?.cancel();
    expect(timing.snapshot().steps[0]?.attempts[0]?.endReason).toBe("completed");
    expect(timing.ledgerSummary().attempts[0]?.endReason).toBe("completed");
  }
});

it("lets other work run while output that arrived together is read", async () => {
  const timing = new TurnTiming(performance.now());
  timing.startStep(0);
  const sent = `data: ${"word ".repeat(20_000)}\n\n`.repeat(4);
  const fetcher = fixtureFetch(() => Promise.resolve(new Response(sent, { headers: sseHeaders })));
  const response = await waitForProviderStream(fetcher, timing)(input, {
    method: "POST",
    body: '{"stream":true}',
  });
  let turns = 0;
  let reading = true;
  const otherWork = (): void => {
    turns += 1;
    if (reading) {
      setImmediate(otherWork);
    }
  };
  setImmediate(otherWork);
  const decoder = new TextDecoder();
  let received = "";
  const clock = spyOn(performance, "now");
  let now = performance.now();
  // Each piece takes 6 ms to handle, so every second one starts a new turn.
  clock.mockImplementation(() => (now += 3));
  try {
    for await (const piece of response.body ?? []) {
      expect(piece.byteLength).toBeLessThanOrEqual(16 * 1024);
      received += decoder.decode(piece, { stream: true });
    }
  } finally {
    reading = false;
    clock.mockRestore();
  }
  expect(received).toBe(sent);
  expect(turns).toBeGreaterThan(5);
});

it("keeps a cancel before the [DONE] marker as cancelled, even when the answer quotes [DONE]", async () => {
  const timing = new TurnTiming(performance.now());
  timing.startStep(0);
  const body = new ReadableStream<Uint8Array>(
    {
      pull(controller): void {
        controller.enqueue(
          encoder.encode('data: {"choices":[{"index":0,"delta":{"content":"data: [DONE]"}}]}\n\n'),
        );
      },
    },
    { highWaterMark: 0 },
  );
  const fetcher = fixtureFetch(() => Promise.resolve(new Response(body, { headers: sseHeaders })));
  const response = await waitForProviderStream(fetcher, timing)(input, {
    method: "POST",
    body: '{"stream":true}',
  });
  const reader = response.body?.getReader();
  await reader?.read();
  await reader?.cancel();
  expect(timing.snapshot().steps[0]?.attempts[0]?.endReason).toBe("cancelled");
});

it("SseEndMarkerScanner finds the marker at the body start and ignores it inside data", () => {
  const atStart = new SseEndMarkerScanner();
  atStart.scan(encoder.encode("data:[DONE]\n\n"));
  expect(atStart.seen).toBe(true);
  const quoted = new SseEndMarkerScanner();
  quoted.scan(encoder.encode('data: {"x":"\\ndata: [DONE]"}\n'));
  expect(quoted.seen).toBe(false);
});

it("records streaming headers, first bytes, and cancellation without reading ahead", async () => {
  const timing = new TurnTiming(performance.now());
  timing.startStep(0);
  const pull = mock((controller: ReadableStreamDefaultController<Uint8Array>) => {
    controller.enqueue(encoder.encode("data: first\n\n"));
  });
  const cancel = mock(() => undefined);
  const body = new ReadableStream({ pull, cancel }, { highWaterMark: 0 });
  const fetcher = fixtureFetch(() => Promise.resolve(new Response(body, {
    headers: sseHeaders,
  })));
  const response = await waitForProviderStream(fetcher, timing)(input, {
    method: "POST",
    body: '{"stream":true}',
  });
  const attempt = (): ReturnType<TurnTiming["snapshot"]>["steps"][number]["attempts"][number] | undefined =>
    timing.snapshot().steps[0]?.attempts[0];

  expect(response.headers.get("content-type")).toBe("text/event-stream");
  expect(attempt()?.headersAtMs).toBeNumber();
  expect(attempt()?.httpStatus).toBe(200);
  expect(attempt()?.firstByteAtMs).toBeUndefined();
  expect(pull).not.toHaveBeenCalled();
  const reader = response.body?.getReader();
  const received = await reader?.read();
  expect(received?.value).toEqual(encoder.encode("data: first\n\n"));
  expect(attempt()?.firstByteAtMs).toBeNumber();
  expect(pull).toHaveBeenCalledTimes(1);

  await reader?.cancel();
  expect(cancel).toHaveBeenCalledTimes(1);
  expect(attempt()).toMatchObject({
    endedAtMs: expect.any(Number),
    endReason: "cancelled",
    bodyReadCount: 1,
    bodyBytes: encoder.encode("data: first\n\n").byteLength,
    bodyReadWaitMs: expect.any(Number),
    longestBodyReadWaitMs: expect.any(Number),
    longestBodyReadStartedAtMs: expect.any(Number),
    longestBodyReadResult: "chunk",
    lastByteAtMs: attempt()?.firstByteAtMs,
  });
});

it("keeps the slow supplier attempt receipt out of the public timing snapshot", async () => {
  const timing = new TurnTiming(performance.now());
  timing.startStep(0);
  const first = encoder.encode(': waiting\n\ndata: {"choices":[]}\n\ndata: {"choices":[{"index":0,"delta":{"reasoning_content":"first"}}]}\n\n');
  const keepAlive = encoder.encode(': still connected\n\ndata: {"choices":[]}\n\n');
  const toolInput = toolArgs('{"text":"fixture"}');
  const body = new ReadableStream<Uint8Array>({
    start(controller): void {
      controller.enqueue(first);
      controller.enqueue(keepAlive);
      controller.enqueue(toolInput);
      controller.enqueue(encoder.encode("data: [DONE]\n\n"));
      controller.close();
    },
  });
  const fetcher = fixtureFetch(async () => new Response(body, {
    headers: {
      ...sseHeaders,
      "x-request-id": "fixture-provider-request",
      "cf-ray": "1234567890abcdef-FRA",
      date: "Wed, 01 Jan 2025 12:00:00 GMT",
      "server-timing": 'queue;desc="private, fixture; label";dur=103.5, inference;dur="7", other;dur=9, upstream;dur=-1',
      "x-unrelated": "private-fixture-header",
    },
  }));
  const response = await waitForProviderStream(fetcher, timing)(input, {
    method: "POST",
    body: '{"stream":true}',
  });
  await withBufferedToolCalls(response, { provider: "NanoGPT", logger }).text();
  timing.recordOutputChars("text", 20);
  timing.recordOutputChars("reasoning", 100);
  timing.recordOutputChars("toolInput", 4_000);
  timing.recordOutputChars("toolInput", 8_000);
  timing.sdkStepEnded(0, 178_304, 178_304, {});
  timing.startStep(1); // The next SDK step can start before step 0 is consumed.
  timing.finishStep()();
  timing.recordOutputChars("toolInput", 11);

  const warn = mock<typeof logger.warn>(() => undefined);
  const info = mock<typeof logger.info>(() => undefined);
  timing.log({ ...logger, warn, info }, ChatModelId.KIMI_K3_1_PRO_UNCENSORED, "nano-gpt", undefined);

  // The whole step was the provider's call: counted as an upstream wait.
  expect(warn).toHaveBeenCalledWith(
    expect.stringMatching(/^\[AI Stream\] Slow upstream wait: /),
    expect.objectContaining({
      slowPhase: "provider-stream",
      slowTurnTiming: expect.objectContaining({
        providerAttempts: [{
          index: 0,
          requestId: "fixture-provider-request",
          apiProvider: undefined,
          providerModel: undefined,
          headersWaitMs: expect.any(Number),
          firstByteAfterHeadersMs: expect.any(Number),
          responseTiming: {
            edgeRequestId: "1234567890abcdef-FRA",
            responseClock: {
              sentAt: expect.stringMatching(/^\d{4}-\d{2}-\d{2}T/),
              receivedAt: expect.stringMatching(/^\d{4}-\d{2}-\d{2}T/),
              responseDate: "2025-01-01T12:00:00.000Z",
            },
            serverTiming: [
              { metric: "queue", duration: 103.5 },
              { metric: "inference", duration: 7 },
            ],
          },
          wirePrelude: {
            comments: 1,
            controlFrames: 1,
            firstEventAtMs: expect.any(Number),
            lastEventAtMs: expect.any(Number),
          },
          wireOutput: {
            first: { kind: "reasoning", receivedAtMs: expect.any(Number) },
            lastOutputAtMs: expect.any(Number),
            lastKind: "tool-input",
            events: 2,
            toolInputEvents: 1,
            toolInputTailAtMs: expect.any(Number),
            longestGap: {
              startingAtMs: expect.any(Number),
              ms: expect.any(Number),
              previousKind: "reasoning",
              nextKind: "tool-input",
              bodyReads: 2,
              bodyBytes: keepAlive.byteLength + toolInput.byteLength,
              comments: 1,
              controlFrames: 1,
            },
          },
        }],
        providerOutputChars: { text: 20, reasoning: 100, toolInput: 12_000 },
      }),
    }),
  );
  const snapshot = JSON.stringify(timing.snapshot());
  expect(snapshot).not.toContain("fixture-provider-request");
  expect(snapshot).not.toContain("providerOutputChars");
  expect(snapshot).not.toContain("wireOutput");
  expect(snapshot).not.toContain("wirePrelude");
  expect(snapshot).not.toContain("responseTiming");
  expect(JSON.stringify(warn.mock.calls)).not.toContain("private, fixture; label");
  expect(JSON.stringify(info.mock.calls)).not.toContain("private-fixture-header");
});

it("forwards OpenRouter wirePrelude and wireOutput through fetchWithReplacement including reasoning_details", async () => {
  let now = 0;
  const clock = spyOn(performance, "now").mockImplementation(() => now);
  try {
    const timing = new TurnTiming(now);
    timing.startStep(0);
    const enc = new TextEncoder();
    const comment = enc.encode(": OPENROUTER PROCESSING\n\n");
    const reasoningPart1 = enc.encode(
      `data: ${JSON.stringify({
        id: "gen-fixture-or",
        provider: "HostA",
        choices: [
          {
            index: 0,
            delta: {
              reasoning_details: [
                {
                  type: "reasoning.text",
                  text: "First check the input constraints, verify the available schema fields, compare the two candidate solutions for accuracy and edge cases, and confirm formatting.",
                },
              ],
            },
          },
        ],
      })}\n\n`,
    );
    const reasoningPart2 = enc.encode(
      `data: ${JSON.stringify({
        id: "gen-fixture-or",
        provider: "HostA",
        choices: [
          {
            index: 0,
            delta: {
              reasoning_details: [
                {
                  type: "reasoning.text",
                  text: " Then prepare a concise final response covering every requested detail without unnecessary filler or extraneous commentary.",
                },
              ],
            },
          },
        ],
      })}\n\n`,
    );
    const answer = enc.encode(
      'data: {"id":"gen-fixture-or","provider":"HostA","choices":[{"index":0,"delta":{"content":"Done."},"finish_reason":"stop"}]}\n\ndata: [DONE]\n\n',
    );
    let step = 0;
    const body = new ReadableStream<Uint8Array>(
      {
        pull(controller): void {
          if (step === 0) {
            now = 1_000;
            controller.enqueue(comment);
          } else if (step === 1) {
            now = 25_000;
            controller.enqueue(reasoningPart1);
          } else if (step === 2) {
            now = 25_000;
            controller.enqueue(reasoningPart2);
          } else if (step === 3) {
            now = 26_000;
            controller.enqueue(answer);
          } else {
            controller.close();
          }
          step++;
        },
      },
      { highWaterMark: 0 },
    );
    const fetcher = waitForProviderStream(
      fixtureFetch(async () => {
        now = 500;
        return new Response(body, {
          status: 200,
          headers: { ...sseHeaders, "x-request-id": "gen-fixture-or" },
        });
      }),
      timing,
    );
    const guarded = await fetchWithReplacement(
      input,
      { method: "POST" },
      { model: "moonshotai/kimi-k3", stream: true, messages: [] },
      {
        fetchImpl: fetcher,
        logger,
        serialize: (payload) => JSON.stringify(payload),
        replaceAfterRelease: true,
      },
    );
    const consumed = await withBufferedToolCalls(guarded, {
      provider: "OpenRouter",
      providerModel: "moonshotai/kimi-k3",
      logger,
    }).text();
    expect(consumed).toContain("Done.");
    timing.sdkStepEnded(0, 26_000, 26_000, {});
    const warn = mock<typeof logger.warn>(() => undefined);
    const info = mock<typeof logger.info>(() => undefined);
    timing.log(
      { ...logger, warn, info },
      ChatModelId.KIMI_K3,
      "openrouter",
      undefined,
    );
    expect(warn).toHaveBeenCalledWith(
      "[AI Stream] Slow upstream wait: openrouter",
      expect.objectContaining({
        slowTurnTiming: expect.objectContaining({
          providerAttempts: [
            expect.objectContaining({
              requestId: "gen-fixture-or",
              wirePrelude: {
                comments: 1,
                controlFrames: 0,
                firstEventAtMs: 1_000,
                lastEventAtMs: 1_000,
              },
              wireOutput: expect.objectContaining({
                first: { kind: "reasoning", receivedAtMs: 25_000 },
                lastKind: "text",
                events: 3,
              }),
            }),
          ],
        }),
      }),
    );
  } finally {
    clock.mockRestore();
  }
});

it.each(["billing-observer", "prompt-tool-parser"])(
  "keeps wire output evidence through the %s",
  async (wrapper) => {
    let now = 0;
    const clock = spyOn(performance, "now").mockImplementation(() => now);
    try {
      const timing = new TurnTiming(now);
      timing.startStep(0);
      const fetcher = waitForProviderStream(
        fixtureFetch(async () => {
          now = 30_000;
          return new Response(
            'data: {"choices":[{"index":0,"delta":{"content":"first"}}]}\n\n' +
            'data: {"choices":[{"index":0,"delta":{"content":"second"},"finish_reason":"stop"}]}\n\n' +
            'data: [DONE]\n\n',
            { headers: { ...sseHeaders, "x-request-id": "nano-fixture-wire-gap" } },
          );
        }),
        timing,
      );
      const response = await fetcher(input, { method: "POST", body: '{"stream":true}' });
      if (!response.body) {
        expect.unreachable("fixture response requires a body");
      }
      const wrapped = wrapper === "billing-observer"
        ? withBufferedToolCalls(
            new Response(observeNanoGptBodyEnd(response.body, undefined, () => undefined), {
              headers: response.headers,
            }),
            { provider: "NanoGPT", logger },
          )
        : await processStreamingResponseWithToolCalls(response, logger, "Uncensored AI");
      await wrapped.text();
      timing.sdkStepEnded(0, 30_000, 30_000, {});
      const warn = mock<typeof logger.warn>(() => undefined);
      timing.log({ ...logger, warn }, ChatModelId.GLM_5_3_UNCENSORED, "nano-gpt", undefined);
      expect(warn).toHaveBeenCalledWith(
        "[AI Stream] Slow upstream wait: nano-gpt",
        expect.objectContaining({
          slowTurnTiming: expect.objectContaining({
            providerAttempts: [expect.objectContaining({
              requestId: "nano-fixture-wire-gap",
              wireOutput: expect.objectContaining({
                first: expect.objectContaining({ kind: "text" }),
                events: 2,
              }),
            })],
          }),
        }),
      );
    } finally {
      clock.mockRestore();
    }
  },
);

it("retains the slow failed gateway attempt with server header and status even without a request id", async () => {
  let now = 0;
  const clock = spyOn(performance, "now").mockImplementation(() => now);
  try {
    const timing = new TurnTiming(now);
    timing.startStep(0);
    let callCount = 0;
    const fetcher = fixtureFetch(async () => {
      if (callCount++ === 0) {
        now = 120_264;
        return new Response("", {
          status: 502,
          statusText: "Bad Gateway",
          headers: { server: "Caddy" },
        });
      }
      now += 1_000;
      return new Response('data: {"choices":[{"index":0,"delta":{"content":"ok"},"finish_reason":"stop"}]}\n\ndata: [DONE]\n\n', {
        status: 200,
        headers: { ...sseHeaders, "x-request-id": "req_recovered" },
      });
    });
    const guarded = waitForProviderStream(fetcher, timing);
    const rejected = await guarded(input, {
      method: "POST",
      body: '{"stream":true}',
    });
    expect(await rejected.text()).toBe("");
    expect(rejected.ok).toBe(false);
    expect(rejected.status).toBe(502);
    expect(rejected.statusText).toBe("Bad Gateway");
    expect(rejected.headers.get("server")).toBe("Caddy");
    await (await guarded(input, { method: "POST", body: '{"stream":true}' })).text();

    const warn = mock<typeof logger.warn>(() => undefined);
    const info = mock<typeof logger.info>(() => undefined);
    timing.log({ ...logger, warn, info }, ChatModelId.QWEN4_UNCENSORED_TEE, "nano-gpt", undefined);
    expect(warn).toHaveBeenCalledWith(
      "[AI Stream] Slow upstream wait: nano-gpt",
      expect.objectContaining({
        slowPhase: "provider-response-headers",
        upstreamMs: 120_264,
        slowTurnTiming: expect.objectContaining({
          slowAttemptIndex: 0,
          providerAttempts: expect.arrayContaining([
            expect.objectContaining({
              index: 0,
              httpStatus: 502,
              responseTiming: {
                server: "Caddy",
                responseClock: {
                  sentAt: expect.any(String),
                  receivedAt: expect.any(String),
                  responseDate: null,
                },
              },
            }),
          ]),
        }),
      }),
    );
  } finally {
    clock.mockRestore();
  }
});

it.each(["reset", "stop-after-gap"])(
  "keeps upstream wait separate from a user stop: %s",
  async (ending) => {
    let now = 0;
    const clock = spyOn(performance, "now").mockImplementation(() => now);
    try {
      const timing = new TurnTiming(now);
      timing.startStep(0);
      const first = timing.startAttempt();
      now = 2_000;
      first?.headers(200);
      first?.observeRead(512, now, "chunk");
      first?.wireOutput("text");
      now = 5_000;
      first?.wirePrelude("comment");
      now = 8_000;
      first?.wireOutput("text");
      now = 10_000;
      first?.end("eof");
      expect(timing.snapshot().steps[0]?.attempts[0]).toMatchObject({
        firstOutputAtMs: 2_000,
        longestWireOutputGapMs: 6_000,
      });

      const abort = new AbortController();
      const reset = Object.assign(new Error("fixture reset"), {
        code: "ECONNRESET",
      });
      let bodyEnded = false;
      const fetcher = fixtureFetch(async () => {
        now += 1_000;
        return new Response(
          new ReadableStream<Uint8Array>({
            pull(controller) {
              if (bodyEnded) {
                controller.error(abort.signal.aborted ? abort.signal.reason : reset);
              } else {
                controller.enqueue(encoder.encode("data: fixture\n\n"));
              }
            },
          }, { highWaterMark: 0 }),
          { headers: sseHeaders },
        );
      });
      const response = await waitForProviderStream(fetcher, timing)(input, {
        method: "POST",
        body: '{"stream":true}',
        signal: abort.signal,
      });
      const body = response.body;
      if (!body) {
        return expect(body).not.toBeNull();
      }
      const reader = body.getReader();
      for (let index = 0; index < 36; index += 1) {
        now += ending === "stop-after-gap" && index === 1 ? 25_000 : 2_000;
        await reader.read();
        reportWireOutput(body, "text");
      }
      if (ending !== "reset") {
        abort.abort(new StreamAbortError(AbortReason.USER_CANCELLED));
      }
      bodyEnded = true;
      await expect(reader.read()).rejects.toBe(
        abort.signal.aborted ? abort.signal.reason : reset,
      );

      const warn = mock<typeof logger.warn>(() => undefined);
      timing.log({ ...logger, warn }, ChatModelId.UNCENSORED_LM_V1_2, ApiProvider.UNCENSORED_AI, undefined);
        expect(warn).toHaveBeenCalledWith(
          "[AI Stream] Slow upstream wait: uncensored-ai",
          expect.objectContaining({
            slowPhase: ending === "reset" ? "provider-stream" : "provider-output-gap",
            slowTurnTiming: expect.objectContaining({
              providerAttempts: expect.arrayContaining([expect.objectContaining({
                index: 1,
                transportFailure: expect.objectContaining(
                  ending === "reset"
                    ? { aborted: false, nativeErrorCode: "ECONNRESET" }
                    : { aborted: true, abortReason: AbortReason.USER_CANCELLED },
                ),
              })]),
            }),
          }),
        );
    } finally {
      clock.mockRestore();
    }
  },
);

it("names transport failure details when a slow request fails before headers", async () => {
  let now = 0;
  const clock = spyOn(performance, "now").mockImplementation(() => now);
  try {
    const timing = new TurnTiming(now);
    timing.startStep(0);
    const cause = Object.assign(new Error("private diagnostic detail"), {
      code: "ECONNRESET",
    });
    const error = new TypeError("fetch failed", { cause });
    const fetcher = fixtureFetch(() => {
      now = 27_900;
      return Promise.reject(error);
    });
    const attempt = waitForProviderStream(fetcher, timing);
    await expect(
      attempt("https://example.nano-gpt.com/v1/chat/completions", {
        method: "POST",
        body: '{"stream":true,"model":"fixture"}',
      }),
    ).rejects.toBe(error);
    timing.sdkStepEnded(0, 27_900, 27_900, {});
    const warn = mock<typeof logger.warn>(() => undefined);
    timing.log({ ...logger, warn }, ChatModelId.GLM_5_3_UNCENSORED, "nano-gpt", undefined);
    expect(warn).toHaveBeenCalledWith(
      "[AI Stream] Slow turn phase",
      expect.objectContaining({
        slowPhase: "provider-request-failed",
        slowTurnTiming: expect.objectContaining({
          providerAttempts: [{
            index: 0,
            requestId: undefined,
            apiProvider: "nano-gpt",
            providerModel: "fixture",
            headersWaitMs: undefined,
            firstByteAfterHeadersMs: undefined,
            transportFailure: {
              nativeErrorCode: null,
              nativeCauseCode: "ECONNRESET",
              nativeCauseName: "Error",
              aborted: false,
              apiProvider: "nano-gpt",
              providerModel: "fixture",
            },
          }],
        }),
      }),
    );
    expect(JSON.stringify(warn.mock.calls)).not.toContain("private diagnostic detail");
    expect(JSON.stringify(timing.snapshot())).not.toContain("ECONNRESET");
  } finally {
    clock.mockRestore();
  }
});

// Prod 2026-12-18 59qu: NanoGPT sent no headers for 47 s, then the user
// stopped. The wait was the provider's, so the row names the vendor.
it("keeps the typed cause of a slow request cancelled before headers and names the vendor", async () => {
  let now = 0;
  const clock = spyOn(performance, "now").mockImplementation(() => now);
  try {
    const timing = new TurnTiming(now);
    timing.startStep(0);
    const abort = new AbortController();
    const reason = new StreamAbortError(AbortReason.USER_CANCELLED, undefined, "cancel-request");
    const fetcher = fixtureFetch(() => {
      now = 23_353;
      abort.abort(reason);
      return Promise.reject(new DOMException("Aborted", "AbortError"));
    });
    const attempt = waitForProviderStream(fetcher, timing, ApiProvider.NANO_GPT);
    await expect(
      attempt(input, {
        method: "POST",
        body: '{"stream":true,"model":"fixture"}',
        signal: abort.signal,
      }),
    ).rejects.toMatchObject({ name: "AbortError" });
    timing.sdkStepEnded(0, now, now, {});
    const warn = mock<typeof logger.warn>(() => undefined);
    timing.log({ ...logger, warn }, ChatModelId.GLM_5_3_UNCENSORED, ApiProvider.NANO_GPT, undefined);
    expect(warn).toHaveBeenCalledWith(
      `[AI Stream] Slow upstream wait: ${ApiProvider.NANO_GPT}`,
      expect.objectContaining({
        slowPhase: "provider-request-failed",
        upstreamMs: 23_353,
        slowTurnTiming: expect.objectContaining({
          providerAttempts: [expect.objectContaining({
            transportFailure: expect.objectContaining({
              aborted: true,
              abortReason: AbortReason.USER_CANCELLED,
              cancelSource: "cancel-request",
            }),
          })],
        }),
      }),
    );
  } finally {
    clock.mockRestore();
  }
});

it("names an abort reason that is neither ours nor a timeout", async () => {
  // Prod 2026-12-17 59quY4SV2MZFrzMq: aborted after 23 s with no reason kept.
  let now = 0;
  const clock = spyOn(performance, "now").mockImplementation(() => now);
  try {
    const timing = new TurnTiming(now);
    timing.startStep(0);
    const abort = new AbortController();
    const fetcher = fixtureFetch(() => {
      now = 23_353;
      abort.abort();
      return Promise.reject(new DOMException("Aborted", "AbortError"));
    });
    const attempt = waitForProviderStream(fetcher, timing, ApiProvider.NANO_GPT);
    await expect(
      attempt(input, {
        method: "POST",
        body: '{"stream":true,"model":"fixture"}',
        signal: abort.signal,
      }),
    ).rejects.toMatchObject({ name: "AbortError" });
    timing.sdkStepEnded(0, now, now, {});
    const warn = mock<typeof logger.warn>(() => undefined);
    timing.log({ ...logger, warn }, ChatModelId.GLM_5_3_UNCENSORED, ApiProvider.NANO_GPT, undefined);
    expect(warn).toHaveBeenCalledWith(
      "[AI Stream] Slow turn phase",
      expect.objectContaining({
        slowTurnTiming: expect.objectContaining({
          providerAttempts: [expect.objectContaining({
            transportFailure: expect.objectContaining({
              aborted: true,
              abortReasonName: "DOMException:AbortError",
            }),
          })],
        }),
      }),
    );
  } finally {
    clock.mockRestore();
  }
});

it("attributes preparation after an SDK step to the pending step and isolates its provider attempts", () => {
  let now = 0;
  const clock = spyOn(performance, "now").mockImplementation(() => now);
  const timedLogger = createEndpointLogger(false, defaultLocale);
  const warn = spyOn(timedLogger, "warn").mockImplementation(() => undefined);
  try {
    const timing = new TurnTiming(now);
    timing.startStep(0);
    const firstAttempt = timing.startAttempt();
    now = 100;
    firstAttempt?.end("request-failed");
    timing.sdkStepEnded(0, 100, 100, {});
    expect(timing.startAttempt()).toBeUndefined();

    now = 200;
    const prepared = timing.stepPreparation(1, "prepareMs");
    const cortexRefresh = timing.stepPreparationPhase(1, "cortexRefresh");
    now = 30_200;
    cortexRefresh?.();
    prepared?.();
    const held = timing.stepPreparation(1, "creditHoldMs");
    now = 30_400;
    held?.();
    expect(timing.snapshot().unsentStepPreparation).toEqual({
      index: 1,
      prepareMs: 30_000,
      creditHoldMs: 200,
      preparationBreakdown: { cortexRefresh: 30_000 },
    });

    now = 30_500;
    timing.startStep(1);
    timing.startAttempt();
    const snapshot = timing.snapshot();
    expect(snapshot.unsentStepPreparation).toBeUndefined();
    expect(snapshot.steps[0]?.prepareMs).toBeUndefined();
    expect(snapshot.steps[0]?.attempts).toHaveLength(1);
    expect(snapshot.steps[1]).toMatchObject({
      prepareMs: 30_000,
      creditHoldMs: 200,
      preparationBreakdown: { cortexRefresh: 30_000 },
      betweenStepsMs: 30_400,
      betweenStepsUnattributedMs: 200,
      attempts: [{ sentAtMs: 30_500 }],
    });

    timing.log(
      timedLogger,
      ChatModelId.GLM_5_3_UNCENSORED,
      "openuncensored",
      undefined,
    );
    expect(warn).toHaveBeenCalledWith(
      "[AI Stream] Slow turn phase",
      expect.objectContaining({
        slowPhase: "step-preparation",
        slowTurnTiming: expect.objectContaining({ slowStepIndex: 1 }),
      }),
    );
  } finally {
    warn.mockRestore();
    clock.mockRestore();
  }
});

it("records a slow wrapped tool's outcome without retaining its input or result", () => {
  const warn = mock<typeof logger.warn>(() => undefined);
  const timing = new TurnTiming(performance.now());
  timing.startStep(0);
  timing.sdkStepEnded(
    0,
    35_000,
    100,
    { short: 100, slow: 34_900 },
    {
      toolCalls: [
        { toolCallId: "short", toolName: "rename-thread", input: {} },
        {
          toolCallId: "slow",
          toolName: "execute-tool",
          input: {
            input: {
              toolName: "fetch-url-content",
              input: { url: "private input" },
            },
          },
        },
      ],
      content: [
        {
          type: "tool-result",
          toolCallId: "short",
          toolName: "rename-thread",
          input: {},
          output: { success: true },
        },
        {
          type: "tool-result",
          toolCallId: "slow",
          toolName: "execute-tool",
          input: {},
          output: {
            success: false,
            message: "private result",
            errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
          },
        },
      ],
    },
  );

  const snapshot = timing.snapshot();
  expect(snapshot.steps[0]).toMatchObject({
    longestToolMs: 34_900,
    longestToolName: "execute-tool",
    longestToolTarget: "fetch-url-content",
    longestToolOutcome: "endpoint-error",
    longestToolErrorKey: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR.errorKey,
  });
  expect(JSON.stringify(snapshot)).not.toContain("private input");
  expect(JSON.stringify(snapshot)).not.toContain("private result");

  const slowMessageId = "fixture-message-id";
  timing.recordToolMessage("short", "unrelated-fixture-message-id");
  timing.recordToolMessage("slow", slowMessageId);
  const report = (): void => {
    timing.log(
      { ...logger, warn },
      ChatModelId.GLM_5_3_FLASH_UNCENSORED,
      "openuncensored",
      undefined,
    );
  };
  report();
  expect(warn).toHaveBeenLastCalledWith(
    "[AI Stream] Slow turn phase",
    expect.objectContaining({
      slowPhase: "tool-execution",
      slowTurnTiming: expect.objectContaining({
        toolMessageTag: createHash("sha256")
          .update(slowMessageId)
          .digest("base64url")
          .slice(0, 12),
      }),
    }),
  );
  expect(JSON.stringify(warn.mock.calls)).not.toContain(slowMessageId);

  timing.recordToolMessage("slow", "duplicate-fixture-message-id");
  report();
  expect(warn).toHaveBeenLastCalledWith(
    "[AI Stream] Slow turn phase",
    expect.objectContaining({
      slowTurnTiming: expect.objectContaining({ toolMessageTag: undefined }),
    }),
  );
});

it.each([200, 403])(
  "attributes the successful Fetch URL attempt without saving the page (HTTP %s)",
  (statusCode) => {
    const warn = mock<typeof logger.warn>(() => undefined);
    const timing = new TurnTiming(performance.now());
    const content = "private page text";
    timing.startStep(0);
    timing.sdkStepEnded(0, 25_700, 100, { slow: 25_600 }, {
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
            result: {
              statusCode,
              timeElapsed: 24_900,
              fetchedUrl: "private URL",
              content,
            },
          },
        },
      ],
    });

    timing.log(
      { ...logger, warn },
      ChatModelId.GLM_5_3_UNCENSORED,
      "openuncensored",
      undefined,
    );

    expect(timing.snapshot().steps[0]?.longestToolFetchUrl).toEqual(
      statusCode === 200
        ? { successfulAttemptMs: 24_900, returnedContentChars: content.length }
        : undefined,
    );
    expect(warn).toHaveBeenLastCalledWith(
      "[AI Stream] Slow turn phase",
      expect.objectContaining({
        slowPhase: "tool-execution",
        slowTurnTiming: expect.objectContaining({
          slowPhaseMs: 25_600,
          toolMessageTag: undefined,
        }),
      }),
    );
    const logged = JSON.stringify(warn.mock.calls);
    expect(logged).not.toContain(content);
    expect(logged).not.toContain("private URL");
  },
);

it.each([29_169, 36_000])("uses measured Qwen first-byte p99 at %d ms", (firstByteMs) => {
  let now = 0;
  const clock = spyOn(performance, "now").mockImplementation(() => now);
  const warn = mock<typeof logger.warn>(() => undefined);
  const info = mock<typeof logger.info>(() => undefined);
  try {
    const timing = new TurnTiming(0);
    timing.startStep(0);
    const attempt = timing.startAttempt();
    now = firstByteMs;
    attempt?.headers(200);
    attempt?.observeRead(32, now, "chunk");
    attempt?.end("eof");
    timing.log(
      { ...logger, warn, info },
      ChatModelId.QWEN_3_8_27B_UNCENSORED,
      "openuncensored",
      undefined,
    );
    // Sent to first byte is all provider time: counted, never our warning.
    expect(warn).not.toHaveBeenCalledWith(
      "[AI Stream] Slow turn phase",
      expect.anything(),
    );
    if (firstByteMs < 34_758) {
      expect(warn).not.toHaveBeenCalledWith(
        expect.stringMatching(/^\[AI Stream\] Slow upstream wait: /),
        expect.anything(),
      );
    } else {
      expect(warn).toHaveBeenCalledWith(
        expect.stringMatching(/^\[AI Stream\] Slow upstream wait: /),
        expect.objectContaining({
          upstreamMs: firstByteMs,
          model: ChatModelId.QWEN_3_8_27B_UNCENSORED,
          provider: "openuncensored",
          slowPhase: "provider-first-byte",
          slowTurnTiming: expect.objectContaining({
            slowPhaseMs: firstByteMs,
            slowPhaseThresholdMs: 34_758,
          }),
        }),
      );
    }
  } finally {
    clock.mockRestore();
  }
});

it.each(["chunk", "eof"] satisfies ("chunk" | "eof")[])(
  "reports whether a slow provider body read waited for a chunk or EOF (%s)",
  (result) => {
    const warn = mock<typeof logger.warn>(() => undefined);
    const info = mock<typeof logger.info>(() => undefined);
    let now = 0;
    const clock = spyOn(performance, "now").mockImplementation(() => now);
    try {
      const timing = new TurnTiming(now);
      timing.startStep(0);
      const attempt = timing.startAttempt();
      now = 200;
      attempt?.headers(200);
      now = 2_000;
      attempt?.observeRead(32, 200, "chunk");
      now = 129_730;
      attempt?.observeRead(result === "chunk" ? 32 : 0, 7_000, result);
      if (result === "chunk") {
        now += 1;
        attempt?.observeRead(0, 129_730, "eof");
      }
      attempt?.end("eof");
      now = 130_000;
      timing.sdkStepEnded(0, now, now, {}, {
        toolCalls: [],
        content: [],
        providerCompletion: {
          finishReason: "length",
          outputTokens: 2_000,
          reasoningTokens: 2_000,
          hasText: false,
          firstOutputMs: 5_000,
          longestOutputGapMs: 3_000,
        },
      });
      timing.log(
        { ...logger, warn, info },
        ChatModelId.GLM_5_3_UNCENSORED,
        "openuncensored",
        undefined,
      );
      expect(warn).toHaveBeenCalledWith(
        expect.stringMatching(/^\[AI Stream\] Slow upstream wait: /),
        expect.objectContaining({
          slowPhase: "provider-body-read",
          slowTurnTiming: expect.objectContaining({
            slowPhaseMs: 122_730,
            slowAttemptIndex: 0,
            timing: expect.objectContaining({
              steps: [
                expect.objectContaining({
                  attempts: [
                    expect.objectContaining({
                      firstByteAtMs: 2_000,
                      lastByteAtMs: result === "chunk" ? 129_730 : 2_000,
                      bodyReadWaitMs: result === "chunk" ? 124_531 : 124_530,
                      longestBodyReadStartedAtMs: 7_000,
                      longestBodyReadResult: result,
                    }),
                  ],
                  providerCompletion: {
                    finishReason: "length",
                    outputTokens: 2_000,
                    reasoningTokens: 2_000,
                    hasText: false,
                    firstOutputMs: 5_000,
                    longestOutputGapMs: 3_000,
                  },
                }),
              ],
            }),
          }),
        }),
      );
    } finally {
      clock.mockRestore();
    }
  },
);

it("lets Stop release a request still waiting for its first response", async () => {
  const started = Promise.withResolvers<void>();
  const fetcher = fixtureFetch((init) => {
    const pending = Promise.withResolvers<Response>();
    init?.signal?.addEventListener(
      "abort",
      () => pending.reject(init.signal?.reason),
      { once: true },
    );
    started.resolve();
    return pending.promise;
  });
  const abort = new AbortController();
  const result = streamText({
    model: createOpenUncensored(logger, waitForProviderStream(fetcher)).chat("fixture"),
    prompt: "fixture",
    abortSignal: abort.signal,
  });
  const consume = (async (): Promise<string[]> => {
    const parts: string[] = [];
    for await (const part of result.fullStream) {
      parts.push(part.type);
    }
    return parts;
  })();

  await started.promise;
  abort.abort(new DOMException("Stopped", "AbortError"));
  expect(await consume).toContain("abort");
  expect(fetcher).toHaveBeenCalledTimes(1);
});

it("preserves the transport settings of catalog and non-streaming requests", async () => {
  const fetcher = fixtureFetch(async () => new Response());
  const guarded = waitForProviderStream(fetcher);
  await guarded(input);
  const nonStreaming = { method: "POST", body: '{"stream":false}' };
  await guarded(input, nonStreaming);

  expect(fetcher.mock.calls).toEqual([
    [input, undefined],
    [input, nonStreaming],
  ]);
});

it("waits for a silent non-streaming API completion and keeps the catalog deadline", async () => {
  const fetcher = fixtureFetch(async () => new Response());
  const abort = new AbortController();
  const guarded = waitForProviderResponse(fetcher);
  await guarded(input);
  const nonStreaming = {
    method: "POST",
    body: '{"stream":false}',
    signal: abort.signal,
  };
  await guarded(input, nonStreaming);
  await guarded(input, { method: "POST", body: '{"stream":true}' });

  expect(fetcher.mock.calls).toEqual([
    [input, undefined],
    [input, { ...nonStreaming, timeout: false }],
    [input, { method: "POST", body: '{"stream":true}', timeout: false }],
  ]);
});

it("settles a silent media bridge when the run stops while fetch is still waiting for headers", async () => {
  const upstream = Promise.withResolvers<Response>();
  const abort = new AbortController();
  const progress = mock((_phase: string) => undefined);
  const guarded = waitForProviderResponse(fixtureFetch(() => upstream.promise), {
    route: "openrouter:qwen/qwen3.8-flash",
    progress,
  });
  const request = guarded(input, {
    method: "POST",
    body: '{"stream":false}',
    signal: abort.signal,
  });
  const reason = new Error("owner stopped run");
  abort.abort(reason);
  await expect(request).rejects.toBe(reason);
  expect(progress.mock.calls).toEqual([["provider-headers:openrouter:qwen/qwen3.8-flash"]]);

  const cancelled = mock(() => undefined);
  upstream.resolve(new Response(new ReadableStream({ cancel: cancelled })));
  await upstream.promise;
  expect(cancelled).toHaveBeenCalledTimes(1);
});

it.each(["stop", "socket reset"])("releases a stalled media response reader on %s", async (event) => {
  const abort = new AbortController();
  const reason = new Error(event);
  const readerWaiting = Promise.withResolvers<void>();
  const cancel = mock(() => new Promise<void>(() => undefined));
  let upstreamController: ReadableStreamDefaultController<Uint8Array> | undefined;
  const upstream = new ReadableStream<Uint8Array>({
    start(controller) { upstreamController = controller; },
    pull() { readerWaiting.resolve(); },
    cancel,
  });
  const guarded = waitForProviderResponse(
    fixtureFetch(async () => new Response(upstream, { headers: { "x-request-id": "fixture-id" } })),
    { route: "openrouter:qwen/qwen3.8-flash" },
  );
  const response = await guarded(input, { method: "POST", body: "{}", signal: abort.signal });
  const read = response.text();
  await readerWaiting.promise;
  if (event === "stop") {
    abort.abort(reason);
  } else {
    upstreamController?.error(reason);
  }
  await expect(read).rejects.toBe(reason);
  expect(upstream.locked).toBe(false);
  expect(cancel).toHaveBeenCalledTimes(event === "stop" ? 1 : 0);
});

it("leaves a split tool call pending across a quiet period and executes it once at finish", async () => {
  const wire = new TransformStream<Uint8Array, Uint8Array>();
  const writer = wire.writable.getWriter();
  const fetcher = fixtureFetch(async () => new Response(wire.readable, { headers: sseHeaders }));
  const execute = mock(async ({ body }: { body: string }) => body.length);
  const result = streamText({
    model: createOpenUncensored(logger, waitForProviderStream(fetcher)).chat("fixture"),
    prompt: "fixture",
    tools: { write: tool({ inputSchema: z.object({ body: z.string() }), execute }) },
  });
  const consume = result.consumeStream();
  try {
    await writer.write(encoder.encode(": provider heartbeat\n\n"));
    await writer.write(toolArgs('{"body":"'));
    expect(execute).not.toHaveBeenCalled();

    const longBody = "x".repeat(90_000);
    await writer.write(toolArgs(`${longBody}"}`));
    await writer.write(encoder.encode(
      'data: {"choices":[{"index":0,"delta":{},"finish_reason":"tool_calls"}],"usage":{"prompt_tokens":12,"completion_tokens":9}}\n\ndata: [DONE]\n\n',
    ));
  } finally {
    await writer.close();
    await consume;
  }

  expect(fetcher).toHaveBeenCalledTimes(1);
  expect(await result.finishReason).toBe("tool-calls");
  expect(execute).toHaveBeenCalledTimes(1);
  expect((await result.toolResults)[0]?.output).toBe(90_000);
});

it.each(["close", "reset", "upstream error"])(
  "ends a partial response on %s and leaves the unfinished tool unexecuted",
  async (ending) => {
    const wire = new TransformStream<Uint8Array, Uint8Array>();
    const writer = wire.writable.getWriter();
    const fetcher = fixtureFetch(async () => new Response(wire.readable, { headers: sseHeaders }));
    const execute = mock(async () => "unexpected write");
    const result = streamText({
      model: createOpenUncensored(logger, waitForProviderStream(fetcher)).chat("fixture"),
      prompt: "fixture",
      maxRetries: 0,
      tools: { write: tool({ inputSchema: z.object({ body: z.string() }), execute }) },
    });
    let text = "";
    let sawError = false;
    const consume = (async (): Promise<void> => {
      try {
        for await (const part of result.fullStream) {
          if (part.type === "text-delta") {
            text += part.text;
          } else if (part.type === "error") {
            sawError = true;
          }
        }
      } catch {
        sawError = true;
      }
    })();
    await writer.write(encoder.encode(
      'data: {"choices":[{"index":0,"delta":{"content":"partial answer"}}]}\n\n',
    ));
    // Even valid JSON must wait for the real completion boundary.
    await writer.write(toolArgs('{"body":"complete JSON"}'));
    if (ending === "reset") {
      await writer.abort(new TypeError("Socket reset"));
    } else {
      if (ending === "upstream error") {
        await writer.write(encoder.encode(
          'data: {"error":{"message":"upstream closed the connection"}}\n\ndata: [DONE]\n\n',
        ));
      }
      await writer.close();
    }
    await consume;
    expect(text).toBe("partial answer");
    expect(sawError).toBe(true);
    expect(execute).not.toHaveBeenCalled();
    expect(fetcher).toHaveBeenCalledTimes(1);
  },
);

it.each([
  ["structured", ChatModelId.GLM_5_3_FLASH_UNCENSORED, "glm-5.3-flash-uncensored"],
  ["sdk", ChatModelId.GLM_5_3_FLASH_UNCENSORED, "glm-5.3-flash-uncensored"],
  ["stopped", ChatModelId.GLM_5_3_FLASH_UNCENSORED, "glm-5.3-flash-uncensored"],
  ["upstream failure", ChatModelId.GLM_5_3_FLASH_UNCENSORED, "glm-5.3-flash-uncensored"],
  // Not only GLM: MiniMax, MiMo and Kimi share the OpenAI tool-result wire.
  ["structured", ChatModelId.MIMO_V2_6_FLASH_ABLITERATED, "xiaomi/mimo-v2.6-flash-abliterated"],
  ["sdk", ChatModelId.KIMI_K3, "moonshotai/kimi-k3"],
] as const)(
  "requires a successful follow-up with the exact validation tool result (%s, %s)",
  async (scenario, model, providerModel) => {
    const message = "Tool needs a body.";
    const validationError = {
      success: false,
      message,
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    };
    const first = new TextDecoder().decode(toolArgs(scenario === "sdk" ? "{}" : '{"body":"fixture"}')) +
      'data: {"choices":[{"index":0,"delta":{},"finish_reason":"tool_calls"}]}\n\ndata: [DONE]\n\n';
    const followup =
      'data: {"choices":[{"index":0,"delta":{"content":"I will supply a body."},"finish_reason":"stop"}]}\n\ndata: [DONE]\n\n';
    let attempts = 0;
    const fetcher = fixtureFetch(async () => {
      if (attempts++ === 0) {
        return new Response(first, { headers: sseHeaders });
      }
      return scenario === "upstream failure"
        ? new Response("Unavailable", { status: 503 })
        : new Response(followup, { headers: sseHeaders });
    });
    const timing = new TurnTiming(performance.now());
    const report = mock<ToolValidationReport>(() => undefined);
    const wrongCall = mock<ToolValidationReport>(() => undefined);
    const wrongResult = mock<ToolValidationReport>(() => undefined);
    const execute = mock(async () => validationError);
    const result = streamText({
      model: createOpenUncensored(logger, waitForProviderStream(fetcher, timing)).chat(providerModel),
      prompt: "fixture",
      tools: { write: tool({ inputSchema: z.object({ body: z.string() }), execute }) },
      maxRetries: 0,
      stopWhen: stepCountIs(scenario === "stopped" ? 1 : 2),
      onStepStart: ({ stepNumber }) => timing.startStep(stepNumber),
      onStepEnd: (step) => {
        timing.sdkStepEnded(step.stepNumber, 10, 10, {}, {
          toolCalls: step.toolCalls,
          content: step.content,
          providerCompletion: { finishReason: step.finishReason, hasText: Boolean(step.text) },
        });
      },
      onError: () => undefined,
    });
    await result.consumeStream();
    const [firstStep] = await result.steps;
    const call = firstStep?.toolCalls[0];
    expect(call?.toolCallId).toBe("call-fixture");
    const kind = scenario === "sdk" ? "sdk" : "result";
    const correction = scenario === "sdk" ? getErrorMessage(call?.error) : message;
    timing.reportToolValidation(toolValidationReceipt("call-fixture", kind, correction), report);
    timing.reportToolValidation(toolValidationReceipt("another-call", kind, correction), wrongCall);
    timing.reportToolValidation(toolValidationReceipt("call-fixture", kind, "Different error"), wrongResult);
    expect(report).not.toHaveBeenCalled();
    timing.log({ ...logger, info: mock(() => undefined) }, model, "openuncensored", undefined);
    expect(attempts).toBe(scenario === "stopped" ? 1 : 2);
    expect(execute).toHaveBeenCalledTimes(scenario === "sdk" ? 0 : 1);
    expect(report).toHaveBeenCalledTimes(1);
    // A stopped turn sent nothing after the rejection; an upstream failure
    // sent the error but got no successful answer.
    const requests = {
      laterProviderRequests: scenario === "stopped" ? 0 : 1,
      laterSuccessfulRequests:
        scenario === "stopped" || scenario === "upstream failure" ? 0 : 1,
      laterRequestsCarryingValidation: scenario === "stopped" ? 0 : 1,
    };
    expect(report).toHaveBeenCalledWith(scenario === "structured" || scenario === "sdk", {
      ...requests,
      laterSuccessfulRequestsCarryingReceipt:
        scenario === "stopped" || scenario === "upstream failure" ? 0 : 1,
    });
    // Another call's or another error's receipt rode no request.
    const notCarried = { ...requests, laterSuccessfulRequestsCarryingReceipt: 0 };
    expect(wrongCall).toHaveBeenCalledWith(false, notCarried);
    expect(wrongResult).toHaveBeenCalledWith(false, notCarried);
  },
);

it("records the OpenRouter servingHost on slow provider attempts through buffered SSE streams", async () => {
  let now = 0;
  const clock = spyOn(performance, "now").mockImplementation(() => now);
  try {
    const timing = new TurnTiming(now);
    timing.startStep(0);
    const wrappedFetch = waitForProviderStream(
      Object.assign(
        async () => {
          now = 1_000;
          let chunkIndex = 0;
          return new Response(
            new ReadableStream<Uint8Array>({
              pull(controller): void {
                const enc = new TextEncoder();
                if (chunkIndex === 0) {
                  chunkIndex++;
                  controller.enqueue(
                    enc.encode(
                      `data: ${JSON.stringify({
                        id: "gen-fixture-host",
                        provider: "Inferact",
                        choices: [{ index: 0, delta: { content: "Hi" }, finish_reason: null }],
                      })}\n\n`,
                    ),
                  );
                  return;
                }
                if (chunkIndex === 1) {
                  chunkIndex++;
                  now = 26_000;
                  controller.enqueue(
                    enc.encode(
                      `data: ${JSON.stringify({
                        id: "gen-fixture-host",
                        provider: "Inferact",
                        choices: [{ index: 0, delta: { content: "!" }, finish_reason: "stop" }],
                      })}\n\ndata: [DONE]\n\n`,
                    ),
                  );
                  return;
                }
                controller.close();
              },
            }),
            {
              status: 200,
              headers: {
                "content-type": "text/event-stream",
                "x-request-id": "gen-fixture-host",
              },
            },
          );
        },
        { preconnect: fetch.preconnect },
      ),
      timing,
    );
    const raw = await wrappedFetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      body: JSON.stringify({ model: "minimax/minimax-m3.1-flash", stream: true }),
    });
    const buffered = withBufferedToolCalls(raw, {
      provider: "OpenRouter",
      providerModel: "minimax/minimax-m3.1-flash",
      logger,
    });
    await buffered.text();
    timing.sdkStepEnded(0, 26_000, 26_000, {}, {
      toolCalls: [],
      content: [],
      providerCompletion: {
        finishReason: "stop",
        outputTokens: 5,
        firstOutputMs: 1_000,
        longestOutputGapMs: 25_000,
        hasText: true,
      },
    });
    const warn = mock<typeof logger.warn>(() => undefined);
    timing.log(
      { ...logger, warn, info: mock<typeof logger.info>(() => undefined) },
      ChatModelId.MINIMAX_M3_1_FLASH,
      "openrouter",
      undefined,
    );
    expect(warn).toHaveBeenCalledWith(
      "[AI Stream] Slow upstream wait: openrouter",
      expect.objectContaining({
        slowTurnTiming: expect.objectContaining({
          providerAttempts: [
            expect.objectContaining({
              requestId: "gen-fixture-host",
              servingHost: "Inferact",
            }),
          ],
        }),
      }),
    );
  } finally {
    clock.mockRestore();
  }
});

it("waitForProviderStream reuses the decoded body only for the same wire request", async () => {
  const parseSpy = spyOn(JSON, "parse");
  try {
    const timing = new TurnTiming(performance.now());
    const seenTimeout: Array<number | boolean | undefined> = [];
    const wrappedFetch = waitForProviderStream(
      Object.assign(
        async (
          _url: RequestInfo | URL,
          init?: BunFetchRequestInit,
        ): Promise<Response> => {
          seenTimeout.push(init?.timeout);
          return new Response(
            "data: {\"choices\":[{\"delta\":{\"content\":\"ok\"}}]}\n\ndata: [DONE]\n\n",
            { status: 200, headers: sseHeaders },
          );
        },
        { preconnect: fetch.preconnect },
      ),
      timing,
      ApiProvider.OPENROUTER,
    );
    const parsedBody = {
      model: "fixture/model",
      stream: true,
      messages: [{ role: "user", content: "hello" }],
    };
    const init = bindProviderRequestBody(
      { method: "POST" },
      JSON.stringify(parsedBody),
      parsedBody,
    );
    parseSpy.mockClear();
    const response = await wrappedFetch(input, init);
    expect(parseSpy).not.toHaveBeenCalled();
    expect(seenTimeout).toEqual([false]);
    await response.text();
    const rewritten = await wrappedFetch(input, {
      ...init,
      body: JSON.stringify({ ...parsedBody, stream: false }),
    });
    expect(seenTimeout).toEqual([false, undefined]);
    await rewritten.text();
  } finally {
    parseSpy.mockRestore();
  }
});

it("counts the pictures of a chat request without reading their content", async () => {
  const { countRequestImages } = await import("./stream-transport");
  expect(countRequestImages(undefined)).toBe(0);
  expect(
    countRequestImages({
      messages: [
        { role: "system", content: "plain text" },
        {
          role: "user",
          content: [
            { type: "text", text: "look" },
            { type: "image_url", image_url: { url: "data:image/jpeg;base64,AAAA" } },
            { type: "image_url", image_url: { url: "https://example.test/a.png" } },
          ],
        },
      ],
    }),
  ).toBe(2);
});
