import { generateText, streamText, tool } from "ai";
import { describe, expect, it, jest, mock, spyOn } from "bun:test";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import { createEndpointLogger } from "next-vibe/logger/server";
import { z } from "zod";

import { ApiProvider } from "../../../models/models";
import { extractLanguageModelRequestId } from "../../../media/shared/provider-job-id";
import { ChatModelId, getChatModelById } from "../../models";
import { REPEATED_EMPTY_RESPONSE_HEADER } from "../routing/content-refusal-failover";
import {
  createNanoGPT,
  NANO_GPT_TERRA_MULTIMODAL_TOOL_MAX_TOKENS,
} from "./nano-gpt";
import { ATTEMPT_REPLACE_HEADER } from "../openrouter/replacement-attempts";
import {
  activeProviderAccountHold,
  clearRouteStalls,
  isRouteStalled,
  PROVIDER_BALANCE_REPROBE_MS,
} from "../routing/route-stall-breaker";
import {
  isProviderFailureLogged,
  PROVIDER_FAILURE_LOGGED_HEADER,
  PROVIDER_FAILURE_PENDING_HEADER,
  settlePendingProviderReceipt,
} from "../wire/provider-failure-receipt";
import { nanoGptCostExtractor } from "../wire/upstream-cost";

const rateLimitBody = JSON.stringify({
  error: {
    message: "The selected model is rate limited.",
    type: "rate_limit_error",
    code: "rate_limit_exceeded",
  },
});

function rateLimited(
  retryAfter: string,
  header: "retry-after" | "retry-after-ms" = "retry-after",
): Response {
  return new Response(rateLimitBody, {
    status: 429,
    headers: {
      "content-type": "application/json",
      [header]: retryAfter,
      "x-request-id": "nano-rate-limit-fixture",
    },
  });
}

function completion(): Response {
  return Response.json({
    choices: [{ message: { content: "Complete" }, finish_reason: "stop" }],
    usage: {
      prompt_tokens: 4,
      completion_tokens: 1,
      total_tokens: 5,
      cost: 0.001,
    },
  });
}

it.each(["chat", "route failover"])(
  "prefers Entrim for GLM and requires Kitani for Qwen (%s)",
  async (path) => {
    const sent = mock(async (_input: RequestInfo | URL, _init?: RequestInit) => completion(),
    );
    const provider = createNanoGPT(
      createEndpointLogger(false, "en-US"),
      Object.assign(sent, { preconnect: fetch.preconnect }),
    );
    const providerOf = z.object({ provider: z.json().optional() });
    const sentProvider = (call: number): z.infer<typeof providerOf> => {
      const body = sent.mock.calls[call]?.[1]?.body;
      return providerOf.parse(
        JSON.parse(typeof body === "string" ? body : "{}"),
      );
    };
    const ask = async (model: string): Promise<void> => {
      if (path === "chat") {
        await generateText({
          model: provider.chat(model),
          prompt: "Offline fixture",
          maxRetries: 0,
        });
        return;
      }
      await provider.chatCompletionRequest(
        model,
        JSON.stringify({ model, messages: [] }),
        undefined,
      );
    };

    await ask("z-ai/glm-5.3-uncensored");
    // No `only` and no `allow_fallbacks: false`: another host may answer.
    expect(sentProvider(0)).toEqual({ provider: { order: ["entrim"] } });
    await ask("google/gemini-4-neon");
    expect(sentProvider(1)).toEqual({});
    await ask("qwen/qwen4-35b-a3b-uncensored");
    expect(sentProvider(2)).toEqual({
      provider: { only: ["kitani"], allow_fallbacks: false },
    });
  },
);

it("sends Muse Ember answer-only steps without declaring tools", async () => {
  const modelId = "meta/muse-ember-1.1";
  const schema = z.object({
    tool_choice: z.string().optional(),
    tools: z.array(z.json()).optional(),
  });
  const sent = mock(async (_input: RequestInfo | URL, init?: RequestInit) => {
    const request = schema.parse(
      JSON.parse(typeof init?.body === "string" ? init.body : "{}"),
    );
    if (request.tool_choice === "none") {
      return Response.json(
        { error: { code: "unsupported_parameter", param: "tool_choice" } },
        { status: 400 },
      );
    }
    return completion();
  });
  const provider = createNanoGPT(
    createEndpointLogger(false, "en-US"),
    Object.assign(sent, { preconnect: fetch.preconnect }),
  );
  const tools = { lookup: tool({ inputSchema: z.object({}) }) };
  const model = provider.chat(modelId);

  const result = await generateText({
    model,
    prompt: "Offline fixture",
    tools,
    toolChoice: "none",
    maxRetries: 0,
  });
  expect(result.text).toBe("Complete");
  expect(sent.mock.calls[0]?.[1]?.body).not.toContain('"tools"');
  expect(sent.mock.calls[0]?.[1]?.body).not.toContain('"tool_choice"');

  await generateText({
    model,
    prompt: "Offline fixture",
    tools,
    toolChoice: "auto",
    maxRetries: 0,
  });
  expect(sent.mock.calls[1]?.[1]?.body).toContain('"tools"');
  expect(sent.mock.calls[1]?.[1]?.body).toContain('"tool_choice":"auto"');
});

it("routes a successful HTTP status carrying an outage envelope through the 503 handler", async () => {
  const reporter = createEndpointLogger(false, "en-US");
  const error = spyOn(reporter, "error").mockImplementation(() => undefined);
  const body = {
    error: {
      message: "The requested service is temporarily unavailable.",
      type: "service_unavailable",
      code: "all_fallbacks_failed",
    },
  };
  const send = mock(async () =>
    Response.json(body, {
      headers: { "x-request-id": "nano-json-outage", "retry-after": "60" },
    }),
  );
  const provider = createNanoGPT(
    reporter,
    Object.assign(send, { preconnect: fetch.preconnect }),
  );
  const model = "nano-json-outage-fixture";
  const response = await provider.chatCompletionRequest(
    model,
    JSON.stringify({ model, stream: true }),
    undefined,
  );

  expect(response.status).toBe(503);
  expect(await response.json()).toEqual(body);
  expect(error).toHaveBeenCalledWith(
    "[NanoGPT] API Error",
    expect.objectContaining({
      status: 503,
      upstreamHttpStatus: 200,
      upstreamErrorCode: "all_fallbacks_failed",
      recovered: false,
    }),
  );
});

it("keeps an exhausted NanoGPT source chain visible and holds only the affected model route", async () => {
  clearRouteStalls();
  const logger = createEndpointLogger(false, "en-US");
  const message = "The model returned an empty response despite retries across available sources.";
  const send = mock(async () => new Response(
    `data: ${JSON.stringify({error: { message }})}\n\ndata: [DONE]\n\n`,
    { headers: { "content-type": "text/event-stream", "x-request-id": "fixture-empty-route" } },
  ));
  const provider = createNanoGPT(logger, Object.assign(send, { preconnect: fetch.preconnect }));
  const model = "fixture-exhausted-source";
  const response = await provider.chatCompletionRequest(model, JSON.stringify({ model, stream: true }), undefined);
  expect(await response.text()).toContain(message);
  expect(send).toHaveBeenCalledTimes(1);
  expect(isRouteStalled({ apiProvider: ApiProvider.NANO_GPT, providerModel: model })).toBe(true);
  expect(isRouteStalled({ apiProvider: ApiProvider.NANO_GPT, providerModel: "other-model" })).toBe(false);
  clearRouteStalls();
});

it("records an exhausted single-request NanoGPT replacement before returning", async () => {
  const reporter = createEndpointLogger(false, "en-US");
  const error = spyOn(reporter, "error").mockImplementation(() => undefined);
  const body = {
    error: {
      message: "The service is temporarily unavailable.",
      type: "service_unavailable",
      code: "all_fallbacks_failed",
    },
  };
  const send = mock(async () =>
    Response.json(body, {
      status: 503,
      headers: { "x-request-id": "nano-direct-outage", "retry-after": "1" },
    }),
  );
  const model = "nano-direct-outage-fixture";
  const provider = createNanoGPT(
    reporter,
    Object.assign(send, { preconnect: fetch.preconnect }),
  );
  const response = await provider.chatCompletionRequest(
    model,
    JSON.stringify({ model, stream: true }),
    undefined,
  );

  expect(send).toHaveBeenCalledTimes(1);
  expect(response.status).toBe(503);
  expect(response.headers.get("retry-after")).toBe("1");
  expect(await response.json()).toEqual(body);
  expect(error).toHaveBeenCalledTimes(1);
  expect(error).toHaveBeenCalledWith(
    "[NanoGPT] API Error",
    expect.objectContaining({
      upstreamErrorCode: "all_fallbacks_failed",
      occurrenceEvidence: expect.objectContaining({
        status: 503,
        providerRequestId: "nano-direct-outage",
        retryAfter: "1",
        ending: "not-retried",
        replacementRequestId: null,
        recovered: false,
      }),
      providerStepEvidence: expect.objectContaining({
        providerRequestId: "nano-direct-outage",
      }),
      retryEvidence: expect.objectContaining({ ending: "not-retried" }),
    }),
  );
  expect(response.headers.get(PROVIDER_FAILURE_LOGGED_HEADER)).toBe("1");
  expect(response.headers.has(PROVIDER_FAILURE_PENDING_HEADER)).toBe(false);
});

it("holds the route on an exhausted supplier chain when the turn fails over (prod 2026-12-18 Kimi 503s)", async () => {
  clearRouteStalls();
  const reporter = createEndpointLogger(false, "en-US");
  spyOn(reporter, "error").mockImplementation(() => undefined);
  const send = mock(async () =>
    Response.json(
      { error: { message: "Upstream unavailable", type: "service_unavailable", code: "all_fallbacks_failed" } },
      { status: 503, headers: { "x-request-id": "nano-exhausted-fixture" } },
    ),
  );
  const model = "fixture-exhausted-with-alternate";
  const provider = createNanoGPT(
    reporter,
    Object.assign(send, { preconnect: fetch.preconnect }),
    undefined,
    model,
    undefined,
    true,
  );
  const response = await provider.chatCompletionRequest(model, JSON.stringify({ model, stream: true }), undefined);
  expect(response.status).toBe(503);
  // No SDK retry: the turn moves to the alternate route at once.
  expect(send).toHaveBeenCalledTimes(1);
  expect(isRouteStalled({ apiProvider: ApiProvider.NANO_GPT, providerModel: model })).toBe(true);
  clearRouteStalls();
});

it("uses the request header for JSON and the replacement receipt for a streamed retry", async () => {
  const reporter = createEndpointLogger(false, "en-US");
  const error = spyOn(reporter, "error").mockImplementation(() => undefined);
  const providerModel = "receipt-fixture";
  const route = { apiProvider: ApiProvider.NANO_GPT, providerModel };
  const json = Response.json({
    id: "chatcmpl-json",
    choices: [{ message: { content: "JSON" }, finish_reason: "stop" }],
  }, { headers: { "x-request-id": "nano-json-receipt" } });
  const stream = (receiptId: string, chunks: string[]): Response =>
    new Response(chunks.join("\n\n") + "\n\n", {
      headers: { "content-type": "text/event-stream", "x-request-id": receiptId },
    });
  const original = stream("nano-original-receipt", [
    'data: {"id":"chatcmpl-first","choices":[]}',
    'data: {"choices":[{"index":0,"delta":{"reasoning_content":"Preparing a tool call"}}]}',
    'data: {"error":{"message":"Malformed tool call","code":"malformed_tool_call"}}',
    "data: [DONE]",
  ]);
  const replacement = stream("nano-replacement-receipt", [
    'data: {"id":"chatcmpl-second","choices":[{"index":0,"delta":{"content":"streamed"},"finish_reason":"stop"}]}',
    'data: {"choices":[],"usage":{"prompt_tokens":4,"completion_tokens":1,"cost":0.001}}',
    "data: [DONE]",
  ]);
  const request = mock(async () => replacement)
    .mockImplementationOnce(async () => json)
    .mockImplementationOnce(async () => original);
  const model = createNanoGPT(
    reporter,
    Object.assign(request, { preconnect: fetch.preconnect }),
  ).chat(providerModel);

  const generated = await generateText({ model, prompt: "JSON fixture" });
  expect(extractLanguageModelRequestId(generated.response)).toBe("nano-json-receipt");
  expect(isRouteStalled(route)).toBe(false);
  const result = streamText({
    model,
    prompt: "Stream fixture",
    headers: { [ATTEMPT_REPLACE_HEADER]: "1" },
  });
  expect(await result.text).toBe("streamed");
  // The re-send answered, so the route stays in use.
  expect(isRouteStalled(route)).toBe(false);
  expect(extractLanguageModelRequestId(await result.response, await result.providerMetadata))
    .toBe("nano-replacement-receipt");
  expect((await result.providerMetadata)?.["nano-gpt"]).toMatchObject({ usage: { cost: 0.001 } });
  expect(request).toHaveBeenCalledTimes(3);
  expect(error).toHaveBeenCalledWith(
    "[NanoGPT] Upstream reported a malformed tool call",
    expect.objectContaining({
      providerRequestId: "nano-original-receipt",
      recovered: true,
      streamFailureEvidence: expect.objectContaining({
        answerChars: 0,
        reasoningChars: "Preparing a tool call".length,
        toolInputEvents: 0,
      }),
      replacementReceipt: expect.objectContaining({
        providerRequestId: "nano-replacement-receipt",
        finishBoundary: "stop",
        elapsedMs: expect.any(Number),
        toolInputEvents: 0,
      }),
    }),
  );
});

// Prod 2026-12-27 19:33 and 21:09 (yz7ImLxae7-i-xiD): GLM 5.4 Uncensored Promo
// has one route; both attempts ended in an unreadable call and the turn was lost.
it.each([
  { thirdIsBroken: false, visible: false },
  { thirdIsBroken: false, visible: true },
  { thirdIsBroken: true, visible: false },
])(
  "tells the model once that its call did not run when no other route is left: %o",
  async ({ thirdIsBroken, visible }) => {
    const reporter = createEndpointLogger(false, "en-US");
    using error = spyOn(reporter, "error").mockImplementation(() => undefined);
    const providerModel = "broken-call-fixture";
    const stream = (id: string, events: string[]): Response =>
      new Response(events.map((event) => `data: ${event}\n\n`).join(""), {
        headers: { "content-type": "text/event-stream", "x-request-id": id },
      });
    const broken = (id: string): Response =>
      stream(id, [
        JSON.stringify({
          choices: [
            {
              index: 0,
              delta: visible
                ? { content: "Dropped" }
                : { reasoning_content: "Preparing" },
            },
          ],
        }),
        '{"error":{"message":"Malformed tool call","code":"malformed_tool_call"}}',
        "[DONE]",
      ]);
    const bodies: string[] = [];
    const request = mock(
      async (input: RequestInfo | URL, init?: RequestInit) => {
        expect(String(input)).toContain("/chat/completions");
        bodies.push(typeof init?.body === "string" ? init.body : "");
        const id = `fixture-${String(bodies.length)}`;
        return bodies.length < 3 || thirdIsBroken
          ? broken(id)
          : stream(id, [
              '{"choices":[{"index":0,"delta":{"content":"Answer"},"finish_reason":"stop"}]}',
              "[DONE]",
            ]);
      },
    );
    const failures: string[] = [];
    const result = streamText({
      model: createNanoGPT(
        reporter,
        Object.assign(request, { preconnect: fetch.preconnect }),
      ).chat(providerModel),
      prompt: "Offline fixture",
      maxRetries: 0,
      headers: { [ATTEMPT_REPLACE_HEADER]: "1" },
      onError: ({ error: cause }) => {
        failures.push(String(cause));
      },
    });
    try {
      const text = await result.text.then(
        (answer) => answer,
        () => null,
      );
      expect(bodies).toHaveLength(3);
      expect(bodies[1]).toBe(bodies[0] ?? "");
      const [first, , third] = bodies.map(
        (body) => JSON.parse(body).messages.length,
      );
      expect(third).toBe(first + 1);
      expect(bodies[2]).toContain("a tool call that could not be read");
      if (thirdIsBroken) {
        expect(failures).toHaveLength(1);
      } else {
        expect(failures).toEqual([]);
        expect(text).toContain("Answer");
      }
      // Every failed attempt keeps its row.
      expect(
        error.mock.calls.map(([, evidence]) => evidence),
      ).toEqual(
        Array.from({ length: thirdIsBroken ? 3 : 2 }, () =>
          expect.objectContaining({ recovered: !thirdIsBroken }),
        ),
      );
    } finally {
      clearRouteStalls();
    }
  },
);

it("routes a replaceable NanoGPT stream with no finish event to the configured alternate", async () => {
  const reporter = createEndpointLogger(false, "en-US");
  using error = spyOn(reporter, "error").mockImplementation(() => undefined);
  const providerModel = "openuncensored/deepseek-v4.1-flash-1214-uncensored";
  const replacementModel = "deepseek-v4.1-flash-1214-uncensored";
  const stream = (id: string, events: string[]): Response =>
    new Response(events.map((event) => `data: ${event}\n\n`).join(""), {
      headers: { "content-type": "text/event-stream", "x-request-id": id },
    });
  const request = mock(async () =>
    stream("fixture-incomplete", [
      '{"choices":[{"index":0,"delta":{"content":"Partial"},"finish_reason":null}]}',
    ]),
  );
  const alternate = mock(async () =>
    stream("fixture-complete", [
      '{"choices":[{"index":0,"delta":{"content":"Complete"},"finish_reason":"stop"}]}',
      "[DONE]",
    ]),
  );
  const model = createNanoGPT(
    reporter,
    Object.assign(request, { preconnect: fetch.preconnect }),
    undefined,
    undefined,
    {
      providerModel,
      route: {
        ...getChatModelById(ChatModelId.DEEPSEEK_V4_1_FLASH_1214_UNCENSORED),
        apiProvider: ApiProvider.OPENUNCENSORED,
        providerModel: replacementModel,
      },
      send: alternate,
    },
  ).chat(providerModel);
  try {
    const result = streamText({
      model,
      prompt: "Offline fixture",
      maxRetries: 0,
      headers: { [ATTEMPT_REPLACE_HEADER]: "1" },
    });
    expect(await result.finishReason).toBe("stop");
    expect(await result.text).toContain("Complete");
    expect(request).toHaveBeenCalledTimes(1);
    expect(alternate).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledWith(
      "[NanoGPT] Upstream stream ended before the completion event",
      expect.objectContaining({
        providerRequestId: "fixture-incomplete",
        recovered: true,
        replacementReceipt: expect.objectContaining({
          providerRequestId: "fixture-complete",
        }),
      }),
    );
  } finally {
    clearRouteStalls();
  }
});

it.each([false, true])(
  "keeps the active NanoGPT receipt when a retried tool call finishes together with usage: %s",
  async (hasReplacementId) => {
    const logger = createEndpointLogger(false, "en-US");
    spyOn(logger, "error").mockImplementation(() => undefined);
    const originalId = "nano-original-paid";
    const replacementId = hasReplacementId ? "nano-replacement-paid" : null;
    const originalCost = 0.09;
    const replacementCost = 0.013;
    const sse = (receiptId: string | null, chunks: string[]): Response =>
      new Response(chunks.join("\n\n") + "\n\n", {
        headers: {
          "content-type": "text/event-stream",
          ...(receiptId ? { "x-request-id": receiptId } : {}),
        },
      });
    const usage = (cost: number) => ({
      prompt_tokens: 40,
      completion_tokens: 12,
      cost,
    });
    const original = sse(originalId, [
      `data: ${JSON.stringify({
        choices: [{ index: 0, delta: { content: "Discard this" } }],
        usage: usage(originalCost),
      })}`,
      'data: {"error":{"message":"Malformed tool call","code":"malformed_tool_call"}}',
      "data: [DONE]",
    ]);
    const replacement = sse(replacementId, [
      `data: ${JSON.stringify({
        choices: [{
          index: 0,
          delta: {
            tool_calls: [{
              index: 0,
              id: "call-replacement",
              type: "function",
              function: { name: "lookup", arguments: "{}" },
            }],
          },
          finish_reason: "tool_calls",
        }],
        usage: usage(replacementCost),
      })}`,
      "data: [DONE]",
    ]);
    const request = mock(async () => replacement)
      .mockImplementationOnce(async () => original);
    const model = createNanoGPT(
      logger,
      Object.assign(request, { preconnect: fetch.preconnect }),
    ).chat("receipt-tool-fixture");
    const result = streamText({
      model,
      prompt: "Tool receipt fixture",
      headers: { [ATTEMPT_REPLACE_HEADER]: "1" },
    });

    expect(await result.finishReason).toBe("tool-calls");
    expect(request).toHaveBeenCalledTimes(2);
    const metadata = await result.providerMetadata;
    expect(metadata?.["nano-gpt"]).toMatchObject({
      requestId: replacementId,
      usage: { cost: replacementCost },
    });
    expect(extractLanguageModelRequestId(await result.response, metadata))
      .toBe(replacementId ?? undefined);
  },
);

it("resets NanoGPT cost evidence without counting the standalone receipt announcement", () => {
  const extractor = nanoGptCostExtractor.createStreamExtractor();
  extractor.processChunk({
    choices: [],
    nano_gpt_receipt_id: "nano-original-paid",
    usage: { cost: 0.013 },
  });
  expect(extractor.buildMetadata()?.[ApiProvider.NANO_GPT]).toEqual({
    requestId: "nano-original-paid",
    usage: { cost: 0.013 },
  });

  extractor.processChunk({ choices: [], nano_gpt_receipt_id: null });
  expect(extractor.buildMetadata()?.[ApiProvider.NANO_GPT]).toMatchObject({
    requestId: null,
    missingCostEvidence: { sawUsage: false, rawUsageCost: null, chunkCount: 0 },
  });

  extractor.processChunk({
    choices: [],
    nano_gpt_receipt_id: null,
    usage: { prompt_tokens: 14, completion_tokens: 2 },
  });
  expect(extractor.buildMetadata()?.[ApiProvider.NANO_GPT]).toMatchObject({
    requestId: null,
    missingCostEvidence: {
      sawUsage: true,
      promptTokens: 14,
      completionTokens: 2,
      chunkCount: 1,
    },
  });
});

it("keeps NanoGPT's own receipt after a route failover and ignores the next route's usage", () => {
  const extractor = nanoGptCostExtractor.createStreamExtractor();
  extractor.processChunk({ choices: [], nano_gpt_receipt_id: "nano-malformed-2" });
  extractor.processChunk({
    choices: [],
    usage: { prompt_tokens: 40, completion_tokens: 30 },
    x_nanogpt_pricing: { costUsd: 0.0004, currency: "USD" },
  });
  extractor.processChunk({
    choices: [],
    nano_gpt_route_failover: "openuncensored:glm-5.3-uncensored",
  });
  // The next route's usage is its own charge row (route-failover.ts).
  extractor.processChunk({
    choices: [],
    usage: { prompt_tokens: 40, completion_tokens: 12, cost: 0.0017 },
  });
  expect(extractor.buildMetadata()?.[ApiProvider.NANO_GPT]).toEqual({
    requestId: "nano-malformed-2",
    routeFailover: "openuncensored:glm-5.3-uncensored",
    usage: { cost: 0.0004 },
  });
});

describe("NanoGPT upstream errors", () => {
  it.each([null, "0"])("repeats an explicit upstream 429 only with a retry time (%s)", async (retryAfter) => {
    clearRouteStalls();
    const reporter = createEndpointLogger(false, "en-US");
    const error = spyOn(reporter, "error").mockImplementation(() => undefined);
    const request = mock(async () => completion()).mockImplementationOnce(async () =>
      Response.json({
        error: {
          code: "upstream_rate_limited",
          type: "rate_limit_error",
          message: "Rate limit exceeded. Please try again later.",
        },
      }, {
        status: 429,
        headers: {
          "x-request-id": "nano-upstream-limit-fixture",
          ...(retryAfter === null ? {} : { "retry-after": retryAfter }),
        },
      }),
    );
    const model = createNanoGPT(
      reporter,
      Object.assign(request, { preconnect: fetch.preconnect }),
    ).chat("upstream-rate-limit-fixture");
    const result = generateText({ model, prompt: "Offline fixture" });
    if (retryAfter === null) {
      await expect(result).rejects.toMatchObject({ statusCode: 429, isRetryable: false });
    } else {
      await expect(result).resolves.toMatchObject({ text: "Complete" });
    }
    expect(request).toHaveBeenCalledTimes(retryAfter === null ? 1 : 2);
    expect(error).toHaveBeenCalledWith(
      "[NanoGPT] API Error",
      expect.objectContaining({
        status: 429,
        upstreamErrorCode: "upstream_rate_limited",
        retryAfter,
        providerRequestId: "nano-upstream-limit-fixture",
        recovered: retryAfter !== null,
      }),
    );
    expect(
      isRouteStalled({
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "upstream-rate-limit-fixture",
      }),
    ).toBe(retryAfter === null);
  });

  it("records the model overload code and preserves the vendor's retry window", async () => {
    clearRouteStalls();
    const reporter = createEndpointLogger(false, "en-US");
    const error = spyOn(reporter, "error").mockImplementation(() => undefined);
    const request = mock(async () =>
      Response.json(
        {
          error: {
            code: "model_overloaded",
            type: "rate_limit_exceeded",
            message: "Model is temporarily overloaded.",
          },
        },
        {
          status: 429,
          headers: {
            "retry-after": "60",
            "x-request-id": "nano-overload-fixture",
          },
        },
      ),
    );
    const model = createNanoGPT(
      reporter,
      Object.assign(request, { preconnect: fetch.preconnect }),
    ).chat("deepseek/deepseek-v4.1-flash-uncensored");

    await expect(generateText({ model, prompt: "Offline fixture" })).rejects.toMatchObject({
      statusCode: 429,
      isRetryable: false,
      responseHeaders: { "retry-after": "60" },
    });
    expect(request).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledWith(
      "[NanoGPT] API Error",
      expect.objectContaining({
        status: 429,
        upstreamErrorCode: "model_overloaded",
        providerRequestId: "nano-overload-fixture",
        rateLimitEvidence: expect.objectContaining({ retryDelayMs: 60_000 }),
      }),
    );
    const route = {
      apiProvider: ApiProvider.NANO_GPT,
      providerModel: "deepseek/deepseek-v4.1-flash-uncensored",
    };
    const now = Date.now();
    expect(isRouteStalled(route, now)).toBe(true);
    expect(isRouteStalled(route, now + 60_001)).toBe(false);
  });

  it("returns a short model overload immediately when a bridge has another provider", async () => {
    const reporter = createEndpointLogger(false, "en-US");
    const error = spyOn(reporter, "error").mockImplementation(() => undefined);
    const request = mock(async () =>
      Response.json(
        { error: { code: "model_overloaded", message: "Model overloaded" } },
        {
          status: 429,
          headers: {
            "retry-after": "5",
            "x-request-id": "nano-bridge-overload",
          },
        },
      ),
    );
    const providerModel = "bridge-overload-fixture";
    const model = createNanoGPT(
      reporter,
      Object.assign(request, { preconnect: fetch.preconnect }),
      undefined,
      undefined,
      undefined,
      true,
    ).chat(providerModel);

    await expect(generateText({ model, prompt: "Offline fixture" })).rejects.toMatchObject({
      statusCode: 429,
      isRetryable: false,
      responseHeaders: { "retry-after": "5" },
    });
    expect(request).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledWith(
      "[NanoGPT] API Error",
      expect.objectContaining({
        status: 429,
        upstreamErrorCode: "model_overloaded",
        providerRequestId: "nano-bridge-overload",
        rateLimitEvidence: expect.objectContaining({ retryDelayMs: 5000 }),
      }),
    );
    expect(isRouteStalled({ apiProvider: ApiProvider.NANO_GPT, providerModel })).toBe(false);
  });

  it("skips retries and holds the route on 429 temporarily overloaded without Retry-After or code", async () => {
    clearRouteStalls();
    const reporter = createEndpointLogger(false, "en-US");
    const error = spyOn(reporter, "error").mockImplementation(() => undefined);
    const request = mock(async () =>
      Response.json(
        {
          error: {
            message:
              "Model is temporarily overloaded. Please try again after 60 seconds or choose another model.",
          },
        },
        {
          status: 429,
          headers: { "x-request-id": "nano-overload-no-header" },
        },
      ),
    );
    const model = createNanoGPT(
      reporter,
      Object.assign(request, { preconnect: fetch.preconnect }),
    ).chat("deepseek/deepseek-v4.1-flash-uncensored");

    await expect(
      generateText({ model, prompt: "Offline fixture" }),
    ).rejects.toMatchObject({
      statusCode: 429,
      isRetryable: false,
    });
    expect(request).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledTimes(1);
    expect(
      isRouteStalled({
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "deepseek/deepseek-v4.1-flash-uncensored",
      }),
    ).toBe(true);
  });

  it.each([
    ["deepseek/deepseek-v4.1-flash-uncensored", "20736"],
    ["yetalabs/kimi-k3.1-pro-abliterated", "21854"],
  ])(
    "surfaces the quota window for %s and lets a fresh request proceed",
    async (modelId, retryAfter) => {
      clearRouteStalls();
      const reporter = createEndpointLogger(false, "en-US");
      const error = spyOn(reporter, "error").mockImplementation(
        () => undefined,
      );
      const request = mock(async () => completion()).mockImplementationOnce(
        async () => rateLimited(retryAfter),
      );
      const model = createNanoGPT(
        reporter,
        Object.assign(request, { preconnect: fetch.preconnect }),
      ).chat(modelId);

      await expect(
        generateText({ model, prompt: "Offline fixture" }),
      ).rejects.toMatchObject({
        statusCode: 429,
        isRetryable: false,
        message: "The selected model is rate limited.",
        responseBody: rateLimitBody,
        responseHeaders: {
          "retry-after": retryAfter,
          "x-request-id": "nano-rate-limit-fixture",
        },
      });
      expect(request).toHaveBeenCalledTimes(1);
      expect(error).toHaveBeenCalledTimes(1);
      expect(error).toHaveBeenCalledWith(
        "[NanoGPT] API Error",
        expect.objectContaining({
          upstreamErrorCode: "rate_limit_exceeded",
          model: modelId,
          rateLimitEvidence: expect.objectContaining({
            retryDelayMs: Number(retryAfter) * 1000,
          }),
        }),
      );

      const result = await generateText({ model, prompt: "Fresh fixture" });
      expect(result.text).toBe("Complete");
      expect(result.providerMetadata?.["nano-gpt"]).toMatchObject({
        usage: { cost: 0.001 },
      });
      expect(request).toHaveBeenCalledTimes(2);
    },
  );

  it("preserves a typed quota rejection before any streamed output", async () => {
    const reporter = createEndpointLogger(false, "en-US");
    spyOn(reporter, "error").mockImplementation(() => undefined);
    const request = mock(async () => rateLimited("21854"));
    const model = createNanoGPT(
      reporter,
      Object.assign(request, { preconnect: fetch.preconnect }),
    ).chat("yetalabs/kimi-k3.1-pro-abliterated");

    const result = streamText({
      model,
      prompt: "Offline fixture",
      maxRetries: 1,
      onError: () => undefined,
    });
    const errors = [];
    for await (const part of result.fullStream) {
      if (part.type === "error") {
        errors.push(part.error);
      }
    }
    expect(errors).toHaveLength(1);
    expect(errors[0]).toMatchObject({
      name: "AI_APICallError",
      statusCode: 429,
      isRetryable: false,
      responseHeaders: { "retry-after": "21854" },
    });
    expect(request).toHaveBeenCalledTimes(1);
  });

  it.each([
    ["retry-after", new Date(Date.now() + 120_000).toUTCString()],
    ["retry-after-ms", "120000"],
  ] satisfies ["retry-after" | "retry-after-ms", string][])(
    "honors a long %s window",
    async (header, value) => {
      const reporter = createEndpointLogger(false, "en-US");
      spyOn(reporter, "error").mockImplementation(() => undefined);
      const request = mock(async () => rateLimited(value, header));
      const model = createNanoGPT(
        reporter,
        Object.assign(request, { preconnect: fetch.preconnect }),
      ).chat("fixture-model");

      await expect(
        generateText({ model, prompt: "Offline fixture" }),
      ).rejects.toMatchObject({ statusCode: 429, isRetryable: false });
      expect(request).toHaveBeenCalledTimes(1);
    },
  );

  it("still retries a short NanoGPT throttle and retains the successful receipt", async () => {
    // Prod 2026-12-07 12:40:41 (ORo-ma): a 1 s model_overloaded 429 whose
    // retry answered the turn was logged as an API error.
    const reporter = createEndpointLogger(false, "en-US");
    const error = spyOn(reporter, "error").mockImplementation(() => undefined);
    const info = spyOn(reporter, "info").mockImplementation(() => undefined);
    const request = mock(async () => completion()).mockImplementationOnce(
      async () => rateLimited("0"),
    );
    const model = createNanoGPT(
      reporter,
      Object.assign(request, { preconnect: fetch.preconnect }),
    ).chat("fixture-model");

    const result = await generateText({ model, prompt: "Offline fixture" });
    expect(result.providerMetadata?.["nano-gpt"]).toMatchObject({
      usage: { cost: 0.001 },
    });
    expect(request).toHaveBeenCalledTimes(2);
    // A failure the retry recovered is still a vendor failure: one error row
    // marked recovered (owner 2026-12-11).
    expect(error).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledWith(
      "[NanoGPT] API Error",
      expect.objectContaining({
        status: 429,
        recovered: true,
        occurrenceEvidence: expect.objectContaining({
          status: 429,
          upstreamErrorCode: "rate_limit_exceeded",
          failedAttempts: 1,
          replacementStatus: 200,
          recovered: true,
        }),
        retryEvidence: {
          failedAttempts: 1,
          ending: "recovered",
          recoveredBy: "sdk-retry",
          recoveredRoute: "nano-gpt:fixture-model",
          replacementReceipt: { status: 200, providerRequestId: undefined },
          earlierAttempts: [],
        },
      }),
    );
    expect(info).not.toHaveBeenCalledWith(
      OperationalOutcome.PROVIDER_ATTEMPT_RECOVERED_ON_RETRY,
      expect.anything(),
    );
  });

  it.each([true, false])(
    "classifies a retried HTTP 503 with a 200 SSE body by its terminal outcome (%s)",
    async (recovered) => {
      const reporter = createEndpointLogger(false, "en-US");
      const error = spyOn(reporter, "error").mockImplementation(() => undefined);
      const response = new Response(
        recovered
          ? 'data: {"choices":[{"index":0,"delta":{"content":"complete"},"finish_reason":"stop"}]}\n\ndata: [DONE]\n\n'
          : 'data: {"choices":[{"index":0,"delta":{"content":"partial"}}]}\n\n',
        { headers: { "content-type": "text/event-stream", "x-request-id": "nano-replacement-503" } },
      );
      const request = mock(async () => response).mockImplementationOnce(
        async () => Response.json(
          { error: { message: "Upstream unavailable", code: "all_fallbacks_failed" } },
          {
            status: 503,
            headers: {
              "x-request-id": "nano-failed-503",
              date: "Wed, 01 Jan 2025 12:00:00 GMT",
            },
          },
        ),
      );
      const model = createNanoGPT(
        reporter,
        Object.assign(request, { preconnect: fetch.preconnect }),
      ).chat("receipt-503-fixture");
      const result = streamText({ model, prompt: "Offline fixture" });
      expect(await result.text).toBe(recovered ? "complete" : "partial");
      expect(request).toHaveBeenCalledTimes(2);
      expect(error).toHaveBeenCalledWith("[NanoGPT] API Error", expect.objectContaining({
        status: 503,
        recovered,
        occurrenceEvidence: expect.objectContaining({
          status: 503,
          providerRequestId: "nano-failed-503",
          replacementRequestId: "nano-replacement-503",
          replacementStatus: 200,
          replacementFinish: recovered ? "stop" : null,
          recovered,
        }),
        gatewayEvidence: expect.objectContaining({
          requestStartedAt: expect.stringMatching(/^\d{4}-\d{2}-\d{2}T/),
          responseDate: "2025-01-01T12:00:00.000Z",
        }),
        retryEvidence: expect.objectContaining({
          ending: recovered ? "recovered" : "replacement-incomplete",
          replacementReceipt: expect.objectContaining({
            providerRequestId: "nano-replacement-503",
            finishBoundary: recovered ? "stop" : null,
          }),
        }),
      }));
    },
  );

  it("logs a held throttle when the turn stops during the retry wait", async () => {
    const reporter = createEndpointLogger(false, "en-US");
    const error = spyOn(reporter, "error").mockImplementation(() => undefined);
    const stop = new AbortController();
    const request = mock(async () => {
      queueMicrotask(() => stop.abort());
      return rateLimited("5");
    });
    const model = createNanoGPT(
      reporter,
      Object.assign(request, { preconnect: fetch.preconnect }),
    ).chat("fixture-model");

    await expect(
      generateText({
        model,
        prompt: "Offline fixture",
        abortSignal: stop.signal,
      }),
    ).rejects.toBeDefined();
    expect(request).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledWith(
      "[NanoGPT] API Error",
      expect.objectContaining({
        status: 429,
        retryEvidence: {
          failedAttempts: 1,
          ending: "request-aborted",
          earlierAttempts: [],
        },
      }),
    );
  });

  it("logs a held failure whose caller never retries", async () => {
    jest.useFakeTimers();
    try {
      const reporter = createEndpointLogger(false, "en-US");
      const error = spyOn(reporter, "error").mockImplementation(
        () => undefined,
      );
      const request = mock(async () =>
        Response.json(
          { error: { code: "model_overloaded", message: "Model overloaded" } },
          { status: 429, headers: { "retry-after": "5" } },
        ),
      );
      const model = createNanoGPT(
        reporter,
        Object.assign(request, { preconnect: fetch.preconnect }),
      ).chat("fixture-model");

      await expect(
        generateText({ model, prompt: "Offline fixture", maxRetries: 0 }),
      ).rejects.toMatchObject({
        statusCode: 429,
        responseHeaders: {
          [PROVIDER_FAILURE_PENDING_HEADER]: expect.any(String),
          "retry-after": "5",
        },
      });
      expect(error).not.toHaveBeenCalled();
      jest.advanceTimersByTime(65_000);
      expect(error).toHaveBeenCalledTimes(1);
      expect(error).toHaveBeenCalledWith(
        "[NanoGPT] API Error",
        expect.objectContaining({
          retryEvidence: expect.objectContaining({
            failedAttempts: 1,
            ending: "retry-not-started",
          }),
        }),
      );
    } finally {
      jest.useRealTimers();
    }
  });

  it("flushes a held failure at once when the route failover takes the request over", async () => {
    jest.useFakeTimers();
    try {
      const reporter = createEndpointLogger(false, "en-US");
      const error = spyOn(reporter, "error").mockImplementation(
        () => undefined,
      );
      const request = mock(async () =>
        Response.json(
          { error: { code: "model_overloaded", message: "Model overloaded" } },
          {
            status: 429,
            headers: { "retry-after": "5", "x-request-id": "req_takeover_1" },
          },
        ),
      );
      const model = createNanoGPT(
        reporter,
        Object.assign(request, { preconnect: fetch.preconnect }),
      ).chat("fixture-model");

      await expect(
        generateText({ model, prompt: "Offline fixture", maxRetries: 0 }),
      ).rejects.toBeDefined();
      expect(error).not.toHaveBeenCalled();
      expect(
        settlePendingProviderReceipt("req_takeover_1", { recovered: true }),
      ).toBe(true);
      expect(error).toHaveBeenCalledTimes(1);
      expect(error).toHaveBeenCalledWith(
        "[NanoGPT] API Error",
        expect.objectContaining({
          recovered: true,
          retryEvidence: expect.objectContaining({
            failedAttempts: 1,
            ending: "taken-over-by-route-failover",
            recoveredBy: "route-failover",
          }),
        }),
      );
      jest.advanceTimersByTime(65_000);
      expect(error).toHaveBeenCalledTimes(1);
    } finally {
      jest.useRealTimers();
    }
  });

  it.each(["model_temporarily_unavailable", "all_fallbacks_failed"])(
    "preserves the SDK error and retry hint while grouping %s",
    async (code) => {
      const reporter = createEndpointLogger(false, "en-US");
      const error = spyOn(reporter, "error").mockImplementation(
        () => undefined,
      );
      const modelId = "TheDrummer/Artemis-v1.1";
      const body = JSON.stringify({
        error: {
          message: "Model temporarily unavailable. Supplier detail fixture.",
          type: "service_unavailable",
          code,
        },
      });
      let requestNumber = 0;
      const fetchImpl = Object.assign(
        async () =>
          new Response(body, {
            status: 503,
            headers: {
              "content-type": "application/json",
              "retry-after": "30",
              // The SDK prefers this header: retry at once in the fixture.
              "retry-after-ms": "1",
              "x-request-id": `nano-outage-fixture-${++requestNumber}`,
              date: "Wed, 01 Jan 2025 12:00:00 GMT",
            },
          }),
        { preconnect: fetch.preconnect },
      );
      const model = createNanoGPT(reporter, fetchImpl).chat(modelId);

      const rejection = await generateText({
        model,
        prompt: "Offline fixture",
      }).then(
        () => null,
        (failure: Error) => failure,
      );
      expect(rejection).toMatchObject({
        lastError: {
          statusCode: 503,
          isRetryable: true,
          responseBody: body,
          responseHeaders: { "retry-after": "30" },
        },
      });
      // The row below is the event's error row: the chat loop's error part
      // for this rejection is info (prod 12-17: receipt + loop row per event).
      expect(isProviderFailureLogged(rejection)).toBe(true);
      // One row per failed request: the three SDK attempts of one outage.
      expect(error).toHaveBeenCalledTimes(1);
      const attempt = {
        status: 503,
        upstreamErrorCode: code,
        retryAfter: "30",
        responseDate: "2025-01-01T12:00:00.000Z",
        errorBodyInterrupted: false,
      };
      expect(error.mock.calls[0]?.[0]).toBe("[NanoGPT] API Error");
      const loggedFailure = error.mock.calls[0]?.[1];
      expect(loggedFailure).toMatchObject({
        status: 503,
        upstreamResponseKind: "api",
        upstreamErrorCode: code,
        model: modelId,
        occurrenceEvidence: expect.objectContaining({
          firstFailedRequestId: "nano-outage-fixture-1",
          providerRequestId: "nano-outage-fixture-3",
        }),
        providerStepEvidence: expect.objectContaining({
          providerRequestId: "nano-outage-fixture-3",
          requestStartedAt: expect.stringMatching(/^\d{4}-\d{2}-\d{2}T/),
          responseDate: "2025-01-01T12:00:00.000Z",
          retryAfter: "30",
          requestShape: expect.objectContaining({ parsed: true, messages: 1 }),
        }),
        recovered: false,
        retryEvidence: {
          failedAttempts: 3,
          ending: "retries-exhausted",
          earlierAttempts: [
            { ...attempt, providerRequestId: "nano-outage-fixture-1" },
            { ...attempt, providerRequestId: "nano-outage-fixture-2" },
          ],
        },
      });
      expect(loggedFailure).toHaveProperty("retryEvidence.earlierAttempts.0.requestStartedAt", expect.any(String));
      expect(loggedFailure).toHaveProperty("retryEvidence.earlierAttempts.0.attemptElapsedMs", expect.any(Number));
      expect(loggedFailure).toHaveProperty("retryEvidence.earlierAttempts.0.errorBodyReadMs", expect.any(Number));
      expect(JSON.stringify(error.mock.calls)).not.toContain(
        "Supplier detail fixture.",
      );
    },
  );

  it("keeps the HTTP failure when its response body disconnects", async () => {
    const logger = createEndpointLogger(false, "en-US");
    const error = mock<typeof logger.error>(() => undefined);
    const send = mock(async () => new Response(
      new ReadableStream({
        start: (controller): void => controller.error(new Error("Fixture reset")),
      }),
      {
        status: 502,
        headers: { "retry-after": "120", "x-request-id": "nano-reset-fixture" },
      },
    ));
    const provider = createNanoGPT(
      { ...logger, error },
      Object.assign(send, { preconnect: fetch.preconnect }),
    );
    const result = await generateText({
      model: provider.chat("z-ai/glm-5.3-uncensored"),
      prompt: "Fixture",
      maxRetries: 0,
    }).then(() => null, (failure: Error) => failure);
    expect(result).toMatchObject({ statusCode: 502 });
    expect(isProviderFailureLogged(result)).toBe(true);
    expect(error.mock.calls[0]?.[0]).toBe("[NanoGPT] API Error");
    const loggedFailure = error.mock.calls[0]?.[1];
    expect(loggedFailure).toMatchObject({
      status: 502,
      providerRequestId: "nano-reset-fixture",
      upstreamResponseKind: "interrupted-body",
      gatewayEvidence: { bodyPresent: null, errorBodyInterrupted: true },
    });
    expect(loggedFailure).toHaveProperty("gatewayEvidence.attemptElapsedMs", expect.any(Number));
  });

  it("keeps the request role order for a messages rejection without logging text", async () => {
    const reporter = createEndpointLogger(false, "en-US");
    const error = spyOn(reporter, "error").mockImplementation(() => undefined);
    const fetchImpl = Object.assign(
      async () =>
        Response.json(
          {
            error: {
              message: "Invalid messages",
              type: "invalid_request_error",
              code: "invalid_request_error",
              param: "messages",
            },
          },
          { status: 400 },
        ),
      { preconnect: fetch.preconnect },
    );
    const model = createNanoGPT(reporter, fetchImpl).chat("meta/muse-ember-1.1");

    await expect(generateText({
      model,
      system: "Private fixture system message",
      messages: [
        { role: "user", content: "Private fixture question" },
        { role: "assistant", content: "Private fixture answer" },
        { role: "user", content: "Private fixture follow-up" },
      ],
      maxRetries: 0,
    })).rejects.toMatchObject({ statusCode: 400 });
    expect(error.mock.calls[0]?.[1]).toMatchObject({
      requestShape: { messages: 4, messageRolesTail: "system,user,assistant,user" },
      providerStepEvidence: { upstreamErrorParam: "messages" },
    });
    expect(JSON.stringify(error.mock.calls)).not.toContain("Private fixture");
  });

  it.each([502, 503])("honors a long gateway retry hint and labels an empty HTTP %s", async (status) => {
    const reporter = createEndpointLogger(false, "en-US");
    const error = spyOn(reporter, "error").mockImplementation(() => undefined);
    const request = mock(async () => new Response(null, {
      status,
      headers: {
        "retry-after-ms": "120000",
        server: "fixture-gateway",
        date: status === 502 ? "Wed, 01 Jan 2025 12:00:00 GMT" : "private-malformed-value",
      },
    }));
    const model = createNanoGPT(reporter, Object.assign(request, {
      preconnect: fetch.preconnect,
    })).chat("gateway-receipt-fixture");
    await expect(generateText({ model, prompt: "Offline fixture" })).rejects.toMatchObject({
      statusCode: status,
      isRetryable: false,
      responseHeaders: { "retry-after-ms": "120000" },
    });
    expect(request).toHaveBeenCalledTimes(1);
    expect(error.mock.calls[0]?.[0]).toBe("[NanoGPT] API Error");
    const loggedFailure = error.mock.calls[0]?.[1];
    expect(loggedFailure).toMatchObject({
      status,
      recovered: false,
      upstreamResponseKind: "empty-gateway",
      gatewayEvidence: {
        requestStartedAt: expect.stringMatching(/^\d{4}-\d{2}-\d{2}T/),
        responseDate: status === 502 ? "2025-01-01T12:00:00.000Z" : null,
        errorBodyInterrupted: false,
        bodyPresent: false,
        server: "fixture-gateway",
        viaHeaderPresent: false,
        proxyStatusHeaderPresent: false,
        retryAfterMs: "120000",
      },
    });
    expect(loggedFailure).toHaveProperty("gatewayEvidence.attemptElapsedMs", expect.any(Number));
    expect(loggedFailure).toHaveProperty("gatewayEvidence.errorBodyReadMs", expect.any(Number));
  });

  it("stops repeated 502 empty_response for the same shape after 2 attempts without holding the route", async () => {
    clearRouteStalls();
    const reporter = createEndpointLogger(false, "en-US");
    const error = spyOn(reporter, "error").mockImplementation(() => undefined);
    const providerDetail =
      "The model returned an empty response despite retries across available sources";
    const body = JSON.stringify({
      error: { message: providerDetail, code: "empty_response" },
    });
    const send = mock(
      async () =>
        new Response(body, {
          status: 502,
          headers: {
            "content-type": "application/json",
            "retry-after-ms": "1",
          },
        }),
    );
    const provider = createNanoGPT(
      reporter,
      Object.assign(send, { preconnect: fetch.preconnect }),
    );

    await expect(
      generateText({
        model: provider.chat("fixture-empty-repeat"),
        prompt: "Offline fixture",
      }),
    ).rejects.toMatchObject({
      lastError: {
        statusCode: 502,
        responseBody: body,
        isRetryable: false,
        responseHeaders: expect.objectContaining({
          [REPEATED_EMPTY_RESPONSE_HEADER]: "1",
        }),
      },
    });
    expect(send).toHaveBeenCalledTimes(2);
    // One request shape's empty answers never close the route for others
    // (prod 2026-12-14: NanoGPT kept serving other Terra requests).
    expect(
      isRouteStalled({
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "fixture-empty-repeat",
      }),
    ).toBe(false);
    expect(error).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledWith(
      "[NanoGPT] API Error",
      expect.objectContaining({
        status: 502,
        upstreamErrorCode: "empty_response",
        recovered: false,
        retryEvidence: expect.objectContaining({ failedAttempts: 2 }),
      }),
    );
    expect(JSON.stringify(error.mock.calls)).not.toContain(providerDetail);
    clearRouteStalls();
  });

  it("caps gpt-6.1-terra max_tokens to 16384 for image+tool payloads and adjusts on empty_response retry", async () => {
    clearRouteStalls();
    const reporter = createEndpointLogger(false, "en-US");
    const error = spyOn(reporter, "error").mockImplementation(() => undefined);
    const seenMaxTokens: Array<number | undefined> = [];
    const emptyBody = JSON.stringify({
      error: {
        message:
          "The model returned an empty response despite retries across available sources.",
        code: "empty_response",
      },
    });
    const maxTokensSchema = z.object({
      max_tokens: z.number().optional(),
    });
    const replayFetch = mock(
      async (_input: RequestInfo | URL, init?: RequestInit) => {
        const parsed =
          typeof init?.body === "string"
            ? maxTokensSchema.safeParse(JSON.parse(init.body)).data
            : undefined;
        const maxTokens = parsed?.max_tokens;
        seenMaxTokens.push(maxTokens);
        // Replay fixture: upstream lanes return 502 empty_response at 128k,
        // and answer normally once max_tokens is <= 16384.
        if (
          maxTokens !== undefined &&
          maxTokens > NANO_GPT_TERRA_MULTIMODAL_TOOL_MAX_TOKENS
        ) {
          return new Response(emptyBody, {
            status: 502,
            headers: {
              "content-type": "application/json",
              "retry-after-ms": "1",
            },
          });
        }
        return completion();
      },
    );
    const model = createNanoGPT(
      reporter,
      Object.assign(replayFetch, { preconnect: fetch.preconnect }),
    ).chat("openai/gpt-6.1-terra");

    // 1. Image + tool + 128k maxOutputTokens: proactively capped to 16384 on attempt 1.
    const imageToolResult = await generateText({
      model,
      maxOutputTokens: 128_000,
      tools: {
        lookup: tool({
          description: "Fixture lookup",
          inputSchema: z.object({ query: z.string() }),
        }),
      },
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: "Inspect this image" },
            {
              type: "file",
              data: Uint8Array.of(0x89, 0x50, 0x4e, 0x47),
              mediaType: "image/png",
            },
          ],
        },
      ],
    });
    expect(imageToolResult.text).toBe("Complete");
    expect(seenMaxTokens).toEqual([NANO_GPT_TERRA_MULTIMODAL_TOOL_MAX_TOKENS]);
    expect(error).not.toHaveBeenCalled();

    // 2. Plain text + 128k: keeps 128000 on attempt 1; on 502 empty_response,
    //    retries once with max_tokens lowered to 16384 and recovers.
    seenMaxTokens.length = 0;
    const textResult = await generateText({
      model,
      maxOutputTokens: 128_000,
      prompt: "Offline plain text fixture",
    });
    expect(textResult.text).toBe("Complete");
    expect(seenMaxTokens).toEqual([
      128_000,
      NANO_GPT_TERRA_MULTIMODAL_TOOL_MAX_TOKENS,
    ]);
    expect(error).toHaveBeenCalledWith(
      "[NanoGPT] API Error",
      expect.objectContaining({
        status: 502,
        upstreamErrorCode: "empty_response",
        recovered: true,
        retryEvidence: expect.objectContaining({ failedAttempts: 1 }),
      }),
    );

    // 3. Smaller caller cap is preserved (never raised to 16384).
    seenMaxTokens.length = 0;
    await generateText({
      model,
      maxOutputTokens: 2048,
      tools: {
        lookup: tool({
          description: "Fixture lookup",
          inputSchema: z.object({ query: z.string() }),
        }),
      },
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: "Small cap" },
            {
              type: "file",
              data: Uint8Array.of(0x89, 0x50, 0x4e, 0x47),
              mediaType: "image/png",
            },
          ],
        },
      ],
    });
    expect(seenMaxTokens).toEqual([2048]);
    clearRouteStalls();
  });

  it("counts a content-policy refusal and returns it to the caller", async () => {
    const reporter = createEndpointLogger(false, "en-US");
    const error = spyOn(reporter, "error").mockImplementation(() => undefined);
    const info = spyOn(reporter, "info").mockImplementation(() => undefined);
    // Prod 2026-12-08 14:18 (9zjBx4), openai/gpt-6.1-terra.
    const body = JSON.stringify({
      error: {
        message:
          "Your prompt was blocked by safety filters. Please revise and try again.",
        status: 400,
        type: "content_policy_violation",
        param: null,
        code: "content_policy_violation",
      },
    });
    const request = mock(
      async () =>
        new Response(body, {
          status: 400,
          headers: {
            "content-type": "application/json",
            "x-request-id": "nano-content-policy-fixture",
          },
        }),
    );
    const model = createNanoGPT(
      reporter,
      Object.assign(request, { preconnect: fetch.preconnect }),
    ).chat("openai/gpt-6.1-terra");

    await expect(
      generateText({ model, prompt: "Offline fixture" }),
    ).rejects.toMatchObject({ statusCode: 400, responseBody: body });
    expect(request).toHaveBeenCalledTimes(1);
    expect(error).not.toHaveBeenCalled();
    expect(info).toHaveBeenCalledWith(
      OperationalOutcome.PROVIDER_CONTENT_POLICY_REFUSAL,
      expect.objectContaining({
        provider: "NanoGPT",
        model: "openai/gpt-6.1-terra",
        providerRequestId: "nano-content-policy-fixture",
      }),
    );
    expect(JSON.stringify(info.mock.calls)).not.toContain("Offline fixture");
  });

  it("hands a region refusal to the route failover without its own error row", async () => {
    // Prod 2026-12-19 07:44 SiMJVEVPSL3Cv6Hj.
    const reporter = createEndpointLogger(false, "en-US");
    const error = spyOn(reporter, "error").mockImplementation(() => undefined);
    const info = spyOn(reporter, "info").mockImplementation(() => undefined);
    const body = JSON.stringify({
      error: {
        message: "Service is not available in your region.",
        type: "invalid_request_error",
        code: "restricted_jurisdiction",
      },
    });
    const request = mock(
      async () =>
        new Response(body, {
          status: 403,
          headers: {
            "content-type": "application/json",
            "x-request-id": "nano-region-fixture",
          },
        }),
    );
    const model = createNanoGPT(
      reporter,
      Object.assign(request, { preconnect: fetch.preconnect }),
    ).chat("openuncensored/deepseek-v4.1-flash-1214-uncensored");

    await expect(
      generateText({ model, prompt: "Offline fixture" }),
    ).rejects.toMatchObject({ statusCode: 403, responseBody: body });
    expect(request).toHaveBeenCalledTimes(1);
    expect(error).not.toHaveBeenCalled();
    expect(info).toHaveBeenCalledWith(
      OperationalOutcome.PROVIDER_REGION_REFUSAL,
      expect.objectContaining({
        provider: "NanoGPT",
        providerRequestId: "nano-region-fixture",
      }),
    );
  });

  it("records the rejected inline image shape without its contents", async () => {
    const reporter = createEndpointLogger(false, "en-US");
    const error = spyOn(reporter, "error").mockImplementation(() => undefined);
    const body = JSON.stringify({
      error: {
        message: "Invalid request parameters. Check your input and try again.",
        type: "invalid_request_error",
        code: "invalid_request_error",
        param: "messages",
      },
    });
    const fetchImpl = Object.assign(
      async () =>
        new Response(body, {
          status: 400,
          headers: { "content-type": "application/json" },
        }),
      { preconnect: fetch.preconnect },
    );
    const model = createNanoGPT(reporter, fetchImpl).chat(
      "deepseek/deepseek-v4.1-flash-uncensored",
    );
    const imageBytes = Uint8Array.of(42, 43, 44);

    await expect(
      model.doGenerate({
        prompt: [
          {
            role: "user",
            content: [
              {
                type: "file",
                mediaType: "image/webp",
                data: { type: "data", data: imageBytes },
              },
            ],
          },
        ],
      }),
    ).rejects.toMatchObject({ statusCode: 400, responseBody: body });
    expect(error).toHaveBeenCalledWith(
      "[NanoGPT] API Error",
      expect.objectContaining({
        providerStepEvidence: {
          upstreamErrorType: "invalid_request_error",
          upstreamErrorCode: "invalid_request_error",
          upstreamErrorParam: "messages",
          inlineImageShape: { mediaTypes: ["image/webp"], maxEncodedChars: 4 },
        },
      }),
    );
    expect(JSON.stringify(error.mock.calls)).not.toContain("Kiss");
  });
});

/**
 * Our own account refuses every model (prod 2026-12-08): the daily spend
 * cap 429 from 18:53 UTC until midnight (73+ requests, each an API Error,
 * /v1 and proxy row) and a 402 insufficient balance at 17:13. The provider
 * is held, logged once, and held requests never reach NanoGPT.
 */
describe("NanoGPT provider account hold", () => {
  const resetsAt = new Date(Date.now() + 5 * 3_600_000).toISOString();
  const spendCapBody = JSON.stringify({
    error: {
      budget: { limit: 30, spent: 30.08, resets_at: resetsAt },
      message: "API key daily spend limit exceeded",
      type: "rate_limit_error",
      code: "api_key_usd_limit",
    },
    retryAfter: 14536,
  });
  const balanceBody = JSON.stringify({
    error: "Insufficient balance",
    code: "insufficient_balance",
    availableBalance: 0,
    requiredBalance: 2.826,
    status: 402,
  });

  it("holds every NanoGPT route until the cap resets and logs the episode once", async () => {
    clearRouteStalls();
    const reporter = createEndpointLogger(false, "en-US");
    const error = spyOn(reporter, "error").mockImplementation(() => undefined);
    const warn = spyOn(reporter, "warn").mockImplementation(() => undefined);
    const info = spyOn(reporter, "info").mockImplementation(() => undefined);
    const request = mock(
      async () =>
        new Response(spendCapBody, {
          status: 429,
          headers: { "content-type": "application/json", "retry-after": "14536" },
        }),
    );
    const provider = createNanoGPT(
      reporter,
      Object.assign(request, { preconnect: fetch.preconnect }),
    );

    await expect(
      generateText({
        model: provider.chat("yetalabs/kimi-k3.1-pro-abliterated"),
        prompt: "Offline fixture",
      }),
    ).rejects.toMatchObject({ statusCode: 429, isRetryable: false });
    const hold = activeProviderAccountHold(ApiProvider.NANO_GPT);
    expect(hold?.reason).toBe("spend-cap");
    expect(hold?.until).toBe(Date.parse(resetsAt));
    // Another model on the same key: answered from the hold, no request.
    expect(
      isRouteStalled({
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "deepseek-v4.1-flash-1017-abliterated-csf",
      }),
    ).toBe(true);
    await expect(
      generateText({
        model: provider.chat("deepseek-v4.1-flash-1017-abliterated-csf"),
        prompt: "Offline fixture",
      }),
    ).rejects.toMatchObject({
      statusCode: 429,
      isRetryable: false,
      responseBody: spendCapBody,
    });
    expect(request).toHaveBeenCalledTimes(1);
    expect(error).not.toHaveBeenCalled();
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn).toHaveBeenCalledWith(
      "[NanoGPT] Our provider account refused requests: provider held",
      expect.objectContaining({
        holdReason: "spend-cap",
        accountEvidence: { capLimitUsd: 30, capSpentUsd: 30.08 },
      }),
    );
    expect(info).toHaveBeenCalledWith(
      OperationalOutcome.PROVIDER_ACCOUNT_HOLD_REFUSAL,
      expect.objectContaining({ source: "provider-request" }),
    );
    clearRouteStalls();
  });

  it("keeps smaller requests eligible after a funded wallet refuses a reservation", async () => {
    clearRouteStalls();
    const reporter = createEndpointLogger(false, "en-US");
    const warn = spyOn(reporter, "warn").mockImplementation(() => undefined);
    const request = mock(async () => completion()).mockImplementationOnce(async () =>
      Response.json({
        error: "Insufficient balance",
        code: "insufficient_balance",
        availableBalance: 1.37576852,
        requiredBalance: 1.4418002,
      }, { status: 402 }),
    );
    const provider = createNanoGPT(
      reporter,
      Object.assign(request, { preconnect: fetch.preconnect }),
    );
    await expect(generateText({
      model: provider.chat("google/gemini-4-argon"),
      prompt: "Offline fixture",
    })).rejects.toMatchObject({ statusCode: 402 });
    expect(activeProviderAccountHold(ApiProvider.NANO_GPT)).toBeUndefined();
    const result = await generateText({
      model: provider.chat("deepseek-v4.1-flash-1017-abliterated-csf"),
      prompt: "Smaller offline fixture",
    });
    expect(result.text).toBe("Complete");
    expect(request).toHaveBeenCalledTimes(2);
    expect(warn).toHaveBeenCalledWith(
      "[NanoGPT] Provider balance could not cover request reservation",
      expect.objectContaining({
        accountEvidence: { availableUsd: 1.37576852, requiredUsd: 1.4418002 },
      }),
    );
    clearRouteStalls();
  });

  it("holds the provider briefly on a balance refusal, then re-probes", async () => {
    clearRouteStalls();
    const reporter = createEndpointLogger(false, "en-US");
    const error = spyOn(reporter, "error").mockImplementation(() => undefined);
    const warn = spyOn(reporter, "warn").mockImplementation(() => undefined);
    const request = mock(async () => completion()).mockImplementationOnce(
      async () =>
        new Response(balanceBody, {
          status: 402,
          statusText: "Payment Required",
          headers: { "content-type": "application/json" },
        }),
    );
    const model = createNanoGPT(
      reporter,
      Object.assign(request, { preconnect: fetch.preconnect }),
    ).chat("anthropic/claude-opus-5.5");

    await expect(
      generateText({ model, prompt: "Offline fixture" }),
    ).rejects.toMatchObject({ statusCode: 402 });
    const hold = activeProviderAccountHold(ApiProvider.NANO_GPT);
    expect(hold?.reason).toBe("insufficient-balance");
    expect(error).not.toHaveBeenCalled();
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn).toHaveBeenCalledWith(
      "[NanoGPT] Our provider account refused requests: provider held",
      expect.objectContaining({
        accountEvidence: { availableUsd: 0, requiredUsd: 2.826 },
      }),
    );
    // While held: answered locally.
    await expect(
      generateText({ model, prompt: "Offline fixture" }),
    ).rejects.toMatchObject({ statusCode: 402 });
    expect(request).toHaveBeenCalledTimes(1);
    // After the re-probe window the next request goes upstream again.
    expect(
      activeProviderAccountHold(
        ApiProvider.NANO_GPT,
        Date.now() + PROVIDER_BALANCE_REPROBE_MS + 1,
      ),
    ).toBeUndefined();
    clearRouteStalls();
    const result = await generateText({ model, prompt: "Fresh fixture" });
    expect(result.text).toBe("Complete");
    expect(request).toHaveBeenCalledTimes(2);
  });

  it("records gateway duration and inline media shape on an empty 502", async () => {
    const reporter = createEndpointLogger(false, "en-US");
    const error = spyOn(reporter, "error").mockImplementation(() => undefined);
    const request = mock(async () =>
      new Response("", {
        status: 502,
        statusText: "Bad Gateway",
        headers: { server: "Caddy" },
      }),
    );
    const provider = createNanoGPT(
      reporter,
      Object.assign(request, { preconnect: fetch.preconnect }),
    );
    const response = await provider.chatCompletionRequest(
      "TEE/qwen4-35b-a3b-uncensored",
      JSON.stringify({
        model: "TEE/qwen4-35b-a3b-uncensored",
        messages: [
          {
            role: "user",
            content: [
              { type: "text", text: "Describe this clip." },
              {
                type: "video_url",
                video_url: { url: "data:video/mp4;base64,AAAA" },
              },
              {
                type: "image_url",
                image_url: { url: "data:image/png;base64,BBBB" },
              },
            ],
          },
        ],
      }),
      undefined,
    );
    expect(response.status).toBe(502);
      expect(error).toHaveBeenCalledWith(
        "[NanoGPT] API Error",
        expect.objectContaining({
          status: 502,
          upstreamResponseKind: "empty-gateway",
          occurrenceEvidence: expect.objectContaining({
            requestBytes: expect.any(Number),
            inlineImages: 1,
            inlineVideos: 1,
          }),
          gatewayEvidence: expect.objectContaining({
            server: "Caddy",
            attemptElapsedMs: expect.any(Number),
            requestBytes: expect.any(Number),
            inlineImageShape: {
              mediaTypes: ["image/png"],
              maxEncodedChars: 4,
            },
            inlineVideoShape: {
              inline: 1,
              remote: 0,
              other: 0,
              mediaTypes: ["video/mp4"],
              maxEncodedChars: 4,
            },
          }),
        }),
      );
    });

    it("records providerStepEvidence on invalid_request_error HTTP 400 when upstream omits code (rxEobi8NxqYVlhSC)", async () => {
      const reporter = createEndpointLogger(false, "en-US");
      const error = spyOn(reporter, "error").mockImplementation(() => undefined);
      const request = mock(async () =>
        new Response(
          JSON.stringify({
            error: {
              message:
                "Invalid request parameters. Please check your input and try again.",
              type: "invalid_request_error",
            },
          }),
          {
            status: 400,
            statusText: "Bad Request",
            headers: {
              "content-type": "application/json",
              "x-request-id": "chatcmpl-8bfb6497-5173-4496-9cb9-3e288c7b1ff7",
            },
          },
        ),
      );
      const provider = createNanoGPT(
        reporter,
        Object.assign(request, { preconnect: fetch.preconnect }),
      );
      const response = await provider.chatCompletionRequest(
        "openuncensored/deepseek-v4.1-flash-1214-uncensored",
        JSON.stringify({
          model: "openuncensored/deepseek-v4.1-flash-1214-uncensored",
          messages: [{ role: "user", content: "Hello" }],
        }),
        undefined,
      );
      expect(response.status).toBe(400);
      expect(error).toHaveBeenCalledWith(
        "[NanoGPT] API Error",
        expect.objectContaining({
          status: 400,
          providerStepEvidence: expect.objectContaining({
            upstreamErrorType: "invalid_request_error",
            upstreamErrorCode: null,
            upstreamErrorParam: null,
          }),
        }),
      );
    });

    it("records inlineVideoShape on invalid_request_error HTTP 400", async () => {
      const reporter = createEndpointLogger(false, "en-US");
      const error = spyOn(reporter, "error").mockImplementation(() => undefined);
      const request = mock(async () =>
        new Response(
          JSON.stringify({
            error: {
              message: "Invalid request parameters.",
              type: "invalid_request_error",
              code: "invalid_request_error",
              param: null,
            },
          }),
          {
            status: 400,
            statusText: "Bad Request",
            headers: { "content-type": "application/json" },
          },
        ),
      );
      const provider = createNanoGPT(
        reporter,
        Object.assign(request, { preconnect: fetch.preconnect }),
      );
      const response = await provider.chatCompletionRequest(
        "TEE/qwen4-35b-a3b-uncensored",
        JSON.stringify({
          model: "TEE/qwen4-35b-a3b-uncensored",
          messages: [
            {
              role: "user",
              content: [
                {
                  type: "video_url",
                  video_url: { url: "data:video/quicktime;base64,AAAA" },
                },
              ],
            },
          ],
        }),
        undefined,
      );
      expect(response.status).toBe(400);
      expect(error).toHaveBeenCalledWith(
        "[NanoGPT] API Error",
        expect.objectContaining({
          status: 400,
          providerStepEvidence: expect.objectContaining({
            upstreamErrorCode: "invalid_request_error",
            inlineVideoShape: {
              inline: 1,
              remote: 0,
              other: 0,
              mediaTypes: ["video/quicktime"],
              maxEncodedChars: 4,
            },
          }),
        }),
      );
    });

    it("passes remote HTTP(S) image URLs directly to NanoGPT instead of base64-inlining", async () => {
      const reporter = createEndpointLogger(false, "en-US");
      const sentBodies: string[] = [];
      const send = mock(
        async (_input: RequestInfo | URL, init?: RequestInit) => {
          if (typeof init?.body === "string") {
            sentBodies.push(init.body);
          }
          return completion();
        },
      );
      const model = createNanoGPT(
        reporter,
        Object.assign(send, { preconnect: fetch.preconnect }),
      ).chat("deepseek/deepseek-v4.1-flash-uncensored");

      const result = await generateText({
        model,
        messages: [
          {
            role: "user",
            content: [
              { type: "text", text: "Describe this image." },
              {
                type: "file",
                data: new URL("https://cdn.example.test/large-photo.jpg"),
                mediaType: "image/jpeg",
              },
            ],
          },
        ],
      });
      expect(result.text).toBe("Complete");
      expect(send).toHaveBeenCalledTimes(1);
      expect(sentBodies[0]).toContain("https://cdn.example.test/large-photo.jpg");
      expect(sentBodies[0]).not.toContain("data:image/");
    });

    it("retries a bare 0-byte HTTP 502 once with logging and holds the route if the retry also returns bare 502", async () => {
      clearRouteStalls();
      const reporter = createEndpointLogger(false, "en-US");
      const error = spyOn(reporter, "error").mockImplementation(() => undefined);
      const bare502 = (): Response =>
        new Response("", {
          status: 502,
          statusText: "Bad Gateway",
          headers: { server: "Caddy", "retry-after-ms": "1" },
        });

      // 1. Bare 502 recovers on its single retry and logs recovered: true.
      const recoverFetch = mock(async () => completion()).mockImplementationOnce(
        async () => bare502(),
      );
      const recoverModel = createNanoGPT(
        reporter,
        Object.assign(recoverFetch, { preconnect: fetch.preconnect }),
      ).chat("deepseek/deepseek-v4.1-flash-uncensored");
      const recovered = await generateText({
        model: recoverModel,
        messages: [
          {
            role: "user",
            content: [
              { type: "text", text: "Offline fixture" },
              { type: "file", data: "AAAA", mediaType: "image/png" },
            ],
          },
        ],
      });
      expect(recovered.text).toBe("Complete");
      expect(recoverFetch).toHaveBeenCalledTimes(2);
      expect(error).toHaveBeenCalledWith(
        "[NanoGPT] API Error",
        expect.objectContaining({
          status: 502,
          upstreamResponseKind: "empty-gateway",
          recovered: true,
          retryEvidence: expect.objectContaining({
            failedAttempts: 1,
            replacementReceipt: expect.objectContaining({
              request: expect.objectContaining({
                requestBytes: expect.any(Number),
                requestShape: expect.objectContaining({ images: 1 }),
                inlineImageShape: {
                  mediaTypes: ["image/png"],
                  maxEncodedChars: 4,
                },
              }),
            }),
          }),
        }),
      );

      // 2. Two bare 502s stop after 1 retry (2 total attempts, not 3) and hold route.
      error.mockClear();
      const failFetch = mock(async () => bare502());
      const failModel = createNanoGPT(
        reporter,
        Object.assign(failFetch, { preconnect: fetch.preconnect }),
      ).chat("fixture-bare-502-route");
      await expect(
        generateText({ model: failModel, prompt: "Offline fixture" }),
      ).rejects.toMatchObject({
        lastError: { statusCode: 502, isRetryable: false },
      });
      expect(failFetch).toHaveBeenCalledTimes(2);
      expect(
        isRouteStalled({
          apiProvider: ApiProvider.NANO_GPT,
          providerModel: "fixture-bare-502-route",
        }),
      ).toBe(true);
      expect(error).toHaveBeenCalledWith(
        "[NanoGPT] API Error",
        expect.objectContaining({
          status: 502,
          upstreamResponseKind: "empty-gateway",
          recovered: false,
          retryEvidence: expect.objectContaining({ failedAttempts: 2 }),
        }),
      );
      clearRouteStalls();
    });

    it.each([
      ["upstream_response_error", "server_error", null],
      ["unsupported_parameter", "invalid_request_error", "tools"],
    ])("retries the HTTP 400 %s of one host", async (code, type, param) => {
      const reporter = createEndpointLogger(false, "en-US");
      const error = spyOn(reporter, "error").mockImplementation(
        () => undefined,
      );
      const hostFailure400 = (): Response =>
        Response.json(
          {
            error: {
              code,
              message: code,
              param,
              type,
            },
          },
          {
            status: 400,
            statusText: "Bad Request",
            headers: { "retry-after-ms": "1" },
          },
        );

      const recoverFetch = mock(async () => completion()).mockImplementationOnce(
        async () => hostFailure400(),
      );
      const model = createNanoGPT(
        reporter,
        Object.assign(recoverFetch, { preconnect: fetch.preconnect }),
      ).chat("openuncensored/deepseek-v4.1-flash-1214-uncensored");

      const recovered = await generateText({
        model,
        prompt: "Offline fixture",
      });
      expect(recovered.text).toBe("Complete");
      expect(recoverFetch).toHaveBeenCalledTimes(2);
      expect(error).toHaveBeenCalledWith(
        "[NanoGPT] API Error",
        expect.objectContaining({
          status: 400,
          upstreamErrorCode: code,
          recovered: true,
          retryEvidence: expect.objectContaining({ failedAttempts: 1 }),
        }),
      );
    });

    it("does not repeat a request whose other parameter is unsupported", async () => {
      const refuse = mock(async () =>
        Response.json(
          {
            error: {
              code: "unsupported_parameter",
              message: "unsupported_parameter",
              param: "top_k",
              type: "invalid_request_error",
            },
          },
          { status: 400 },
        ),
      );
      const reporter = createEndpointLogger(false, "en-US");
      spyOn(reporter, "error").mockImplementation(() => undefined);
      const model = createNanoGPT(
        reporter,
        Object.assign(refuse, { preconnect: fetch.preconnect }),
      ).chat("tencent/hy4.1-flash");
      await expect(
        generateText({ model, prompt: "Offline fixture" }),
      ).rejects.toThrow();
      expect(refuse).toHaveBeenCalledTimes(1);
    });
  });
