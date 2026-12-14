import { streamText } from "ai";
import { expect, it, mock, spyOn } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import { ApiProvider } from "../../models/models";
import { AbortReason, StreamAbortError } from "../repository/core/constants";
import { createGabAI, GAB_AI_MAX_OUTPUT_TOKENS } from "./gab-ai";
import {
  GARBLED_REPLACE_HEADER,
  garbledRetryMarkerSchema,
} from "./openrouter/garbled-guard";
import { clearRouteStalls, isRouteStalled } from "./route-stall-breaker";

const denied =
  "The selected model provider denied access. Automatic retries cannot resolve this. Please contact Gab AI support.";

it.each(["arya", "example/native"])(
  "preserves the answer and real usage when Gab filters %s mid-stream",
  async (modelId) => {
    const logger = createEndpointLogger(false, defaultLocale);
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const send = mock(async () => new Response([
      'data: {"id":"fixture-gab-id","choices":[{"index":0,"delta":{"content":"Partial answer"}}]}',
      `data: ${JSON.stringify({error: { message: denied }})}`,
      'data: {"choices":[],"usage":{"prompt_tokens":8,"completion_tokens":2,"total_tokens":10,"cost":0.002}}',
      "data: [DONE]",
    ].join("\n\n") + "\n\n", {
      headers: { "content-type": "text/event-stream", "sb-request-id": "fixture-gab-receipt" },
    }));
    const provider = createGabAI(logger, Object.assign(send, { preconnect: fetch.preconnect }));
    const result = streamText({ model: provider.chat(modelId), prompt: "Fixture" });
    expect(await result.text).toBe("Partial answer");
    expect(await result.finishReason).toBe("content-filter");
    expect((await result.usage).raw).toMatchObject({ cost: 0.002 });
    expect(error).toHaveBeenCalledWith(
      "[GabAI] Provider content filter ended the stream",
      expect.objectContaining({ providerRequestId: "fixture-gab-receipt", recovered: false }),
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

it("caps max_tokens on Gab frontier requests and strips the internal replace header", async () => {
  const logger = createEndpointLogger(false, defaultLocale);
  const seenBodies: Array<Record<string, number | string | boolean | null | undefined>> = [];
  const seenHeaders: Headers[] = [];
  const send = mock(async (_input: RequestInfo | URL, init?: RequestInit) => {
    seenHeaders.push(new Headers(init?.headers));
    if (typeof init?.body === "string") {
      seenBodies.push(JSON.parse(init.body));
    }
    return new Response(
      [
        'data: {"id":"fixture-gab-cap","choices":[{"index":0,"delta":{"content":"Capped reply"},"finish_reason":"stop"}]}',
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
  const result = streamText({
    model: provider.chat("claude-sonnet-5-5"),
    prompt: "Fixture",
    maxOutputTokens: 128_000,
    headers: { [GARBLED_REPLACE_HEADER]: "1" },
  });
  expect(await result.text).toBe("Capped reply");
  expect(seenBodies[0]?.["max_tokens"]).toBe(GAB_AI_MAX_OUTPUT_TOKENS);
  expect(seenHeaders[0]?.get(GARBLED_REPLACE_HEADER)).toBeNull();
});

it("retries once with lower max_tokens when Gab rejects max output authorization on HTTP 402", async () => {
  clearRouteStalls();
  const logger = createEndpointLogger(false, defaultLocale);
  const error = spyOn(logger, "error").mockImplementation(() => undefined);
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  const seenMaxTokens: Array<number | undefined> = [];
  let calls = 0;
  const send = mock(async (_input: RequestInfo | URL, init?: RequestInit) => {
    calls++;
    const parsed = typeof init?.body === "string" ? JSON.parse(init.body) : {};
    seenMaxTokens.push(parsed.max_tokens);
    if (calls === 1) {
      return Response.json(
        { error: { message: maxOutputCreditsShortfall } },
        { status: 402 },
      );
    }
    return new Response(
      [
        'data: {"id":"fixture-gab-fit","choices":[{"index":0,"delta":{"content":"Fitted reply"},"finish_reason":"stop"}]}',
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
    );
    const result = streamText({
      model: provider.chat("claude-sonnet-5-5"),
      prompt: "Fixture",
      maxOutputTokens: 128_000,
    });
    expect(await result.text).toBe("Fitted reply");
    expect(send).toHaveBeenCalledTimes(2);
    expect(seenMaxTokens[0]).toBe(GAB_AI_MAX_OUTPUT_TOKENS);
    expect(seenMaxTokens[1]).toBe(
      Math.floor(GAB_AI_MAX_OUTPUT_TOKENS * (266 / 268) * 0.85),
    );
    expect(error).not.toHaveBeenCalled();
    expect(
      isRouteStalled({
        apiProvider: ApiProvider.GAB_AI,
        providerModel: "claude-sonnet-5-5",
      }),
    ).toBe(false);
  } finally {
    error.mockRestore();
    info.mockRestore();
    clearRouteStalls();
  }
});

it("holds the Gab route when max-output credit exhaustion arrives as an in-band SSE error", async () => {
  clearRouteStalls();
  const logger = createEndpointLogger(false, defaultLocale);
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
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
      model: provider.chat("claude-sonnet-5-5"),
      prompt: "Fixture",
      onError: () => undefined,
    });
    for await (const _part of result.fullStream) {
      // drain
    }
    expect(
      isRouteStalled({
        apiProvider: ApiProvider.GAB_AI,
        providerModel: "claude-sonnet-5-5",
      }),
    ).toBe(true);
  } finally {
    info.mockRestore();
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
      headers: { [GARBLED_REPLACE_HEADER]: "1" },
    });
    let sawReplaceMarker = false;
    let textAfterMarker = "";
    for await (const part of result.fullStream) {
      if (part.type === "raw" && garbledRetryMarkerSchema.safeParse(part.rawValue).success) {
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
