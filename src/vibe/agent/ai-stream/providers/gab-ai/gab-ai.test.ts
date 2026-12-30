import { APICallError, jsonSchema, streamText, tool } from "ai";
import { expect, afterEach, it, mock, spyOn } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import { ProviderCapAlertRepository } from "@/analytics/api-reliability/provider-cap-alert/repository";

import { ApiProvider } from "../../../models/models";
import { AbortReason, StreamAbortError } from "../../repository/run-state/constants";
import { classifyRouteRefusal } from "../routing/content-refusal-failover";
import { isProviderFailureLogged } from "../wire/provider-failure-receipt";
import { createGabAI } from "./gab-ai";
import { clearQuotaReadings, quotaReading, recordQuotaReading } from "../routing/quota-routes";
import {
  ATTEMPT_REPLACE_HEADER,
  attemptReplacedMarkerSchema,
} from "../openrouter/replacement-attempts";
import {
  activeProviderAccountHold,
  bindRouteStallRequester,
  clearRouteStalls,
  isRouteStalled,
} from "../routing/route-stall-breaker";

afterEach(clearQuotaReadings);

const denied =
  "The selected model provider denied access. Automatic retries cannot resolve this. Please contact Gab AI support.";

const recordedHelpInputs = ["concat_image", "generate_image"].map((toolName) => ({
  toolName: "tool-help",
  input: { toolName },
}));
const recordedJsonCalls = recordedHelpInputs.map((args) => ({
  name: "execute-tool",
  arguments: args,
}));

it.each([
  {
    format: "mixed JSON with a DSML suffix",
    markup: `<tool_calls>${JSON.stringify(recordedJsonCalls)}</｜DSML｜ parameter>\n</｜DSML｜ invoke>`,
  },
  {
    format: "DSML with typed parameters",
    markup: `<｜DSML｜ calls>\n${recordedHelpInputs.map(({ toolName, input }) =>
      `<｜DSML｜ invoke name="execute-tool">
<｜DSML｜ parameter name="toolName" string="true">${toolName}</｜DSML｜ parameter>
<｜DSML｜ parameter name="input" string="false">${JSON.stringify(input)}</｜DSML｜ parameter>
</｜DSML｜ invoke>`,
    ).join("\n")}\n</｜DSML｜ calls>`,
  },
])("replays Arya's $format as structured tool calls", async ({ markup }) => {
  const logger = createEndpointLogger(false, defaultLocale);
  // Reconstruct SSE framing around the stored tool trace, using only
  // tool discovery requests and deliberately cutting across tag boundaries.
  const deltas = ("Checking tools.\n" + markup).match(/[\s\S]{1,7}/g) ?? [];
  const send = mock(async () =>
    new Response([
      ...deltas.map((content) => `data: ${JSON.stringify({
        id: "fixture-arya-image",
        model: "arya",
        choices: [{ index: 0, delta: { content }, finish_reason: null }],
      })}`),
      'data: {"id":"fixture-arya-image","choices":[{"index":0,"delta":{},"finish_reason":"stop"}]}',
      'data: {"choices":[],"usage":{"prompt_tokens":12,"completion_tokens":8,"total_tokens":20}}',
      "data: [DONE]",
    ].join("\n\n") + "\n\n", { headers: { "content-type": "text/event-stream" } }),
  );
  const provider = createGabAI(logger, Object.assign(send, { preconnect: (): void => undefined }));
  const result = streamText({
    model: provider.chat("arya"),
    prompt: "Combine both attached images.",
    tools: {
      "execute-tool": tool({ inputSchema: jsonSchema({
        type: "object",
        properties: { toolName: { type: "string" }, input: { type: "object" } },
        required: ["toolName", "input"],
      }) }),
    },
  });
  expect(await result.text).toBe("Checking tools.\n");
  expect((await result.toolCalls).map((call) => call.input)).toEqual(recordedHelpInputs);
  expect(await result.finishReason).toBe("tool-calls");
  expect(send).toHaveBeenCalledTimes(1);
});

it.each(["arya", "example/native"])(
  "preserves the answer and real usage when Gab filters %s mid-stream",
  async (modelId) => {
    const logger = createEndpointLogger(false, defaultLocale);
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const send = mock(
      async () =>
        new Response(
          [
            'data: {"id":"fixture-gab-id","choices":[{"index":0,"delta":{"content":"Partial answer"}}]}',
            `data: ${JSON.stringify({ error: { message: denied } })}`,
            'data: {"choices":[],"usage":{"prompt_tokens":8,"completion_tokens":2,"total_tokens":10,"cost":0.002}}',
            "data: [DONE]",
          ].join("\n\n") + "\n\n",
          {
            headers: {
              "content-type": "text/event-stream",
              "sb-request-id": "fixture-gab-receipt",
            },
          },
        ),
    );
    const provider = createGabAI(
      logger,
      Object.assign(send, { preconnect: fetch.preconnect }),
    );
    const result = streamText({
      model: provider.chat(modelId),
      prompt: "Fixture",
    });
    expect(await result.text).toBe("Partial answer");
    expect(await result.finishReason).toBe("content-filter");
    expect((await result.usage).raw).toMatchObject({ cost: 0.002 });
    expect(error).toHaveBeenCalledWith(
      "[GabAI] Provider content filter ended the stream",
      expect.objectContaining({
        providerRequestId: "fixture-gab-receipt",
        recovered: false,
      }),
    );
    expect(send).toHaveBeenCalledTimes(1);
  },
);

const reservationContention =
  "This request needs a temporary authorization of 267 credits. Your balance is 796 credits, but other running requests have reserved credits. Wait for those requests to finish, then retry. Only actual usage is billed.";

it("retries once on Gab concurrent credit reservation contention and recovers without holding the route", async () => {
  clearRouteStalls();
  const logger = createEndpointLogger(false, defaultLocale);
  const error = spyOn(logger, "error").mockImplementation(() => undefined);
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  let calls = 0;
  const send = mock(async () => {
    calls++;
    if (calls === 1) {
      return Response.json(
        { error: { message: reservationContention } },
        { status: 402 },
      );
    }
    return new Response(
      [
        'data: {"id":"fixture-gab-ok","choices":[{"index":0,"delta":{"content":"Recovered reply"},"finish_reason":"stop"}]}',
        'data: {"choices":[],"usage":{"prompt_tokens":5,"completion_tokens":2,"total_tokens":7}}',
        "data: [DONE]",
      ].join("\n\n") + "\n\n",
      { headers: { "content-type": "text/event-stream" } },
    );
  });
  try {
    const provider = createGabAI(
      logger,
      Object.assign(send, { preconnect: fetch.preconnect }),
      { reservationRetryDelayMs: 0 },
    );
    const result = streamText({
      model: provider.chat("claude-sonnet-5-5"),
      prompt: "Fixture",
    });
    expect(await result.text).toBe("Recovered reply");
    expect(send).toHaveBeenCalledTimes(2);
    expect(error).not.toHaveBeenCalled();
    expect(
      isRouteStalled({
        apiProvider: ApiProvider.GAB_AI,
        providerModel: "claude-sonnet-5-5",
      }),
    ).toBe(false);
    expect(info).toHaveBeenCalledWith(
      "[GabAI] Recovered after concurrent credit reservation contention",
      expect.objectContaining({
        model: "claude-sonnet-5-5",
        previousStatus: 402,
      }),
    );
  } finally {
    error.mockRestore();
    info.mockRestore();
    clearRouteStalls();
  }
});

it("logs the error and records a short overload hold when Gab reservation contention persists", async () => {
  clearRouteStalls();
  const logger = createEndpointLogger(false, defaultLocale);
  const error = spyOn(logger, "error").mockImplementation(() => undefined);
  const send = mock(async () =>
    Response.json(
      { error: { message: reservationContention } },
      { status: 402 },
    ),
  );
  try {
    const provider = createGabAI(
      logger,
      Object.assign(send, { preconnect: fetch.preconnect }),
      { reservationRetryDelayMs: 0 },
    );
    const result = streamText({
      model: provider.chat("claude-sonnet-5-5"),
      prompt: "Fixture",
      onError: () => undefined,
    });
    for await (const _part of result.fullStream) {
      // drain
    }
    expect(send).toHaveBeenCalledTimes(2);
    expect(error).toHaveBeenCalledWith(
      "[GabAI] API Error",
      expect.objectContaining({
        status: 402,
        attempts: 2,
        previousStatus: 402,
        model: "claude-sonnet-5-5",
      }),
    );
    const route = {
      apiProvider: ApiProvider.GAB_AI,
      providerModel: "claude-sonnet-5-5",
    };
    const now = Date.now();
    expect(isRouteStalled(route, now)).toBe(true);
    expect(isRouteStalled(route, now + 60_001)).toBe(false);
  } finally {
    error.mockRestore();
    clearRouteStalls();
  }
});

const maxOutputCreditsShortfall =
  "This request can use up to 268 credits based on its maximum output setting, but only 266 credits are available. This is a temporary authorization, not the expected final charge; only actual usage is billed. Reduce max_tokens, choose a less expensive model, or add credits.";

it("passes max_tokens through unmodified on Gab frontier requests while stripping the internal replace header", async () => {
  clearRouteStalls();
  const logger = createEndpointLogger(false, defaultLocale);
  const seenBodies: Array<
    Record<string, number | string | boolean | null | undefined>
  > = [];
  const seenHeaders: Headers[] = [];
  const send = mock(async (_input: RequestInfo | URL, init?: RequestInit) => {
    seenHeaders.push(new Headers(init?.headers));
    if (typeof init?.body === "string") {
      seenBodies.push(JSON.parse(init.body));
    }
    return new Response(
      [
        'data: {"id":"fixture-gab-pass","choices":[{"index":0,"delta":{"content":"Full reply"},"finish_reason":"stop"}]}',
        'data: {"choices":[],"usage":{"prompt_tokens":5,"completion_tokens":2,"total_tokens":7}}',
        "data: [DONE]",
      ].join("\n\n") + "\n\n",
      { headers: { "content-type": "text/event-stream" } },
    );
  });
  const provider = createGabAI(
    logger,
    Object.assign(send, { preconnect: fetch.preconnect }),
  );
  const withExplicit = streamText({
    model: provider.chat("claude-sonnet-5-5"),
    prompt: "Fixture",
    maxOutputTokens: 128_000,
    headers: { [ATTEMPT_REPLACE_HEADER]: "1" },
  });
  expect(await withExplicit.text).toBe("Full reply");
  expect(seenBodies[0]?.["max_tokens"]).toBe(128_000);
  expect(seenHeaders[0]?.get(ATTEMPT_REPLACE_HEADER)).toBeNull();

  const withOmitted = streamText({
    model: provider.chat("claude-sonnet-5-5"),
    prompt: "Fixture",
  });
  expect(await withOmitted.text).toBe("Full reply");
  expect(seenBodies[1]?.["max_tokens"]).toBeUndefined();
});

it.each(["arya", "claude-sonnet-5-5"])("holds Gab %s after a 402 balance refusal without lowering max_tokens", async (modelId) => {
  clearRouteStalls();
  const logger = createEndpointLogger(false, defaultLocale);
  const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  const notify = spyOn(
    ProviderCapAlertRepository,
    "notifyExhausted",
  ).mockResolvedValue(undefined);
  const send = mock(async (_input: RequestInfo | URL, _init?: RequestInit) =>
    Response.json(
      { error: { message: maxOutputCreditsShortfall } },
      { status: 402, headers: { "x-request-id": "gab-low-bal-1" } },
    ),
  );
  try {
    const provider = createGabAI(
      logger,
      Object.assign(send, { preconnect: fetch.preconnect }),
    );
    const result = streamText({
      model: provider.chat(modelId),
      prompt: "Fixture",
      maxOutputTokens: modelId === "arya" ? 65_536 : 128_000,
      onError: () => undefined,
    });
    const streamErrors: Error[] = [];
    for await (const part of result.fullStream) {
      if (part.type === "error" && part.error instanceof Error) {
        streamErrors.push(part.error);
      }
    }
    // Single upstream call: never lowers max_tokens or retries against Gab.
    expect(send).toHaveBeenCalledTimes(1);
    expect(send.mock.calls[0]?.[1]?.body).toContain(
      modelId === "arya" ? '"max_tokens":65536' : '"max_tokens":128000',
    );
    expect(streamErrors).toHaveLength(1);
    expect(classifyRouteRefusal(streamErrors[0])).toBe("insufficient-balance");
    // A request authorization does not establish the account's plan balance.
    expect(quotaReading(ApiProvider.GAB_AI)).toBeUndefined();
    expect(activeProviderAccountHold(ApiProvider.GAB_AI)?.reason).toBe(
      modelId === "arya" ? "insufficient-balance" : undefined,
    );
    expect(
      isRouteStalled({
        apiProvider: ApiProvider.GAB_AI,
        providerModel: modelId,
      }),
    ).toBe(true);
    expect(warn).toHaveBeenCalledWith(
      "[GabAI] Provider refused credit authorization",
      expect.objectContaining({
        provider: "GabAI",
        status: 402,
        holdReason: "insufficient-balance",
        model: modelId,
        providerRequestId: "gab-low-bal-1",
        accountEvidence: {
          availableCredits: 266,
          requiredCredits: 268,
        },
      }),
    );
    // Allow microtask for dynamic import -> notifyExhausted.
    await Promise.resolve();
    await Promise.resolve();
    expect(notify).toHaveBeenCalledWith(
      ApiProvider.GAB_AI,
      logger,
      expect.any(Date),
      "insufficient-balance",
      {
        availableBalance: "266 credits",
        requiredBalance: "268 credits",
      },
    );
  } finally {
    warn.mockRestore();
    info.mockRestore();
    notify.mockRestore();
    clearRouteStalls();
  }
});

it.each(["arya", "claude-sonnet-5-5"])("holds Gab %s after an in-band balance refusal", async (modelId) => {
  clearRouteStalls();
  const logger = createEndpointLogger(false, defaultLocale);
  const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  const notify = spyOn(
    ProviderCapAlertRepository,
    "notifyExhausted",
  ).mockResolvedValue(undefined);
  const send = mock(
    async () =>
      new Response(
        [
          `data: ${JSON.stringify({ error: { message: maxOutputCreditsShortfall } })}`,
          "data: [DONE]",
        ].join("\n\n") + "\n\n",
        { headers: { "content-type": "text/event-stream" } },
      ),
  );
  try {
    const provider = createGabAI(
      logger,
      Object.assign(send, { preconnect: fetch.preconnect }),
    );
    const result = streamText({
      model: provider.chat(modelId),
      prompt: "Fixture",
      onError: () => undefined,
    });
    for await (const _part of result.fullStream) {
      // drain
    }
    expect(activeProviderAccountHold(ApiProvider.GAB_AI)?.reason).toBe(
      modelId === "arya" ? "insufficient-balance" : undefined,
    );
    expect(
      isRouteStalled({
        apiProvider: ApiProvider.GAB_AI,
        providerModel: modelId,
      }),
    ).toBe(true);
    expect(warn).toHaveBeenCalledWith(
      "[GabAI] Provider refused credit authorization",
      expect.objectContaining({
        provider: "GabAI",
        holdReason: "insufficient-balance",
        accountEvidence: {
          availableCredits: 266,
          requiredCredits: 268,
        },
      }),
    );
    await Promise.resolve();
    await Promise.resolve();
    expect(notify).toHaveBeenCalledWith(
      ApiProvider.GAB_AI,
      logger,
      expect.any(Date),
      "insufficient-balance",
      {
        availableBalance: "266 credits",
        requiredBalance: "268 credits",
      },
    );
  } finally {
    warn.mockRestore();
    info.mockRestore();
    notify.mockRestore();
    clearRouteStalls();
  }
});

it("retries mid-stream Gab busy error and emits replace marker over leaked error text", async () => {
  const logger = createEndpointLogger(false, defaultLocale);
  const error = spyOn(logger, "error").mockImplementation(() => undefined);
  let calls = 0;
  const send = mock(async () => {
    calls++;
    if (calls === 1) {
      return new Response(
        [
          `data: ${JSON.stringify({ id: "fixture-gab-busy", choices: [{ index: 0, delta: { content: reservationContention } }] })}`,
          `data: ${JSON.stringify({ error: { message: reservationContention } })}`,
          "data: [DONE]",
        ].join("\n\n") + "\n\n",
        { headers: { "content-type": "text/event-stream" } },
      );
    }
    return new Response(
      [
        'data: {"id":"fixture-gab-ok","choices":[{"index":0,"delta":{"content":"Clean retried answer"},"finish_reason":"stop"}]}',
        'data: {"choices":[],"usage":{"prompt_tokens":5,"completion_tokens":3,"total_tokens":8}}',
        "data: [DONE]",
      ].join("\n\n") + "\n\n",
      { headers: { "content-type": "text/event-stream" } },
    );
  });
  try {
    const provider = createGabAI(
      logger,
      Object.assign(send, { preconnect: fetch.preconnect }),
    );
    const result = streamText({
      model: provider.chat("gpt-6-1-terra"),
      prompt: "Fixture",
      includeRawChunks: true,
      headers: { [ATTEMPT_REPLACE_HEADER]: "1" },
    });
    let sawReplaceMarker = false;
    let textAfterMarker = "";
    for await (const part of result.fullStream) {
      if (
        part.type === "raw" &&
        attemptReplacedMarkerSchema.safeParse(part.rawValue).success
      ) {
        sawReplaceMarker = true;
      } else if (part.type === "text-delta" && sawReplaceMarker) {
        textAfterMarker += part.text;
      }
    }
    expect(send).toHaveBeenCalledTimes(2);
    expect(sawReplaceMarker).toBe(true);
    expect(textAfterMarker).toBe("Clean retried answer");
  } finally {
    error.mockRestore();
  }
});

it("logs info instead of warn when caller cancels Gab Arya stream (prod Ohbp2EkkwFyIVTV6)", async () => {
  const logger = createEndpointLogger(false, defaultLocale);
  const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  const controller = new AbortController();
  const send = mock(async () => {
    const stream = new ReadableStream<Uint8Array>({
      pull() {
        controller.abort(new StreamAbortError(AbortReason.USER_CANCELLED));
        const err = new Error("user_cancelled");
        err.name = "AbortError";
        return Promise.reject(err);
      },
    });
    return new Response(stream, {
      headers: { "content-type": "text/event-stream" },
    });
  });
  try {
    const provider = createGabAI(
      logger,
      Object.assign(send, { preconnect: fetch.preconnect }),
    );
    const result = streamText({
      model: provider.chat("arya"),
      prompt: "Fixture",
      abortSignal: controller.signal,
      onError: () => undefined,
    });
    for await (const _part of result.fullStream) {
      // drain
    }
    expect(warn).not.toHaveBeenCalled();
    expect(info).toHaveBeenCalledWith(
      "[GabAI] User cancelled upstream response body read",
      expect.objectContaining({ model: "arya" }),
    );
  } finally {
    warn.mockRestore();
    info.mockRestore();
  }
});

it("scopes a Gab HTTP 500 to its requester and retains the gateway receipt", async () => {
  clearRouteStalls();
  const logger = createEndpointLogger(false, defaultLocale);
  bindRouteStallRequester(logger, "fixture-requester");
  const error = spyOn(logger, "error").mockImplementation(() => undefined);
  const send = mock(async () =>
    Response.json(
      { error: { message: "Internal service failure" } },
      {
        status: 500,
        headers: {
          date: "Thu, 01 Jan 2026 10:00:00 GMT",
          "sb-request-id": "fixture-gab-proxy",
          "cf-ray": "fixture-gab-edge",
        },
      },
    ),
  );
  try {
    const provider = createGabAI(
      logger,
      Object.assign(send, { preconnect: fetch.preconnect }),
    );
    const response = await provider.chatCompletionRequest(
      "example/native",
      "{}",
      new AbortController().signal,
    );
    expect(response.status).toBe(500);
    const route = { apiProvider: ApiProvider.GAB_AI, providerModel: "example/native" };
    expect(isRouteStalled(route, Date.now(), "fixture-requester")).toBe(true);
    expect(isRouteStalled(route, Date.now(), "another-requester")).toBe(false);
    expect(error).toHaveBeenCalledWith(
      "[GabAI] API Error",
      expect.objectContaining({
        status: 500,
        cfRay: "fixture-gab-edge",
        providerRequestId: null,
        gatewayReceipt: {
          proxyRequestId: "fixture-gab-proxy",
          requestStartedAt: expect.stringMatching(/^\d{4}-\d{2}-\d{2}T/),
          responseDate: "2026-01-01T10:00:00.000Z",
          responseHeadersMs: expect.any(Number),
        },
      }),
    );
    expect(send).toHaveBeenCalledTimes(1);
  } finally {
    error.mockRestore();
    clearRouteStalls();
  }
});


it.each(["arya", "claude-sonnet-5-5"])("reads settled Gab credits after the finish chunk for %s", async (modelId) => {
  const logger = createEndpointLogger(false, defaultLocale);
  const send = mock(async () => new Response([
    'data: {"choices":[{"index":0,"delta":{"content":"Full answer"},"finish_reason":"stop"}]}',
    'data: {"choices":[],"usage":{"prompt_tokens":50,"completion_tokens":12,"total_tokens":62,"credits_used":0.275}}',
    "data: [DONE]",
  ].join("\n\n") + "\n\n", { headers: { "content-type": "text/event-stream" } }));
  const provider = createGabAI(logger, Object.assign(send, { preconnect: fetch.preconnect }));
  const result = streamText({ model: provider.chat(modelId), prompt: "Fixture" });
  expect(await result.text).toBe("Full answer");
  expect((await result.steps)[0]?.providerMetadata?.[ApiProvider.GAB_AI]).toMatchObject({ creditsUsed: 0.275 });
});

it("reserves the remaining account credits for Arya at dispatch", async () => {
  const logger = createEndpointLogger(false, defaultLocale);
  const send = mock(async () => new Response("ok"));
  const provider = createGabAI(logger, Object.assign(send, { preconnect: fetch.preconnect }));
  recordQuotaReading(ApiProvider.GAB_AI, 30, Date.now(), 480);
  const frontier = await provider.chatCompletionRequest("claude-sonnet-5-5", "{}", undefined);
  const arya = await provider.chatCompletionRequest("arya", "{}", undefined);
  expect(frontier.status).toBe(402);
  expect(arya.status).toBe(200);
  expect(send).toHaveBeenCalledTimes(1);
});

it("ends a reserve refusal after one attempt and marks it as recorded", async () => {
  const logger = createEndpointLogger(false, defaultLocale);
  const send = mock(async () => new Response("ok"));
  const provider = createGabAI(logger, Object.assign(send, { preconnect: fetch.preconnect }));
  recordQuotaReading(ApiProvider.GAB_AI, 30, Date.now(), 480);
  let failure: Error | undefined;
  const result = streamText({
    model: provider.chat("gpt-6-1-terra"),
    prompt: "Fixture",
    onError: ({ error }) => {
      failure = error instanceof Error ? error : undefined;
    },
  });
  await result.consumeStream();
  expect(APICallError.isInstance(failure) && failure.statusCode).toBe(402);
  expect(failure && isProviderFailureLogged(failure)).toBe(true);
  expect(failure && classifyRouteRefusal(failure)).toBe("insufficient-balance");
  expect(send).not.toHaveBeenCalled();
});
