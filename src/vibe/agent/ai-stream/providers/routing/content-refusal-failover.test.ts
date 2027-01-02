/**
 * NanoGPT's 400 content_policy_violation moves the request ONCE to the
 * model's next route before any output (2026-12-09 probe: NanoGPT refused
 * both GPT models on a lock-picking how-to; Gab answered). Every other error
 * stays with the route; a refusal by the next route stands.
 */

import { describe, expect, it, mock } from "bun:test";
import { APICallError } from "@ai-sdk/provider";
import { streamText } from "ai";
import { createEndpointLogger } from "next-vibe/logger/server";
import type {
  LanguageModelV4,
  LanguageModelV4CallOptions,
  LanguageModelV4StreamPart,
  LanguageModelV4StreamResult,
} from "@ai-sdk/provider";

import {
  classifyRouteRefusal,
  isRegionRefusal,
  classifyRouteRefusalPart,
  isContentPolicyRefusal,
  REPEATED_EMPTY_RESPONSE_HEADER,
  type RouteRefusalOutcome,
  withContentRefusalFailover,
} from "./content-refusal-failover";
import { ReplacedAttempts } from "../../repository/loop/replaced-attempts";
import { endedRouteCode } from "./ended-route-code";
import { createNanoGPT } from "../nano-gpt/nano-gpt";
import { attemptReplacedMarkerSchema } from "../openrouter/replacement-attempts";
import { clearRouteStalls } from "./route-stall-breaker";

const options: LanguageModelV4CallOptions = { prompt: [] };

function apiError(status: number, body: string): APICallError {
  return new APICallError({
    message: "upstream error",
    url: "https://api.nano-gpt.com/api/v1/chat/completions",
    requestBodyValues: {},
    statusCode: status,
    responseBody: body,
  });
}

const contentPolicy = (): APICallError =>
  apiError(
    400,
    JSON.stringify({
      error: {
        message: "Your prompt was blocked by safety filters",
        type: "invalid_request_error",
        code: "content_policy_violation",
      },
    }),
  );

function streamResult(label: string): LanguageModelV4StreamResult {
  return {
    stream: new ReadableStream({
      start(controller): void {
        controller.enqueue({ type: "text-delta", id: label, delta: label });
        controller.close();
      },
    }),
  };
}

function fakeModel(
  label: string,
  answers: Array<APICallError | "ok">,
): LanguageModelV4 & { calls: number } {
  const model = {
    calls: 0,
    specificationVersion: "v4" as const,
    provider: label,
    modelId: label,
    supportedUrls: {},
    doGenerate: (): Promise<never> =>
      Promise.reject(new Error("doGenerate is not used here")),
    doStream: (): Promise<LanguageModelV4StreamResult> => {
      const answer = answers[model.calls] ?? "ok";
      model.calls += 1;
      return answer === "ok"
        ? Promise.resolve(streamResult(label))
        : Promise.reject(answer);
    },
  };
  return model;
}

describe("content-policy failover", () => {
  it.each([
    { reason: "stop", text: "   ", ending: "next-route-empty" },
    { reason: "content-filter", text: "", ending: "next-route-failed" },
    { reason: "stop", text: "An answer", ending: "recovered" },
  ] as const)("checks the replacement completion for $ending", async ({
    reason,
    text,
    ending,
  }) => {
    const primary = {
      ...fakeModel("primary", []),
      doGenerate: () => Promise.reject(contentPolicy()),
    };
    const alternate: LanguageModelV4 = {
      ...fakeModel("alternate", []),
      doGenerate: async () => ({
        content: [{ type: "reasoning", text: "Thinking" }, { type: "text", text }],
        finishReason: { unified: reason, raw: reason },
        usage: finish.usage,
        warnings: [],
      }),
    };
    const outcomes: RouteRefusalOutcome[] = [];
    const model = withContentRefusalFailover(
      primary,
      async () => ({ model: alternate, onFailover: () => undefined }),
      (outcome) => outcomes.push(outcome),
    );

    await expect(model.doGenerate(options)).resolves.toMatchObject({
      finishReason: { unified: reason },
    });
    expect(outcomes).toMatchObject([{ ending, recovered: ending === "recovered" }]);
  });

  it("keeps the retryable failure of the first host when the next route refuses", async () => {
    // Prod 2027-01-02: NanoGPT 503 "retry in 1 s", then AI/ML API 403 for our
    // account ended the request.
    const busy = apiError(503, '{"error":{"code":"service_unavailable"}}');
    const primary = {
      ...fakeModel("nano", []),
      doGenerate: () => Promise.reject(busy),
    };
    const alternate = {
      ...fakeModel("aiml", []),
      doGenerate: () => Promise.reject(apiError(403, "{}")),
    };
    let failovers = 0;
    const outcomes: RouteRefusalOutcome[] = [];
    const model = withContentRefusalFailover(
      primary,
      async () => ({ model: alternate, onFailover: () => void failovers++ }),
      (outcome) => outcomes.push(outcome),
    );

    await expect(model.doGenerate(options)).rejects.toBe(busy);
    expect(failovers).toBe(0);
    expect(outcomes).toMatchObject([
      { ending: "next-route-failed", recovered: false, sdkRetries: true },
    ]);
  });

  it("asks the alternate at once when NanoGPT answers with a bare gateway 502", async () => {
    const logger = createEndpointLogger(false, "en-US");
    const send = mock(async () =>
      new Response("", {
        status: 502,
        headers: { server: "Caddy", "retry-after-ms": "1" },
      }),
    );
    const primary = createNanoGPT(
      logger,
      Object.assign(send, { preconnect: fetch.preconnect }),
    ).chat("fixture-bare-502-failover");
    const alternate = partsModel("alternate", [
      { type: "stream-start", warnings: [] },
      { type: "text-start", id: "answer" },
      { type: "text-delta", id: "answer", delta: "alternate" },
      { type: "text-end", id: "answer" },
      { ...finish, finishReason: { unified: "stop", raw: "stop" } },
    ]);
    const outcomes: RouteRefusalOutcome[] = [];
    const model = withContentRefusalFailover(
      primary,
      async () => ({ model: alternate, onFailover: () => undefined }),
      (outcome) => outcomes.push(outcome),
    );

    try {
      expect(await streamText({ model, prompt: "Offline fixture" }).text).toBe("alternate");
      expect(send).toHaveBeenCalledTimes(1);
      expect(alternate.calls).toBe(1);
      expect(outcomes).toMatchObject([
        { kind: "provider-unreachable", recovered: true },
      ]);
    } finally {
      clearRouteStalls();
    }
  });

  it.each([false, true])(
    "switches an exhausted opening route only if an alternate is available (%s)",
    async (hasAlternate) => {
      const unavailable = apiError(
        503,
        '{"error":{"code":"all_fallbacks_failed"}}',
      );
      expect(unavailable.isRetryable).toBe(true);
      const primary = fakeModel("nano", [unavailable]);
      const alternate = fakeModel("venice", []);
      const model = withContentRefusalFailover(primary, async () =>
        hasAlternate
          ? { model: alternate, onFailover: () => undefined }
          : undefined,
      );

      if (hasAlternate) {
        expect(await readParts(model)).toEqual([
          { type: "text-delta", id: "venice", delta: "venice" },
        ]);
      } else {
        expect(await Promise.resolve(model.doStream(options)).catch(
          (error: Error) => error,
        )).toBe(unavailable);
        await model.doStream(options);
      }
      expect(primary.calls).toBe(hasAlternate ? 1 : 2);
      expect(alternate.calls).toBe(hasAlternate ? 1 : 0);
    },
  );

  it("uses the alternate's output limit after the route switches", async () => {
    const budgets: (number | undefined)[] = [];
    const primary = fakeModel("primary", [contentPolicy()]);
    const alternate = {
      ...fakeModel("alternate", []),
      doStream: (call: LanguageModelV4CallOptions) => {
        budgets.push(call.maxOutputTokens);
        return Promise.resolve(streamResult("alternate"));
      },
    };
    const model = withContentRefusalFailover(primary, async () => ({
      model: alternate,
      onFailover: () => undefined,
      maxOutputTokens: 16_384,
    }));
    for (const requested of [70_000, 256, undefined]) {
      await model.doStream({ ...options, maxOutputTokens: requested });
    }
    expect(budgets).toEqual([16_384, 256, 16_384]);
  });

  it("recognises the providers' explicit HTTP content-policy refusals", async () => {
    expect(await isContentPolicyRefusal(contentPolicy())).toBe(true);
    expect(
      isContentPolicyRefusal(
        apiError(422, JSON.stringify({
          error: "Your prompt violates the content policy of Venice.ai or the model provider.",
        })),
      ),
    ).toBe(true);
    expect(
      isContentPolicyRefusal(
        apiError(422, JSON.stringify({ error: "Model parameter is invalid." })),
      ),
    ).toBe(false);
    expect(
      await isContentPolicyRefusal(
        apiError(400, JSON.stringify({ error: { code: "invalid_request_error" } })),
      ),
    ).toBe(false);
    expect(
      await isContentPolicyRefusal(
        apiError(503, JSON.stringify({ error: { code: "content_policy_violation" } })),
      ),
    ).toBe(false);
    expect(await isContentPolicyRefusal(new Error("socket closed"))).toBe(false);
  });

  it("fails over a generic 400 only, never one that names a reason (prod rxEobi8NxqYVlhSC)", () => {
    const generic = JSON.stringify({
      error: {
        message: "Invalid request parameters. Please check your input and try again.",
        type: "invalid_request_error",
      },
    });
    expect(classifyRouteRefusal(apiError(400, generic))).toBe("request-rejected");
    // The code only repeats the type (prod U1YZPxqex4VrhhCv).
    expect(
      classifyRouteRefusal(
        apiError(
          400,
          JSON.stringify({
            error: {
              message: "Invalid request parameters. Please check your input and try again.",
              status: 400,
              type: "invalid_request_error",
              code: "invalid_request_error",
              param: null,
            },
          }),
        ),
      ),
    ).toBe("request-rejected");
    for (const named of [
      { code: "context_length_exceeded" },
      { param: "tools" },
    ]) {
      expect(
        classifyRouteRefusal(
          apiError(
            400,
            JSON.stringify({
              error: {
                message: "Invalid request parameters.",
                type: "invalid_request_error",
                ...named,
              },
            }),
          ),
        ),
      ).toBeNull();
    }
    expect(
      classifyRouteRefusal(
        apiError(
          400,
          JSON.stringify({
            error: { message: "Bad tool schema", type: "invalid_request_error" },
          }),
        ),
      ),
    ).toBeNull();
  });

  it("continues on the next route when the host has no supplier for the output limit (prod bd0XqlN4M0BtAF-F)", async () => {
    const refusal = apiError(
      400,
      JSON.stringify({
        error: {
          message: "No permitted provider supports the requested 524288 output tokens for this model.",
          type: "invalid_request_error",
          code: "no_allowed_provider_for_model",
          param: "max_tokens",
        },
        failure: { code: "request_rejected", retryable: false },
      }),
    );
    const alternate = fakeModel("other-host", ["ok"]);
    const resolveNext = mock(async () => ({
      model: alternate,
      onFailover: (): void => undefined,
    }));
    await withContentRefusalFailover(
      fakeModel("first-host", [refusal]),
      resolveNext,
    ).doStream(options);
    expect(resolveNext).toHaveBeenCalledTimes(1);
    expect(classifyRouteRefusal(refusal)).toBe("request-rejected");
  });

  it("replays the NanoGPT free offer refusal and continues on the same build’s next route", async () => {
    const body = JSON.stringify({
      error: {
        code: "free_tier_ended",
        message: "This model is no longer free from the upstream provider and has been automatically disabled so you are not charged",
      },
    });
    const first = fakeModel("promo-host", [apiError(400, body)]);
    const alternate = fakeModel("other-host", ["ok"]);
    const record = mock((_code: ReturnType<typeof endedRouteCode>) => {});
    const result = await withContentRefusalFailover(
      first,
      async (kind, _options, error) => {
        expect(kind).toBe("model-unavailable");
        if (APICallError.isInstance(error)) {
          record(endedRouteCode(error.statusCode, error.responseBody));
        }
        return { model: alternate, onFailover: () => {} };
      },
    ).doStream(options);
    expect(record).toHaveBeenCalledWith("free_tier_ended");
    expect((await result.stream.getReader().read()).value).toEqual({
      type: "text-delta", id: "other-host", delta: "other-host",
    });
  });

  it("keeps temporary responses and ambiguous statuses out of the retirement classifier", () => {
    const body = (code: string) => JSON.stringify({ error: { code } });
    expect(endedRouteCode(503, body("model_temporarily_unavailable"))).toBeUndefined();
    expect(endedRouteCode(503, body("free_tier_ended"))).toBeUndefined();
    expect(endedRouteCode(404, "{}")).toBeUndefined();
    expect(endedRouteCode(429, body("upstream_rate_limited"))).toBeUndefined();
    expect(endedRouteCode(402, body("insufficient_quota"))).toBeUndefined();
    expect(endedRouteCode(400, body("model_not_supported"))).toBeUndefined();
    expect(endedRouteCode(404, body("model_not_found"))).toBe("model_not_found");
    expect(endedRouteCode(410, body("model_deprecated"))).toBe("model_deprecated");
  });

  it("fails over NanoGPT's region refusal (prod 12-19 SiMJVEVPSL3Cv6Hj)", () => {
    const region = JSON.stringify({
      error: {
        message: "Service is not available in your region.",
        type: "invalid_request_error",
        code: "restricted_jurisdiction",
      },
    });
    expect(classifyRouteRefusal(apiError(403, region))).toBe("region-restricted");
    expect(classifyRouteRefusal(apiError(400, region))).toBeNull();
    expect(
      classifyRouteRefusal(
        apiError(403, JSON.stringify({ error: { code: "forbidden" } })),
      ),
    ).toBeNull();
  });

  it("tries the alternate once when the provider could not verify its policy", async () => {
    const body = JSON.stringify({
      error: {
        type: "permission_error",
        code: "dpa_policy_unavailable",
        message: "Unable to verify request policy.",
      },
    });
    const rejection = apiError(403, body);
    const primary = fakeModel("primary", [rejection]);
    const alternate = fakeModel("alternate", ["ok"]);
    const resolve = mock(() =>
      Promise.resolve({ model: alternate, onFailover: () => undefined }),
    );
    const model = withContentRefusalFailover(primary, resolve);
    await model.doStream(options);

    expect(resolve).toHaveBeenCalledWith("provider-unreachable", options, rejection, false);
    expect(primary.calls).toBe(1);
    expect(alternate.calls).toBe(1);
    expect(classifyRouteRefusal(apiError(400, body))).toBeNull();
  });

  it("recognises a region refusal by its message on any provider (prod 12-19 OG28)", () => {
    // OpenRouter-style body without NanoGPT's code, and the bare message the
    // /v1 runner's error event carries.
    expect(
      isRegionRefusal(
        403,
        JSON.stringify({
          error: { code: 403, message: "This model is not available in your region." },
        }),
      ),
    ).toBe(true);
    expect(isRegionRefusal(403, "Service is not available in your region.")).toBe(true);
    expect(isRegionRefusal(403, "Forbidden")).toBe(false);
    expect(isRegionRefusal(451, "Service is not available in your region.")).toBe(false);
  });

  it("tries an alternate route when the provider rejects the selected model", async () => {
    const body = JSON.stringify({
      error: { code: "model_not_supported", param: "model" },
    });
    const primary = fakeModel("primary", [apiError(400, body)]);
    const alternate = fakeModel("alternate", ["ok"]);
    const resolve = mock(() =>
      Promise.resolve({ model: alternate, onFailover: () => undefined }),
    );
    const model = withContentRefusalFailover(primary, resolve);

    await model.doStream(options);

    expect(resolve).toHaveBeenCalledWith("model-unavailable", options, expect.any(APICallError), false);
    expect(primary.calls).toBe(1);
    expect(alternate.calls).toBe(1);
    expect(classifyRouteRefusal(apiError(403, body))).toBeNull();
    expect(
      classifyRouteRefusal(
        apiError(400, JSON.stringify({
          error: { code: "model_not_supported", param: "tools" },
        })),
      ),
    ).toBeNull();
  });

  it("tries an alternate route when the endpoint no longer knows the model (404, 410)", async () => {
    for (const status of [404, 410]) {
      const primary = fakeModel("primary", [apiError(status, "")]);
      const alternate = fakeModel("alternate", ["ok"]);
      const resolve = mock(() =>
        Promise.resolve({ model: alternate, onFailover: () => undefined }),
      );

      await withContentRefusalFailover(primary, resolve).doStream(options);

      expect(resolve).toHaveBeenCalledWith("model-unavailable", options, expect.any(APICallError), false);
      expect(primary.calls).toBe(1);
      expect(alternate.calls).toBe(1);
    }
  });

  it.each([
    [402, "insufficient_quota", "Your OpenUncensored credits are used up."],
    [429, "api_key_usd_limit", "API key daily spend limit exceeded"],
  ])("continues on the next route when our provider account is out of credits (%i %s)", async (status, code, message) => {
    const primary = fakeModel("primary", [
      apiError(status, JSON.stringify({ error: { message, code } })),
    ]);
    const alternate = fakeModel("alternate", ["ok"]);
    const resolve = mock(() =>
      Promise.resolve({ model: alternate, onFailover: () => undefined }),
    );

    await withContentRefusalFailover(primary, resolve).doStream(options);

    expect(resolve).toHaveBeenCalledWith("insufficient-balance", options, expect.any(APICallError), expect.any(Boolean));
    expect(primary.calls).toBe(1);
    expect(alternate.calls).toBe(1);
  });

  it("sends a refused request once to the next route and stays there", async () => {
    const nano = fakeModel("nano", [contentPolicy()]);
    const gab = fakeModel("gab", []);
    let failovers = 0;
    let resolved = 0;
    const model = withContentRefusalFailover(nano, async () => {
      resolved += 1;
      return {
        model: gab,
        onFailover: (): void => {
          failovers += 1;
        },
      };
    });
    await model.doStream(options);
    await model.doStream(options);
    expect(nano.calls).toBe(1);
    expect(gab.calls).toBe(2);
    expect(resolved).toBe(1);
    expect(failovers).toBe(1);
  });

  it("sends a 503 that declares itself not retryable to the next host", async () => {
    // Prod 2026-12-26 Rdyq9Ow2UPI3SSu_: internal_error, failure.retryable false.
    const declined = apiError(
      503,
      JSON.stringify({
        error: { code: "internal_error", status: 503 },
        failure: { code: "service_error", retryable: false },
      }),
    );
    const nano = fakeModel("nano", [declined]);
    const model = withContentRefusalFailover(nano, async () => ({
      model: fakeModel("alt", []),
      onFailover: (): void => undefined,
    }));
    expect(await readParts(model)).toEqual([
      { type: "text-delta", id: "alt", delta: "alt" },
    ]);
  });

  it.each([401, 402, 408, 429, 500, 502, 503, 504, 524])(
    "sends the request to the next host on an unnamed %i",
    async (status) => {
      for (const body of ["", "<html>", '{"error":{"message":"down","code":1}}']) {
        const model = withContentRefusalFailover(
          fakeModel("first", [apiError(status, body)]),
          async () => ({ model: fakeModel("alt", []), onFailover: () => undefined }),
        );
        expect(await readParts(model)).toEqual([
          { type: "text-delta", id: "alt", delta: "alt" },
        ]);
      }
    },
  );

  it("reads a lost connection and a host's timeout as its failure, a stop never", () => {
    const refusedConnection = new APICallError({
      message: "Cannot connect to API: Unable to connect",
      url: "https://example.com/v1/chat/completions",
      requestBodyValues: {},
      isRetryable: true,
    });
    for (const error of [
      refusedConnection,
      new TypeError("fetch failed"),
      new DOMException("The operation timed out.", "TimeoutError"),
    ]) {
      expect(classifyRouteRefusal(error)).toBe("provider-unreachable");
    }
    expect(
      classifyRouteRefusal(new DOMException("Stopped", "AbortError")),
    ).toBeNull();
    expect(classifyRouteRefusal(new Error("our own bug"))).toBeNull();
  });

  it("keeps a wrong request on the route", async () => {
    const busy = apiError(400, JSON.stringify({ error: { code: "context_length_exceeded" } }));
    const nano = fakeModel("nano", [busy]);
    let resolved = 0;
    const model = withContentRefusalFailover(nano, async () => {
      resolved += 1;
      return { model: fakeModel("gab", []), onFailover: (): void => undefined };
    });
    expect(await Promise.resolve(model.doStream(options)).catch((error: Error) => error)).toBe(
      busy,
    );
    expect(nano.calls).toBe(1);
    expect(resolved).toBe(0);
  });

  it("lets the refusal stand without another route, and fails over only once", async () => {
    const noRoute = withContentRefusalFailover(
      fakeModel("nano", [contentPolicy()]),
      async () => undefined,
    );
    expect(await Promise.resolve(noRoute.doStream(options)).then(() => "ok", () => "refused")).toBe(
      "refused",
    );

    const secondRefusal = contentPolicy();
    const gab = fakeModel("gab", [secondRefusal]);
    let resolved = 0;
    const model = withContentRefusalFailover(
      fakeModel("nano", [contentPolicy(), contentPolicy()]),
      async () => {
        resolved += 1;
        return { model: gab, onFailover: (): void => undefined };
      },
    );
    expect(await Promise.resolve(model.doStream(options)).catch((error: Error) => error)).toBe(
      secondRefusal,
    );
    expect(resolved).toBe(1);
  });
});

/** A model whose every stream sends exactly these parts. */
function partsModel(
  label: string,
  parts: LanguageModelV4StreamPart[],
  headers?: Record<string, string>,
): LanguageModelV4 & { calls: number } {
  const model = {
    calls: 0,
    specificationVersion: "v4" as const,
    provider: label,
    modelId: label,
    supportedUrls: {},
    doGenerate: (): Promise<never> =>
      Promise.reject(new Error("doGenerate is not used here")),
    doStream: (): Promise<LanguageModelV4StreamResult> => {
      model.calls += 1;
      return Promise.resolve({
        response: { headers },
        stream: new ReadableStream<LanguageModelV4StreamPart>({
          start(controller): void {
            for (const part of parts) {
              controller.enqueue(part);
            }
            controller.close();
          },
        }),
      });
    },
  };
  return model;
}

async function readParts(
  model: LanguageModelV4,
): Promise<LanguageModelV4StreamPart[]> {
  const { stream } = await model.doStream(options);
  const parts: LanguageModelV4StreamPart[] = [];
  for await (const part of stream) {
    parts.push(part);
  }
  return parts;
}

const finish: Extract<LanguageModelV4StreamPart, { type: "finish" }> = {
  type: "finish",
  finishReason: { unified: "error", raw: undefined },
  usage: {
    inputTokens: {
      total: 0,
      noCache: undefined,
      cacheRead: undefined,
      cacheWrite: undefined,
    },
    outputTokens: { total: 0, text: undefined, reasoning: undefined },
  },
};

// Prod 2026-12-15 05:40 (Gemini 4 Argon): HTTP 200, first event this error.
const inStreamRefusal: LanguageModelV4StreamPart[] = [
  { type: "stream-start", warnings: [] },
  {
    type: "error",
    error: {
      message:
        "Your prompt was blocked by safety filters. Please revise and try again.",
      type: "content_policy_violation",
      code: "content_policy_violation",
    },
  },
  finish,
];

describe("in-stream route refusal failover", () => {
  it("classifies NanoGPT's in-stream refusals like the HTTP answers", () => {
    expect(classifyRouteRefusalPart(inStreamRefusal[1])).toBe("content-policy");
    expect(
      classifyRouteRefusalPart({
        type: "error",
        error: {
          message:
            "The model returned an empty response despite retries across available sources. This is usually a temporary upstream issue.",
        },
      }),
    ).toBe("upstream-empty-response");
    expect(
      classifyRouteRefusalPart({ type: "error", error: { message: "boom" } }),
    ).toBe(null);
    expect(
      classifyRouteRefusalPart({ type: "text-delta", id: "t", delta: "x" }),
    ).toBe(null);
  });

  it("continues a refused stream on the next route before any output", async () => {
    const nano = partsModel("nano", inStreamRefusal);
    const next = partsModel("aiml", [
      { type: "stream-start", warnings: [] },
      { type: "text-delta", id: "t", delta: "answer" },
      { ...finish, finishReason: { unified: "stop", raw: "stop" } },
    ]);
    const outcomes: RouteRefusalOutcome[] = [];
    let failovers = 0;
    const model = withContentRefusalFailover(
      nano,
      async () => ({
        model: next,
        onFailover: (): void => {
          failovers += 1;
        },
      }),
      (outcome) => outcomes.push(outcome),
      undefined,
      classifyRouteRefusalPart,
    );
    const parts = await readParts(model);
    expect(parts.map((part) => part.type)).toEqual([
      "stream-start",
      "text-delta",
      "finish",
    ]);
    expect(failovers).toBe(1);
    expect(outcomes.map((o) => [o.kind, o.ending])).toEqual([
      ["content-policy", "recovered"],
    ]);
    // Later requests of the turn stay on the next route.
    await readParts(model);
    expect(nano.calls).toBe(1);
    expect(next.calls).toBe(2);
  });

  it.each([
    { name: "with a receipt", headers: { "x-request-id": "aiml-request" } },
    { name: "without a receipt", headers: undefined },
  ])(
    "keeps original headers off the replacement $name",
    async ({ headers }) => {
      const originalHeaders = { "x-generation-id": "nano-refusal" };
      const original = partsModel("nano", inStreamRefusal, originalHeaders);
      const replacement = partsModel(
        "aiml",
        [
          { type: "stream-start", warnings: [] },
          {
            ...finish,
            finishReason: { unified: "content-filter", raw: "content_filter" },
          },
        ],
        headers,
      );
      const outcomes: RouteRefusalOutcome[] = [];
      const result = streamText({
        model: withContentRefusalFailover(
          original,
          async () => ({ model: replacement, onFailover: () => undefined }),
          (outcome) => outcomes.push(outcome),
          undefined,
          classifyRouteRefusalPart,
        ),
        prompt: "Hello",
        maxRetries: 0,
      });

      await result.consumeStream();
      expect(await result.finishReason).toBe("content-filter");
      expect((await result.response).headers).toEqual(headers);
      expect(outcomes).toMatchObject([
        {
          refusedStream: { requestId: "nano-refusal" },
          replacementStream: { requestId: headers?.["x-request-id"] ?? null },
        },
      ]);
    },
  );

  it("fails over a content filter that follows only blank text or reasoning blocks (prod 12-18 vwhz, qdOq)", async () => {
    const contentFilter = {
      ...finish,
      finishReason: { unified: "content-filter" as const, raw: "content_filter" },
    };
    const nano = partsModel("nano", [
      { type: "stream-start", warnings: [] },
      { type: "reasoning-start", id: "r" },
      { type: "reasoning-delta", id: "r", delta: "" },
      { type: "reasoning-end", id: "r" },
      { type: "text-start", id: "t" },
      { type: "text-delta", id: "t", delta: "  " },
      { type: "text-end", id: "t" },
      contentFilter,
    ]);
    const next = partsModel("aiml", [
      { type: "stream-start", warnings: [] },
      { type: "text-delta", id: "a", delta: "answer" },
      { ...finish, finishReason: { unified: "stop", raw: "stop" } },
    ]);
    const outcomes: RouteRefusalOutcome[] = [];
    const model = withContentRefusalFailover(
      nano,
      async () => ({ model: next, onFailover: () => undefined }),
      (outcome) => outcomes.push(outcome),
      undefined,
      classifyRouteRefusalPart,
    );
    const parts = await readParts(model);
    expect(parts.map((part) => part.type)).toEqual([
      "stream-start",
      "text-delta",
      "finish",
    ]);
    expect(outcomes.map((o) => [o.kind, o.ending])).toEqual([
      ["content-policy", "recovered"],
    ]);
  });

  it("passes a stream through once a block shows text", async () => {
    const nano = partsModel("nano", [
      { type: "stream-start", warnings: [] },
      { type: "reasoning-start", id: "r" },
      { type: "reasoning-delta", id: "r", delta: "Thinking" },
      { type: "reasoning-end", id: "r" },
      {
        ...finish,
        finishReason: { unified: "content-filter", raw: "content_filter" },
      },
    ]);
    const next = partsModel("aiml", []);
    const model = withContentRefusalFailover(
      nano,
      async () => ({ model: next, onFailover: () => undefined }),
      undefined,
      undefined,
      classifyRouteRefusalPart,
    );
    expect((await readParts(model)).map((part) => part.type)).toEqual([
      "stream-start",
      "reasoning-start",
      "reasoning-delta",
      "reasoning-end",
      "finish",
    ]);
    expect(next.calls).toBe(0);
  });

  it("keeps the turn on the refused route when the next route fails to start (prod 12-17 c1vzH9dD)", async () => {
    const nano = partsModel("nano", inStreamRefusal);
    const startError = new Error("Unsupported content part");
    let nextCalls = 0;
    const next: LanguageModelV4 = {
      ...partsModel("aiml", []),
      doStream: (): Promise<LanguageModelV4StreamResult> => {
        nextCalls += 1;
        return Promise.reject(startError);
      },
    };
    const outcomes: RouteRefusalOutcome[] = [];
    let failovers = 0;
    const model = withContentRefusalFailover(
      nano,
      async () => ({
        model: next,
        onFailover: (): void => {
          failovers += 1;
        },
      }),
      (outcome) => outcomes.push(outcome),
      undefined,
      classifyRouteRefusalPart,
    );
    const parts = await readParts(model);
    expect(parts.map((part) => part.type)).toContain("finish");
    // The refused request stays the refused route's: the turn's route never
    // switched, so the refusal is billed and recorded once, under NanoGPT.
    expect(failovers).toBe(0);
    expect(outcomes).toMatchObject([
      { kind: "content-policy", ending: "next-route-failed", nextError: startError },
    ]);
    // The turn's later requests stay on the route its billing names.
    await readParts(model);
    expect(nano.calls).toBe(2);
    expect(nextCalls).toBe(1);
  });

  it("keeps the refused stream receipt when there is no replacement", async () => {
    const refused: LanguageModelV4StreamPart[] = [
      { type: "raw", rawValue: { nano_gpt_receipt_id: "req-fixture-empty" } },
      {
        type: "response-metadata",
        id: "fixture-empty-generation",
        timestamp: undefined,
        modelId: undefined,
      },
      { type: "error", error: { code: "empty_response" } },
    ];
    const outcomes: RouteRefusalOutcome[] = [];
    const model = withContentRefusalFailover(
      partsModel("nano", refused, { "x-request-id": "req-earlier-attempt" }),
      async () => undefined,
      (outcome) => outcomes.push(outcome),
      undefined,
      classifyRouteRefusalPart,
    );

    expect(await readParts(model)).toEqual(refused);
    expect(outcomes).toMatchObject([
      {
        ending: "no-other-route",
        refusedStream: {
          requestId: "req-fixture-empty",
          responseId: "fixture-empty-generation",
        },
      },
    ]);
  });

  it("does not report recovery when a replacement stream ends without an answer", async () => {
    const refusal = new APICallError({
      message: "The NanoGPT model returned an empty response",
      url: "https://example.com/v1/chat/completions",
      requestBodyValues: {},
      statusCode: 502,
      responseHeaders: { [REPEATED_EMPTY_RESPONSE_HEADER]: "1" },
      responseBody: '{"error":{"code":"empty_response"}}',
    });
    const next = partsModel("aiml", [
      { type: "stream-start", warnings: [] },
      {
        type: "response-metadata",
        id: "fixture-alternate",
        timestamp: undefined,
        modelId: undefined,
      },
      {
        type: "response-metadata",
        id: undefined,
        timestamp: undefined,
        modelId: "fixture-model",
      },
      { type: "reasoning-delta", id: "r", delta: "Thinking" },
      { ...finish, finishReason: { unified: "stop", raw: "stop" } },
    ], { "x-request-id": "fixture-alternate-http" });
    const outcomes: RouteRefusalOutcome[] = [];
    const model = withContentRefusalFailover(
      fakeModel("nano", [refusal]),
      async () => ({ model: next, onFailover: () => undefined }),
      (outcome) => outcomes.push(outcome),
    );

    expect((await readParts(model)).map((part) => part.type)).toEqual([
      "stream-start",
      "response-metadata",
      "response-metadata",
      "reasoning-delta",
      "finish",
    ]);
    expect(outcomes).toEqual([
      {
        kind: "upstream-empty-response",
        error: refusal,
        recovered: false,
        ending: "next-route-empty",
        nextError: null,
        replacementStream: {
          responseId: "fixture-alternate",
          requestId: "fixture-alternate-http",
          finishReason: "stop",
          reasoningChars: 8,
          textChars: 0,
        },
      },
    ]);
  });

  it("records a replacement that cuts off after emitting text as failed", async () => {
    const next = partsModel("alternate", [
      { type: "response-metadata", id: "fixture-partial", timestamp: undefined, modelId: undefined },
      { type: "text-delta", id: "answer", delta: "partial" },
    ]);
    const outcomes: RouteRefusalOutcome[] = [];
    const model = withContentRefusalFailover(
      partsModel("nano", inStreamRefusal),
      async () => ({ model: next, onFailover: () => undefined }),
      (outcome) => outcomes.push(outcome),
      undefined,
      classifyRouteRefusalPart,
    );

    expect(await readParts(model)).toContainEqual(
      { type: "text-delta", id: "answer", delta: "partial" },
    );
    expect(outcomes).toMatchObject([
      {
        ending: "next-route-failed",
        recovered: false,
        nextError: expect.any(Error),
        replacementStream: { responseId: "fixture-partial", textChars: 7 },
      },
    ]);
  });

  it("preserves a replacement stream error after an in-stream refusal", async () => {
    const replacementError = new Error("replacement unavailable");
    const nextFailure: LanguageModelV4StreamPart = {
      type: "error",
      error: replacementError,
    };
    const partial: LanguageModelV4StreamPart = {
      type: "text-delta",
      id: "answer",
      delta: "partial",
    };
    const outcomes: RouteRefusalOutcome[] = [];
    const model = withContentRefusalFailover(
      partsModel("nano", inStreamRefusal),
      async () => ({
        model: partsModel("aiml", [partial, nextFailure, finish]),
        onFailover: () => undefined,
      }),
      (outcome) => outcomes.push(outcome),
      undefined,
      classifyRouteRefusalPart,
    );

    expect(await readParts(model)).toEqual([partial, nextFailure, finish]);
    expect(outcomes[0]?.nextError).toBe(replacementError);
    expect(outcomes.map(({ recovered, ending }) => ({ recovered, ending }))).toEqual([
      { recovered: false, ending: "next-route-failed" },
    ]);
  });

  it("reports cancellation when the replacement has only sent its prelude", async () => {
    let cancelled = false;
    const next: LanguageModelV4 = {
      ...partsModel("aiml", []),
      doStream: () =>
        Promise.resolve({
          stream: new ReadableStream<LanguageModelV4StreamPart>({
            start(controller) {
              controller.enqueue({ type: "stream-start", warnings: [] });
            },
            cancel() {
              cancelled = true;
            },
          }),
        }),
    };
    const outcomes: RouteRefusalOutcome[] = [];
    const model = withContentRefusalFailover(
      partsModel("nano", inStreamRefusal),
      async () => ({ model: next, onFailover: () => undefined }),
      (outcome) => outcomes.push(outcome),
      undefined,
      classifyRouteRefusalPart,
    );

    const { stream } = await model.doStream(options);
    const reader = stream.getReader();
    expect(await reader.read()).toMatchObject({
      value: { type: "stream-start" },
    });
    expect(outcomes).toEqual([]);
    await reader.cancel();
    expect(cancelled).toBe(true);
    expect(outcomes.map(({ recovered, ending }) => ({ recovered, ending }))).toEqual([
      { recovered: false, ending: "next-route-cancelled" },
    ]);
  });

  it("counts a replacement that was answering when its consumer stopped as taken over", async () => {
    const next: LanguageModelV4 = {
      ...partsModel("aiml", []),
      doStream: () =>
        Promise.resolve({
          stream: new ReadableStream<LanguageModelV4StreamPart>({
            start(controller) {
              controller.enqueue({ type: "stream-start", warnings: [] });
              controller.enqueue({
                type: "reasoning-delta",
                id: "r1",
                delta: "thinking about it",
              });
            },
          }),
        }),
    };
    const outcomes: RouteRefusalOutcome[] = [];
    const model = withContentRefusalFailover(
      partsModel("nano", inStreamRefusal),
      async () => ({ model: next, onFailover: () => undefined }),
      (outcome) => outcomes.push(outcome),
      undefined,
      classifyRouteRefusalPart,
    );
    const { stream } = await model.doStream(options);
    const reader = stream.getReader();
    await reader.read();
    await reader.read();
    await reader.cancel();
    expect(outcomes.map(({ recovered, ending }) => ({ recovered, ending }))).toEqual([
      { recovered: true, ending: "next-route-cancelled" },
    ]);
  });

  it("lets the in-stream refusal stand without another route", async () => {
    const outcomes: RouteRefusalOutcome[] = [];
    const model = withContentRefusalFailover(
      partsModel("nano", inStreamRefusal),
      async () => undefined,
      (outcome) => outcomes.push(outcome),
      undefined,
      classifyRouteRefusalPart,
    );
    const parts = await readParts(model);
    expect(parts.map((part) => part.type)).toEqual([
      "stream-start",
      "error",
      "finish",
    ]);
    expect(outcomes.map((o) => o.ending)).toEqual(["no-other-route"]);
  });

  it("never fails over once the stream carried output", async () => {
    let resolved = 0;
    const model = withContentRefusalFailover(
      partsModel("nano", [
        { type: "text-delta", id: "t", delta: "partial" },
        inStreamRefusal[1],
        finish,
      ]),
      async () => {
        resolved += 1;
        return undefined;
      },
      undefined,
      undefined,
      classifyRouteRefusalPart,
    );
    expect((await readParts(model)).map((part) => part.type)).toEqual([
      "text-delta",
      "error",
      "finish",
    ]);
    expect(resolved).toBe(0);
  });
});

describe("an answer its provider breaks off", () => {
  const stopped: LanguageModelV4StreamPart = {
    ...finish,
    finishReason: { unified: "stop", raw: "stop" },
  };
  // Prod 2026-12-25 4thcmuSS6kglWsLX: Venice, after 149 s and 378 characters.
  const timedOut: LanguageModelV4StreamPart = {
    type: "error",
    error: {
      message: "The stream was inactive for too long",
      code: "stream_inactivity_timeout",
    },
  };
  /** What the adapter reports when the body ends without a finish reason. */
  const unfinished: LanguageModelV4StreamPart = {
    ...finish,
    finishReason: { unified: "other", raw: undefined },
  };
  const half: LanguageModelV4StreamPart[] = [
    { type: "stream-start", warnings: [] },
    { type: "reasoning-start", id: "r" },
    { type: "reasoning-delta", id: "r", delta: "first thought" },
    { type: "reasoning-end", id: "r" },
    { type: "text-start", id: "0" },
    { type: "text-delta", id: "0", delta: "Half an ans" },
  ];
  const whole: LanguageModelV4StreamPart[] = [
    { type: "stream-start", warnings: [] },
    { type: "text-start", id: "0" },
    { type: "text-delta", id: "0", delta: "The whole answer" },
    { type: "text-end", id: "0" },
    stopped,
  ];
  const playing = (
    label: string,
    parts: LanguageModelV4StreamPart[],
    failure?: Error,
  ): LanguageModelV4 & { calls: number } => {
    const model = {
      ...fakeModel(label, []),
      calls: 0,
      doStream: (): Promise<LanguageModelV4StreamResult> => {
        model.calls += 1;
        const left = [...parts];
        return Promise.resolve({
          stream: new ReadableStream<LanguageModelV4StreamPart>({
            pull(controller): void {
              const part = left.shift();
              if (part) {
                controller.enqueue(part);
              } else if (failure) {
                controller.error(failure);
              } else {
                controller.close();
              }
            },
          }),
        });
      },
    };
    return model;
  };
  const wrapped = (
    primary: LanguageModelV4,
    next: LanguageModelV4 | undefined,
    outcomes: RouteRefusalOutcome[] = [],
    served: string[] = [],
    sameHostAgain = false,
    sameHostFirst = false,
  ): LanguageModelV4 =>
    withContentRefusalFailover(
      primary,
      () =>
        Promise.resolve(
          next && {
            model: next,
            sameHostFirst,
            onFailover: (): void => {
              served.push(next.modelId);
            },
          },
        ),
      (outcome) => outcomes.push(outcome),
      undefined,
      undefined,
      { sameHostAgain },
    );
  const read = async (
    model: LanguageModelV4,
    includeRawChunks = true,
  ): Promise<LanguageModelV4StreamPart[]> => {
    const { stream } = await model.doStream({ ...options, includeRawChunks });
    const parts: LanguageModelV4StreamPart[] = [];
    for await (const part of stream) {
      parts.push(part);
    }
    return parts;
  };

  const breaks: {
    name: string;
    parts: LanguageModelV4StreamPart[];
    failure?: Error;
  }[] = [
    { name: "an error event", parts: [...half, timedOut] },
    { name: "a dead connection", parts: half, failure: new Error("ECONNRESET") },
    { name: "an end without a finish event", parts: [...half, unfinished] },
  ];
  it.each(breaks)("goes on at the next route after $name", async ({ parts, failure }) => {
    const outcomes: RouteRefusalOutcome[] = [];
    const served: string[] = [];
    const next = playing("next", whole);
    const got = await read(
      wrapped(playing("first", parts, failure), next, outcomes, served),
    );
    expect(got.slice(0, half.length)).toEqual(half);
    // The open block ends before the marker, so it belongs to the old attempt.
    expect(got[half.length]).toEqual({ type: "text-end", id: "0" });
    const marker = got[half.length + 1];
    expect(
      marker?.type === "raw" &&
        attemptReplacedMarkerSchema.safeParse(marker.rawValue).success,
    ).toBe(true);
    expect(got.slice(half.length + 2)).toEqual(whole.slice(1));
    expect(served).toEqual(["next"]);
    expect(next.calls).toBe(1);
    expect(outcomes).toHaveLength(1);
    expect(outcomes[0]).toMatchObject({
      kind: "answer-interrupted",
      recovered: true,
      ending: "recovered",
      brokenAnswer: { outputChars: 24 },
    });
  });

  it("leaves only the whole answer in the step the loop sends back", async () => {
    const replaced = new ReplacedAttempts();
    const result = streamText({
      model: wrapped(
        partsModel("first", [...half, timedOut], { "x-request-id": "first" }),
        partsModel("next", whole, { "x-request-id": "next" }),
      ),
      prompt: "Hello",
      maxRetries: 0,
      include: { rawChunks: true },
      onChunk: ({ chunk }) => replaced.observe(chunk),
    });
    const types: string[] = [];
    for await (const part of result.fullStream) {
      types.push(part.type);
    }
    expect(types).not.toContain("error");
    expect(replaced.keptText(await result.text)).toBe("The whole answer");
    const response = await result.response;
    expect(response.headers).toEqual({ "x-request-id": "next" });
    const messages = replaced.apply(response.messages);
    expect(messages).toHaveLength(1);
    expect(messages[0]?.content).toMatchObject([
      { type: "text", text: "The whole answer" },
    ]);
  });

  it("keeps the failure when it cannot take the attempt back", async () => {
    const call: LanguageModelV4StreamPart = {
      type: "tool-call",
      toolCallId: "c",
      toolName: "search",
      input: "{}",
    };
    const next = playing("next", whole);
    expect(
      await read(wrapped(playing("first", [...half, call, timedOut]), next)),
    ).toEqual([...half, call, timedOut]);
    // A caller that never sees the marker would join both answers.
    expect(
      await read(wrapped(playing("first", [...half, timedOut]), next), false),
    ).toEqual([...half, timedOut]);
    expect(next.calls).toBe(0);
  });

  it("keeps the first route's failure when no other route starts", async () => {
    const outcomes: RouteRefusalOutcome[] = [];
    const served: string[] = [];
    const parts = [...half, timedOut, finish];
    expect(
      await read(
        wrapped(playing("first", parts), undefined, outcomes, served),
      ),
    ).toEqual(parts);
    expect(
      await read(
        wrapped(
          playing("first", parts),
          fakeModel("next", [apiError(503, "{}")]),
          outcomes,
          served,
        ),
      ),
    ).toEqual(parts);
    expect(outcomes.map((outcome) => outcome.ending)).toEqual([
      "no-other-route",
      "next-route-failed",
    ]);
    expect(served).toEqual([]);
  });

  it("does not pass half an answer off as a whole one", async () => {
    const got = await read(
      wrapped(playing("first", [...half, unfinished]), undefined),
    );
    expect(got.map((part) => part.type).slice(-2)).toEqual(["error", "finish"]);
  });

  it.each([true, false])(
    "asks the same host again, after a pause, when no next one starts (one exists: %s)",
    async (exists) => {
      let calls = 0;
      const again = playing("first", whole);
      const broken = playing("first", [...half, timedOut]);
      const only: LanguageModelV4 = {
        ...broken,
        doStream: (request) => {
          calls += 1;
          return calls === 1 ? broken.doStream(request) : again.doStream(request);
        },
      };
      const served: string[] = [];
      const outcomes: RouteRefusalOutcome[] = [];
      const startedAt = performance.now();
      const got = await read(
        wrapped(
          only,
          exists ? fakeModel("next", [apiError(503, "{}")]) : undefined,
          outcomes,
          served,
          true,
        ),
      );
      expect(calls).toBe(2);
      expect(performance.now() - startedAt).toBeGreaterThan(1000);
      expect(got.slice(half.length + 2)).toEqual(whole.slice(1));
      expect(got.some((part) => part.type === "error")).toBe(false);
      // The turn stays on its route, so that route is what it pays.
      expect(served).toEqual([]);
      expect(outcomes).toMatchObject([{ recovered: true }]);
    },
  );

  it.each([true, false])(
    "asks a too dear next route only after the same host (which answers: %s)",
    async (answers) => {
      let calls = 0;
      const only: LanguageModelV4 = {
        ...playing("first", []),
        doStream: (request) => {
          calls += 1;
          return playing(
            "first",
            calls === 2 && answers ? whole : [...half, timedOut],
          ).doStream(request);
        },
      };
      const next = playing("next", whole);
      const served: string[] = [];
      const outcomes: RouteRefusalOutcome[] = [];
      const got = await read(wrapped(only, next, outcomes, served, true, true));
      expect(calls).toBe(2);
      expect(next.calls).toBe(answers ? 0 : 1);
      expect(served).toEqual(answers ? [] : ["next"]);
      expect(got.some((part) => part.type === "error")).toBe(false);
      const marker = got.findLastIndex((part) => part.type === "raw");
      expect(got.slice(marker + 1)).toEqual(whole.slice(1));
      // One record per broken attempt, so each is booked as our cost.
      expect(outcomes.map((outcome) => outcome.recovered)).toEqual(
        answers ? [true] : [false, true],
      );
    },
  );

  it("names each broken attempt with its own request id", async () => {
    let calls = 0;
    const only: LanguageModelV4 = {
      ...playing("first", []),
      doStream: (request) => {
        calls += 1;
        return partsModel("first", [...half, timedOut], {
          "x-request-id": `attempt-${String(calls)}`,
        }).doStream(request);
      },
    };
    const outcomes: RouteRefusalOutcome[] = [];
    await read(wrapped(only, undefined, outcomes, [], true));
    expect(outcomes.at(-1)).toMatchObject({
      ending: "no-other-route",
      refusedStream: { requestId: "attempt-2" },
    });
  });

  it("passes on a second failure and starts no third route", async () => {
    const next = playing("next", [...half, timedOut]);
    const got = await read(
      wrapped(playing("first", [...half, timedOut]), next),
    );
    expect(got.at(-1)).toEqual(timedOut);
    expect(next.calls).toBe(1);
  });
});
