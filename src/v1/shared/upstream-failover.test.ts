/**
 * /v1 calls move to the model's next route once when their route fails with
 * an upstream availability failure before any output. Prod 2026-12-15 07:46:
 * OpenUncensored answered 503 upstream_unavailable ("The router is briefly
 * unavailable") on all three attempts of a venice-deepseek-v4.1-flash-
 * uncensored stream and the API caller got "Stream failed", while the model
 * had five other routes.
 */

import { afterEach, expect, it, mock } from "bun:test";
import { APICallError } from "ai";
import {
  ChatModelId,
  type ChatModelOption,
  chatModelOptionsPool,
} from "next-vibe/agent/ai-stream/models";
import { clearRouteStalls } from "next-vibe/agent/ai-stream/providers/routing/route-stall-breaker";
import { ProviderRequestContextError } from "next-vibe/agent/ai-stream/repository/billing/provider-request-budget";
import type { AgentEnvAvailability } from "next-vibe/agent/availability/env-availability";
import { ApiProvider } from "next-vibe/agent/models/models";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import type { EndpointLogger } from "next-vibe/logger/types";

import { scopedTranslation } from "../i18n";
import { extractUpstreamRateLimit, upstreamErrorClass, v1Error } from "./errors";
import type { V1Call, V1StreamEncoder } from "./execution";
import type {
  InferenceResult,
  InferenceRunner,
  InferenceStreamEvent,
} from "./inference";
import { openAiErrorResponse } from "./openai";

const availability: AgentEnvAvailability = {
  openRouter: true,
  claudeCode: false,
  voice: false,
  braveSearch: false,
  mojeekSearch: false,
  yepSearch: false,
  kagiSearch: false,
  anySearch: false,
  uncensoredAI: false,
  freedomGPT: false,
  gabAI: false,
  veniceAI: true,
  nanoGPT: true,
  openUncensored: true,
  scrappey: false,
  openAiImages: false,
  openAiStt: false,
  replicate: false,
  falAi: false,
  modelsLab: false,
  edenAiStt: false,
  deepgram: false,
  openAiTts: false,
  edenAiTts: false,
  elevenlabs: false,
  unbottledSystem: false,
  unbottledForce: false,
};
void mock.module("next-vibe/agent/availability/env-availability", () => ({
  getEnvAvailability: (): Promise<AgentEnvAvailability> =>
    Promise.resolve(availability),
}));

const payer: JwtPrivatePayloadType = {
  isPublic: false,
  id: "00000000-0000-4000-8000-0000000000a1",
  leadId: "00000000-0000-4000-8000-0000000000b1",
  roles: [UserPermissionRole.CUSTOMER],
};

const MODEL_ID = ChatModelId.GLM_5_3_UNCENSORED;
const UNAVAILABLE = "The router is briefly unavailable. Retry shortly.";

function nanoGptRateLimit(code: string): APICallError {
  const message = "Model is temporarily overloaded.";
  return new APICallError({
    message,
    url: "https://upstream.example.com/v1/chat/completions",
    requestBodyValues: {},
    statusCode: 429,
    responseHeaders: { "retry-after": "5" },
    responseBody: JSON.stringify({ error: { code, message } }),
  });
}

afterEach(() => {
  clearRouteStalls();
});

function route(apiProvider: ApiProvider): ChatModelOption {
  const option = chatModelOptionsPool.find(
    (candidate) =>
      candidate.id === MODEL_ID && candidate.apiProvider === apiProvider,
  );
  if (!option) {
    return expect.unreachable(`missing ${apiProvider} route of ${MODEL_ID}`);
  }
  return option;
}

function fixtureLogger(): {
  logger: EndpointLogger;
  info: ReturnType<typeof mock<EndpointLogger["info"]>>;
  error: ReturnType<typeof mock<EndpointLogger["error"]>>;
} {
  const info = mock<EndpointLogger["info"]>();
  const error = mock<EndpointLogger["error"]>();
  return {
    logger: { ...createEndpointLogger(false, defaultLocale), info, error },
    info,
    error,
  };
}

function fixtureCall(
  model: ChatModelOption,
  logger: EndpointLogger,
  nextRoute: (() => Promise<V1Call | "route-refused" | undefined>) | undefined,
): V1Call & { bill: ReturnType<typeof mock<V1Call["bill"]>> } {
  return {
    model,
    inference: {
      model,
      messages: [{ role: "user", content: "fixture" }],
      logger,
      toolExecutionContext: rootlessToolExecutionContext(),
      temperature: undefined,
      topP: undefined,
      maxOutputTokens: 128,
      stopSequences: undefined,
      abortSignal: undefined,
      tools: undefined,
      toolChoice: undefined,
    },
    estimatedInputTokens: 10,
    logger,
    logTag: "v1/chat/completions",
    bill: mock<V1Call["bill"]>().mockResolvedValue({
      inputTokens: 10,
      outputTokens: 2,
      cachedInputTokens: 0,
      reasoningTokens: 0,
      credits: 0,
    }),
    billCutOff: mock<V1Call["billCutOff"]>(),
    nextRoute: nextRoute
      ? async () => (await nextRoute()) ?? "no-eligible-route"
      : undefined,
  };
}

const encoder: V1StreamEncoder = {
  start: () => "",
  heartbeat: () => "",
  event: (event) => (event.type === "text" ? event.text : ""),
  finish: () => "|done",
  fail: (message) => `|error:${message}`,
};

/** Each route streams what `script` gives for its provider. */
function streamRunner(
  script: (apiProvider: ApiProvider) => InferenceStreamEvent[],
): InferenceRunner & { routes: ApiProvider[] } {
  const routes: ApiProvider[] = [];
  return {
    routes,
    generate: () => Promise.reject(new Error("unused")),
    stream: async function* (request): AsyncGenerator<InferenceStreamEvent> {
      routes.push(request.model.apiProvider);
      for (const event of script(request.model.apiProvider)) {
        yield event;
      }
    },
  };
}

const unavailableEvent: InferenceStreamEvent = {
  type: "error",
  message: `Failed after 3 attempts. Last error: AI_APICallError: ${UNAVAILABLE}`,
  errorClass: "upstream_http_503",
};

const answer: InferenceStreamEvent[] = [
  { type: "text", text: "Served" },
  {
    type: "finish",
    finishReason: "stop",
    usage: {
      inputTokens: 10,
      outputTokens: 2,
      cachedInputTokens: 0,
      reasoningTokens: 0,
    },
  },
];

it("returns a v1 context error without billing a request refused before dispatch", async () => {
  const { runV1Generate, runV1Stream } = await import("./execution");
  const model = route(ApiProvider.OPENUNCENSORED);
  const next = mock<() => Promise<V1Call | undefined>>();
  const call = fixtureCall(model, fixtureLogger().logger, next);
  const release = mock(() => Promise.resolve());
  call.release = release;
  const rejection = new ProviderRequestContextError(
    "https://provider.invalid/chat/completions",
    model,
    model.contextWindow,
  );
  const runner: InferenceRunner = {
    ...streamRunner(() => [{
      type: "error",
      message: rejection.message,
      errorClass: upstreamErrorClass(rejection),
    }]),
    generate: () => Promise.reject(rejection),
  };
  const { t } = scopedTranslation.scopedT(defaultLocale);
  expect(await runV1Generate(call, runner, t)).toMatchObject({
    ok: false,
    error: { status: 400, code: "context_length_exceeded" },
  });
  const streamed = await runV1Stream(call, runner, encoder, {
    renderError: openAiErrorResponse,
    t,
  });
  expect(streamed.response.status).toBe(400);
  expect(await streamed.response.text()).toContain("context_length_exceeded");
  expect(call.bill).not.toHaveBeenCalled();
  expect(next).not.toHaveBeenCalled();
  expect(release).toHaveBeenCalledTimes(2);
});

it("picks the model's next route on another provider after its OpenUncensored route failed", async () => {
  const { nextRouteAfter } =
    await import("next-vibe/agent/ai-stream/repository/model-choice/route-refusal-failover");
  const failed = route(ApiProvider.OPENUNCENSORED);
  const next = await nextRouteAfter(failed, payer, null);
  expect(next?.id).toBe(failed.id);
  expect(next?.apiProvider).not.toBe(ApiProvider.OPENUNCENSORED);
});

it("skips other routes on the failed provider before selecting an alternate", async () => {
  const { nextRouteAfter } =
    await import("next-vibe/agent/ai-stream/repository/model-choice/route-refusal-failover");
  const primary = chatModelOptionsPool.find(
    (option) =>
      option.id === ChatModelId.DEEPSEEK_V4_1_FLASH_1214_UNCENSORED &&
      option.apiProvider === ApiProvider.NANO_GPT,
  );
  if (!primary) {
    return expect.unreachable("NanoGPT DeepSeek route is required");
  }
  expect(await nextRouteAfter(primary, payer, null)).toMatchObject({
    id: primary.id,
    apiProvider: ApiProvider.OPENUNCENSORED,
  });
});

it("keeps an image on an image-capable route after a Venice overload", async () => {
  const { nextRouteAfter } =
    await import("next-vibe/agent/ai-stream/repository/model-choice/route-refusal-failover");
  const primary = chatModelOptionsPool.find(
    (option) =>
      option.id === ChatModelId.GEMMA_4_UNCENSORED &&
      option.apiProvider === ApiProvider.VENICE_AI,
  );
  if (!primary) {
    return expect.unreachable("Venice Gemma route is required");
  }
  const textAlternate = await nextRouteAfter(primary, payer, null);
  expect(textAlternate?.apiProvider).toBe(ApiProvider.OPENUNCENSORED);
  expect(await nextRouteAfter(primary, payer, null, true)).toBeUndefined();
});

it("serves a stream on the next route when the first route answers 503 before any output", async () => {
  const { runV1Stream } = await import("./execution");
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const { logger, info, error } = fixtureLogger();
  const serving = fixtureCall(route(ApiProvider.NANO_GPT), logger, undefined);
  const nextRoute = mock(() => Promise.resolve<V1Call | undefined>(serving));
  const failing = fixtureCall(
    route(ApiProvider.OPENUNCENSORED),
    logger,
    nextRoute,
  );
  const runner = streamRunner((apiProvider) =>
    apiProvider === ApiProvider.OPENUNCENSORED ? [unavailableEvent] : answer,
  );
  const onDone = mock(() => undefined);

  const output = await runV1Stream(failing, runner, encoder, {
    renderError: openAiErrorResponse,
    t,
    onDone,
  });

  expect(await output.response.text()).toBe("Served|done");
  expect(runner.routes).toEqual([
    ApiProvider.OPENUNCENSORED,
    ApiProvider.NANO_GPT,
  ]);
  expect(nextRoute).toHaveBeenCalledTimes(1);
  // The failed OpenUncensored attempt settles what it charged (zero here).
  expect(failing.bill).toHaveBeenCalledWith(undefined, 0, undefined);
  expect(serving.bill).toHaveBeenCalledWith(
    expect.objectContaining({ inputTokens: 10, outputTokens: 2 }),
    "Served".length,
    undefined,
    undefined,
    undefined,
    expect.objectContaining({ clientDisconnected: false, finishReason: "stop" }),
  );
  expect(onDone).toHaveBeenCalledTimes(1);
  expect(error).not.toHaveBeenCalled();
  expect(info).toHaveBeenCalledWith(
    "[v1/chat/completions] Route failover after an upstream failure",
    {
      model: MODEL_ID,
      failedProvider: ApiProvider.OPENUNCENSORED,
      failedProviderModel: route(ApiProvider.OPENUNCENSORED).providerModel,
      failureClass: "upstream_http_503",
      phase: "opening-stream",
      servingProvider: ApiProvider.NANO_GPT,
      servingProviderModel: route(ApiProvider.NANO_GPT).providerModel,
    },
  );
});

it("serves a stream on the next route when the first route refuses our region (prod 12-19 OG28-AINKFdcJYZq)", async () => {
  const { runV1Stream } = await import("./execution");
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const { logger, info } = fixtureLogger();
  const serving = fixtureCall(route(ApiProvider.OPENUNCENSORED), logger, undefined);
  const nextRoute = mock(() => Promise.resolve<V1Call | undefined>(serving));
  const failing = fixtureCall(route(ApiProvider.NANO_GPT), logger, nextRoute);
  const runner = streamRunner((apiProvider) =>
    apiProvider === ApiProvider.NANO_GPT
      ? [
          {
            type: "error",
            message: "Service is not available in your region.",
            errorClass: "upstream_http_403",
          },
        ]
      : answer,
  );

  const output = await runV1Stream(failing, runner, encoder, {
    renderError: openAiErrorResponse,
    t,
    onDone: () => undefined,
  });

  expect(await output.response.text()).toBe("Served|done");
  expect(runner.routes).toEqual([ApiProvider.NANO_GPT, ApiProvider.OPENUNCENSORED]);
  expect(info).toHaveBeenCalledWith(
    "[v1/chat/completions] Route failover after an upstream failure",
    expect.objectContaining({ failureClass: "upstream_http_403" }),
  );
});

it("keeps any other 403 on the route", async () => {
  const { runV1Stream } = await import("./execution");
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const { logger } = fixtureLogger();
  const nextRoute = mock(() => Promise.resolve<V1Call | undefined>(undefined));
  const failing = fixtureCall(route(ApiProvider.NANO_GPT), logger, nextRoute);
  const runner = streamRunner(() => [
    { type: "error", message: "Forbidden", errorClass: "upstream_http_403" },
  ]);

  await runV1Stream(failing, runner, encoder, {
    renderError: openAiErrorResponse,
    t,
    onDone: () => undefined,
  });

  expect(nextRoute).not.toHaveBeenCalled();
});

it.each([
  {
    statusCode: 400,
    code: "model_not_supported",
    message: "Model unsupported on the provider endpoint.",
  },
  {
    statusCode: 403,
    code: "dpa_policy_unavailable",
    message: "Unable to verify request policy.",
  },
  {
    statusCode: 403,
    code: "account_temporarily_restricted",
    message: "Access to OpenAI models is temporarily restricted for this account.",
  },
  {
    statusCode: 403,
    code: "err_trust_provider_closed",
    message: "Usage policy restriction: access to openai models is closed for this account after usage policy violations.",
  },
])("uses the same model's alternate route after $code", async ({
  statusCode,
  code,
  message,
}) => {
  const { runV1Stream } = await import("./execution");
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const { logger } = fixtureLogger();
  const fallback = fixtureCall(route(ApiProvider.OPENUNCENSORED), logger, undefined);
  const primary = fixtureCall(
    route(ApiProvider.NANO_GPT),
    logger,
    mock(() => Promise.resolve<V1Call | undefined>(fallback)),
  );
  const rejection = new APICallError({
    message,
    url: "https://upstream.example.com/v1/chat/completions",
    requestBodyValues: {},
    statusCode,
    responseBody: JSON.stringify({
      error: { code, param: "model", message, data: { kind: code } },
    }),
  });
  const runner = streamRunner((apiProvider) =>
    apiProvider === ApiProvider.NANO_GPT
      ? [{ type: "error", message, errorClass: upstreamErrorClass(rejection) }]
      : answer,
  );

  const output = await runV1Stream(primary, runner, encoder, {
    renderError: openAiErrorResponse,
    t,
    onDone: () => undefined,
  });

  expect(await output.response.text()).toBe("Served|done");
  expect(runner.routes).toEqual([ApiProvider.NANO_GPT, ApiProvider.OPENUNCENSORED]);
});

it("never fails over once output reached the caller", async () => {
  const { runV1Stream } = await import("./execution");
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const { logger, error } = fixtureLogger();
  const nextRoute = mock(() => Promise.resolve<V1Call | undefined>(undefined));
  const failing = fixtureCall(
    route(ApiProvider.OPENUNCENSORED),
    logger,
    nextRoute,
  );
  const runner = streamRunner(() => [
    { type: "text", text: "Partial" },
    unavailableEvent,
  ]);

  const output = await runV1Stream(failing, runner, encoder, {
    renderError: openAiErrorResponse,
    t,
  });

  expect(await output.response.text()).toBe(
    `Partial|error:${unavailableEvent.type === "error" ? unavailableEvent.message : ""}`,
  );
  expect(nextRoute).not.toHaveBeenCalled();
  expect(runner.routes).toEqual([ApiProvider.OPENUNCENSORED]);
  expect(error).toHaveBeenCalledWith(
    "[v1/chat/completions] Stream failed",
    expect.objectContaining({ model: MODEL_ID }),
  );
});

it.each([
  { route: undefined, reason: "no-eligible-route" },
  { route: "route-refused", reason: "route-refused" },
] satisfies { route: "route-refused" | undefined; reason: string }[])(
  "retains the failed stream receipt when failover is blocked by $reason",
  async ({ route: alternate, reason }) => {
    const { runV1Stream } = await import("./execution");
    const { t } = scopedTranslation.scopedT(defaultLocale);
    const { logger, error } = fixtureLogger();
    const nextRoute = mock(async () => alternate);
    const primary = route(ApiProvider.NANO_GPT);
    const call = fixtureCall(primary, logger, nextRoute);
    const runner = streamRunner(() => [{
      type: "error",
      message: UNAVAILABLE,
      errorClass: "upstream_model_unavailable",
      upstreamReceipt: { requestId: "provider-fixture-123", logged: false },
    }]);

    const output = await runV1Stream(call, runner, encoder, {
      renderError: openAiErrorResponse,
      t,
    });

    expect(await output.response.text()).toBe(`|error:${UNAVAILABLE}`);
    expect(nextRoute).toHaveBeenCalledTimes(1);
    expect(runner.routes).toEqual([ApiProvider.NANO_GPT]);
    expect(error).toHaveBeenCalledWith(
      "[v1/chat/completions] Stream failed",
      expect.objectContaining({
        occurrenceEvidence: {
          model: MODEL_ID,
          apiProvider: ApiProvider.NANO_GPT,
          providerModel: primary.providerModel,
          upstreamFailureClass: "upstream_model_unavailable",
          providerRequestId: "provider-fixture-123",
          failoverBlockedBy: reason,
        },
      }),
    );
  },
);

it("keeps the Stream failed error when the next route fails as well", async () => {
  const { runV1Stream } = await import("./execution");
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const { logger, error } = fixtureLogger();
  const serving = fixtureCall(route(ApiProvider.NANO_GPT), logger, undefined);
  const nextRoute = mock(() => Promise.resolve<V1Call | undefined>(serving));
  const failing = fixtureCall(
    route(ApiProvider.OPENUNCENSORED),
    logger,
    nextRoute,
  );
  const runner = streamRunner(() => [unavailableEvent]);

  const output = await runV1Stream(failing, runner, encoder, {
    renderError: openAiErrorResponse,
    t,
  });

  expect(await output.response.text()).toStartWith("|error:");
  expect(nextRoute).toHaveBeenCalledTimes(1);
  expect(runner.routes).toEqual([
    ApiProvider.OPENUNCENSORED,
    ApiProvider.NANO_GPT,
  ]);
  expect(error).toHaveBeenCalledTimes(1);
  expect(error).toHaveBeenCalledWith(
    "[v1/chat/completions] Stream failed",
    expect.objectContaining({
      model: MODEL_ID,
      streamFailureEvidence: expect.objectContaining({
        apiProvider: ApiProvider.NANO_GPT,
        upstreamFailureClass: "upstream_http_503",
        failoverBlockedBy: "already-failed-over",
      }),
    }),
  );
});

it("serves a non-streaming call on the next route after a 503", async () => {
  const { runV1Generate } = await import("./execution");
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const { logger, info, error } = fixtureLogger();
  const serving = fixtureCall(route(ApiProvider.NANO_GPT), logger, undefined);
  const failing = fixtureCall(route(ApiProvider.OPENUNCENSORED), logger, () =>
    Promise.resolve(serving),
  );
  const served: InferenceResult = {
    text: "Served",
    parts: [{ type: "text", text: "Served" }],
    toolCalls: [],
    finishReason: "stop",
    usage: {
      inputTokens: 10,
      outputTokens: 2,
      cachedInputTokens: 0,
      reasoningTokens: 0,
    },
  };
  const runner: InferenceRunner = {
    stream: () => expect.unreachable("unused"),
    generate: (request) =>
      request.model.apiProvider === ApiProvider.OPENUNCENSORED
        ? Promise.reject(
            new APICallError({
              message: UNAVAILABLE,
              url: "https://upstream.example.com/v1/chat/completions",
              requestBodyValues: {},
              statusCode: 503,
            }),
          )
        : Promise.resolve(served),
  };

  const run = await runV1Generate(failing, runner, t);

  expect(run.ok && run.result.text).toBe("Served");
  expect(failing.bill).toHaveBeenCalledWith(undefined, 0, undefined);
  expect(serving.bill).toHaveBeenCalledTimes(1);
  expect(error).not.toHaveBeenCalled();
  expect(info).toHaveBeenCalledWith(
    "[v1/chat/completions] Route failover after an upstream failure",
    expect.objectContaining({
      failedProvider: ApiProvider.OPENUNCENSORED,
      failureClass: "upstream_http_503",
      phase: "completion",
      servingProvider: ApiProvider.NANO_GPT,
    }),
  );
});

it.each([
  ["model_overloaded", true],
  ["upstream_rate_limited", true],
  ["rate_limit_exceeded", false],
  ["api_key_usd_limit", false],
] satisfies [string, boolean][])(
  "handles a non-streaming 429 with code %s",
  async (code, shouldFailOver) => {
    const { runV1Generate } = await import("./execution");
    const { t } = scopedTranslation.scopedT(defaultLocale);
    const { logger } = fixtureLogger();
    const serving = fixtureCall(route(ApiProvider.OPENUNCENSORED), logger, undefined);
    const nextRoute = mock(() => Promise.resolve(serving));
    const failing = fixtureCall(route(ApiProvider.NANO_GPT), logger, nextRoute);
    const runner: InferenceRunner = {
      stream: () => expect.unreachable("unused"),
      generate: (request) =>
        request.model.apiProvider === ApiProvider.NANO_GPT
          ? Promise.reject(nanoGptRateLimit(code))
          : Promise.resolve({
              text: "Served",
              parts: [{ type: "text", text: "Served" }],
              toolCalls: [],
              finishReason: "stop",
              usage: {
                inputTokens: 10,
                outputTokens: 2,
                cachedInputTokens: 0,
                reasoningTokens: 0,
              },
            }),
    };

    const run = await runV1Generate(failing, runner, t);

    expect(nextRoute).toHaveBeenCalledTimes(shouldFailOver ? 1 : 0);
    expect(failing.bill).not.toHaveBeenCalled();
    expect(serving.bill).toHaveBeenCalledTimes(shouldFailOver ? 1 : 0);
    if (shouldFailOver) {
      expect(run.ok && run.result.text).toBe("Served");
    } else {
      expect(run.ok || run.error.status).toBe(code === "api_key_usd_limit" ? 503 : 429);
      expect(run.ok || run.error.headers["Retry-After"]).toBe("5");
    }
  },
);

it.each([true, false])(
  "moves a stream to the next provider on an explicit opening overload (error event: %s)",
  async (asEvent) => {
    const { runV1Stream } = await import("./execution");
    const { t } = scopedTranslation.scopedT(defaultLocale);
    const { logger } = fixtureLogger();
    const serving = fixtureCall(route(ApiProvider.OPENUNCENSORED), logger, undefined);
    const nextRoute = mock(() => Promise.resolve(serving));
    const failing = fixtureCall(route(ApiProvider.NANO_GPT), logger, nextRoute);
    const rejection = nanoGptRateLimit("model_overloaded");
    const rateLimit = extractUpstreamRateLimit(rejection);
    if (!rateLimit) {
      return expect.unreachable("missing overload rate limit");
    }
    const runner: InferenceRunner = {
      generate: () => expect.unreachable("unused"),
      stream: (request) => ({
        async *[Symbol.asyncIterator](): AsyncGenerator<InferenceStreamEvent> {
          if (request.model.apiProvider !== ApiProvider.NANO_GPT) {
            yield* answer;
          } else if (asEvent) {
            yield {
              type: "error",
              message: rateLimit.message,
              errorClass: "upstream_http_429",
              upstreamRateLimit: rateLimit,
            };
          } else {
            await Promise.reject(rejection);
          }
        },
      }),
    };
    const onDone = mock(() => undefined);

    const output = await runV1Stream(failing, runner, encoder, {
      renderError: openAiErrorResponse,
      t,
      onDone,
    });

    expect(await output.response.text()).toBe("Served|done");
    expect(nextRoute).toHaveBeenCalledTimes(1);
    expect(failing.bill).not.toHaveBeenCalled();
    expect(serving.bill).toHaveBeenCalledTimes(1);
    expect(onDone).toHaveBeenCalledTimes(1);
  },
);

it("keeps the overload Retry-After when no alternate stream route is available", async () => {
  const { runV1Stream } = await import("./execution");
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const { logger } = fixtureLogger();
  const nextRoute = mock(() => Promise.resolve(undefined));
  const failing = fixtureCall(route(ApiProvider.NANO_GPT), logger, nextRoute);
  const rateLimit = extractUpstreamRateLimit(nanoGptRateLimit("model_overloaded"));
  if (!rateLimit) {
    return expect.unreachable("missing overload rate limit");
  }
  const runner = streamRunner(() => [
    {
      type: "error",
      message: rateLimit.message,
      upstreamRateLimit: rateLimit,
    },
  ]);
  const onDone = mock(() => undefined);

  const output = await runV1Stream(failing, runner, encoder, {
    renderError: openAiErrorResponse,
    t,
    onDone,
  });

  expect(output.response.status).toBe(429);
  expect(output.response.headers.get("Retry-After")).toBe("5");
  expect(nextRoute).toHaveBeenCalledTimes(1);
  expect(failing.bill).not.toHaveBeenCalled();
  expect(onDone).toHaveBeenCalledTimes(1);
});

it("refuses a completion or stream before invoking inference or billing if the hold is denied", async () => {
  const { runV1Generate, runV1Stream } = await import("./execution");
  const model = chatModelOptionsPool[0];
  if (!model) {
    expect.unreachable("missing model fixture");
  }
  const logger = createEndpointLogger(false, defaultLocale);
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const base = fixtureCall(model, logger, undefined);
  const generate = mock<InferenceRunner["generate"]>();
  const stream = mock<InferenceRunner["stream"]>();
  const refusal = v1Error(
    402,
    t("openai.insufficientCredits", { cost: "1", balance: "0" }),
    "insufficient_quota",
    "insufficient_credits",
  );
  const call: V1Call = {
    ...base,
    reserve: async () => ({ error: refusal }),
  };
  expect(await runV1Generate(call, { generate, stream }, t)).toMatchObject({
    ok: false,
    error: { status: 402, code: "insufficient_credits" },
  });
  const result = await runV1Stream(call, { generate, stream }, encoder, {
    renderError: openAiErrorResponse,
    t,
  });
  expect(result.response.status).toBe(402);
  expect(generate).not.toHaveBeenCalled();
  expect(stream).not.toHaveBeenCalled();
  expect(base.bill).not.toHaveBeenCalled();
  expect(base.billCutOff).not.toHaveBeenCalled();
});
