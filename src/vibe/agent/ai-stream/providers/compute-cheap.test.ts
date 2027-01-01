/**
 * compute.cheap chat provider: the DeepSeek V4.1 Flash Uncensored route it
 * leads for text, the image routes that take image requests instead, and the
 * failover of a refused request (402 balance, 401/403 key, 429, 5xx) with an
 * ERROR row naming the provider. Offline fixtures only, no network.
 */

import { APICallError } from "@ai-sdk/provider";
import type {
  LanguageModelV4,
  LanguageModelV4CallOptions,
  LanguageModelV4StreamResult,
} from "@ai-sdk/provider";
import { describe, expect, it, mock, spyOn } from "bun:test";
import { streamText } from "ai";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import type { AgentEnvAvailability } from "../../availability/env-availability";
import { ApiProvider } from "../../models/models";
import {
  ChatModelId,
  getChatModelById,
  getChatModelForUser,
  getChatModelInputs,
  getChatModelInputsForUser,
  routeLacksImageInput,
} from "../models";
import { logRouteRefusalOutcome } from "../repository/model-choice/route-refusal-failover";
import {
  classifyComputeCheapRouteRefusal,
  COMPUTE_CHEAP_BASE_URL,
  computeCheapUnavailableKind,
  createComputeCheap,
} from "./compute-cheap";
import { withContentRefusalFailover } from "./routing/content-refusal-failover";
import {
  activeProviderAccountHold,
  clearRouteStalls,
  isRouteStalled,
} from "./routing/route-stall-breaker";

const MODEL = ChatModelId.DEEPSEEK_V4_1_FLASH_1214_UNCENSORED;

const user: JwtPayloadType = {
  isPublic: false,
  id: "00000000-0000-4000-8000-000000000002",
  leadId: "00000000-0000-4000-8000-000000000003",
  roles: [UserPermissionRole.CUSTOMER],
};

const availability: AgentEnvAvailability = {
  openRouter: true,
  claudeCode: false,
  voice: false,
  braveSearch: false,
  mojeekSearch: false,
  yepSearch: false,
  kagiSearch: false,
  anySearch: false,
  uncensoredAI: true,
  freedomGPT: false,
  gabAI: false,
  veniceAI: true,
  nanoGPT: true,
  openUncensored: true,
  computeCheap: true,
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

function apiCallError(status: number | undefined, body = "{}"): APICallError {
  return new APICallError({
    message: "upstream error",
    url: `${COMPUTE_CHEAP_BASE_URL}/chat/completions`,
    requestBodyValues: {},
    statusCode: status,
    responseBody: body,
  });
}

/** A next route that answers "ok". */
function nextRoute(): { model: LanguageModelV4; calls: () => number } {
  let calls = 0;
  return {
    calls: () => calls,
    model: {
      specificationVersion: "v4",
      provider: "next",
      modelId: "next",
      supportedUrls: {},
      doGenerate: (): Promise<never> =>
        Promise.reject(new Error("doGenerate is not used here")),
      doStream: (): Promise<LanguageModelV4StreamResult> => {
        calls += 1;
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
    },
  };
}

describe("compute.cheap route selection", () => {
  it("leads text requests for DeepSeek V4.1 Flash Uncensored at its list price", () => {
    const route = getChatModelForUser(MODEL, user, availability);
    expect(route.apiProvider).toBe(ApiProvider.COMPUTE_CHEAP);
    expect(route.providerModel).toBe("deepseek-v4.1-flash-1214-uncensored");
    expect(route.inputs).toEqual(["text"]);
    expect(route).toMatchObject({
      inputTokenCost: 0.0938,
      outputTokenCost: 0.375,
      cacheReadTokenCost: 0.003,
    });
  });

  it("image requests skip it for the same model's image route", () => {
    const route = getChatModelForUser(
      MODEL,
      user,
      availability,
      routeLacksImageInput,
    );
    expect(route.id).toBe(MODEL);
    expect(route.apiProvider).not.toBe(ApiProvider.COMPUTE_CHEAP);
    expect(route.inputs).toContain("image");
  });

  it("the model still takes images: the catalog entry and the composer read every route", () => {
    expect(getChatModelById(MODEL).inputs).toContain("image");
    const textRoute = getChatModelForUser(MODEL, user, availability);
    expect(getChatModelInputs(textRoute)).toContain("image");
    expect(
      getChatModelInputsForUser(textRoute, user, availability),
    ).toContain("image");
  });

  it("is absent without its key", () => {
    const route = getChatModelForUser(MODEL, user, {
      ...availability,
      computeCheap: false,
    });
    expect(route.apiProvider).not.toBe(ApiProvider.COMPUTE_CHEAP);
  });
});

describe("compute.cheap unavailability by status", () => {
  it("classifies balance, key, rate-limit and outage answers; never a bad request or an abort", () => {
    expect(computeCheapUnavailableKind(402)).toBe("insufficient-balance");
    expect(
      computeCheapUnavailableKind(
        403,
        '{"error":{"message":"Insufficient balance"}}',
      ),
    ).toBe("insufficient-balance");
    expect(
      computeCheapUnavailableKind(
        401,
        '{"error":{"code":"invalid_api_key","message":"Invalid API key"}}',
      ),
    ).toBe("key-refused");
    expect(computeCheapUnavailableKind(403, "forbidden")).toBe("key-refused");
    expect(computeCheapUnavailableKind(429)).toBe("upstream-overloaded");
    expect(computeCheapUnavailableKind(502)).toBe("provider-unreachable");
    expect(computeCheapUnavailableKind(400)).toBe(null);

    expect(classifyComputeCheapRouteRefusal(apiCallError(402))).toBe(
      "insufficient-balance",
    );
    expect(classifyComputeCheapRouteRefusal(apiCallError(403))).toBe(
      "provider-unreachable",
    );
    expect(classifyComputeCheapRouteRefusal(apiCallError(503))).toBe(
      "provider-unreachable",
    );
    expect(
      classifyComputeCheapRouteRefusal(new TypeError("fetch failed")),
    ).toBe("provider-unreachable");
    expect(classifyComputeCheapRouteRefusal(apiCallError(400))).toBe(null);
    const abort = new DOMException("The operation was aborted.", "AbortError");
    expect(classifyComputeCheapRouteRefusal(abort)).toBe(null);
  });

  it("sends a named User-Agent, native tools and the usage request", async () => {
    let headers = new Headers();
    let body = "";
    const fetchFixture = mock(
      (input: RequestInfo | URL, init?: RequestInit) => {
        expect(String(input)).toBe(`${COMPUTE_CHEAP_BASE_URL}/chat/completions`);
        headers = new Headers(init?.headers);
        body = typeof init?.body === "string" ? init.body : "";
        return Promise.resolve(
          new Response(
            `data: ${JSON.stringify({
              id: "cc",
              object: "chat.completion.chunk",
              created: 1,
              model: "deepseek-v4.1-flash-1214-uncensored",
              choices: [
                { index: 0, delta: { content: "Hi" }, finish_reason: "stop" },
              ],
              usage: {
                prompt_tokens: 10,
                completion_tokens: 1,
                total_tokens: 11,
                prompt_tokens_details: { cached_tokens: 4 },
              },
            })}\n\ndata: [DONE]\n\n`,
            { headers: { "content-type": "text/event-stream" } },
          ),
        );
      },
    );
    const result = streamText({
      model: createComputeCheap(
        createEndpointLogger(false, defaultLocale),
        Object.assign(fetchFixture, { preconnect: fetch.preconnect }),
      ).chat("deepseek-v4.1-flash-1214-uncensored"),
      prompt: "fixture",
      maxRetries: 0,
    });
    expect(await result.text).toBe("Hi");
    const usage = await result.usage;
    expect(usage.inputTokens).toBe(10);
    expect(usage.inputTokenDetails.cacheReadTokens).toBe(4);
    expect(headers.get("user-agent")).toMatch(/^next-vibe\//);
    expect(headers.get("authorization")).toMatch(/^Bearer /);
    expect(JSON.parse(body)).toMatchObject({
      model: "deepseek-v4.1-flash-1214-uncensored",
      stream: true,
      stream_options: { include_usage: true },
    });
  });

  it("a 402 fails the request over to the next route, holds the provider and logs an ERROR naming it", async () => {
    clearRouteStalls();
    const reporter = createEndpointLogger(false, defaultLocale);
    const errors = spyOn(reporter, "error").mockImplementation(() => undefined);
    const fetchFixture = mock(() =>
      Promise.resolve(
        Response.json(
          {
            error: {
              code: "insufficient_balance",
              message: "Insufficient balance",
              type: "billing_error",
            },
          },
          { status: 402, statusText: "Payment Required" },
        ),
      ),
    );
    const refused = getChatModelForUser(MODEL, user, availability);
    const imageRoute = getChatModelForUser(
      MODEL,
      user,
      availability,
      (option) => option.apiProvider === ApiProvider.COMPUTE_CHEAP,
    );
    const primary = createComputeCheap(
      reporter,
      Object.assign(fetchFixture, { preconnect: fetch.preconnect }),
    ).chat(refused.providerModel);
    const next = nextRoute();
    const kinds: string[] = [];
    const wrapped = withContentRefusalFailover(
      primary,
      (kind) => {
        kinds.push(kind);
        return Promise.resolve({ model: next.model, onFailover: (): void => {} });
      },
      (outcome) =>
        logRouteRefusalOutcome(
          refused,
          outcome,
          { logger: reporter, threadId: null, source: "chat" },
          imageRoute,
        ),
      classifyComputeCheapRouteRefusal,
    );
    const options: LanguageModelV4CallOptions = {
      prompt: [{ role: "user", content: [{ type: "text", text: "hi" }] }],
    };
    const { stream } = await wrapped.doStream(options);
    expect(await Array.fromAsync(stream)).toEqual([
      { type: "text-delta", id: "n", delta: "ok" },
      expect.objectContaining({ type: "finish" }),
    ]);
    expect(kinds).toEqual(["insufficient-balance"]);
    expect(next.calls()).toBe(1);

    // Provider's own ERROR row, then the failover outcome row (recovered).
    expect(errors).toHaveBeenCalledWith(
      "[compute.cheap] API Error",
      expect.objectContaining({
        apiProvider: ApiProvider.COMPUTE_CHEAP,
        status: 402,
        kind: "insufficient-balance",
      }),
    );
    expect(errors).toHaveBeenCalledWith(
      "[Route failover] Provider account balance too low",
      expect.objectContaining({
        apiProvider: ApiProvider.COMPUTE_CHEAP,
        recovered: true,
      }),
    );
    // New turns skip every compute.cheap route until the re-probe.
    expect(activeProviderAccountHold(ApiProvider.COMPUTE_CHEAP)).toMatchObject(
      { reason: "insufficient-balance" },
    );
    expect(isRouteStalled(refused)).toBe(true);
    expect(
      getChatModelForUser(MODEL, user, availability, (option) =>
        isRouteStalled(option),
      ).apiProvider,
    ).not.toBe(ApiProvider.COMPUTE_CHEAP);
    clearRouteStalls();
  });

  it("a refused key holds the route for everyone", async () => {
    clearRouteStalls();
    const reporter = createEndpointLogger(false, defaultLocale);
    spyOn(reporter, "error").mockImplementation(() => undefined);
    const fetchFixture = mock(() =>
      Promise.resolve(
        Response.json(
          {
            error: {
              code: "invalid_api_key",
              message: "Invalid API key",
              type: "authentication_error",
            },
          },
          { status: 401 },
        ),
      ),
    );
    const result = streamText({
      model: createComputeCheap(
        reporter,
        Object.assign(fetchFixture, { preconnect: fetch.preconnect }),
      ).chat("deepseek-v4.1-flash-1214-uncensored"),
      prompt: "fixture",
      maxRetries: 0,
      onError: () => undefined,
    });
    await result.consumeStream();
    expect(activeProviderAccountHold(ApiProvider.COMPUTE_CHEAP)).toBe(
      undefined,
    );
    expect(
      isRouteStalled({
        apiProvider: ApiProvider.COMPUTE_CHEAP,
        providerModel: "deepseek-v4.1-flash-1214-uncensored",
      }),
    ).toBe(true);
    clearRouteStalls();
  });
});
