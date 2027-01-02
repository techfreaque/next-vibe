/**
 * AI/ML API chat provider: request shape (native tools, usage requested),
 * real cost from `meta.usage.usd_spent` (body and stream), error mapping,
 * and the catalog routes it serves (models OpenRouter refuses for us).
 * Offline fixtures only, no network.
 */

import { APICallError } from "@ai-sdk/provider";
import type {
  LanguageModelV4,
  LanguageModelV4CallOptions,
  LanguageModelV4StreamResult,
} from "@ai-sdk/provider";
import { describe, expect, it, mock, spyOn } from "bun:test";
import { generateText, jsonSchema, streamText, tool } from "ai";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import type { AgentEnvAvailability } from "../../availability/env-availability";
import { ApiProvider } from "../../models/models";
import { isRouteProviderPaused } from "../../availability/route-availability";
import { aimlapiGuard } from "../../media/shared/aimlapi-guard";
import { ChatModelId, getChatModelForUser } from "../models";
import { chatModelDefinitions } from "../models-definitions";
import {
  billsUpstreamCost,
  readStepUpstreamCost,
} from "../repository/billing/token-accumulator";
import {
  AIML_API_BASE_URL,
  aimlApiErrorMessage,
  classifyAimlApiRouteRefusal,
  createAimlApi,
  httpErrorShape,
} from "./aiml-api";
import { withContentRefusalFailover } from "./routing/content-refusal-failover";
import {
  activeProviderFamilyHold,
  activeProviderFamilyRouteHolds,
  clearRouteStalls,
  isRouteStalled,
} from "./routing/route-stall-breaker";
import { readAimlApiCostUsd } from "./wire/upstream-cost";

const logger = createEndpointLogger(false, defaultLocale);

function sse(events: object[]): Response {
  return new Response(
    `${events.map((event) => `data: ${JSON.stringify(event)}\n\n`).join("")}data: [DONE]\n\n`,
    { headers: { "content-type": "text/event-stream" } },
  );
}

const chunk = {
  id: "aiml-fixture",
  object: "chat.completion.chunk",
  created: 1,
  model: "google/gemini-3.1-flash-lite-preview",
};

describe("AI/ML API chat provider", () => {
  it("streams with native tools and usage requested, and bills the reported usd_spent", async () => {
    let sentUrl = "";
    let sentBody = "";
    let sentAuth: string | null = null;
    const fetchFixture = mock(
      (input: RequestInfo | URL, init?: RequestInit) => {
        sentUrl = String(input);
        sentBody = typeof init?.body === "string" ? init.body : "";
        sentAuth = new Headers(init?.headers).get("authorization");
        return Promise.resolve(
          sse([
            {
              ...chunk,
              choices: [
                { index: 0, delta: { content: "Hi" }, finish_reason: "stop" },
              ],
            },
            {
              ...chunk,
              choices: [],
              usage: {
                prompt_tokens: 12,
                completion_tokens: 1,
                total_tokens: 13,
              },
              meta: { usage: { credits_used: 42, usd_spent: 0.0000214 } },
            },
          ]),
        );
      },
    );
    const provider = createAimlApi(
      logger,
      Object.assign(fetchFixture, { preconnect: fetch.preconnect }),
    );
    const result = streamText({
      model: provider.chat("google/gemini-3.1-flash-lite-preview"),
      prompt: "Say hi",
      maxRetries: 0,
      tools: {
        lookup: tool({
          inputSchema: jsonSchema({
            type: "object",
            properties: { q: { type: "string" } },
          }),
        }),
      },
    });

    expect(await result.text).toBe("Hi");
    expect(sentUrl).toBe(`${AIML_API_BASE_URL}/chat/completions`);
    expect(sentAuth).toStartWith("Bearer ");
    const body = JSON.parse(sentBody);
    expect(body.model).toBe("google/gemini-3.1-flash-lite-preview");
    expect(body.stream).toBe(true);
    expect(body.stream_options).toEqual({ include_usage: true });
    // Native tool calling: the tool schema goes in `tools`, not the prompt.
    expect(body.tools[0].function.name).toBe("lookup");
    const upstream = readStepUpstreamCost(await result.providerMetadata);
    expect(upstream.costUsd).toBe(0.0000214);
    expect((await result.usage).inputTokens).toBe(12);
  });

  it("parses streamed native tool calls", async () => {
    const fetchFixture = mock(() =>
      Promise.resolve(
        sse([
          {
            ...chunk,
            choices: [
              {
                index: 0,
                delta: {
                  tool_calls: [
                    {
                      index: 0,
                      id: "call_1",
                      type: "function",
                      function: { name: "lookup", arguments: '{"q":"x"}' },
                    },
                  ],
                },
                finish_reason: "tool_calls",
              },
            ],
          },
          {
            ...chunk,
            choices: [],
            usage: { prompt_tokens: 5, completion_tokens: 3, total_tokens: 8 },
          },
        ]),
      ),
    );
    const provider = createAimlApi(
      logger,
      Object.assign(fetchFixture, { preconnect: fetch.preconnect }),
    );
    const result = streamText({
      model: provider.chat("openai/gpt-5.4-pro"),
      prompt: "Look up x",
      maxRetries: 0,
      tools: {
        lookup: tool({
          inputSchema: jsonSchema({
            type: "object",
            properties: { q: { type: "string" } },
          }),
        }),
      },
    });
    const calls = await result.toolCalls;
    expect(calls.map((call) => [call.toolName, call.input])).toEqual([
      ["lookup", { q: "x" }],
    ]);
    // No usd_spent reported: no upstream cost (listed token price applies).
    expect(readStepUpstreamCost(await result.providerMetadata).costUsd).toBe(
      null,
    );
  });

  it("reads usd_spent from a non-streamed response body", async () => {
    const fetchFixture = mock(() =>
      Promise.resolve(
        Response.json({
          id: "aiml-body",
          object: "chat.completion",
          created: 1,
          model: "google/gemini-2.5-flash",
          choices: [
            {
              index: 0,
              message: { role: "assistant", content: "Hello" },
              finish_reason: "stop",
            },
          ],
          usage: { prompt_tokens: 4, completion_tokens: 1, total_tokens: 5 },
          meta: { usage: { credits_used: 7, usd_spent: 0.0000037 } },
        }),
      ),
    );
    const provider = createAimlApi(
      logger,
      Object.assign(fetchFixture, { preconnect: fetch.preconnect }),
    );
    const result = await generateText({
      model: provider.chat("google/gemini-2.5-flash"),
      prompt: "Hello",
      maxRetries: 0,
    });
    expect(result.text).toBe("Hello");
    expect(readStepUpstreamCost(result.providerMetadata).costUsd).toBe(
      0.0000037,
    );
  });

  it("ignores zero, missing and malformed usd_spent", () => {
    expect(readAimlApiCostUsd({ meta: { usage: { usd_spent: 0 } } })).toBe(
      null,
    );
    expect(readAimlApiCostUsd({ meta: null })).toBe(null);
    expect(readAimlApiCostUsd({ meta: { usage: "x" } })).toBe(null);
    expect(readAimlApiCostUsd({ choices: [] })).toBe(null);
    expect(readAimlApiCostUsd({ meta: { usage: { usd_spent: 0.5 } } })).toBe(
      0.5,
    );
  });

  it("logs a provider error as ERROR and surfaces the failing field", async () => {
    const reporter = createEndpointLogger(false, defaultLocale);
    const error = spyOn(reporter, "error").mockImplementation(() => undefined);
    // Real shape of their validation 400 (2026-12-15).
    const body = JSON.stringify({
      title: "Bad Request",
      status: 400,
      message: "Validation failed.",
      error: {
        name: "PublicApiValidationException",
        type: "invalid_request_error",
        details: [
          {
            path: "messages.0.content",
            reason: "Invalid input",
            code: "invalid_union",
          },
        ],
        message: "Validation failed.",
      },
    });
    const fetchFixture = mock(() =>
      Promise.resolve(
        new Response(body, {
          status: 400,
          statusText: "Bad Request",
          headers: { "content-type": "application/json" },
        }),
      ),
    );
    const provider = createAimlApi(
      reporter,
      Object.assign(fetchFixture, { preconnect: fetch.preconnect }),
    );
    await expect(
      generateText({
        model: provider.chat("google/gemini-2.5-pro"),
        prompt: "Offline fixture",
        maxRetries: 0,
      }),
    ).rejects.toMatchObject({
      statusCode: 400,
      responseBody: body,
      message: "Validation failed. (messages.0.content: Invalid input)",
    });
    expect(fetchFixture).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledWith(
      "[AI/ML API] API Error",
      expect.objectContaining({ status: 400, model: "google/gemini-2.5-pro" }),
    );
  });

  it("formats an error without details as the provider message", () => {
    expect(
      aimlApiErrorMessage({ error: { message: "Insufficient balance" } }),
    ).toBe("Insufficient balance");
  });

  it("bills the real upstream cost", () => {
    expect(billsUpstreamCost({ apiProvider: ApiProvider.AIMLAPI })).toBe(true);
  });
});

const publicUser: JwtPayloadType = {
  isPublic: true,
  leadId: "00000000-0000-4000-8000-000000000001",
  roles: [UserPermissionRole.PUBLIC],
};

/** Prod-like keys: no OpenRouter for first-party models, no cloud mirror. */
const aimlApiOnly: AgentEnvAvailability = {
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
  veniceAI: false,
  nanoGPT: false,
  scrappey: false,
  openAiImages: false,
  openAiStt: false,
  replicate: false,
  falAi: false,
  modelsLab: false,
  aimlApi: true,
  edenAiStt: false,
  deepgram: false,
  openAiTts: false,
  edenAiTts: false,
  elevenlabs: false,
  unbottledSystem: false,
  unbottledForce: false,
};

describe("AI/ML API catalog routes", () => {
  // Models left with only the cloud mirror after their OpenRouter routes were
  // removed (OpenRouter refuses first-party models for our account).
  const served: ReadonlyArray<[ChatModelId, string]> = [
    [ChatModelId.GPT_5_4_PRO, "openai/gpt-5.4-pro"],
    [ChatModelId.GPT_5_2_PRO, "openai/gpt-5.2-pro"],
    [ChatModelId.GPT_5_5_PRO, "openai/gpt-5.5-pro"],
    [ChatModelId.GEMINI_2_5_FLASH, "google/gemini-2.5-flash"],
    [ChatModelId.GEMINI_2_5_PRO, "google/gemini-2.5-pro"],
    [
      ChatModelId.GEMINI_3_1_FLASH_LITE_PREVIEW,
      "google/gemini-3.1-flash-lite-preview",
    ],
    [ChatModelId.GEMINI_3_5_FLASH_LITE, "google/gemini-3.5-flash-lite"],
    // Terra's NanoGPT route answered empty and Gab was down (12-15): AI/ML
    // API is its working failover.
    [ChatModelId.GPT_6_1_TERRA, "openai/gpt-6.1-terra"],
    // NanoGPT asks twice the price since 2027-01-01.
    [ChatModelId.GEMINI_3_8_FLASH, "google/gemini-3.8-flash"],
  ];

  // First-party frontier models with a NanoGPT primary: AI/ML API is the
  // failover at its published price, never the primary.
  const nanoGptFailover: ReadonlyArray<[ChatModelId, string]> = [
    [ChatModelId.GPT_6_1_TERRA, "openai/gpt-6.1-terra"],
    [ChatModelId.CLAUDE_HAIKU_4_5, "anthropic/claude-haiku-4.5"],
    [ChatModelId.CLAUDE_OPUS_4_5, "anthropic/claude-opus-4.5"],
    [ChatModelId.CLAUDE_OPUS_4_6, "anthropic/claude-opus-4-6"],
    [ChatModelId.CLAUDE_OPUS_4_7, "anthropic/claude-opus-4.7"],
    [ChatModelId.CLAUDE_SONNET_4_5, "anthropic/claude-sonnet-4.5"],
    [ChatModelId.CLAUDE_SONNET_4_6, "anthropic/claude-sonnet-4.6"],
    [ChatModelId.GPT_5_3_CODEX, "openai/gpt-5.3-codex"],
    [ChatModelId.GPT_5_1_CODEX, "openai/gpt-5.1-codex"],
    [ChatModelId.GPT_5_1, "openai/gpt-5-1"],
    [ChatModelId.GPT_5_4, "openai/gpt-5-4"],
    [ChatModelId.GPT_5_4_MINI, "openai/gpt-5.4-mini"],
    [ChatModelId.GPT_5_4_NANO, "openai/gpt-5.4-nano"],
    [ChatModelId.GPT_5_2, "openai/gpt-5-2"],
    [
      ChatModelId.GEMINI_3_1_PRO_PREVIEW_CUSTOM_TOOLS,
      "google/gemini-3.1-pro-preview-customtools",
    ],
    [ChatModelId.GEMINI_3_5_FLASH, "google/gemini-3.5-flash"],
    [ChatModelId.GEMINI_3_FLASH, "google/gemini-3-flash-preview"],
    [ChatModelId.CLAUDE_OPUS_4_8, "anthropic/claude-opus-4.8"],
    [ChatModelId.CLAUDE_SONNET_5, "anthropic/claude-sonnet-5"],
    [ChatModelId.CLAUDE_OPUS_5, "anthropic/claude-opus-5"],
    [ChatModelId.CLAUDE_FABLE_5, "anthropic/claude-fable-5"],
    [ChatModelId.GPT_5_6_LUNA_PRO, "openai/gpt-5.6-luna-pro"],
    [ChatModelId.GPT_5_6_TERRA_PRO, "openai/gpt-5.6-terra-pro"],
    [ChatModelId.GPT_5_6_SOL_PRO, "openai/gpt-5.6-sol-pro"],
    [ChatModelId.GEMINI_3_6_FLASH, "google/gemini-3.6-flash"],
    [ChatModelId.GEMINI_3_7_FLASH, "google/gemini-3.7-flash"],
    [ChatModelId.CLAUDE_OPUS_5_5, "anthropic/claude-opus-5.5"],
    [ChatModelId.CLAUDE_SONNET_5_5, "anthropic/claude-sonnet-5.5"],
    [ChatModelId.CLAUDE_HAIKU_5_5, "anthropic/claude-haiku-5.5"],
    [ChatModelId.CLAUDE_FABLE_5_1, "anthropic/claude-fable-5.1"],
    [ChatModelId.CLAUDE_FABLE_5_2, "anthropic/claude-fable-5.2"],
    [ChatModelId.GPT_6_ASTRA, "openai/gpt-6-astra"],
    [ChatModelId.GPT_6_1_SOL, "openai/gpt-6.1-sol"],
    [ChatModelId.GPT_6_LUNA, "openai/gpt-6-luna"],
    [ChatModelId.GEMINI_4_ARGON, "google/gemini-4-argon"],
    [ChatModelId.GEMINI_4_HYDROGEN, "google/gemini-4-hydrogen"],
    [ChatModelId.GEMINI_4_CARBON, "google/gemini-4-carbon"],
    [ChatModelId.GPT_6_2_SOL, "openai/gpt-6.2-sol"],
    [ChatModelId.GPT_6_2_ASTRA, "openai/gpt-6.2-astra"],
  ];

  it.each(nanoGptFailover)(
    "%s fails over from NanoGPT to AI/ML API",
    (id, providerModel) => {
      const both: AgentEnvAvailability = { ...aimlApiOnly, nanoGPT: true };
      expect(getChatModelForUser(id, publicUser, both).apiProvider).toBe(
        ApiProvider.NANO_GPT,
      );
      const failover = getChatModelForUser(
        id,
        publicUser,
        both,
        (option) => option.apiProvider === ApiProvider.NANO_GPT,
      );
      expect(failover.apiProvider).toBe(ApiProvider.AIMLAPI);
      expect(failover.providerModel).toBe(providerModel);
    },
  );

  // Same list price as Venice, but Venice debits 1.005x (funding factor), so
  // AI/ML API is the cheaper route and Venice its failover.
  it("GPT-6.3 Astra serves on AI/ML API and fails over to Venice", () => {
    const both: AgentEnvAvailability = { ...aimlApiOnly, veniceAI: true };
    expect(
      getChatModelForUser(ChatModelId.GPT_6_3_ASTRA, publicUser, both)
        .apiProvider,
    ).toBe(ApiProvider.AIMLAPI);
    expect(
      getChatModelForUser(
        ChatModelId.GPT_6_3_ASTRA,
        publicUser,
        both,
        (option) => option.apiProvider === ApiProvider.AIMLAPI,
      ).apiProvider,
    ).toBe(ApiProvider.VENICE_AI);
  });

  const allServed = [
    ...served,
    ...nanoGptFailover.slice(1),
    [ChatModelId.GPT_6_3_ASTRA, "openai/gpt-6.3-astra"],
  ] satisfies ReadonlyArray<[ChatModelId, string]>;

  it.each(allServed)("%s has a priced AI/ML API route", (id, providerModel) => {
    const routes = chatModelDefinitions[id].providers.filter(
      (route) => route.apiProvider === ApiProvider.AIMLAPI,
    );
    expect(routes.map((route) => route.providerModel)).toEqual([providerModel]);
    const [route] = routes;
    expect(
      route && "inputTokenCost" in route ? route.inputTokenCost : 0,
    ).toBeGreaterThan(0);
    expect(
      route && "outputTokenCost" in route ? route.outputTokenCost : 0,
    ).toBeGreaterThan(0);
  });

  it.each(allServed)(
    "%s resolves to AI/ML API with only its key",
    (id, providerModel) => {
      const option = getChatModelForUser(id, publicUser, aimlApiOnly);
      expect(option.apiProvider).toBe(ApiProvider.AIMLAPI);
      expect(option.providerModel).toBe(providerModel);
    },
  );

  it("video input only where their chat schema takes video_url parts", () => {
    const videoRoutes = Object.values(chatModelDefinitions).flatMap((def) =>
      def.providers
        .filter(
          (route) =>
            route.apiProvider === ApiProvider.AIMLAPI &&
            (
              ("inputs" in route ? route.inputs : undefined) ?? def.inputs
            ).includes("video"),
        )
        .map((route) => route.providerModel),
    );
    expect(videoRoutes.toSorted()).toEqual([
      "google/gemini-2.5-flash",
      "google/gemini-3.5-flash",
      "google/gemini-3.5-flash-lite",
      "google/gemini-4-argon",
      "google/gemini-4-carbon",
      "google/gemini-4-hydrogen",
      "google/gemini-4-neon",
    ]);
  });
});

function apiCallError(status: number | undefined): APICallError {
  return new APICallError({
    message: "upstream error",
    url: `${AIML_API_BASE_URL}/chat/completions`,
    requestBodyValues: {},
    statusCode: status,
    responseBody: "{}",
    // The AI SDK marks a connection it could not open this way.
    ...(status === undefined ? { isRetryable: true } : {}),
  });
}

describe("AI/ML API unavailability by status", () => {
  it("classifies 402, 429, 5xx and network failures; never a bad request or an abort", () => {
    expect(classifyAimlApiRouteRefusal(apiCallError(402))).toBe(
      "insufficient-balance",
    );
    expect(classifyAimlApiRouteRefusal(apiCallError(429))).toBe(
      "upstream-overloaded",
    );
    expect(classifyAimlApiRouteRefusal(apiCallError(503))).toBe(
      "provider-unreachable",
    );
    expect(classifyAimlApiRouteRefusal(apiCallError(undefined))).toBe(
      "provider-unreachable",
    );
    expect(classifyAimlApiRouteRefusal(new TypeError("fetch failed"))).toBe(
      "provider-unreachable",
    );
    expect(classifyAimlApiRouteRefusal(apiCallError(400))).toBe(null);
    expect(classifyAimlApiRouteRefusal(apiCallError(401))).toBe(
      "provider-unreachable",
    );
    expect(
      classifyAimlApiRouteRefusal(
        new APICallError({
          message: "Forbidden",
          url: "https://api.aimlapi.com/v1/chat/completions",
          requestBodyValues: {},
          statusCode: 403,
          responseBody: JSON.stringify({
            title: "Forbidden",
            status: 403,
            message:
              "Usage policy restriction: access to openai models is closed for this account after usage policy violations reported by the provider.",
            error: {
              name: "ForbiddenException",
              message:
                "Usage policy restriction: access to openai models is closed for this account after usage policy violations reported by the provider.",
              data: { kind: "err_trust_provider_closed" },
            },
          }),
        }),
      ),
    ).toBe("model-family-restricted");
    const abort = new DOMException("The operation was aborted.", "AbortError");
    expect(classifyAimlApiRouteRefusal(abort)).toBe(null);
  });

  it("records concurrent account refusals and blocks later requests locally", async () => {
    clearRouteStalls();
    const reporter = createEndpointLogger(false, defaultLocale);
    const absorbed = mock(() => Promise.resolve());
    const errorSpy = spyOn(reporter, "error").mockImplementation(
      () => undefined,
    );
    const body = JSON.stringify({
      title: "Forbidden",
      status: 403,
      message:
        "Usage policy restriction: access to openai models is closed for this account after usage policy violations reported by the provider.",
      error: {
        name: "ForbiddenException",
        message:
          "Usage policy restriction: access to openai models is closed for this account after usage policy violations reported by the provider.",
        data: { kind: "err_trust_provider_closed" },
      },
    });
    const bothDispatched = Promise.withResolvers<void>();
    let dispatched = 0;
    const fetchFixture = mock(async () => {
      const requestNumber = ++dispatched;
      if (requestNumber >= 2) {
        bothDispatched.resolve();
      }
      await bothDispatched.promise;
      return new Response(body, {
          status: 403,
          statusText: "Forbidden",
          headers: {
            "content-type": "application/problem+json",
            "x-request-id": `aiml-restricted-${requestNumber}`,
          },
        });
    });
    const provider = createAimlApi(
      reporter,
      Object.assign(fetchFixture, { preconnect: fetch.preconnect }),
      absorbed,
      ChatModelId.GPT_6_1_TERRA,
    );
    const request = () =>
      generateText({
        model: provider.chat("openai/gpt-6.1-terra"),
        prompt: "Offline fixture",
        maxRetries: 0,
      });
    expect(await Promise.allSettled([request(), request()])).toMatchObject([
      { status: "rejected", reason: { statusCode: 403 } },
      { status: "rejected", reason: { statusCode: 403 } },
    ]);
    expect(
      activeProviderFamilyHold(ApiProvider.AIMLAPI, "openai/gpt-6.1-terra"),
    ).toBeDefined();
    // Prod 2026-12-26: Terra was refused all day while the image models of
    // the same family were served in between.
    const imageRoute = {
      apiProvider: ApiProvider.AIMLAPI,
      providerModel: "openai/gpt-image-2.6-sunburst",
    };
    expect(isRouteStalled(imageRoute)).toBe(false);
    expect(
      isRouteProviderPaused(imageRoute, {
        heldRoutes: activeProviderFamilyRouteHolds(),
      }),
    ).toBeUndefined();
    expect(
      activeProviderFamilyHold(
        ApiProvider.AIMLAPI,
        "anthropic/claude-opus-5.5",
      ),
    ).toBeUndefined();
    await expect(request()).rejects.toMatchObject({ statusCode: 403 });
    expect(fetchFixture).toHaveBeenCalledTimes(2);
    expect(errorSpy).toHaveBeenCalledTimes(2);
    expect(absorbed).toHaveBeenCalledTimes(2);
    for (const providerRequestId of ["aiml-restricted-1", "aiml-restricted-2"]) {
      expect(errorSpy).toHaveBeenCalledWith(
        "[AI/ML API] Provider refused a model for our account",
        expect.objectContaining({
          familyLabel: "openai",
          heldProviderModel: "openai/gpt-6.1-terra",
          occurrenceEvidence: expect.objectContaining({ providerRequestId }),
        }),
      );
      expect(absorbed).toHaveBeenCalledWith(
        expect.objectContaining({
          apiProvider: ApiProvider.AIMLAPI,
          modelId: ChatModelId.GPT_6_1_TERRA,
          providerModel: "openai/gpt-6.1-terra",
          providerJobId: providerRequestId,
          httpStatus: 403,
          costUsd: 0,
          costSource: "catalog-price",
          keepZeroCost: true,
        }),
      );
    }
    clearRouteStalls();
  });

  it("a 503 before any output fails the request over to the next route and holds the route for its requester", async () => {
    clearRouteStalls();
    const reporter = createEndpointLogger(false, defaultLocale);
    spyOn(reporter, "error").mockImplementation(() => undefined);
    const fetchFixture = mock(() =>
      Promise.resolve(
        new Response(JSON.stringify({ status: 503, message: "down" }), {
          status: 503,
          statusText: "Service Unavailable",
          headers: { "content-type": "application/json" },
        }),
      ),
    );
    const primary = createAimlApi(
      reporter,
      Object.assign(fetchFixture, { preconnect: fetch.preconnect }),
    ).chat("google/gemini-2.5-pro");
    let nextCalls = 0;
    const next: LanguageModelV4 = {
      specificationVersion: "v4",
      provider: "next",
      modelId: "next",
      supportedUrls: {},
      doGenerate: (): Promise<never> =>
        Promise.reject(new Error("doGenerate is not used here")),
      doStream: (): Promise<LanguageModelV4StreamResult> => {
        nextCalls += 1;
        return Promise.resolve({
          stream: new ReadableStream({
            start(controller): void {
              controller.enqueue({ type: "text-delta", id: "n", delta: "ok" });
              controller.enqueue({
                type: "finish",
                finishReason: { unified: "stop", raw: "stop" },
                usage: {
                  inputTokens: {
                    total: 1,
                    noCache: 1,
                    cacheRead: undefined,
                    cacheWrite: undefined,
                  },
                  outputTokens: { total: 1, text: 1, reasoning: undefined },
                },
              });
              controller.close();
            },
          }),
        });
      },
    };
    const kinds: string[] = [];
    const recovered: boolean[] = [];
    const wrapped = withContentRefusalFailover(
      primary,
      (kind) => {
        kinds.push(kind);
        return Promise.resolve({ model: next, onFailover: (): void => {} });
      },
      (outcome) => {
        recovered.push(outcome.recovered);
      },
      classifyAimlApiRouteRefusal,
    );
    const options: LanguageModelV4CallOptions = {
      prompt: [{ role: "user", content: [{ type: "text", text: "hi" }] }],
    };
    const { stream } = await wrapped.doStream(options);
    expect(await Array.fromAsync(stream)).toEqual([
      { type: "text-delta", id: "n", delta: "ok" },
      expect.objectContaining({ type: "finish" }),
    ]);
    expect(kinds).toEqual(["provider-unreachable"]);
    expect(recovered).toEqual([true]);
    expect(nextCalls).toBe(1);
    // A 5xx may be one request's: no requester bound = held route-wide.
    expect(
      isRouteStalled({
        apiProvider: ApiProvider.AIMLAPI,
        providerModel: "google/gemini-2.5-pro",
      }),
    ).toBe(true);
    clearRouteStalls();
  });

  it("a 429 holds the route for new turns", async () => {
    clearRouteStalls();
    const reporter = createEndpointLogger(false, defaultLocale);
    spyOn(reporter, "error").mockImplementation(() => undefined);
    const fetchFixture = mock(() =>
      Promise.resolve(
        new Response("{}", {
          status: 429,
          headers: { "content-type": "application/json", "retry-after": "30" },
        }),
      ),
    );
    await expect(
      generateText({
        model: createAimlApi(
          reporter,
          Object.assign(fetchFixture, { preconnect: fetch.preconnect }),
        ).chat("openai/gpt-5.2-pro"),
        prompt: "Offline fixture",
        maxRetries: 0,
      }),
    ).rejects.toMatchObject({ statusCode: 429 });
    expect(
      isRouteStalled({
        apiProvider: ApiProvider.AIMLAPI,
        providerModel: "openai/gpt-5.2-pro",
      }),
    ).toBe(true);
    clearRouteStalls();
  });

  it("logs the raw error shape on its first occurrence only, without message text", async () => {
    clearRouteStalls();
    const reporter = createEndpointLogger(false, defaultLocale);
    const error = spyOn(reporter, "error").mockImplementation(() => undefined);
    const body = JSON.stringify({
      status: 504,
      message: "Gateway timeout for the user prompt",
      error: {
        name: "UpstreamTimeoutException",
        type: "upstream_error",
        code: "gateway_timeout_fixture",
        message: "Gateway timeout for the user prompt",
      },
    });
    const fetchFixture = mock(() =>
      Promise.resolve(
        new Response(body, {
          status: 504,
          headers: {
            "content-type": "application/json",
            "x-request-id": "aiml-shape-fixture",
          },
        }),
      ),
    );
    const provider = createAimlApi(
      reporter,
      Object.assign(fetchFixture, { preconnect: fetch.preconnect }),
    );
    for (let attempt = 0; attempt < 2; attempt += 1) {
      await expect(
        generateText({
          model: provider.chat("google/gemini-2.5-flash"),
          prompt: "Offline fixture",
          maxRetries: 0,
        }),
      ).rejects.toMatchObject({ statusCode: 504 });
    }
    const apiErrors = error.mock.calls.filter(
      ([message]) => message === "[AI/ML API] API Error",
    );
    expect(apiErrors).toHaveLength(2);
    const [first, second] = apiErrors.map(([, metadata]) => metadata);
    expect(first).toMatchObject({
      status: 504,
      errorShape: {
        status: 504,
        contentType: "application/json",
        requestId: "aiml-shape-fixture",
        isHtmlPage: false,
        topLevelKeys: ["error", "message", "status"],
        errorKeys: ["code", "message", "name", "type"],
        errorName: "UpstreamTimeoutException",
        errorType: "upstream_error",
        errorCode: "gateway_timeout_fixture",
      },
    });
    // The shape carries structure only, never the provider's message text.
    expect(
      JSON.stringify(httpErrorShape(504, new Headers(), body, false)),
    ).not.toContain("user prompt");
    expect(second).not.toHaveProperty("errorShape");
    clearRouteStalls();
  });

  it("a network failure is an ERROR with its shape and holds the route", async () => {
    clearRouteStalls();
    const reporter = createEndpointLogger(false, defaultLocale);
    const error = spyOn(reporter, "error").mockImplementation(() => undefined);
    const fetchFixture = mock(() =>
      Promise.reject(
        new TypeError("fetch failed", {
          cause: { code: "ECONNRESET_FIXTURE" },
        }),
      ),
    );
    await expect(
      generateText({
        model: createAimlApi(
          reporter,
          Object.assign(fetchFixture, { preconnect: fetch.preconnect }),
        ).chat("google/gemini-3.1-flash-lite-preview"),
        prompt: "Offline fixture",
        maxRetries: 0,
      }),
    ).rejects.toBeDefined();
    expect(error).toHaveBeenCalledWith(
      "[AI/ML API] Network error",
      expect.objectContaining({
        model: "google/gemini-3.1-flash-lite-preview",
        errorShape: expect.objectContaining({
          errorType: "network",
          errorCode: "ECONNRESET_FIXTURE",
        }),
      }),
    );
    expect(
      isRouteStalled({
        apiProvider: ApiProvider.AIMLAPI,
        providerModel: "google/gemini-3.1-flash-lite-preview",
      }),
    ).toBe(true);
    clearRouteStalls();
  });
});

// Prod 2026-12-15: rejected AI/ML API requests (re-sent or failed over) left
// no absorbed row, so the drain reconcile could not see them.
describe("AI/ML API rejected requests are absorbed provider cost", () => {
  it.each([
    {
      name: "with a reported charge",
      body: {
        error: { message: "Upstream failed", type: "server_error" },
        meta: { usage: { credits_used: 3, usd_spent: 0.0000015 } },
      },
      costUsd: 0.0000015,
      costSource: "provider-reported",
    },
    {
      name: "without a receipt (0 USD by the usage price rule)",
      body: { error: { message: "Bad request", type: "invalid_request" } },
      costUsd: 0,
      costSource: "catalog-price",
    },
  ])("records one row $name", async ({ body, costUsd, costSource }) => {
    clearRouteStalls();
    const absorbed = mock(() => Promise.resolve());
    const fetchFixture = mock(() =>
      Promise.resolve(
        Response.json(body, {
          status: costUsd > 0 ? 503 : 400,
          headers: { "x-request-id": "aiml-rejected" },
        }),
      ),
    );
    const provider = createAimlApi(
      logger,
      Object.assign(fetchFixture, { preconnect: fetch.preconnect }),
      absorbed,
      ChatModelId.GPT_6_1_TERRA,
    );
    const result = streamText({
      model: provider.chat("openai/gpt-6.1-terra"),
      prompt: "fixture",
      maxRetries: 0,
      onError: () => undefined,
    });
    await result.consumeStream();
    expect(absorbed).toHaveBeenCalledTimes(1);
    expect(absorbed).toHaveBeenCalledWith(
      expect.objectContaining({
        apiProvider: ApiProvider.AIMLAPI,
        modelId: ChatModelId.GPT_6_1_TERRA,
        providerModel: "openai/gpt-6.1-terra",
        providerJobId: "aiml-rejected",
        httpStatus: costUsd > 0 ? 503 : 400,
        costUsd,
        costSource,
        keepZeroCost: true,
      }),
    );
    clearRouteStalls();
  });

  it("records nothing for our own balance refusal (402)", async () => {
    const absorbed = mock(() => Promise.resolve());
    const fetchFixture = mock(() =>
      Promise.resolve(
        Response.json(
          { error: { message: "Insufficient balance" } },
          { status: 402 },
        ),
      ),
    );
    const provider = createAimlApi(
      logger,
      Object.assign(fetchFixture, { preconnect: fetch.preconnect }),
      absorbed,
    );
    const result = streamText({
      model: provider.chat("openai/gpt-6.1-terra"),
      prompt: "fixture",
      maxRetries: 0,
      onError: () => undefined,
    });
    await result.consumeStream();
    expect(absorbed).not.toHaveBeenCalled();
  });
});

describe("AI/ML API Gemini thought signatures", () => {
  const toolCallChunk = (signature: string | null): object => ({
    ...chunk,
    choices: [
      {
        index: 0,
        delta: {
          tool_calls: [
            {
              index: 0,
              id: "call_1",
              type: "function",
              function: { name: "lookup", arguments: '{"q":"x"}' },
              ...(signature
                ? {
                    extra_content: { google: { thought_signature: signature } },
                  }
                : {}),
            },
          ],
        },
        finish_reason: "tool_calls",
      },
    ],
  });
  const textChunk = {
    ...chunk,
    choices: [{ index: 0, delta: { content: "done" }, finish_reason: "stop" }],
  };
  const lookup = tool({
    inputSchema: jsonSchema({
      type: "object",
      properties: { q: { type: "string" } },
    }),
    execute: () => Promise.resolve("ok"),
  });

  async function twoSteps(signature: string | null): Promise<string[]> {
    const bodies: string[] = [];
    const fetchFixture = mock(
      (_input: RequestInfo | URL, init?: RequestInit) => {
        bodies.push(typeof init?.body === "string" ? init.body : "");
        return Promise.resolve(
          sse([bodies.length === 1 ? toolCallChunk(signature) : textChunk]),
        );
      },
    );
    const provider = createAimlApi(
      logger,
      Object.assign(fetchFixture, { preconnect: fetch.preconnect }),
    );
    const result = streamText({
      model: provider.chat("google/gemini-4-neon"),
      prompt: "look it up",
      maxRetries: 0,
      tools: { lookup },
      stopWhen: ({ steps }) => steps.length >= 2,
    });
    expect(await result.text).toBe("done");
    return bodies;
  }

  function replayedSignature(body: string): string | undefined {
    const sent = JSON.parse(body);
    const assistant = sent.messages.find(
      (message: { role: string }) => message.role === "assistant",
    );
    return assistant.tool_calls[0].extra_content?.google?.thought_signature;
  }

  it("replays the signature the route streamed on the next step", async () => {
    const bodies = await twoSteps("sig-from-gemini");
    expect(bodies).toHaveLength(2);
    expect(replayedSignature(bodies[1])).toBe("sig-from-gemini");
  });

  it("sends Google's skip sentinel for a replayed call without a signature (prod 12-19 BBdVoQ)", async () => {
    const bodies = await twoSteps(null);
    expect(replayedSignature(bodies[1])).toBe(
      "skip_thought_signature_validator",
    );
  });

  it("leaves non-Gemini requests untouched", async () => {
    let sentBody = "";
    const fetchFixture = mock(
      (_input: RequestInfo | URL, init?: RequestInit) => {
        sentBody = typeof init?.body === "string" ? init.body : "";
        return Promise.resolve(sse([textChunk]));
      },
    );
    const provider = createAimlApi(
      logger,
      Object.assign(fetchFixture, { preconnect: fetch.preconnect }),
    );
    await provider
      .chatCompletionRequest(
        "openai/gpt-x",
        JSON.stringify({
          model: "openai/gpt-x",
          messages: [
            {
              role: "assistant",
              content: null,
              tool_calls: [
                {
                  id: "c",
                  type: "function",
                  function: { name: "lookup", arguments: "{}" },
                },
              ],
            },
          ],
        }),
        null,
      )
      .then((response) => response.text());
    expect(JSON.parse(sentBody).messages[0].tool_calls[0].extra_content).toBe(
      undefined,
    );
  });

  it("injects per-user safetyIdentifier as `user` and shapes bursts with 429 + Retry-After", async () => {
    aimlapiGuard.resetForTests();
    const sentBodies: string[] = [];
    const fetchFixture = mock(
      (_input: RequestInfo | URL, init?: RequestInit) => {
        sentBodies.push(typeof init?.body === "string" ? init.body : "");
        return Promise.resolve(sse([textChunk]));
      },
    );
    const safetyId = "b".repeat(64);
    const provider = createAimlApi(
      logger,
      Object.assign(fetchFixture, { preconnect: fetch.preconnect }),
      undefined,
      "gpt-6.1-terra",
      safetyId,
    );

    const first = await provider.chatCompletionRequest(
      "openai/gpt-6.1-terra",
      JSON.stringify({ model: "openai/gpt-6.1-terra", messages: [] }),
      null,
    );
    expect(first.status).toBe(200);
    expect(JSON.parse(sentBodies[0] ?? "{}").user).toBe(safetyId);

    // Exhaust the remaining 19 chat burst slots in the 60s window.
    for (let i = 1; i < 20; i++) {
      const res = await provider.chatCompletionRequest(
        "openai/gpt-6.1-terra",
        JSON.stringify({ model: "openai/gpt-6.1-terra", messages: [] }),
        null,
      );
      expect(res.status).toBe(200);
    }

    // The 21st request in 60s is shaped locally with 429 + Retry-After, no upstream call.
    const callsBefore = fetchFixture.mock.calls.length;
    const limited = await provider.chatCompletionRequest(
      "openai/gpt-6.1-terra",
      JSON.stringify({ model: "openai/gpt-6.1-terra", messages: [] }),
      null,
    );
    expect(limited.status).toBe(429);
    expect(Number(limited.headers.get("retry-after"))).toBeGreaterThan(0);
    expect(fetchFixture.mock.calls.length).toBe(callsBefore);
    aimlapiGuard.resetForTests();
  });

  it("classifies 400 content_policy_violation as content-policy for route failover", () => {
    const err = new APICallError({
      message: "Content policy violation",
      url: "https://api.aimlapi.com/v1/chat/completions",
      requestBodyValues: {},
      statusCode: 400,
      responseBody: JSON.stringify({
        error: {
          code: "content_policy_violation",
          message: "Rejected by safety system",
        },
      }),
    });
    expect(classifyAimlApiRouteRefusal(err)).toBe("content-policy");
  });

  it("records strict-family chat policy refusals and short-circuits subsequent strict-family chat calls without affecting non-strict models", async () => {
    aimlapiGuard.resetForTests();
    const refusalChunk = {
      ...chunk,
      choices: [
        {
          index: 0,
          delta: { refusal: "I cannot assist with that request." },
          finish_reason: "stop",
        },
      ],
    };
    let callCount = 0;
    const fetchFixture = mock(
      (_input: RequestInfo | URL, init?: RequestInit) => {
        callCount += 1;
        const bodyStr = typeof init?.body === "string" ? init.body : "{}";
        if (bodyStr.includes('"anthropic/claude-opus-5"')) {
          return Promise.resolve(sse([textChunk]));
        }
        if (callCount <= 2) {
          return Promise.resolve(
            Response.json(
              {
                error: {
                  code: "content_policy_violation",
                  message: "Your request was rejected by our safety system.",
                },
              },
              { status: 400 },
            ),
          );
        }
        return Promise.resolve(sse([refusalChunk]));
      },
    );
    const safetyId = "c".repeat(64);
    const provider = createAimlApi(
      logger,
      Object.assign(fetchFixture, { preconnect: fetch.preconnect }),
      undefined,
      "gpt-6.1-terra",
      safetyId,
    );

    // 2 HTTP 400 policy refusals + 1 streamed refusal field = 3 hits -> cooldown
    const r1 = await provider.chatCompletionRequest(
      "openai/gpt-6.1-terra",
      JSON.stringify({ model: "openai/gpt-6.1-terra", messages: [] }),
      null,
    );
    expect(r1.status).toBe(400);
    const r2 = await provider.chatCompletionRequest(
      "openai/gpt-6.1-terra",
      JSON.stringify({ model: "openai/gpt-6.1-terra", messages: [] }),
      null,
    );
    expect(r2.status).toBe(400);
    const r3 = await provider.chatCompletionRequest(
      "openai/gpt-6.1-terra",
      JSON.stringify({ model: "openai/gpt-6.1-terra", messages: [] }),
      null,
    );
    await r3.text();
    // Allow async fire-and-forget recordPolicyRefusal from onRefusal to settle.
    await new Promise((resolve) => {
      setTimeout(resolve, 10);
    });

    const callsBeforeCooldown = fetchFixture.mock.calls.length;
    expect(callsBeforeCooldown).toBe(3);

    // 4th strict-family call (even to google/*) short-circuits with 400 content_policy_violation, no upstream call.
    const cooledDown = await provider.chatCompletionRequest(
      "google/gemini-4-neon",
      JSON.stringify({ model: "google/gemini-4-neon", messages: [] }),
      null,
    );
    expect(cooledDown.status).toBe(400);
    const cooledBody = await cooledDown.text();
    expect(cooledBody).toContain("content_policy_violation");
    expect(fetchFixture.mock.calls.length).toBe(callsBeforeCooldown);

    // Non-strict family (anthropic/*) still passes through unaffected.
    const nonStrict = await provider.chatCompletionRequest(
      "anthropic/claude-opus-5",
      JSON.stringify({ model: "anthropic/claude-opus-5", messages: [] }),
      null,
    );
    expect(nonStrict.status).toBe(200);
    expect(fetchFixture.mock.calls.length).toBe(callsBeforeCooldown + 1);
    aimlapiGuard.resetForTests();
  });
});
