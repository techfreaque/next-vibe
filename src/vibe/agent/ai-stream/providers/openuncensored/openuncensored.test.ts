/**
 * OpenUncensored chat provider: the request goes to api.openuncensored.com
 * with the "cheapest" routing strategy. Non-streaming uses the provider's
 * reported cost. Streaming uses the final usage and serving host's tariff.
 */

import { generateText, streamText, tool } from "ai";
import { describe, expect, it, jest, mock, spyOn } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import { z } from "zod";

import { OPENUNCENSORED_BASE_URL } from "../../../models/model-prices/providers/openuncensored";
import {
  ApiProvider,
  listedCostToCredits,
  upstreamCostToCredits,
} from "../../../models/models";
import { ChatModelId, chatModelOptionsPool } from "../../models";
import {
  readStepUpstreamCost,
  TokenAccumulator,
} from "../../repository/billing/token-accumulator";
import { isJsonRecord } from "../openrouter/routing";
import {
  createOpenUncensored,
  OU_KEYCHECK_THROTTLE_ATTEMPTS,
  takeOpenUncensoredCharge,
} from "./openuncensored";
import { clearRouteStalls, isRouteStalled } from "../routing/route-stall-breaker";
import { settlePendingProviderReceipt } from "../wire/provider-failure-receipt";
import { RESPONSE_SHAPE_METADATA_KEY } from "../wire/streaming-tool-call-processor";
import { takeToolCallWireEvidence } from "../wire/tool-call-delta-buffer";
import { readOpenUncensoredCostUsd } from "../wire/upstream-cost";

const logger = createEndpointLogger(false, defaultLocale);

interface SeenRequest {
  url: string;
  headers: Headers;
  body: BodyInit | null | undefined;
}

function fakeFetch(
  seen: SeenRequest[],
  respond: (request: SeenRequest) => Response | Promise<Response>,
): typeof globalThis.fetch {
  const handler = (
    input: RequestInfo | URL,
    init?: RequestInit,
  ): Promise<Response> => {
    const request = {
      url: String(input),
      headers: new Headers(init?.headers),
      body: init?.body,
    };
    seen.push(request);
    return Promise.resolve(respond(request));
  };
  return Object.assign(handler, { preconnect: fetch.preconnect });
}

const USAGE = { prompt_tokens: 12, completion_tokens: 3, total_tokens: 15 };
const BILLING_ROUTE = chatModelOptionsPool.find(
  (option) =>
    option.id === ChatModelId.GLM_5_3_UNCENSORED &&
    option.apiProvider === ApiProvider.OPENUNCENSORED,
);

it("pins the cheapest eligible host when taking over a prepared request", async () => {
  if (!BILLING_ROUTE) {
    expect.unreachable("OpenUncensored must have a listed route");
  }
  const model = BILLING_ROUTE.providerModel;
  const seen: SeenRequest[] = [];
  const provider = createOpenUncensored(logger, fakeFetch(seen, ({ url }) =>
    url.includes("/models/")
      ? Response.json({
          id: model,
          providers: [
            {
              name: "cheaper-input",
              status: "online",
              supports_tools: true,
              pricing: { input_per_mtok: 0.1, output_per_mtok: 5, cache_read_per_mtok: 0.01 },
            },
            {
              name: "cheaper-output",
              status: "online",
              supports_tools: true,
              pricing: { input_per_mtok: 0.4, output_per_mtok: 0.5, cache_read_per_mtok: 0.01 },
            },
          ],
        })
      : Response.json({ choices: [] }),
  ), undefined, BILLING_ROUTE);

  await provider.chatCompletionRequest(model, JSON.stringify({
    model,
    messages: [{ role: "user", content: "small request" }],
    max_tokens: 1_000,
  }), undefined);

  const request = seen.find(({ url }) => url.endsWith("/chat/completions"));
  expect(typeof request?.body === "string" && JSON.parse(request.body)).toMatchObject({
    model,
    routing: { only: ["cheaper-output"], allow_fallbacks: false },
  });
});

it.each([
  ["req_cutoff_fixture", "req_cutoff_fixture"],
  ["invalid request id", null],
])("attaches a bounded request ID before a cancelled stream can finish", async (header, expected) => {
  const abort = new AbortController();
  const encoder = new TextEncoder();
  const provider = createOpenUncensored(
    logger,
    fakeFetch([], () => new Response(new ReadableStream<Uint8Array>({
      start(controller): void {
        controller.enqueue(encoder.encode('data: {"choices":[{"index":0,"delta":{"content":"partial"}}]}\n\n'));
        abort.signal.addEventListener("abort", () => controller.close(), { once: true });
      },
    }), {
      headers: { "content-type": "text/event-stream", "x-request-id": header ?? "" },
    })),
  );
  const result = streamText({ model: provider.chat("glm-fixture"), prompt: "fixture", abortSignal: abort.signal });
  let opened = false;
  let finishedStep = false;
  for await (const part of result.fullStream) {
    if (part.type === "text-start") {
      opened = true;
      expect(part.providerMetadata?.[ApiProvider.OPENUNCENSORED]?.["requestId"]).toBe(expected);
      abort.abort();
    } else if (part.type === "finish-step") {
      finishedStep = true;
    }
  }
  expect(opened).toBe(true);
  expect(finishedStep).toBe(false);
});

describe("readOpenUncensoredCostUsd", () => {
  it("reads ou.cost_usd, ignores missing or zero costs", () => {
    expect(readOpenUncensoredCostUsd({ ou: { cost_usd: 0.000021 } })).toBe(
      0.000021,
    );
    expect(readOpenUncensoredCostUsd({ ou: { cost_usd: 0 } })).toBeNull();
    expect(readOpenUncensoredCostUsd({ usage: { cost: 0 } })).toBe(0);
    expect(
      readOpenUncensoredCostUsd({
        usage: { cost: 0.000011 },
        ou: { cost_usd: 0.000021 },
      }),
    ).toBe(0.000011);
    expect(
      readOpenUncensoredCostUsd({
        usage: { cost: -1 },
        ou: { cost_usd: 0.000021 },
      }),
    ).toBe(0.000021);
    expect(readOpenUncensoredCostUsd({ ou: { model: "x" } })).toBeNull();
    expect(readOpenUncensoredCostUsd({ usage: USAGE })).toBeNull();
    expect(readOpenUncensoredCostUsd("nope")).toBeNull();
  });
});

describe("OpenUncensored chat model", () => {
  it("reports the wire budget and output shape for a length finish with no output", async () => {
    const seen: SeenRequest[] = [];
    const provider = createOpenUncensored(
      logger,
      fakeFetch(seen, () => {
        const chunks = [
          { choices: [{ index: 0, delta: {}, finish_reason: "length" }] },
          {
            id: "chatcmpl-length-fixture",
            choices: [],
            usage: { prompt_tokens: 18476, completion_tokens: 8030 },
            ou: {
              request_id: "req-length-fixture",
              cost_usd: 0.02,
              usage_estimated: true,
            },
          },
        ];
        return new Response(
          chunks.map((chunk) => `data: ${JSON.stringify(chunk)}\n\n`).join("") +
            "data: [DONE]\n\n",
          {
            headers: {
              "content-type": "text/event-stream",
              "x-ou-provider": "fixture-host",
            },
          },
        );
      }),
    );
    const result = streamText({
      model: provider.chat("glm-fixture"),
      prompt: "Give an answer.",
      maxOutputTokens: 131072,
    });

    expect(await result.text).toBe("");
    expect(await result.finishReason).toBe("length");
    const metadata = await result.providerMetadata;
    expect(metadata?.[RESPONSE_SHAPE_METADATA_KEY]).toEqual({
      requestId: "req-length-fixture",
      responseId: "chatcmpl-length-fixture",
      servingHost: "fixture-host",
      requestedMaxOutputTokens: 131072,
      reportedOutputTokens: 8030,
      usageEstimated: true,
      wireFinishReason: "length",
      wireContentBytes: 0,
      wireReasoningBytes: 0,
      wireToolOutput: false,
      sdkOutputChars: 0,
    });
  });

  it("holds the route after one 402 insufficient_quota answer", async () => {
    clearRouteStalls();
    const seen: SeenRequest[] = [];
    const quotaLogger = createEndpointLogger(false, defaultLocale);
    spyOn(quotaLogger, "error").mockImplementation(() => {
      // The 402 stays logged; keep the fixture quiet.
    });
    const route = {
      apiProvider: ApiProvider.OPENUNCENSORED,
      providerModel: "quota-fixture",
    };
    try {
      const provider = createOpenUncensored(
        quotaLogger,
        fakeFetch(seen, () =>
          Response.json(
            {
              error: {
                message: "Your OpenUncensored credits are used up.",
                type: "insufficient_quota",
                param: null,
                code: "insufficient_quota",
              },
            },
            { status: 402 },
          ),
        ),
      );
      await expect(
        generateText({
          model: provider.chat("quota-fixture"),
          prompt: "fixture",
        }),
      ).rejects.toThrow();
      expect(isRouteStalled(route)).toBe(true);
    } finally {
      clearRouteStalls();
    }
  });

  it("holds the route for new turns when the key-check throttle exhausts every retry", async () => {
    clearRouteStalls();
    const seen: SeenRequest[] = [];
    const throttleLogger = createEndpointLogger(false, defaultLocale);
    spyOn(throttleLogger, "error").mockImplementation(() => {
      // The per-attempt 429 stays logged; keep the fixture quiet.
    });
    const route = {
      apiProvider: ApiProvider.OPENUNCENSORED,
      providerModel: "keycheck-fixture",
    };
    try {
      const provider = createOpenUncensored(
        throttleLogger,
        fakeFetch(seen, () =>
          Response.json(
            {
              error: {
                message:
                  "Too many requests with unrecognised API keys right now. Retry shortly.",
                type: "rate_limit_error",
                param: null,
                code: "rate_limit_exceeded",
              },
            },
            { status: 429, headers: { "retry-after-ms": "1" } },
          ),
        ),
      );
      await expect(
        generateText({
          model: provider.chat("keycheck-fixture"),
          prompt: "fixture",
        }),
      ).rejects.toThrow();
      expect(seen).toHaveLength(OU_KEYCHECK_THROTTLE_ATTEMPTS);
      expect(isRouteStalled(route)).toBe(true);
    } finally {
      clearRouteStalls();
    }
  });

  it.each([
    { status: 503, code: null },
    { status: 502, code: "upstream_unavailable" },
    { status: 503, code: "upstream_unavailable" },
    { status: 503, code: "router_restarting" },
  ])("holds the route when every gateway attempt returns HTTP $status ($code)", async ({ status, code }) => {
    clearRouteStalls();
    const seen: SeenRequest[] = [];
    const proxyLogger = createEndpointLogger(false, defaultLocale);
    const error = spyOn(proxyLogger, "error").mockImplementation(() => {
      // Capture the failed upstream attempts without persisting fixture errors.
    });
    const route = {
      apiProvider: ApiProvider.OPENUNCENSORED,
      providerModel: "front-proxy-fixture",
    };
    try {
      const provider = createOpenUncensored(
        proxyLogger,
        fakeFetch(
          seen,
          () => {
            const headers = { via: "1.1 fixture", "retry-after-ms": "1" };
            return code === null
              ? new Response(null, { status, headers })
              : Response.json(
                  {
                    error: { code, message: "Gateway unavailable" },
                    ou: { request_id: "fixture-gateway-failure" },
                  },
                  { status, headers },
                );
          },
        ),
      );
      await expect(
        generateText({
          model: provider.chat("front-proxy-fixture"),
          prompt: "fixture",
        }),
      ).rejects.toThrow();
      expect(seen).toHaveLength(OU_KEYCHECK_THROTTLE_ATTEMPTS);
      expect(isRouteStalled(route)).toBe(true);
      expect(error).toHaveBeenCalledWith(
        "[OpenUncensored] API Error",
        expect.objectContaining({
          status,
          recovered: false,
          providerStepEvidence: expect.objectContaining({
            upstreamErrorCode: code,
            providerRequestId: code === null ? null : "fixture-gateway-failure",
          }),
        }),
      );
    } finally {
      clearRouteStalls();
    }
  });

  it("does not hold the route for a 503 that carries an upstream error body", async () => {
    clearRouteStalls();
    const seen: SeenRequest[] = [];
    const proxyLogger = createEndpointLogger(false, defaultLocale);
    spyOn(proxyLogger, "error").mockImplementation(() => {
      // Fixture 503 log.
    });
    try {
      const provider = createOpenUncensored(
        proxyLogger,
        fakeFetch(seen, () =>
          Response.json(
            { error: { message: "Model host overloaded", code: "overloaded" } },
            { status: 503, headers: { "retry-after-ms": "1" } },
          ),
        ),
      );
      await expect(
        generateText({
          model: provider.chat("host-busy-fixture"),
          prompt: "fixture",
        }),
      ).rejects.toThrow();
      expect(seen).toHaveLength(OU_KEYCHECK_THROTTLE_ATTEMPTS);
      expect(
        isRouteStalled({
          apiProvider: ApiProvider.OPENUNCENSORED,
          providerModel: "host-busy-fixture",
        }),
      ).toBe(false);
    } finally {
      clearRouteStalls();
    }
  });

  it.each([400, 502])("retains HTTP %s when the gateway error body disconnects", async (status) => {
    const seen: SeenRequest[] = [];
    const proxyLogger = createEndpointLogger(false, defaultLocale);
    const error = spyOn(proxyLogger, "error").mockImplementation(() => undefined);
    const provider = createOpenUncensored(
      proxyLogger,
      fakeFetch(seen, () => new Response(
        new ReadableStream({
          start(controller) {
            controller.error(new Error("Fixture body disconnect"));
          },
        }),
        {
          status,
          headers: { "x-request-id": "fixture-cut-body", "retry-after-ms": "1" },
        },
      )),
    );

    await expect(generateText({
      model: provider.chat("fixture-body-cut"),
      prompt: "fixture",
    })).rejects.toThrow();
    expect(seen).toHaveLength(status === 502 ? OU_KEYCHECK_THROTTLE_ATTEMPTS : 1);
    expect(error).toHaveBeenCalledWith(
      "[OpenUncensored] API Error",
      expect.objectContaining({
        status,
        providerStepEvidence: expect.objectContaining({
          providerRequestId: "fixture-cut-body",
          responseBodyInterrupted: true,
        }),
      }),
    );
  });

  it.each(["stop", "error"])("records both receipts when a JSON replacement finishes with %s", async (finishReason) => {
    clearRouteStalls();
    const seen: SeenRequest[] = [];
    const throttleLogger = createEndpointLogger(false, defaultLocale);
    const loggedError = spyOn(throttleLogger, "error").mockImplementation(() => {
      // Capture the gateway failure without persisting it.
    });
    try {
      const provider = createOpenUncensored(
        throttleLogger,
        fakeFetch(seen, () =>
          seen.length === 1
            ? Response.json(
                {
                  error: {
                    message:
                      "The router is restarting or briefly unreachable. Retry shortly.",
                    code: "upstream_unavailable",
                    request_id: "fixture-gateway-failure",
                  },
                },
                { status: 502, headers: { "retry-after-ms": "1" } },
              )
            : Response.json({
                id: "fixture",
                object: "chat.completion",
                created: 0,
                model: "gateway-recovered",
                choices: [
                  {
                    index: 0,
                    message: { role: "assistant", content: "ok" },
                    finish_reason: finishReason,
                  },
                ],
                usage: USAGE,
              }, { headers: { "x-request-id": "fixture-gateway-replacement" } }),
        ),
      );
      await generateText({
        model: provider.chat("gateway-recovered"),
        prompt: "fixture",
      });
      expect(seen).toHaveLength(2);
      expect(
        isRouteStalled({
          apiProvider: ApiProvider.OPENUNCENSORED,
          providerModel: "gateway-recovered",
        }),
      ).toBe(false);
      expect(loggedError).toHaveBeenCalledWith(
        "[OpenUncensored] API Error",
        expect.objectContaining({
          status: 502,
          recovered: finishReason === "stop",
          providerStepEvidence: expect.objectContaining({
            providerRequestId: "fixture-gateway-failure",
            receiptSource: "body",
            upstreamErrorCode: "upstream_unavailable",
          }),
          retryEvidence: expect.objectContaining({
            ending: finishReason === "stop" ? "recovered" : "replacement-failed",
            replacementStartedBy: "sdk-retry",
            replacementHeaders: {
              status: 200,
              providerRequestId: "fixture-gateway-replacement",
              elapsedMs: expect.any(Number),
            },
          }),
        }),
      );
    } finally {
      clearRouteStalls();
    }
  });

  it("flushes a held failure at once when the route failover takes the request over", async () => {
    jest.useFakeTimers();
    clearRouteStalls();
    try {
      const reporter = createEndpointLogger(false, defaultLocale);
      const loggedError = spyOn(reporter, "error").mockImplementation(() => {
        // Capture the receipt without persisting it.
      });
      const seen: SeenRequest[] = [];
      const provider = createOpenUncensored(
        reporter,
        fakeFetch(seen, () =>
          Response.json(
            {
              error: {
                message: "The router is restarting. Retry shortly.",
                code: "upstream_unavailable",
                request_id: "fixture-takeover-1",
              },
            },
            { status: 502, headers: { "retry-after-ms": "60000" } },
          ),
        ),
      );
      await expect(
        generateText({
          model: provider.chat("gateway-takeover"),
          prompt: "fixture",
          maxRetries: 0,
        }),
      ).rejects.toBeDefined();
      expect(loggedError).not.toHaveBeenCalled();
      expect(
        settlePendingProviderReceipt("fixture-takeover-1", { recovered: true }),
      ).toBe(true);
      expect(loggedError).toHaveBeenCalledTimes(1);
      expect(loggedError).toHaveBeenCalledWith(
        "[OpenUncensored] API Error",
        expect.objectContaining({
          recovered: true,
          retryEvidence: expect.objectContaining({
            ending: "taken-over-by-route-failover",
          }),
        }),
      );
      jest.advanceTimersByTime(70_000);
      expect(loggedError).toHaveBeenCalledTimes(1);
    } finally {
      jest.useRealTimers();
      clearRouteStalls();
    }
  });

  it("records the rejected request in wire bytes and preserves HTTP 413", async () => {
    const seen: SeenRequest[] = [];
    const failureLogger = createEndpointLogger(false, defaultLocale);
    const loggedError = spyOn(failureLogger, "error").mockImplementation(() => {
      // Capture the provider log without persisting a fixture error.
    });
    const provider = createOpenUncensored(
      failureLogger,
      fakeFetch(seen, () =>
        Response.json(
          { error: { message: "Upstream rejected the request body" } },
          {
            status: 413,
            headers: { "x-request-id": "fixture-provider-413" },
          },
        ),
      ),
    );

    await expect(
      generateText({
        model: provider.chat("fixture"),
        prompt: "Écrivez une réponse.",
        maxRetries: 0,
      }),
    ).rejects.toMatchObject({ statusCode: 413 });

    const body = String(seen[0]?.body);
    expect(Buffer.byteLength(body)).toBeGreaterThan(body.length);
    expect(loggedError).toHaveBeenCalledWith(
      "[OpenUncensored] API Error",
      expect.objectContaining({
        status: 413,
        providerStepEvidence: expect.objectContaining({
          providerRequestId: "fixture-provider-413",
          receiptSource: "header",
          requestBytes: Buffer.byteLength(body),
          requestedModel: "fixture",
          attemptKind: "sdk-request",
          responseBodyKind: "json-error",
        }),
      }),
    );
  });

  it("records the failed stream retry and its body-only receipt", async () => {
    const seen: SeenRequest[] = [];
    const failureLogger = createEndpointLogger(false, defaultLocale);
    const loggedError = spyOn(failureLogger, "error").mockImplementation(() => {
      // Capture the provider log without persisting a fixture error.
    });
    spyOn(failureLogger, "warn").mockImplementation(() => undefined);
    const provider = createOpenUncensored(
      failureLogger,
      fakeFetch(seen, () =>
        seen.length === 1
          ? new Response(
              'data: {"error":{"message":"Model stopped responding"}}\n\n',
              { headers: { "content-type": "text/event-stream" } },
            )
          : Response.json(
              {
                error: {
                  type: "gateway_error",
                  code: "upstream_unavailable",
                  message: "Upstream unavailable",
                },
                ou: { request_id: "fixture-ou-retry" },
              },
              {
                status: 502,
                headers: { "x-request-id": "invalid receipt header" },
              },
            ),
      ),
    );

    const result = streamText({
      model: provider.chat("fixture"),
      prompt: "fixture",
      maxRetries: 0,
    });
    let errors = 0;
    for await (const part of result.fullStream) {
      if (part.type === "error") {
        errors++;
      }
    }

    expect(seen).toHaveLength(2);
    expect(errors).toBe(1);
    expect(loggedError).toHaveBeenCalledWith(
      "[OpenUncensored] API Error",
      expect.objectContaining({
        status: 502,
        providerStepEvidence: expect.objectContaining({
          providerRequestId: "fixture-ou-retry",
          receiptSource: "body",
          requestedModel: "fixture",
          attemptKind: "mid-stream-retry",
          upstreamErrorType: "gateway_error",
          upstreamErrorCode: "upstream_unavailable",
        }),
      }),
    );
  });

  it("keeps wrapper input sent after an early closing brace and records wire evidence", async () => {
    const id = "ou_fixture_split_wrapper";
    const first = '{"toolName":"cortex-write"}';
    const last = ',"input":{"key":"fixture"}}';
    const chunks = [
      {
        choices: [
          {
            index: 0,
            delta: {
              tool_calls: [
                {
                  index: 0,
                  id,
                  type: "function",
                  function: { name: "execute-tool", arguments: first },
                },
              ],
            },
          },
        ],
      },
      {
        choices: [
          {
            index: 0,
            delta: {
              tool_calls: [{ index: 0, function: { arguments: last } }],
            },
          },
        ],
      },
      {
        choices: [{ index: 0, delta: {}, finish_reason: "tool_calls" }],
      },
      { choices: [], usage: USAGE, ou: { cost_usd: 0.000021 } },
    ];
    const body = chunks
      .map((chunk) => `data: ${JSON.stringify(chunk)}\n\n`)
      .join("");
    const provider = createOpenUncensored(
      logger,
      fakeFetch([], ({ url }) =>
        url.endsWith("/chat/completions")
          ? new Response(`${body}data: [DONE]\n\n`, {
              headers: {
                "content-type": "text/event-stream",
                "x-ou-provider": "fixture-host",
              },
            })
          : Response.json({ id: "glm-fixture", providers: [] }),
      ),
    );
    const result = streamText({
      model: provider.chat("glm-fixture"),
      prompt: "fixture",
      tools: {
        "execute-tool": tool({
          inputSchema: z.strictObject({
            toolName: z.literal("cortex-write"),
            input: z.strictObject({ key: z.string() }),
          }),
        }),
      },
    });
    expect(await result.toolCalls).toMatchObject([
      {
        toolCallId: id,
        input: { toolName: "cortex-write", input: { key: "fixture" } },
      },
    ]);
    expect(takeToolCallWireEvidence(id)).toEqual({
      provider: "OpenUncensored",
      host: "fixture-host",
      deltaCount: 2,
      firstParsableChars: first.length,
      finalChars: first.length + last.length,
      repair: "premature-close",
      providerRequestId: undefined,
      // Per-delta shape and key paths, never values (prod 2026-12-19
      // lx3yVHS6: tells a host that dropped fields from a buffer that did).
      deltaShapes: [
        {
          chars: first.length,
          named: true,
          withId: true,
          index: 0,
          keys: ["index", "id", "type", "function"],
          functionKeys: ["name", "arguments"],
        },
        {
          chars: last.length,
          named: false,
          withId: false,
          index: 0,
          keys: ["index", "function"],
          functionKeys: ["arguments"],
        },
      ],
      argumentKeyPaths: ["toolName", "input", "input.key"],
      textArgMarkers: {
        toolCallTag: 0,
        argKeyTag: 0,
        argValueTag: 0,
        functionTag: 0,
        keyNames: [],
      },
    });
    expect(readStepUpstreamCost(await result.providerMetadata).costUsd).toBe(
      0.000021,
    );
  });

  it.each([
    [
      "http",
      (): Response => new Response("private upstream diagnostic", { status: 503 }),
      503,
    ],
    ["invalid-json", (): Response => new Response("private upstream diagnostic"), 200],
    [
      "schema",
      (): Response => Response.json({ invalid: "private upstream diagnostic" }),
      200,
    ],
  ] as const)("keeps the catalog %s failure and status without including the body", async (stage, catalog, httpStatus) => {
    const provider = createOpenUncensored(logger, fakeFetch([], ({ url }) =>
      url.endsWith("/chat/completions")
        ? new Response('data: {"choices":[{"index":0,"delta":{"content":"Hi"},"finish_reason":"stop"}]}\n\ndata: {"choices":[],"usage":{"prompt_tokens":12,"completion_tokens":3,"total_tokens":15}}\n\ndata: [DONE]\n\n', {
            headers: { "content-type": "text/event-stream", "x-ou-provider": "openuncensored" },
          })
        : catalog(),
    ));
    const result = streamText({ model: provider.chat("glm-5.3-uncensored"), prompt: "Hi" });
    expect(await result.text).toBe("Hi");
    const evidence = readStepUpstreamCost(await result.providerMetadata);
    expect(evidence).toMatchObject({
      costUsd: null,
      reportedUsage: {
        catalogFailure: { stage, httpStatus },
        hostPriceStatus: "catalog-unavailable",
        inputTokens: 12,
        outputTokens: 3,
      },
    });
    expect(JSON.stringify(evidence)).not.toContain("private upstream diagnostic");
  });

  it("non-streaming: cheapest strategy header and real cost", async () => {
    const seen: SeenRequest[] = [];
    const provider = createOpenUncensored(
      logger,
      fakeFetch(seen, () =>
        Response.json({
          id: "chatcmpl-1",
          object: "chat.completion",
          created: 1,
          model: "glm-5.3-uncensored",
          choices: [
            {
              index: 0,
              message: { role: "assistant", content: "Hi" },
              finish_reason: "stop",
            },
          ],
          usage: USAGE,
          ou: { model: "glm-5.3-uncensored", cost_usd: 0.000021 },
        }),
      ),
    );
    const result = await generateText({
      model: provider.chat("glm-5.3-uncensored"),
      prompt: "Say hi",
    });
    expect(result.text).toBe("Hi");
    expect(seen[0]?.url).toBe(`${OPENUNCENSORED_BASE_URL}/chat/completions`);
    expect(seen[0]?.headers.get("x-ou-strategy")).toBe("cheapest");
    expect(readStepUpstreamCost(result.providerMetadata).costUsd).toBe(
      0.000021,
    );
  });

  it("streams usage and bills the host that served the response", async () => {
    const seen: SeenRequest[] = [];
    const chunks = [
      {
        id: "c",
        object: "chat.completion.chunk",
        created: 1,
        model: "m",
        choices: [{ index: 0, delta: { content: "Hi" } }],
      },
      {
        id: "c",
        object: "chat.completion.chunk",
        created: 1,
        model: "m",
        choices: [
          {
            index: 0,
            delta: {
              tool_calls: [
                {
                  index: 0,
                  id: "call_1",
                  type: "function",
                  function: { name: "lookup", arguments: "{}" },
                },
              ],
            },
            finish_reason: "tool_calls",
          },
        ],
      },
      {
        choices: [],
        usage: {
          ...USAGE,
          prompt_tokens_details: { cached_tokens: 2 },
        },
      },
    ];
    const body = `${chunks
      .map((chunk) => `data: ${JSON.stringify(chunk)}\n\n`)
      .join("")}data: [DONE]\n\n`;
    const provider = createOpenUncensored(
      logger,
      fakeFetch(seen, ({ url }) =>
        url.endsWith("/chat/completions")
          ? new Response(body, {
              headers: {
                "content-type": "text/event-stream",
                "X-OU-Model": "glm-5.3-uncensored",
                "X-OU-Provider": "served-host",
              },
            })
          : Response.json({
              id: "glm-5.3-uncensored",
              providers: [
                {
                  name: "cheapest-host",
                  status: "online",
                  pricing: { input_per_mtok: 0.1, output_per_mtok: 0.2 },
                },
                {
                  name: "served-host",
                  status: "degraded",
                  pricing: {
                    input_per_mtok: 1,
                    output_per_mtok: 2,
                    cache_read_per_mtok: 0.25,
                  },
                },
              ],
            }),
      ),
    );
    const result = streamText({
      model: provider.chat("requested-alias"),
      prompt: "Hi",
      tools: { lookup: tool({ inputSchema: z.object({}) }) },
    });
    expect(await result.text).toBe("Hi");
    expect(await result.toolCalls).toMatchObject([{ toolName: "lookup" }]);
    expect((await result.usage).inputTokens).toBe(12);
    const requestBody = seen[0]?.body;
    expect(
      typeof requestBody === "string" ? JSON.parse(requestBody) : null,
    ).toMatchObject({ stream: true, stream_options: { include_usage: true } });
    expect(seen[1]?.url).toBe(
      `${OPENUNCENSORED_BASE_URL}/models/glm-5.3-uncensored`,
    );
    expect(seen[1]?.headers.has("authorization")).toBe(false);

    const metadata = await result.providerMetadata;
    const upstream = readStepUpstreamCost(metadata);
    expect(upstream.provider).toBe("served-host");
    const costUsd = (10 * 1 + 2 * 0.25 + 3 * 2) / 1_000_000;
    expect(upstream.costUsd).toBeCloseTo(costUsd, 12);

    if (!BILLING_ROUTE) {
      expect.unreachable("missing OpenUncensored GLM 5.3 route");
    }
    const charge = TokenAccumulator.chargeSingleCall(
      BILLING_ROUTE,
      {
        inputTokens: 12,
        outputTokens: 3,
        cachedInputTokens: 2,
        cacheWriteTokens: 0,
      },
      metadata,
      logger,
    );
    // OpenUncensored settles on its wire receipt (takeOpenUncensoredCharge),
    // so a standalone charge on this route bills the same receipt.
    expect(charge.credits).toBe(upstreamCostToCredits(costUsd, BILLING_ROUTE));
    expect(charge.credits).toBeGreaterThan(0);
    expect(charge.upstreamCost).toMatchObject({
      upstreamCostUsd: costUsd,
      billingBasis: "upstream_cost",
      upstreamProvider: "served-host",
    });
  });

  it("keeps empty tool continuations and standalone naming off the wire debit", async () => {
    const recordAbsorbed = mock(async () => {});
    const responses = [
      { requestId: "tool-step", text: "Delivered", usd: 0.01 },
      { requestId: "empty-step", text: "", usd: 0.02 },
      { requestId: "title-step", text: "", usd: 0.03 },
    ];
    const provider = createOpenUncensored(
      logger,
      fakeFetch([], () => {
        const response = responses.shift();
        const body = [
          {
            choices: [
              {
                index: 0,
                delta: response?.text ? { content: response.text } : {},
                finish_reason: "stop",
              },
            ],
          },
          { choices: [], usage: USAGE, ou: { cost_usd: response?.usd } },
        ]
          .map((chunk) => `data: ${JSON.stringify(chunk)}\n\n`)
          .join("");
        return new Response(`${body}data: [DONE]\n\n`, {
          headers: {
            "content-type": "text/event-stream",
            "x-request-id": response?.requestId ?? "",
          },
        });
      }),
      undefined,
      undefined,
      undefined,
      undefined,
      recordAbsorbed,
    );
    const model = provider.chat("empty-continuation-fixture");
    expect(await streamText({ model, prompt: "tool step" }).text).toBe(
      "Delivered",
    );
    expect(await streamText({ model, prompt: "continuation" }).text).toBe("");
    expect(await streamText({ model, prompt: "title step" }).text).toBe("");
    const charge = await takeOpenUncensoredCharge(
      model,
      "chat-turn",
      undefined,
      [
        {
          reason: "empty-after-tools",
          requestId: "empty-step",
          startedAt: undefined,
          finishedAt: Date.now(),
        },
        {
          reason: "thread-naming",
          requestId: "title-step",
          startedAt: undefined,
          finishedAt: Date.now(),
        },
      ],
    );
    expect(charge).toMatchObject({
      credits: upstreamCostToCredits(0.01),
      providerJob: { providerJobId: "tool-step" },
      requestCount: 1,
      upstreamCost: { upstreamCostUsd: 0.01 },
    });
    expect(recordAbsorbed).toHaveBeenCalledTimes(2);
    expect(recordAbsorbed).toHaveBeenCalledWith(
      expect.objectContaining({
        providerJobId: "empty-step",
        costUsd: 0.02,
        absorptionReason: "empty-after-tools",
      }),
    );
    expect(recordAbsorbed).toHaveBeenCalledWith(
      expect.objectContaining({
        providerJobId: "title-step",
        costUsd: 0.03,
        absorptionReason: "thread-naming",
      }),
    );
  });

  it("meters a multi-step turn with cache hits at the credits its settlement charges", async () => {
    // Prod 2026-12-19 T-159: the live turn meter said 52.7 credits (NanoGPT
    // tariff) where the settlement charged 33.6 (the receipts), so the turn
    // credit limit stopped the turn early and named the wrong amount.
    if (!BILLING_ROUTE) {
      expect.unreachable("missing OpenUncensored GLM 5.3 route");
    }
    const steps = [
      { prompt: 92_410, cached: 0, output: 16_306, costUsd: 0.05756382 },
      { prompt: 108_374, cached: 108_230, output: 30, costUsd: 0.01633026 },
      { prompt: 90_848, cached: 88_320, output: 58, costUsd: 0.01431048 },
    ];
    let call = 0;
    const provider = createOpenUncensored(
      logger,
      fakeFetch([], ({ url }) => {
        if (!url.endsWith("/chat/completions")) {
          return Response.json({ error: "no catalog" }, { status: 503 });
        }
        const step = steps[call++];
        const body = [
          { choices: [{ index: 0, delta: { content: "ok" }, finish_reason: "stop" }] },
          {
            choices: [],
            usage: {
              prompt_tokens: step?.prompt,
              completion_tokens: step?.output,
              total_tokens: (step?.prompt ?? 0) + (step?.output ?? 0),
              prompt_tokens_details: { cached_tokens: step?.cached },
            },
            ou: { cost_usd: step?.costUsd },
          },
        ]
          .map((chunk) => `data: ${JSON.stringify(chunk)}\n\n`)
          .join("");
        return new Response(`${body}data: [DONE]\n\n`, {
          headers: {
            "content-type": "text/event-stream",
            "x-ou-provider": "served-host",
          },
        });
      }),
    );
    const model = provider.chat(BILLING_ROUTE.providerModel);
    const ctx = TokenAccumulator.emptyCounters();
    for (const step of steps) {
      const result = streamText({ model, prompt: "step" });
      expect(await result.text).toBe("ok");
      const tokens = {
        inputTokens: step.prompt,
        outputTokens: step.output,
        cachedInputTokens: step.cached,
        cacheWriteTokens: 0,
      };
      TokenAccumulator.accumulate(ctx, tokens);
      TokenAccumulator.recordUpstreamCost(
        ctx,
        BILLING_ROUTE,
        tokens,
        readStepUpstreamCost(await result.providerMetadata),
        logger,
      );
    }
    const meter = TokenAccumulator.spentCredits(ctx, BILLING_ROUTE);
    const settlement = await takeOpenUncensoredCharge(model, "chat-turn");
    expect(settlement?.requestCount).toBe(3);
    expect(settlement?.tokenUsage.cachedInputTokens).toBe(196_550);
    expect(meter).toBe(settlement?.credits ?? NaN);
    expect(meter).toBe(
      upstreamCostToCredits(steps.reduce((sum, s) => sum + s.costUsd, 0)),
    );
  });

  it("prices replayed GLM usage when the router names itself", async () => {
    if (!BILLING_ROUTE) {
      expect.unreachable("missing OpenUncensored GLM 5.3 route");
    }
    const route = {
      ...BILLING_ROUTE,
      inputTokenCost: 0.39,
      outputTokenCost: 1.32,
      cacheReadTokenCost: 0.15,
    };
    const body = [
      { choices: [{ index: 0, delta: { content: "Hi" }, finish_reason: "stop" }] },
      {
        choices: [],
        usage: { ...USAGE, prompt_tokens_details: { cached_tokens: 2 } },
      },
    ].map((chunk) => `data: ${JSON.stringify(chunk)}\n\n`).join("");
    const provider = createOpenUncensored(
      logger,
      fakeFetch([], ({ url }) =>
        url.endsWith("/chat/completions")
          ? new Response(`${body}data: [DONE]\n\n`, {
              headers: {
                "content-type": "text/event-stream",
                "x-ou-provider": "openuncensored",
                "x-ou-upstream-model": "glm-5.3-uncensored",
                "x-request-id": "req_fixture123",
              },
            })
          : Response.json({
              id: "glm-5.3-uncensored",
              providers: [
                { name: "uncensuredai", status: "online", pricing: { input_per_mtok: 0.39, output_per_mtok: 1.32 } },
                { name: "refuseless", status: "online", pricing: { input_per_mtok: 1, output_per_mtok: 2 } },
              ],
            }),
      ),
      undefined,
      route,
    );
    const result = streamText({ model: provider.chat("glm-5.3-uncensored"), prompt: "Hi" });
    expect(await result.text).toBe("Hi");
    const metadata = await result.providerMetadata;
    const costUsd = (10 * 0.39 + 2 * 0.15 + 3 * 1.32) / 1_000_000;
    const upstream = readStepUpstreamCost(metadata);
    expect(upstream).toMatchObject({
      costUsd: null,
      provider: "openuncensored",
      reportedUsage: {
        hostPriceStatus: "router-name-unlisted",
        missingHost: "openuncensored",
        catalogHosts: ["uncensuredai", "refuseless"],
        upstreamModelHeader: "glm-5.3-uncensored",
        providerRequestId: "req_fixture123",
        estimatedOutput: false,
        usageReported: true,
      },
    });
    expect(upstream.reportedUsage).toHaveProperty(
      "estimatedCost",
      expect.closeTo(costUsd, 12),
    );
    const warn = mock<typeof logger.warn>();
    const charge = TokenAccumulator.chargeSingleCall(
      BILLING_ROUTE,
      {
        inputTokens: 12,
        outputTokens: 3,
        cachedInputTokens: 2,
        cacheWriteTokens: 0,
      },
      metadata,
      { ...logger, warn },
    );
    expect(charge.credits).toBe(listedCostToCredits(costUsd));
    expect(charge.upstreamCost).toEqual({
      billingBasis: "token_price",
      upstreamCostUsd: 0,
      fallbackCostUsd: expect.closeTo(costUsd, 12),
      upstreamProvider: null,
    });
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls[0]?.[0]).toBe(
      "[AI Stream] OpenUncensored host tariff unavailable - billing listed route",
    );
    expect(warn.mock.calls[0]?.[1]).toMatchObject({
      missingHost: "openuncensored",
    });
  });

  it.each([
    { upstreamModel: "glm-5.3-abliterated", priced: true },
    { upstreamModel: "glm-5.3-uncensored", priced: true },
    { upstreamModel: "different-model", priced: false },
  ])("replays a router-labeled stream on a quoted host ($upstreamModel)", async ({
    upstreamModel,
    priced,
  }) => {
    if (!BILLING_ROUTE) {
      expect.unreachable("missing OpenUncensored GLM 5.3 route");
    }
    const seen: SeenRequest[] = [];
    const modelId = BILLING_ROUTE.providerModel;
    const chunks = [
      { choices: [{ index: 0, delta: { content: "Hi" }, finish_reason: "stop" }] },
      {
        choices: [],
        usage: { ...USAGE, prompt_tokens_details: { cached_tokens: 2 } },
      },
    ];
    const provider = createOpenUncensored(
      logger,
      fakeFetch(seen, ({ url }) =>
        url.endsWith("/chat/completions")
          ? new Response(`${chunks.map((part) => `data: ${JSON.stringify(part)}\n\n`).join("")}data: [DONE]\n\n`, {
              headers: {
                "content-type": "text/event-stream",
                "x-ou-model": modelId,
                "x-ou-provider": "openuncensored",
                "x-ou-upstream-model": upstreamModel,
                "x-request-id": "req_priced_fixture",
              },
            })
          : Response.json({
              id: modelId,
              providers: [{
                name: "uncensuredai",
                status: "online",
                upstream_model: "glm-5.3-abliterated",
                pricing: {
                  input_per_mtok: 1.2,
                  output_per_mtok: 3,
                  cache_read_per_mtok: 0.3,
                },
              }],
            }),
      ),
      undefined,
      BILLING_ROUTE,
    );
    const result = streamText({ model: provider.chat(modelId), prompt: "Hi" });
    expect(await result.text).toBe("Hi");
    expect(seen[0]?.url).toEndWith(`/models/${modelId}`);
    const requestBody = seen[1]?.body;
    expect(typeof requestBody === "string" ? JSON.parse(requestBody) : null)
      .toMatchObject({
        routing: { only: ["uncensuredai"], allow_fallbacks: false },
        stream_options: { include_usage: true },
      });
    const metadata = await result.providerMetadata;
    const upstream = readStepUpstreamCost(metadata);
    // The listed price, whatever the serving host lists for itself.
    const serverCost = (10 * 0.39 + 2 * 0.15 + 3 * 1.32) / 1_000_000;
    expect(upstream.costUsd).toEqual(priced ? expect.closeTo(serverCost, 12) : null);
    expect(metadata?.[ApiProvider.OPENUNCENSORED]?.requestId).toBe(
      "req_priced_fixture",
    );
    const charge = TokenAccumulator.chargeSingleCall(
      BILLING_ROUTE,
      { inputTokens: 12, outputTokens: 3, cachedInputTokens: 2, cacheWriteTokens: 0 },
      metadata,
      logger,
    );
    expect(charge.upstreamCost).toMatchObject(priced ? {
      billingBasis: "upstream_cost",
      upstreamCostUsd: expect.closeTo(serverCost, 12),
      fallbackCostUsd: 0,
      upstreamProvider: "uncensuredai",
    } : { billingBasis: "token_price", upstreamCostUsd: 0 });
  });

  it("quotes later stream steps from the catalog recovered after dispatch", async () => {
    if (!BILLING_ROUTE) {
      expect.unreachable("missing OpenUncensored GLM 5.3 route");
    }
    const modelId = BILLING_ROUTE.providerModel;
    const seen: SeenRequest[] = [];
    const chunks = [
      { choices: [{ index: 0, delta: { content: "Hi" }, finish_reason: "stop" }] },
      { choices: [], usage: USAGE },
    ];
    const body = chunks
      .map((part) => `data: ${JSON.stringify(part)}\n\n`)
      .join("");
    let catalogRequests = 0;
    const warn = mock<typeof logger.warn>();
    const info = mock<typeof logger.info>();
    const provider = createOpenUncensored(
      { ...logger, warn, info },
      fakeFetch(seen, ({ url }) => {
        if (url.endsWith("/chat/completions")) {
          return new Response(`${body}data: [DONE]\n\n`, {
            headers: {
              "content-type": "text/event-stream",
              "x-ou-provider": "openuncensored",
            },
          });
        }
        catalogRequests += 1;
        if (catalogRequests === 1) {
          return new Response(null, { status: 503 });
        }
        return Response.json({
          id: modelId,
          providers: [
            {
              name: "uncensuredai",
              status: "online",
              pricing: {
                input_per_mtok: 0.39,
                output_per_mtok: 1.32,
                cache_read_per_mtok: 0.15,
              },
            },
            {
              name: "refuseless",
              status: "online",
              pricing: { input_per_mtok: 1, output_per_mtok: 2 },
            },
          ],
        });
      }),
      undefined,
      BILLING_ROUTE,
    );
    const model = provider.chat(modelId);
    const first = streamText({ model, prompt: "Hi" });
    expect(await first.text).toBe("Hi");
    expect(readStepUpstreamCost(await first.providerMetadata)).toMatchObject({
      costUsd: null,
      reportedUsage: {
        hostPriceStatus: "router-name-unlisted",
        quoteStatus: "catalog-unavailable",
        quoteCatalogFailure: { stage: "http", httpStatus: 503 },
      },
    });

    for (const prompt of ["Again", "Third"]) {
      const step = streamText({ model, prompt });
      expect(await step.text).toBe("Hi");
      expect(readStepUpstreamCost(await step.providerMetadata)).toMatchObject({
        costUsd: expect.closeTo(
          (12 * 0.39 + 3 * 1.32) / 1_000_000,
          12,
        ),
        provider: "uncensuredai",
        reportedUsage: { quoteStatus: "found" },
      });
    }

    const calls = seen.filter(({ url }) => url.endsWith("/chat/completions"));
    expect(calls).toHaveLength(3);
    for (const request of calls.slice(1)) {
      expect(JSON.parse(String(request.body))).toMatchObject({
        routing: { only: ["uncensuredai"], allow_fallbacks: false },
      });
    }
    expect(catalogRequests).toBe(2);

    await takeOpenUncensoredCharge(model, "chat-turn");
    expect(warn).toHaveBeenCalledWith(
      "[OpenUncensored] Chat attempt billed from estimated usage or tariff",
      expect.objectContaining({
        hostPriceStatus: "router-name-unlisted",
        estimatedInput: false,
        estimatedOutput: false,
        estimatePricingInputs: expect.objectContaining({
          rateSource: "listed-route",
          requestStartedAt: expect.any(Number),
        }),
        routingQuote: {
          status: "catalog-unavailable",
          quotedHost: null,
          pinnedHost: null,
          catalogFailure: { stage: "http", httpStatus: 503 },
        },
      }),
    );
    expect(info).toHaveBeenCalledWith(
      "[OpenUncensored] Chat attempt measured",
      expect.objectContaining({
        hostPriceStatus: "found",
        routingQuote: expect.objectContaining({
          status: "found",
          quotedHost: "uncensuredai",
          pinnedHost: "uncensuredai",
        }),
      }),
    );
    expect(catalogRequests).toBe(2);
  });

  it("retries a timed-out quote before dispatching a router-labelled stream", async () => {
    if (!BILLING_ROUTE) {
      expect.unreachable("missing OpenUncensored GLM 5.3 route");
    }
    const modelId = BILLING_ROUTE.providerModel;
    const seen: SeenRequest[] = [];
    const body = [
      { choices: [{ index: 0, delta: { content: "Hi" }, finish_reason: "stop" }] },
      { choices: [], usage: USAGE },
    ].map((part) => `data: ${JSON.stringify(part)}\n\n`).join("");
    const provider = createOpenUncensored(
      logger,
      fakeFetch(seen, ({ url }) => {
        if (url.endsWith("/chat/completions")) {
          return new Response(`${body}data: [DONE]\n\n`, {
            headers: {
              "content-type": "text/event-stream",
              "x-ou-provider": "openuncensored",
            },
          });
        }
        if (seen.length === 1) {
          return Promise.reject(new DOMException("Catalog timeout", "TimeoutError"));
        }
        return Response.json({
          id: modelId,
          providers: [
            {
              name: "uncensuredai",
              status: "online",
              pricing: {
                input_per_mtok: 0.39,
                output_per_mtok: 1.32,
                cache_read_per_mtok: 0.15,
              },
            },
            {
              name: "refuseless",
              status: "online",
              pricing: { input_per_mtok: 1, output_per_mtok: 2 },
            },
          ],
        });
      }),
      undefined,
      BILLING_ROUTE,
    );
    const result = streamText({ model: provider.chat(modelId), prompt: "Hi" });
    expect(await result.text).toBe("Hi");
    expect(seen).toHaveLength(3);
    expect(seen[0]?.url).toEndWith(`/models/${modelId}`);
    expect(seen[1]?.url).toBe(seen[0]?.url);
    expect(JSON.parse(String(seen[2]?.body))).toMatchObject({
      routing: { only: ["uncensuredai"], allow_fallbacks: false },
    });
    expect(readStepUpstreamCost(await result.providerMetadata)).toMatchObject({
      costUsd: expect.closeTo((12 * 0.39 + 3 * 1.32) / 1_000_000, 12),
      provider: "uncensuredai",
      reportedUsage: { quoteStatus: "found" },
    });
  });

  it("uses a reported stream cost even without tariff or usage", async () => {
    const body = [
      { choices: [{ index: 0, delta: { content: "Hi" }, finish_reason: "stop" }] },
      { choices: [], ou: { cost_usd: 0.0123 } },
    ].map((chunk) => `data: ${JSON.stringify(chunk)}\n\n`).join("");
    const provider = createOpenUncensored(
      logger,
      fakeFetch([], () =>
        new Response(`${body}data: [DONE]\n\n`, {
          headers: { "content-type": "text/event-stream" },
        }),
      ),
    );
    const result = streamText({
      model: provider.chat("glm-5.3-uncensored"),
      prompt: "Hi",
    });
    expect(await result.text).toBe("Hi");
    expect(readStepUpstreamCost(await result.providerMetadata)).toMatchObject({
      costUsd: 0.0123,
      reportedUsage: { usageReported: false },
    });
  });

  it.each([
    { finishReason: "length", usageReported: false },
    { finishReason: "stop", usageReported: true },
  ])("prices delivered output at the listed price with incomplete usage ($finishReason)", async ({
    finishReason,
    usageReported,
  }) => {
    if (!BILLING_ROUTE) {
      expect.unreachable("missing OpenUncensored GLM 5.3 route");
    }
    const modelId = BILLING_ROUTE.providerModel;
    const chunk = {
      choices: [
        { index: 0, delta: { content: "Hi" }, finish_reason: finishReason },
      ],
    };
    const usageChunk = usageReported
      ? 'data: {"choices":[],"usage":{"prompt_tokens":12}}\n\n'
      : "";
    const provider = createOpenUncensored(
      logger,
      fakeFetch(
        [],
        ({ url }) =>
          url.endsWith("/chat/completions")
            ? new Response(
                `data: ${JSON.stringify(chunk)}\n\n${usageChunk}data: [DONE]\n\n`,
                {
                  headers: {
                    "content-type": "text/event-stream",
                    "x-ou-provider": "served-host",
                  },
                },
              )
            : Response.json({
                id: modelId,
                providers: [
                  {
                    name: "served-host",
                    status: "online",
                    pricing: { input_per_mtok: 1, output_per_mtok: 2 },
                  },
                ],
              }),
      ),
      undefined,
      BILLING_ROUTE,
    );
    const result = streamText({
      model: provider.chat(modelId),
      prompt: "Hi",
    });
    expect(await result.text).toBe("Hi");
    const usage = await result.usage;
    const metadata = await result.providerMetadata;
    const expectedCost =
      ((usage.inputTokens ?? 0) * 0.39 + 1.32) / 1_000_000;
    expect(await result.finishReason).toBe(finishReason);
    expect(usage.outputTokens).toBe(1);
    const warn = mock<typeof logger.warn>();
    const charge = TokenAccumulator.chargeSingleCall(
      BILLING_ROUTE,
      {
        inputTokens: usage.inputTokens ?? 0,
        outputTokens: usage.outputTokens ?? 0,
        cachedInputTokens: 0,
        cacheWriteTokens: 0,
      },
      metadata,
      { ...logger, warn },
    );
    const upstream = readStepUpstreamCost(metadata);
    expect(upstream.costUsd).toBeNull();
    expect(upstream.metadataProvider).toBe(ApiProvider.OPENUNCENSORED);
    expect(
      isJsonRecord(upstream.reportedUsage)
        ? upstream.reportedUsage.estimatedCost
        : null,
    ).toBeCloseTo(expectedCost, 12);
    expect(upstream.reportedUsage).toMatchObject({
      estimatedOutput: true,
      usageReported,
      usageComplete: false,
      hostPriceStatus: "found",
      streamFailureEvidence: {
        endKind: "finish",
        receivedUsage: usageReported,
        reportedInputTokens: usageReported ? 12 : null,
        reportedOutputTokens: null,
        wireAttempts: {
          samples: [
            expect.objectContaining({
              wireFinishReason: finishReason,
              wireError: null,
            }),
          ],
        },
      },
    });

    expect(charge.upstreamCost?.billingBasis).toBe("token_price");
    expect(charge.upstreamCost?.fallbackCostUsd).toBeCloseTo(expectedCost, 12);
    expect(charge.credits).toBeGreaterThan(0);
    expect(warn.mock.calls[0]?.[0]).toBe(
      "[AI Stream] OpenUncensored token usage incomplete - billing estimated usage",
    );
  });

  it("finds the serving host's tariff under the requested model when the response uses an alias", async () => {
    const seen: SeenRequest[] = [];
    const provider = createOpenUncensored(
      logger,
      fakeFetch(seen, ({ url }) =>
        url.endsWith("/chat/completions")
          ? Response.json(
              {
                id: "chatcmpl-host-1",
                object: "chat.completion",
                created: 1,
                model: "deepseek-v4.1-flash-uncensored",
                choices: [
                  {
                    index: 0,
                    message: { role: "assistant", content: "Described." },
                    finish_reason: "stop",
                  },
                ],
                usage: USAGE,
              },
              {
                headers: {
                  "X-OU-Model": "serving-deepseek-alias",
                  "X-OU-Provider": "self-hosted-deepseek",
                },
              },
            )
          : url.endsWith("/models/serving-deepseek-alias")
            ? new Response(null, { status: 404 })
            : Response.json({
              id: "deepseek-v4.1-flash-uncensored",
              providers: [
                {
                  name: "self-hosted-deepseek",
                  status: "online",
                  pricing: {
                    input_per_mtok: 0.28,
                    output_per_mtok: 1.12,
                    cache_read_per_mtok: 0.007,
                  },
                },
              ],
            }),
      ),
    );
    const result = await generateText({
      model: provider.chat("deepseek-v4.1-flash-uncensored"),
      prompt: "Describe image",
    });
    const upstream = readStepUpstreamCost(result.providerMetadata);
    expect(upstream.provider).toBe("self-hosted-deepseek");
    expect(upstream.costUsd).toBeCloseTo(
      (12 * 0.28 + 3 * 1.12) / 1_000_000,
      12,
    );
    expect(upstream.reportedUsage).toMatchObject({
      hostPriceStatus: "found",
      catalogModel: "deepseek-v4.1-flash-uncensored",
      responseModelLookup: "catalog-unavailable",
    });
  });

  it("no reported cost: listed-price fallback (no cost metadata)", async () => {
    const provider = createOpenUncensored(
      logger,
      fakeFetch([], () =>
        Response.json({
          id: "chatcmpl-2",
          object: "chat.completion",
          created: 1,
          model: "m",
          choices: [
            {
              index: 0,
              message: { role: "assistant", content: "Hi" },
              finish_reason: "stop",
            },
          ],
          usage: USAGE,
        }),
      ),
    );
    const result = await generateText({
      model: provider.chat("m"),
      prompt: "Hi",
    });
    expect(readStepUpstreamCost(result.providerMetadata)).toMatchObject({
      costUsd: null,
      metadataProvider: ApiProvider.OPENUNCENSORED,
      reportedUsage: { hostPriceStatus: "host-header-missing" },
    });
  });

  it("resolves a single-host model when the router names itself", async () => {
    const provider = createOpenUncensored(
      logger,
      fakeFetch([], ({ url }) =>
        url.endsWith("/chat/completions")
          ? Response.json(
              {
                id: "chatcmpl-single-host",
                object: "chat.completion",
                created: 1,
                model: "kimi-k3.1-pro-uncensored",
                choices: [
                  {
                    index: 0,
                    message: { role: "assistant", content: "Hi" },
                    finish_reason: "stop",
                  },
                ],
                usage: USAGE,
              },
              {
                headers: {
                  "x-ou-model": "kimi-k3.1-pro-uncensored",
                  "x-ou-provider": "openuncensored",
                  "x-ou-upstream-model": "kimi-k3.1-pro-uncensored",
                },
              },
            )
          : Response.json({
              id: "kimi-k3.1-pro-uncensored",
              providers: [
                {
                  name: "refuseless",
                  status: "online",
                  upstream_model: "kimi-k3.1-pro-abliterated",
                  pricing: {
                    input_per_mtok: 1.5,
                    output_per_mtok: 3,
                    cache_read_per_mtok: 0.15,
                  },
                },
              ],
            }),
      ),
    );
    const result = await generateText({
      model: provider.chat("kimi-k3.1-pro-uncensored"),
      prompt: "Hi",
    });
    const upstream = readStepUpstreamCost(result.providerMetadata);
    expect(upstream.costUsd).toBeCloseTo(
      (12 * 1.5 + 3 * 3) / 1_000_000,
      12,
    );
    expect(upstream.reportedUsage).toMatchObject({
      hostPriceStatus: "found",
      hostPriceFound: true,
    });
  });

  it.each([
    {
      endKind: "read-timeout",
      providerFailed: true,
      errorFrame: 'data: {"error":{"message":"stream stalled (ReadTimeout)"}}\n\n',
      wireError: {
        shape: "record",
        status: null,
        category: "errors.upstreamConnectionClosed",
      },
    },
    // [DONE] without a finish reason, an error or usage: provider defect.
    {
      endKind: "eof-before-finish",
      providerFailed: false,
      errorFrame: "",
      wireError: null,
    },
  ])("attributes estimated billing to $endKind", async ({ endKind, providerFailed, errorFrame, wireError }) => {
    if (!BILLING_ROUTE) {
      expect.unreachable("missing OpenUncensored GLM 5.3 route");
    }
    const modelId = BILLING_ROUTE.providerModel;
    // Reasoning that can be signed rules out a second attempt, so one answer is billed.
    const body = `data: {"choices":[{"index":0,"delta":{"reasoning":"partial reasoning text","reasoning_details":[{"type":"reasoning.text","text":"partial reasoning text"}]}}]}\n\n${errorFrame}data: [DONE]\n\n`;
    const providerWarn = mock<typeof logger.warn>();
    const providerInfo = mock<typeof logger.info>();
    const providerError = mock<typeof logger.error>();
    const provider = createOpenUncensored(
      { ...logger, warn: providerWarn, info: providerInfo, error: providerError },
      fakeFetch([], ({ url }) =>
        url.endsWith("/chat/completions")
          ? new Response(body, {
              headers: {
                "content-type": "text/event-stream",
                "x-ou-model": modelId,
                "x-ou-provider": "openuncensored",
                "x-ou-upstream-model": modelId,
                "x-request-id": "req_missing_usage_fixture",
              },
            })
          : Response.json({
              id: modelId,
              providers: [
                {
                  name: "uncensuredai",
                  status: "online",
                  upstream_model: "glm-5.3-abliterated",
                  pricing: {
                    input_per_mtok: 0.39,
                    output_per_mtok: 1.32,
                    cache_read_per_mtok: 0.15,
                  },
                },
              ],
            }),
      ),
      undefined,
      BILLING_ROUTE,
    );
    const prompt = "Summarize the thread so far. ".repeat(20);
    const chatModel = provider.chat(modelId);
    const result = streamText({ model: chatModel, prompt });
    expect(await result.text).toBe("");
    const usage = await result.usage;
    const metadata = await result.providerMetadata;
    // The stalled stream never reported its prompt; the host still billed it.
    expect(usage.inputTokens).toBe(Math.ceil(prompt.length / 3.5));
    const estimated = readStepUpstreamCost(metadata).reportedUsage;
    expect(isJsonRecord(estimated) ? estimated.estimatedCost : null).toBeCloseTo(
      (Math.ceil(prompt.length / 3.5) * 0.39 +
        (usage.outputTokens ?? 0) * 1.32) /
        1_000_000,
      12,
    );
    expect(estimated).toMatchObject({
      estimatedInput: true,
      estimatedOutput: true,
      usageComplete: false,
      cost: null,
    });
    const streamFailureEvidence = {
      endKind,
      requestId: "req_missing_usage_fixture",
      requestAborted: false,
      elapsedMs: expect.any(Number),
      lastOutputAgeMs: expect.any(Number),
      receivedUsage: false,
      wireAttempts: {
        count: 1,
        samples: [
          {
            number: 1,
            requestId: "req_missing_usage_fixture",
            status: 200,
            servingHost: "openuncensored",
            endedBy: "body",
            sawSseDone: true,
            streamUsageRequested: true,
            usagePayloadCount: 0,
            sawNullUsage: false,
            sawNonObjectUsage: false,
            wireFinishReason: null,
            wireError,
            invalidDataEventCount: 0,
            readErrorName: null,
          },
        ],
      },
      reportedInputTokens: null,
      reportedOutputTokens: null,
      wireUsage: {
        usagePayloadCount: 0,
        invalidDataEventCount: 0,
        sawSseDone: true,
        endedBy: "body",
        providerMarkedEstimated: false,
        inputTokens: null,
        outputTokens: null,
      },
    };
    await takeOpenUncensoredCharge(chatModel, "chat-turn");
    if (providerFailed) {
      // The provider ended the step with an error, so no usage frame could
      // follow: a counted outcome (info), not a warning, at both sites.
      // The interrupted stream remains a provider error.
      expect(providerError).toHaveBeenCalledWith(
        "[OpenUncensored] Upstream reported an interrupted stream",
        expect.objectContaining({ recovered: false }),
      );
      expect(providerInfo).toHaveBeenCalledWith(
        OperationalOutcome.OPENUNCENSORED_FAILED_STREAM_ESTIMATE,
        expect.objectContaining({
          providerReceiptId: "req_missing_usage_fixture",
          providerEndedWithError: true,
          streamFailureEvidence,
        }),
      );
      expect(providerInfo).toHaveBeenCalledWith(
        OperationalOutcome.OPENUNCENSORED_FAILED_STREAM_ESTIMATE,
        expect.objectContaining({
          streamFailureEvidence: expect.objectContaining({
            providerFailed: true,
            wireError,
          }),
        }),
      );
    } else {
      expect(providerWarn).toHaveBeenCalledWith(
        "[OpenUncensored] Stream missing output usage",
        expect.objectContaining({
          providerReceiptId: "req_missing_usage_fixture",
          streamFailureEvidence,
        }),
      );
    }
    const warn = mock<typeof logger.warn>();
    const info = mock<typeof logger.info>();
    TokenAccumulator.chargeSingleCall(
      BILLING_ROUTE,
      {
        inputTokens: usage.inputTokens ?? 0,
        outputTokens: usage.outputTokens ?? 0,
        cachedInputTokens: 0,
        cacheWriteTokens: 0,
      },
      metadata,
      { ...logger, warn, info },
    );
    const [level, other] = providerFailed ? [info, warn] : [warn, info];
    expect(other).not.toHaveBeenCalled();
    expect(level).toHaveBeenCalledTimes(1);
    expect(level.mock.calls[0]?.[0]).toBe(
      providerFailed
        ? OperationalOutcome.OPENUNCENSORED_FAILED_STEP_ESTIMATE
        : "[AI Stream] OpenUncensored token usage incomplete - billing estimated usage",
    );
    expect(level.mock.calls[0]?.[1]).toMatchObject({
      upstreamCostEvidence: "stream-error-output-estimated",
      reportedUsage: { streamFailureEvidence },
    });
  });
});
