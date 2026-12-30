import { APICallError, generateText, type JSONValue, streamText } from "ai";
import {
  beforeEach,
  describe,
  expect,
  it,
  jest,
  type Mock,
  mock,
  spyOn,
} from "bun:test";
import { createEndpointLogger } from "next-vibe/logger/server";

import {
  ApiProvider,
  calculateCreditCost,
  type ModelOptionBase,
  upstreamCostToCredits,
} from "../../../models/models";
import { extractLanguageModelRequestId } from "../../../media/shared/provider-job-id";
import { ChatModelId, getChatModelById } from "../../models";
import { providerErrorTranslationKey } from "../../repository/errors/provider-error-key";
import { isTransientErrorText } from "../../repository/errors/transient";
import {
  readCacheUsage,
  readStepUpstreamCost,
  TokenAccumulator,
  type TokenCounters,
  type UpstreamBilledModel,
} from "../../repository/billing/token-accumulator";
import { ATTEMPT_REPLACE_HEADER } from "../openrouter/replacement-attempts";
import {
  activeProviderAccountHold,
  clearRouteStalls,
} from "../routing/route-stall-breaker";
import { withContextOverflowRetry } from "../wire/context-overflow-retry";
import {
  ProviderConcurrencyGate,
  resetProviderConcurrencyGates,
} from "../wire/provider-concurrency-gate";
import { isProviderFailureLogged } from "../wire/provider-failure-receipt";
import {
  CONCURRENCY_RETRY,
  createUncensoredAI,
  createUncensoredAiRejectionRecorder,
  nextConcurrencyRetryDelayMs,
} from "./uncensored-ai";

function rejected(code: string, type: string, message: string): Response {
  return Response.json(
    {
      error: {
        type: "invalid_request_error",
        message: `upstream API error: 429 - ${JSON.stringify({ error: { code, type, message } })}`,
      },
    },
    { status: 400, headers: { "retry-after-ms": "1" } },
  );
}

function modelWith(
  firstResponse: Response,
  refusals = 1,
  absorbed?: Parameters<typeof createUncensoredAI>[3],
): {
  model: ReturnType<ReturnType<typeof createUncensoredAI>["chat"]>;
  send: Mock<() => Promise<Response>>;
  warn: Mock<() => undefined>;
  info: Mock<() => undefined>;
  error: Mock<() => undefined>;
} {
  let attempts = 0;
  const send = mock(() =>
    Promise.resolve(
      ++attempts <= refusals
        ? firstResponse.clone()
        : Response.json({
            id: "fixture",
            model: "uncensored-lm",
            choices: [
              {
                index: 0,
                message: { role: "assistant", content: "Recovered" },
                finish_reason: "stop",
              },
            ],
          }),
    ),
  );
  const logger = createEndpointLogger(false, "en-US");
  const warn = mock(() => undefined);
  const info = mock(() => undefined);
  const error = mock(() => undefined);
  const provider = createUncensoredAI(
    { ...logger, warn, info, error },
    Object.assign(send, { preconnect: fetch.preconnect }),
    absorbed ? getChatModelById(ChatModelId.UNCENSORED_LM_V1_2) : undefined,
    absorbed,
  );
  return { model: provider.chat("uncensored-lm"), send, warn, info, error };
}

// Learned provider limits are process-wide: every test starts unbounded.
beforeEach(resetProviderConcurrencyGates);

const concurrencyRefusal = (): Response =>
  rejected(
    "429",
    "rate_limit_exceeded",
    "Concurrent request limit reached. The limit applies per account.",
  );

const workerLimitRefusal = (retryAfterMs = "1"): Response =>
  Response.json(
    { code: "WORKER_LIMIT", message: "Function failed due to not having enough compute resources" },
    { status: 546, headers: { "sb-request-id": "sb-fixture-546", "retry-after-ms": retryAfterMs } },
  );

it("retries a rejected pre-stream concurrency limit and logs the recovery once", async () => {
  const refusal = concurrencyRefusal();
  refusal.headers.set("sb-request-id", "fixture-wrapped-concurrency");
  const { model, send, warn, info, error } = modelWith(refusal);
  const result = streamText({ model, prompt: "offline fixture" });
  expect(await result.text).toBe("Recovered");
  expect(send).toHaveBeenCalledTimes(2);
  expect(warn).not.toHaveBeenCalled();
  expect(error).not.toHaveBeenCalled();
  expect(info).toHaveBeenCalledWith(
    "[UncensoredAI] Upstream concurrency limit cleared after retry",
    {
      model: "uncensored-lm",
      stream: true,
      upstreamStatus: 429,
      attempts: 2,
      waitedMs: CONCURRENCY_RETRY.minDelayMs,
      retryAfterMs: [1],
      outcome: "recovered",
      refusals: [
        {
          proxyStatus: 400,
          retryAfterMs: 1,
          requestId: "fixture-wrapped-concurrency",
          edgeId: null,
        },
      ],
    },
  );
});

// Prod 2026-12-29: the host's 503 arrived as a final HTTP 400 and ended the turn.
it("re-sends a request whose host was temporarily unavailable behind the proxy's 400", async () => {
  const absorbed = mock(() => Promise.resolve());
  const outage = Response.json(
    {
      error: {
        type: "invalid_request_error",
        code: "api_error",
        message: `Parasail API error: 503 - ${JSON.stringify({
          error: {
            message: "The upstream model server is temporarily unavailable.",
            type: "upstream_error",
            code: "503",
          },
        })}`,
      },
    },
    { status: 400, headers: { "retry-after-ms": "1" } },
  );
  const { model, send } = modelWith(outage, 1, absorbed);
  const result = streamText({ model, prompt: "offline fixture", onError: () => undefined });
  expect(await result.text).toBe("Recovered");
  expect(send).toHaveBeenCalledTimes(2);
  // The rejected request keeps the status the proxy billed it under.
  expect(absorbed).toHaveBeenCalledTimes(1);
  expect(absorbed).toHaveBeenCalledWith(expect.objectContaining({ httpStatus: 400 }));
});

it("does not dispatch another concurrency attempt after the user stops", async () => {
  const refusal = concurrencyRefusal();
  refusal.headers.set("retry-after-ms", "1000");
  const { model, send, error } = modelWith(refusal);
  const abort = new AbortController();
  const backoffArmed = Promise.withResolvers<void>();
  jest.useFakeTimers();
  const schedule = globalThis.setTimeout;
  const timer = spyOn(globalThis, "setTimeout").mockImplementation(
    Object.assign((...args: Parameters<typeof schedule>) => {
      const handle = schedule(...args);
      if (args[1] === 1_000) {
        backoffArmed.resolve();
      }
      return handle;
    }, schedule),
  );
  try {
    const result = model.doStream({
      prompt: [{ role: "user", content: [{ type: "text", text: "offline fixture" }] }],
      abortSignal: abort.signal,
    });
    await backoffArmed.promise;
    abort.abort();
    await expect(result).rejects.toHaveProperty("name", "AbortError");
    expect(send).toHaveBeenCalledTimes(1);
    expect(error).not.toHaveBeenCalled();
  } finally {
    abort.abort();
    timer.mockRestore();
    jest.useRealTimers();
  }
});

// Prod 2026-12-15 (UncensoredLM turns): a wrapped concurrency 400 or a 546
// worker-limit answer, each re-sent by our retry, left no absorbed row.
it.each([
  { status: 400, response: concurrencyRefusal },
  { status: 546, response: workerLimitRefusal },
])(
  "keeps a re-sent $status without a receipt as a provisional estimate",
  async ({ status, response }) => {
    const absorbed = mock(() => Promise.resolve());
    const { model, send } = modelWith(response(), 1, absorbed);
    const result = streamText({
      model,
      prompt: "offline fixture",
      onError: () => undefined,
    });
    expect(await result.text).toBe("Recovered");
    expect(send).toHaveBeenCalledTimes(2);
    // One row for the rejected request; the answered one is wallet-charged.
    expect(absorbed).toHaveBeenCalledTimes(1);
    const flat = getChatModelById(ChatModelId.UNCENSORED_LM_V1_2).creditCost;
    expect(absorbed).toHaveBeenCalledWith(
      expect.objectContaining({
        apiProvider: ApiProvider.UNCENSORED_AI,
        modelId: ChatModelId.UNCENSORED_LM_V1_2,
        httpStatus: status,
        costSource: "estimate",
        costUsd: (typeof flat === "number" ? flat : 0) * 0.01,
      }),
    );
  },
);

// Prod 2026-12-17/18: at the top of each hour 4-9 UncensoredLM requests went
// out within seconds; uncensored.ai refused the ones over its limit (546
// WORKER_LIMIT, wrapped 429) and billed each refusal. After one refusal the
// gate holds further requests until a running one has finished.
it("holds a request over the learned limit until a running stream ends", async () => {
  let finishRunning: () => void = () => undefined;
  const runningBody = new ReadableStream<Uint8Array>({
    start(controller): void {
      const encoder = new TextEncoder();
      controller.enqueue(
        encoder.encode(
          `data: ${JSON.stringify({ id: "a", model: "uncensored-lm", choices: [{ index: 0, delta: { role: "assistant", content: "First" } }] })}\n\n`,
        ),
      );
      finishRunning = (): void => {
        controller.enqueue(
          encoder.encode(
            `data: ${JSON.stringify({ id: "a", model: "uncensored-lm", choices: [{ index: 0, delta: {}, finish_reason: "stop" }] })}\n\ndata: [DONE]\n\n`,
          ),
        );
        controller.close();
      };
    },
  });
  const responses = [
    (): Response =>
      new Response(runningBody, {
        headers: { "content-type": "text/event-stream" },
      }),
    (): Response => workerLimitRefusal("60000"),
    (): Response =>
      Response.json({
        id: "c",
        model: "uncensored-lm",
        choices: [
          {
            index: 0,
            message: { role: "assistant", content: "Third" },
            finish_reason: "stop",
          },
        ],
      }),
  ];
  const send = mock(() =>
    Promise.resolve((responses[send.mock.calls.length - 1] ?? responses[2])()),
  );
  const logger = createEndpointLogger(false, "en-US");
  const info = mock(() => undefined);
  const model = createUncensoredAI(
    { ...logger, info },
    Object.assign(send, { preconnect: fetch.preconnect }),
  ).chat("uncensored-lm");
  const call = {
    prompt: [
      {
        role: "user" as const,
        content: [{ type: "text" as const, text: "offline fixture" }],
      },
    ],
    maxRetries: 0,
  };
  const running = await model.doStream(call);
  await expect(model.doStream(call)).rejects.toHaveProperty("statusCode", 429);
  expect(info).toHaveBeenCalledWith(
    "[Provider gate] Provider refused for concurrency",
    expect.objectContaining({ status: 546, limit: 1, inFlight: 1 }),
  );

  const queued = Promise.withResolvers<void>();
  const clock = spyOn(Date, "now").mockReturnValue(Date.now());
  const acquire = ProviderConcurrencyGate.prototype.acquire;
  const gate = spyOn(ProviderConcurrencyGate.prototype, "acquire")
    .mockImplementation(function (this: ProviderConcurrencyGate, signal) {
      const ticket = acquire.call(this, signal);
      queued.resolve();
      return ticket;
    });
  const third = model.doStream(call).finally(() => clock.mockRestore());
  try {
    await queued.promise;
    expect(send).toHaveBeenCalledTimes(2);
  } finally {
    gate.mockRestore();
    finishRunning();
  }
  const reader = running.stream.getReader();
  while (!(await reader.read()).done) {
    // Drain the first answer so its slot frees.
  }
  const answer = await third;
  expect(send).toHaveBeenCalledTimes(3);
  const parts: string[] = [];
  const thirdReader = answer.stream.getReader();
  for (let part = await thirdReader.read(); !part.done; part = await thirdReader.read()) {
    if (part.value.type === "text-delta") {
      parts.push(part.value.delta);
    }
  }
  expect(parts.join("")).toBe("Third");
  expect(info).toHaveBeenCalledWith(
    "[Provider gate] Request waited for a free provider slot",
    expect.objectContaining({ queuedBehind: 1, waitedMs: 0, overflow: false }),
  );
});

it.each([
  { status: 400, response: concurrencyRefusal },
  { status: 546, response: workerLimitRefusal },
])("stops after a $status retry budget with one error and no SDK retry round", async ({ status, response }) => {
  const { model, send, error } = modelWith(response(), 99);
  const result = streamText({
    model,
    prompt: "offline fixture",
    onError: () => undefined,
  });
  let upstream: APICallError | undefined;
  for await (const part of result.fullStream) {
    if (part.type === "error" && APICallError.isInstance(part.error)) {
      upstream = part.error;
    }
  }
  expect(send).toHaveBeenCalledTimes(CONCURRENCY_RETRY.maxAttempts);
  expect(error).toHaveBeenCalledTimes(1);
  expect(error).toHaveBeenCalledWith(
    "[UncensoredAI] Upstream concurrency limit persisted after retries",
    expect.objectContaining({
      attempts: CONCURRENCY_RETRY.maxAttempts,
      outcome: "exhausted",
      proxyStatus: status,
      hasRetryAfter: true,
      refusals: Array.from({ length: CONCURRENCY_RETRY.maxAttempts }, () =>
        expect.objectContaining({ proxyStatus: status }),
      ),
      occurrenceEvidence: expect.objectContaining({
        attempts: CONCURRENCY_RETRY.maxAttempts,
        proxyStatus: status,
        waitedMs: expect.any(Number),
      }),
    }),
  );
  expect(upstream?.statusCode).toBe(429);
  expect(upstream?.isRetryable).toBe(false);
  // The receipt above is the event's error row: the loop and the turn's
  // error handler read this mark and log their detail at info.
  expect(isProviderFailureLogged(upstream)).toBe(true);
  const text = [upstream?.message, upstream?.responseBody].join(" ");
  expect(providerErrorTranslationKey(text, upstream?.statusCode)).toBe("errors.providerBusy");
});

describe("nextConcurrencyRetryDelayMs", () => {
  it("backs off exponentially without a Retry-After", () => {
    expect(nextConcurrencyRetryDelayMs(1, null, 0, 1)).toBe(1500);
    expect(nextConcurrencyRetryDelayMs(2, null, 1500, 1)).toBe(3000);
    expect(nextConcurrencyRetryDelayMs(3, null, 4500, 1)).toBeNull();
  });
  it("respects Retry-After and gives up when it exceeds the budget", () => {
    expect(nextConcurrencyRetryDelayMs(1, 4000, 0, 1)).toBe(4000);
    expect(nextConcurrencyRetryDelayMs(1, 30_000, 0, 1)).toBeNull();
    expect(nextConcurrencyRetryDelayMs(2, 9000, 4000, 1)).toBeNull();
  });
});

it("sends a blank user turn as a string when replaying prompt history", async () => {
  const send = mock((...args: [RequestInfo | URL, RequestInit?]) => {
    expect(JSON.parse(String(args[1]?.body))).toMatchObject({
      messages: [
        { role: "user", content: "" },
        { role: "assistant", content: "Previous answer" },
        { role: "user", content: "Continue" },
      ],
    });
    return Promise.resolve(
      Response.json({
        id: "fixture",
        model: "uncensored-lm",
        choices: [
          {
            index: 0,
            message: { role: "assistant", content: "Recovered" },
            finish_reason: "stop",
          },
        ],
      }),
    );
  });
  const provider = createUncensoredAI(
    createEndpointLogger(false, "en-US"),
    Object.assign(send, { preconnect: fetch.preconnect }),
  );
  const result = await provider.chat("uncensored-lm").doGenerate({
    prompt: [
      { role: "user", content: [] },
      { role: "assistant", content: [{ type: "text", text: "Previous answer" }] },
      { role: "user", content: [{ type: "text", text: "Continue" }] },
    ],
  });
  expect(result.content).toContainEqual({ type: "text", text: "Recovered" });
  expect(send).toHaveBeenCalledTimes(1);
});

it("preserves a validation rejection even when its body mentions concurrency", async () => {
  const { model, send, warn } = modelWith(
    rejected("400", "invalid_parameter", "Concurrent request limit reached"),
  );
  const result = streamText({
    model,
    prompt: "offline fixture",
    onError: () => undefined,
  });
  const errors = [];
  for await (const part of result.fullStream) {
    if (part.type === "error") {
      errors.push(part.type);
    }
  }
  expect(errors).toEqual(["error"]);
  expect(send).toHaveBeenCalledTimes(1);
  expect(warn).not.toHaveBeenCalled();
});

it("surfaces an upstream API credit refusal without retrying the request and holds the provider account", async () => {
  clearRouteStalls();
  try {
    const { model, send, warn } = modelWith(
      Response.json(
        {
          error: {
            type: "invalid_request_error",
            message: "Insufficient API credits. Please purchase more credits.",
          },
        },
        { status: 400 },
      ),
    );
    const result = streamText({
      model,
      prompt: "offline fixture",
      onError: () => undefined,
    });
    let upstream: APICallError | undefined;
    for await (const part of result.fullStream) {
      if (part.type === "error" && APICallError.isInstance(part.error)) {
        upstream = part.error;
      }
    }

    expect(upstream?.statusCode).toBe(400);
    expect(providerErrorTranslationKey(upstream?.responseBody ?? null)).toBe(
      "errors.providerCreditsUnavailable",
    );
    expect(isTransientErrorText(upstream?.responseBody ?? "")).toBe(false);
    expect(providerErrorTranslationKey("Insufficient credits")).toBeNull();
    expect(send).toHaveBeenCalledTimes(1);
    expect(warn).toHaveBeenCalledWith(
      "[UncensoredAI] Our provider account refused requests: provider held",
      expect.objectContaining({
        provider: "UncensoredAI",
        holdReason: "insufficient-balance",
        status: 400,
      }),
    );
  } finally {
    clearRouteStalls();
  }
});

it("preserves text carried on an upstream delta with a nonstandard role", async () => {
  const chunks = [
    {
      choices: [
        {
          delta: { role: "provider-output", content: "First" },
          finish_reason: null,
        },
      ],
    },
    {
      choices: [
        {
          delta: { role: "provider-output", content: " second" },
          finish_reason: null,
        },
      ],
    },
    {
      choices: [{ delta: {}, finish_reason: "stop" }],
      usage: { prompt_tokens: 12, completion_tokens: 2, total_tokens: 14 },
    },
  ];
  const body = chunks
    .map((chunk) => `data: ${JSON.stringify(chunk)}\n\n`)
    .join("");
  const { model, send } = modelWith(
    new Response(`${body}data: [DONE]\n\n`, {
      headers: { "content-type": "text/event-stream" },
    }),
  );
  const result = streamText({ model, prompt: "offline fixture" });
  expect(await result.text).toBe("First second");
  expect(await result.finishReason).toBe("stop");
  expect(await result.usage).toMatchObject({
    inputTokens: 12,
    outputTokens: 2,
  });
  expect(send).toHaveBeenCalledTimes(1);
});

it("keeps the upstream error when an SSE response ends after partial text", async () => {
  const { model, error } = modelWith(
    sseResponse([
      {
        id: "cut-1",
        choices: [{ index: 0, delta: { content: "Partial reply" } }],
      },
      { error: { message: "Upstream connection timed out" } },
      { choices: [{ index: 0, delta: {}, finish_reason: "stop" }] },
      {
        choices: [],
        usage: { prompt_tokens: 12, completion_tokens: 2, total_tokens: 14 },
      },
    ]),
  );
  const result = streamText({
    model,
    prompt: "fixture",
    onError: () => undefined,
  });
  const errors = [];
  for await (const part of result.fullStream) {
    if (part.type === "error") {
      errors.push(part.error);
    }
  }
  expect(errors).toHaveLength(1);
  expect(errors[0]).toMatchObject({ message: "Upstream connection timed out" });
  expect(await result.text).toBe("Partial reply");
  expect(await result.finishReason).toBe("error");
  expect(await result.usage).toMatchObject({
    inputTokens: 12,
    outputTokens: 2,
  });
  expect(error).toHaveBeenCalledWith(
    "[UncensoredAI] Upstream stream ended before the completion event",
    expect.objectContaining({
      upstreamFailureKind: "wire-error",
      recovered: false,
      sawDoneMarker: false,
      streamFailureEvidence: expect.objectContaining({
        upstreamErrorReceived: true,
      }),
    }),
  );
});

function sseResponse(
  chunks: readonly Record<string, JSONValue>[],
  includeDone = true,
  headers: Record<string, string> = {},
): Response {
  const body = chunks
    .map((chunk) => `data: ${JSON.stringify(chunk)}\n\n`)
    .join("");
  return new Response(`${body}${includeDone ? "data: [DONE]\n\n" : ""}`, {
    headers: { "content-type": "text/event-stream", ...headers },
  });
}

function freshCounters(): TokenCounters {
  return {
    tokenUncachedInput: 0,
    tokenCachedInput: 0,
    tokenCacheWrite: 0,
    tokenOutput: 0,
    tokenImageOutput: 0,
    tokenLastInput: 0,
    tokensBilled: false,
    tokenStepCount: 0,
    upstreamCostUsd: 0,
    upstreamFallbackCostUsd: 0,
    upstreamCostSteps: 0,
    upstreamCostMissingSteps: 0,
    upstreamProvider: null,
  };
}

describe("Uncensored.ai billing and usage accounting", () => {
  const flatModel = getChatModelById(ChatModelId.UNCENSORED_LM_V1_2);

  it("retains trailing usage-only SSE chunk and bills the verified $0.05 flat tariff as upstream_cost", async () => {
    const logger = createEndpointLogger(false, "en-US");
    // Mirrors the live SSE wire shape captured in 0003-atlas-uncensored-lm-res.json.
    const fetchMock = mock(() =>
      Promise.resolve(
        sseResponse([
          {
            id: "chatcmpl-live-1",
            object: "chat.completion.chunk",
            created: 1794519215,
            model: "uaia18lqf6dn-uncensoredlm",
            choices: [
              {
                index: 0,
                delta: { role: "assistant", content: "" },
                finish_reason: null,
              },
            ],
          },
          {
            id: "chatcmpl-live-1",
            object: "chat.completion.chunk",
            created: 1794519215,
            model: "uaia18lqf6dn-uncensoredlm",
            choices: [
              { index: 0, delta: { content: "blue" }, finish_reason: null },
            ],
          },
          {
            id: "chatcmpl-live-1",
            object: "chat.completion.chunk",
            created: 1794519215,
            model: "uaia18lqf6dn-uncensoredlm",
            choices: [
              { index: 0, delta: { content: "" }, finish_reason: "stop" },
            ],
          },
          {
            id: "chatcmpl-live-1",
            object: "chat.completion.chunk",
            created: 1794519215,
            model: "uaia18lqf6dn-uncensoredlm",
            choices: [],
            usage: {
              prompt_tokens: 11222,
              completion_tokens: 2,
              total_tokens: 11224,
              prompt_tokens_details: {
                cached_tokens: 16,
                created_cache_tokens: 11200,
              },
            },
          },
        ]),
      ),
    );
    const provider = createUncensoredAI(
      logger,
      Object.assign(fetchMock, { preconnect: fetch.preconnect }),
      flatModel,
    );
    const result = streamText({
      model: provider.chat("uncensored-lm"),
      prompt: "Pick a color",
    });

    expect(await result.text).toBe("blue");
    const usage = await result.usage;
    expect(usage).toMatchObject({ inputTokens: 11222, outputTokens: 2 });
    expect(readCacheUsage(usage)).toMatchObject({ cachedInputTokens: 16 });

    const providerMetadata = await result.providerMetadata;
    expect(readStepUpstreamCost(providerMetadata)).toMatchObject({
      costUsd: 0.05,
      provider: ApiProvider.UNCENSORED_AI,
    });

    const charge = TokenAccumulator.chargeSingleCall(
      flatModel,
      {
        inputTokens: usage.inputTokens ?? 0,
        outputTokens: usage.outputTokens ?? 0,
        cachedInputTokens: readCacheUsage(usage).cachedInputTokens,
        cacheWriteTokens: 0,
      },
      providerMetadata,
      logger,
    );
    expect(charge).toEqual({
      credits: upstreamCostToCredits(0.05, ApiProvider.UNCENSORED_AI),
      upstreamCost: {
        upstreamCostUsd: 0.05,
        fallbackCostUsd: 0,
        upstreamProvider: ApiProvider.UNCENSORED_AI,
        billingBasis: "upstream_cost",
      },
    });
  });

  it("prefers provider-reported USD cost over the listed flat tariff (streaming and non-streaming)", async () => {
    const logger = createEndpointLogger(false, "en-US");
    const streamProvider = createUncensoredAI(
      logger,
      Object.assign(
        mock(() =>
          Promise.resolve(
            sseResponse([
              {
                id: "c-cost",
                choices: [
                  { index: 0, delta: { content: "Hi" }, finish_reason: null },
                ],
              },
              {
                id: "c-cost",
                choices: [{ index: 0, delta: {}, finish_reason: "stop" }],
              },
              {
                id: "c-cost",
                choices: [],
                usage: {
                  prompt_tokens: 100,
                  completion_tokens: 20,
                  cost: 0.08,
                },
              },
            ]),
          ),
        ),
        { preconnect: fetch.preconnect },
      ),
      flatModel,
    );
    const streamed = streamText({
      model: streamProvider.chat("uncensored-lm"),
      prompt: "Hi",
    });
    expect(await streamed.text).toBe("Hi");
    const streamedMeta = await streamed.providerMetadata;
    expect(readStepUpstreamCost(streamedMeta).costUsd).toBe(0.08);
    expect(
      TokenAccumulator.chargeSingleCall(
        flatModel,
        {
          inputTokens: 100,
          outputTokens: 20,
          cachedInputTokens: 0,
          cacheWriteTokens: 0,
        },
        streamedMeta,
        logger,
      ),
    ).toEqual({
      credits: upstreamCostToCredits(0.08, ApiProvider.UNCENSORED_AI),
      upstreamCost: {
        upstreamCostUsd: 0.08,
        fallbackCostUsd: 0,
        upstreamProvider: ApiProvider.UNCENSORED_AI,
        billingBasis: "upstream_cost",
      },
    });

    const genProvider = createUncensoredAI(
      logger,
      Object.assign(
        mock(() =>
          Promise.resolve(
            Response.json({
              id: "g-cost",
              object: "chat.completion",
              created: 1,
              model: "uncensored-lm",
              choices: [
                {
                  index: 0,
                  message: { role: "assistant", content: "Done" },
                  finish_reason: "stop",
                },
              ],
              usage: {
                prompt_tokens: 50,
                completion_tokens: 10,
                total_tokens: 60,
              },
              cost: { usd: 0.07 },
            }),
          ),
        ),
        { preconnect: fetch.preconnect },
      ),
      flatModel,
    );
    const generated = await generateText({
      model: genProvider.chat("uncensored-lm"),
      prompt: "Hi",
    });
    expect(generated.text).toBe("Done");
    expect(readStepUpstreamCost(generated.providerMetadata).costUsd).toBe(0.07);
  });

  it.each(["stop", null])(
    "preserves usage and reported cost for legacy JSON with finish reason %s",
    async (finishReason) => {
      const logger = createEndpointLogger(false, "en-US");
      const provider = createUncensoredAI(
        logger,
        Object.assign(
          mock(() =>
            Promise.resolve(
              Response.json({
                id: "json-fallback-1",
                model: "uncensored-lm",
                choices: [
                  {
                    index: 0,
                    message: { role: "assistant", content: "Legacy JSON" },
                    finish_reason: finishReason,
                  },
                ],
                usage: {
                  prompt_tokens: 42,
                  completion_tokens: 7,
                  total_tokens: 49,
                },
                cost: { usd: 0.06 },
              }),
            ),
          ),
          { preconnect: fetch.preconnect },
        ),
        flatModel,
      );
      const result = streamText({
        model: provider.chat("uncensored-lm"),
        prompt: "Legacy",
      });
      expect(await result.text).toBe("Legacy JSON");
      expect(await result.usage).toMatchObject({
        inputTokens: 42,
        outputTokens: 7,
      });
      expect(readStepUpstreamCost(await result.providerMetadata).costUsd).toBe(
        0.06,
      );
    },
  );

  it("bills multi-step turns without double counting", async () => {
    const logger = createEndpointLogger(false, "en-US");
    const provider = createUncensoredAI(
      logger,
      Object.assign(
        mock(() =>
          Promise.resolve(
            sseResponse([
              {
                id: "step-id",
                choices: [
                  { index: 0, delta: { content: "ok" }, finish_reason: null },
                ],
              },
              {
                id: "step-id",
                choices: [{ index: 0, delta: {}, finish_reason: "stop" }],
              },
            ]),
          ),
        ),
        { preconnect: fetch.preconnect },
      ),
      flatModel,
    );
    const ctx = freshCounters();
    for (let i = 0; i < 2; i += 1) {
      const res = streamText({
        model: provider.chat("uncensored-lm"),
        prompt: `step ${i}`,
      });
      await res.text;
      const step = {
        inputTokens: 0,
        outputTokens: 0,
        cachedInputTokens: 0,
        cacheWriteTokens: 0,
      };
      TokenAccumulator.accumulate(ctx, step);
      TokenAccumulator.recordUpstreamCost(
        ctx,
        flatModel,
        step,
        readStepUpstreamCost(await res.providerMetadata),
        logger,
      );
    }
    expect(
      TokenAccumulator.resolveCharge(ctx, flatModel, {
        inputTokens: 0,
        outputTokens: 0,
        cachedInputTokens: 0,
        cacheWriteTokens: 0,
      }),
    ).toEqual({
      credits: upstreamCostToCredits(0.1, ApiProvider.UNCENSORED_AI),
      upstreamCost: {
        upstreamCostUsd: 0.1,
        fallbackCostUsd: 0,
        upstreamProvider: ApiProvider.UNCENSORED_AI,
        billingBasis: "upstream_cost",
      },
    });
  });

  it("records a flat-rate stream closed without finish_reason as fallback estimate", async () => {
    const logger = createEndpointLogger(false, "en-US");
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    try {
      const provider = createUncensoredAI(
        logger,
        Object.assign(
          mock(() =>
            Promise.resolve(
              sseResponse(
                [
                  {
                    id: "cut-1",
                    choices: [
                      {
                        index: 0,
                        delta: { content: "Partial reply" },
                        finish_reason: null,
                      },
                    ],
                  },
                ],
                false,
                {
                  "sb-request-id": "edge-request-1",
                  "cf-ray": "a6234a60295bbb44-VIE",
                },
              ),
            ),
          ),
          { preconnect: fetch.preconnect },
        ),
        flatModel,
      );
      const result = streamText({
        model: provider.chat("uncensored-lm"),
        prompt: "Long story",
        onError: () => undefined,
      });
      const failures = [];
      for await (const part of result.fullStream) {
        if (part.type === "error") {
          failures.push(part.error);
        }
      }
      expect(failures).toEqual([
        expect.objectContaining({
          message: "Upstream connection closed before the completion event",
          code: "upstream_incomplete_stream",
        }),
      ]);
      expect(await result.text).toBe("Partial reply");
      expect(await result.finishReason).toBe("error");
      expect(error).toHaveBeenCalledWith(
        "[UncensoredAI] Upstream stream ended before the completion event",
        expect.objectContaining({
          upstreamFailureKind: "missing-finish",
          recovered: false,
          forwardedChars: "Partial reply".length,
          usageReceived: false,
          sawDoneMarker: false,
          streamFailureEvidence: expect.objectContaining({
            malformedEvents: 0,
            upstreamErrorReceived: false,
            emittedIncompleteError: true,
            httpStatus: 200,
            responseId: "cut-1",
            proxyRequestId: "edge-request-1",
            edgeRayId: "a6234a60295bbb44-VIE",
            receivedChunks: expect.any(Number),
            streamElapsedMs: expect.any(Number),
            firstChunkMs: expect.any(Number),
            lastChunkAgoMs: expect.any(Number),
          }),
        }),
      );
      const meta = await result.providerMetadata;
      expect(readStepUpstreamCost(meta).costUsd).toBeNull();

      const charge = TokenAccumulator.chargeSingleCall(
        flatModel,
        {
          inputTokens: 0,
          outputTokens: 0,
          cachedInputTokens: 0,
          cacheWriteTokens: 0,
        },
        meta,
        logger,
      );
      expect(charge).toEqual({
        credits: upstreamCostToCredits(0.05, ApiProvider.UNCENSORED_AI),
        upstreamCost: {
          upstreamCostUsd: 0,
          fallbackCostUsd: 0.05,
          upstreamProvider: null,
          billingBasis: "token_price",
        },
      });
    } finally {
      error.mockRestore();
    }
  });

  it("preserves reported usage when the provider closes before the finish frame", async () => {
    const error = mock();
    const provider = createUncensoredAI(
      { ...createEndpointLogger(false, "en-US"), error },
      Object.assign(
        mock(() =>
          Promise.resolve(
            sseResponse(
              [
                { choices: [{ index: 0, delta: { content: "Partial" } }] },
                {
                  choices: [],
                  usage: { prompt_tokens: 17, completion_tokens: 3, total_tokens: 20 },
                },
              ],
              false,
            ),
          ),
        ),
        { preconnect: fetch.preconnect },
      ),
      flatModel,
    );
    const result = streamText({
      model: provider.chat("uncensored-lm"),
      prompt: "fixture",
      onError: () => undefined,
    });

    expect(await result.text).toBe("Partial");
    expect(await result.finishReason).toBe("error");
    expect(await result.usage).toMatchObject({
      inputTokens: 17,
      outputTokens: 3,
      totalTokens: 20,
    });
    expect(error).toHaveBeenCalledWith(
      "[UncensoredAI] Upstream stream ended before the completion event",
      expect.objectContaining({
        usageReceived: true,
        streamFailureEvidence: expect.objectContaining({
          emittedIncompleteError: true,
        }),
      }),
    );
  });

  it("prices token-based routes from reported usage (incl. cache reads) and estimates missing usage on error", async () => {
    const logger = createEndpointLogger(false, "en-US");
    const { creditCost: _ignoredCreditCost, ...baseModel } = flatModel;
    void _ignoredCreditCost;
    const tokenRoute: ModelOptionBase = {
      ...baseModel,
      providerModel: "uncensored-lm-token",
      inputTokenCost: 1.0,
      outputTokenCost: 4.0,
      cacheReadTokenCost: 0.2,
    };

    const pricedProvider = createUncensoredAI(
      logger,
      Object.assign(
        mock(() =>
          Promise.resolve(
            sseResponse([
              {
                id: "tok-1",
                choices: [
                  {
                    index: 0,
                    delta: { content: "Hello" },
                    finish_reason: null,
                  },
                ],
              },
              {
                id: "tok-1",
                choices: [{ index: 0, delta: {}, finish_reason: "stop" }],
              },
              {
                id: "tok-1",
                choices: [],
                usage: {
                  prompt_tokens: 10_000,
                  completion_tokens: 1_000,
                  total_tokens: 11_000,
                  prompt_tokens_details: { cached_tokens: 8_000 },
                },
              },
            ]),
          ),
        ),
        { preconnect: fetch.preconnect },
      ),
      tokenRoute,
    );
    const okResult = streamText({
      model: pricedProvider.chat("uncensored-lm-token"),
      prompt: "Token priced",
    });
    expect(await okResult.text).toBe("Hello");
    // Uncached: 2,000 * $1/M = $0.002; cached: 8,000 * $0.2/M = $0.0016; output: 1,000 * $4/M = $0.004 -> $0.0076
    expect(
      readStepUpstreamCost(await okResult.providerMetadata).costUsd,
    ).toBeCloseTo(0.0076, 8);

    const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
    try {
      const stalledProvider = createUncensoredAI(
        logger,
        Object.assign(
          mock(() =>
            Promise.resolve(
              sseResponse(
                [
                  {
                    id: "tok-err",
                    choices: [
                      {
                        index: 0,
                        delta: { content: "x".repeat(350) },
                        finish_reason: null,
                      },
                    ],
                  },
                ],
                false,
              ),
            ),
          ),
          { preconnect: fetch.preconnect },
        ),
        tokenRoute,
      );
      const errResult = streamText({
        model: stalledProvider.chat("uncensored-lm-token"),
        prompt: "p".repeat(350),
        onError: () => undefined,
      });
      expect((await errResult.text).length).toBe(350);
      const errUsage = await errResult.usage;
      expect(errUsage.inputTokens).toBe(100);
      expect(errUsage.outputTokens).toBe(100);
      const errMeta = await errResult.providerMetadata;
      expect(readStepUpstreamCost(errMeta).costUsd).toBeNull();
      const tokenModel: UpstreamBilledModel = {
        ...baseModel,
        providerModel: "uncensored-lm-token",
        inputTokenCost: 1.0,
        outputTokenCost: 4.0,
        cacheReadTokenCost: 0.2,
        creditCost: calculateCreditCost,
      };
      const errCharge = TokenAccumulator.chargeSingleCall(
        tokenModel,
        {
          inputTokens: errUsage.inputTokens ?? 0,
          outputTokens: errUsage.outputTokens ?? 0,
          cachedInputTokens: 0,
          cacheWriteTokens: 0,
        },
        errMeta,
        logger,
      );
      // 100 * $1/M + 100 * $4/M = $0.0005
      expect(errCharge.upstreamCost).toEqual({
        upstreamCostUsd: 0,
        fallbackCostUsd: 0.0005,
        upstreamProvider: null,
        billingBasis: "token_price",
      });
    } finally {
      warn.mockRestore();
    }
  });

  it("isolates reported costs across concurrent calls on the same model", async () => {
    const logger = createEndpointLogger(false, "en-US");
    const fetchMock = mock((...[, init]: [RequestInfo | URL, RequestInit?]) => {
      const body = typeof init?.body === "string" ? init.body : "";
      const cost = body.includes("second") ? 0.09 : 0.04;
      return Promise.resolve(
        Response.json({
          id: "concurrent",
          object: "chat.completion",
          created: 1,
          model: "uncensored-lm",
          choices: [
            {
              index: 0,
              message: { role: "assistant", content: "ok" },
              finish_reason: "stop",
            },
          ],
          usage: { prompt_tokens: 10, completion_tokens: 2, cost },
        }),
      );
    });
    const provider = createUncensoredAI(
      logger,
      Object.assign(fetchMock, { preconnect: fetch.preconnect }),
      flatModel,
    );
    const model = provider.chat("uncensored-lm");
    const [first, second] = await Promise.all([
      generateText({ model, prompt: "first" }),
      generateText({ model, prompt: "second" }),
    ]);
    expect(readStepUpstreamCost(first.providerMetadata).costUsd).toBe(0.04);
    expect(readStepUpstreamCost(second.providerMetadata).costUsd).toBe(0.09);
  });

  it("carries proxy and edge trace headers into providerMetadata on interrupted streams", async () => {
    const logger = createEndpointLogger(false, "en-US");
    const fetchMock = mock(() =>
      Promise.resolve(
        new Response(
          'data: {"id":"chatcmpl-cut","choices":[{"index":0,"delta":{"content":"Partial reply"}}]}\n\n',
          {
            status: 200,
            headers: {
              "content-type": "text/event-stream",
              "sb-request-id": "fixture-proxy-req-1",
              "cf-ray": "1234567890abcdef-AMS",
            },
          },
        ),
      ),
    );
    const provider = createUncensoredAI(
      logger,
      Object.assign(fetchMock, { preconnect: fetch.preconnect }),
      flatModel,
    );
    const result = streamText({
      model: provider.chat("uncensored-lm"),
      prompt: "Cut stream",
      onError: () => undefined,
    });
    expect(await result.text).toBe("Partial reply");
    const upstream = readStepUpstreamCost(await result.providerMetadata);
    expect(upstream.proxyRequestId).toBe("fixture-proxy-req-1");
    expect(upstream.edgeRayId).toBe("1234567890abcdef-AMS");
  });

  it.each([
    { sharedRetry: false, promptTokens: 49_158, recovers: true },
    { sharedRetry: true, promptTokens: 49_158, recovers: true },
    { sharedRetry: true, promptTokens: 60_000, recovers: false },
  ])("absorbs Parasail context rejections with shared retry $sharedRetry and recovery $recovers", async ({
    sharedRetry,
    promptTokens,
    recovers,
  }) => {
    const logger = createEndpointLogger(false, "en-US");
    const seenMaxTokens: number[] = [];
    const contextLimit = 65_536;
    const fetchMock = mock(async (_input: RequestInfo | URL, init?: RequestInit) => {
      const match =
        typeof init?.body === "string"
          ? /"max_tokens"\s*:\s*(\d+)/.exec(init.body)
          : null;
      const outputTokens = Number(match?.[1]);
      seenMaxTokens.push(outputTokens);
      if (promptTokens + outputTokens > contextLimit) {
        const lowerBound = contextLimit - outputTokens + 1;
        const upstream = {
          error: {
            message: `This model's maximum context length is ${contextLimit} tokens. However, you requested ${outputTokens} output tokens and your prompt contains at least ${lowerBound} input tokens, for a total of at least ${contextLimit + 1} tokens.`,
          },
        };
        return Response.json(
          {
            error: {
              message: `Parasail API error: 400 - ${JSON.stringify(upstream)}`,
              type: "invalid_request_error",
              code: "api_error",
            },
          },
          { status: 400, headers: { "sb-request-id": `fixture-context-reject-${seenMaxTokens.length}` } },
        );
      }
      return Response.json({
        id: "chatcmpl-fitted",
        choices: [
          {
            index: 0,
            message: { role: "assistant", content: "Fitted reply" },
            finish_reason: "stop",
          },
        ],
        usage: { prompt_tokens: promptTokens, completion_tokens: 12, cost: 0.05 },
      });
    });
    const absorbed = mock(() => Promise.resolve());
    const fetchImpl = Object.assign(fetchMock, { preconnect: fetch.preconnect });
    const provider = createUncensoredAI(
      logger,
      sharedRetry
        ? withContextOverflowRetry(
            fetchImpl,
            logger,
            ApiProvider.UNCENSORED_AI,
            createUncensoredAiRejectionRecorder(flatModel, absorbed),
          )
        : fetchImpl,
      flatModel,
      absorbed,
    );
    const result = generateText({
      model: provider.chat("uncensored-lm"),
      prompt: "Long prompt fixture",
      maxOutputTokens: 16_381,
    });
    if (recovers) {
      expect((await result).text).toBe("Fitted reply");
    } else {
      await expect(result).rejects.toMatchObject({ statusCode: 400 });
    }
    expect(seenMaxTokens).toEqual([16_381, 10_440]);
    // The failed requests carry distinct receipts, with no wallet charge.
    expect(absorbed).toHaveBeenCalledTimes(recovers ? 1 : 2);
    for (let attempt = 1; attempt <= (recovers ? 1 : 2); attempt++) {
      expect(absorbed).toHaveBeenCalledWith(
        expect.objectContaining({
          apiProvider: ApiProvider.UNCENSORED_AI,
          modelId: ChatModelId.UNCENSORED_LM_V1_2,
          providerJobId: `fixture-context-reject-${attempt}`,
          httpStatus: 400,
          costUsd: 0.05,
        }),
      );
    }
  });

  it("does not retry when the prompt alone exceeds the model context window", async () => {
    const logger = createEndpointLogger(false, "en-US");
    const fetchMock = mock(async () =>
      Response.json(
        {
          error: {
            message:
              "This model's maximum context length is 65536 tokens. However, you requested 16384 output tokens and your prompt contains at least 66000 input tokens, for a total of at least 82384 tokens.",
          },
        },
        { status: 400 },
      ),
    );
    const absorbed = mock(() => Promise.resolve());
    const provider = createUncensoredAI(
      logger,
      Object.assign(fetchMock, { preconnect: fetch.preconnect }),
      flatModel,
      absorbed,
    );
    await expect(
      generateText({
        model: provider.chat("uncensored-lm"),
        prompt: "Oversized prompt fixture",
      }),
    ).rejects.toMatchObject({ statusCode: 400 });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    // Billed upstream, no wallet charge (prod 2026-12-09/10: 82 such credits).
    expect(absorbed).toHaveBeenCalledTimes(1);
    expect(absorbed).toHaveBeenCalledWith(
      expect.objectContaining({ httpStatus: 400, costUsd: 0.05 }),
    );
  });

  it("opens a provider account hold on Insufficient API credits and replays held refusals without calling upstream", async () => {
    clearRouteStalls();
    const logger = createEndpointLogger(false, "en-US");
    const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    const fetchMock = mock(async () =>
      Response.json(
        {
          error: {
            message: "Insufficient API credits. Please purchase more credits.",
            type: "invalid_request_error",
            code: "api_error",
          },
        },
        { status: 400 },
      ),
    );
    try {
      const provider = createUncensoredAI(
        logger,
        Object.assign(fetchMock, { preconnect: fetch.preconnect }),
        flatModel,
      );
      await expect(
        generateText({
          model: provider.chat("uncensored-lm"),
          prompt: "First turn",
        }),
      ).rejects.toMatchObject({ statusCode: 400 });
      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(
        activeProviderAccountHold(ApiProvider.UNCENSORED_AI)?.reason,
      ).toBe("insufficient-balance");
      expect(warn).toHaveBeenCalledWith(
        "[UncensoredAI] Our provider account refused requests: provider held",
        expect.objectContaining({
          provider: "UncensoredAI",
          holdReason: "insufficient-balance",
          status: 400,
        }),
      );

      // Second request during hold replays the refusal locally without hitting upstream.
      await expect(
        generateText({
          model: provider.chat("uncensored-lm"),
          prompt: "Second turn during hold",
        }),
      ).rejects.toMatchObject({ statusCode: 400 });
      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(info).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({
          provider: "UncensoredAI",
          source: "provider-request",
          holdReason: "insufficient-balance",
        }),
      );
    } finally {
      warn.mockRestore();
      info.mockRestore();
      clearRouteStalls();
    }
  });

  it("retries an interrupted empty stream without billing its receipt to the replacement", async () => {
    const logger = createEndpointLogger(false, "en-US");
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    let calls = 0;
    const fetchMock = mock(() => {
      calls++;
      if (calls === 1) {
        return Promise.resolve(
          sseResponse(
            [{ choices: [], usage: { prompt_tokens: 10, completion_tokens: 0, total_tokens: 10, cost: 0.02 } }],
            false,
            { "sb-request-id": "fixture-empty-1" },
          ),
        );
      }
      return Promise.resolve(
        new Response(
          [
            'data: {"id":"chatcmpl-rec","choices":[{"index":0,"delta":{"content":"Recovered reply"}}]}',
            'data: {"id":"chatcmpl-rec","choices":[{"index":0,"delta":{},"finish_reason":"stop"}],"usage":{"prompt_tokens":10,"completion_tokens":3,"total_tokens":13}}',
            "data: [DONE]",
          ].join("\n\n") + "\n\n",
          {
            status: 200,
            headers: {
              "content-type": "text/event-stream",
              "sb-request-id": "fixture-empty-2",
            },
          },
        ),
      );
    });
    const absorbed = mock(() => Promise.resolve());
    try {
      const provider = createUncensoredAI(
        logger,
        Object.assign(fetchMock, { preconnect: fetch.preconnect }),
        flatModel,
        absorbed,
      );
      const result = streamText({
        model: provider.chat("uncensored-lm"),
        prompt: "Empty stream recovery",
      });
      expect(await result.text).toBe("Recovered reply");
      expect(await result.finishReason).toBe("stop");
      expect(readStepUpstreamCost(await result.providerMetadata).costUsd).toBe(0.05);
      expect(fetchMock).toHaveBeenCalledTimes(2);
      // Only the emptied first attempt is absorbed; the resend is charged.
      expect(absorbed).toHaveBeenCalledTimes(1);
      expect(absorbed).toHaveBeenCalledWith(
        expect.objectContaining({
          providerJobId: "fixture-empty-1",
          httpStatus: 200,
          costUsd: 0.02,
          costSource: "provider-reported",
        }),
      );
      expect(error).toHaveBeenCalledWith(
        "[UncensoredAI] Upstream stream ended before the completion event",
        expect.objectContaining({
          retrying: true,
          recovered: true,
          forwardedChars: 0,
        }),
      );
    } finally {
      error.mockRestore();
    }
  });

  it("uses the delivered receipt for billing after a visible reply is replaced", async () => {
    const logger = createEndpointLogger(false, "en-US");
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const send = mock(async () =>
      sseResponse(
        [
          {
            id: "chatcmpl-delivered",
            choices: [{ index: 0, delta: { content: "Delivered reply" }, finish_reason: null }],
          },
          {
            id: "chatcmpl-delivered",
            choices: [{ index: 0, delta: {}, finish_reason: "stop" }],
            usage: { prompt_tokens: 10, completion_tokens: 3, total_tokens: 13, cost: 0.03 },
          },
        ],
        true,
        { "sb-request-id": "delivered-proxy" },
      ),
    ).mockImplementationOnce(async () =>
      sseResponse(
        [
          {
            id: "chatcmpl-interrupted",
            choices: [{ index: 0, delta: { content: "Interrupted reply" }, finish_reason: null }],
          },
        ],
        false,
        { "sb-request-id": "interrupted-proxy" },
      ),
    );
    const absorbed = mock(() => Promise.resolve());
    try {
      const provider = createUncensoredAI(
        logger,
        Object.assign(send, { preconnect: fetch.preconnect }),
        flatModel,
        absorbed,
      );
      const result = streamText({
        model: provider.chat("uncensored-lm"),
        prompt: "Visible stream recovery",
        headers: { [ATTEMPT_REPLACE_HEADER]: "1" },
      });
      expect(await result.finishReason).toBe("stop");
      const metadata = await result.providerMetadata;
      expect(readStepUpstreamCost(metadata).costUsd).toBe(0.03);
      expect(absorbed).toHaveBeenCalledTimes(1);
      expect(absorbed).toHaveBeenCalledWith(
        expect.objectContaining({ providerJobId: "interrupted-proxy" }),
      );
      expect(extractLanguageModelRequestId(await result.response, metadata)).toBe(
        "chatcmpl-delivered",
      );
    } finally {
      error.mockRestore();
    }
  });

  it("keeps a failed empty-stream replacement separate from the SDK's original attempt", async () => {
    const logger = createEndpointLogger(false, "en-US");
    spyOn(logger, "error").mockImplementation(() => undefined);
    const absorbed = mock(() => Promise.resolve());
    const fetchImpl = mock(async () =>
      new Response("supplier unavailable", {
        status: 503,
        headers: { "sb-request-id": "fixture-unavailable-retry" },
      }),
    ).mockImplementationOnce(async () =>
      sseResponse([], false, { "sb-request-id": "fixture-original-empty" }),
    );
    const provider = createUncensoredAI(
      logger,
      Object.assign(fetchImpl, { preconnect: fetch.preconnect }),
      flatModel,
      absorbed,
    );
    const result = streamText({
      model: provider.chat("uncensored-lm"),
      prompt: "Empty stream recovery",
      onError: () => undefined,
    });

    expect(await result.finishReason).toBe("error");
    expect(fetchImpl).toHaveBeenCalledTimes(2);
    expect(absorbed).toHaveBeenCalledTimes(1);
    expect(absorbed).toHaveBeenCalledWith(
      expect.objectContaining({
        providerJobId: "fixture-unavailable-retry",
        httpStatus: 503,
        costSource: "estimate",
      }),
    );
    expect((await result.providerMetadata)?.[ApiProvider.UNCENSORED_AI]).toMatchObject({
      proxyRequestId: "fixture-original-empty",
    });
  });

});
