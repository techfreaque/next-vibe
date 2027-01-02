/**
 * Prod 2026-12-12 01:58 UTC: NanoGPT answered every Claude request of our
 * account with 403 `account_temporarily_restricted` ("Access to Claude
 * (Anthropic) is temporarily restricted ... Current restriction ends at
 * <time> UTC. Other model families are not affected"). Compaction with a
 * Claude model stopped the user's stream and no request failed over.
 *
 * Covered here: classification of that answer, the family hold (other
 * families and providers keep serving, held requests never reach the
 * provider), the chat-turn failover to the model's next route, and the
 * compaction failover with and without another route.
 */

import { APICallError, generateText, streamText, tool } from "ai";
import {
  afterAll,
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  mock,
  spyOn,
} from "bun:test";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import { success } from "next-vibe/core/route/response.schema";
import type { WidgetData } from "next-vibe/core/utils/json";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { z } from "zod";

import { scopedTranslation as creditsScopedTranslation } from "@/credits/i18n";
import { CreditRepository } from "@/credits/repository";

import type { AgentEnvAvailability } from "../../../availability/env-availability";
import * as envAvailabilityModule from "../../../availability/env-availability";
import { ApiProvider } from "../../../models/models";
import {
  ChatModelId,
  type ChatModelOption,
  chatModelOptionsPool,
  getChatModelById,
} from "../../models";
import {
  classifyRouteRefusal,
  parseModelFamilyRestriction,
} from "../../providers/routing/content-refusal-failover";
import { createGabAI } from "../../providers/gab-ai/gab-ai";
import {
  createNanoGPT,
  NANO_GPT_TERRA_MULTIMODAL_TOOL_MAX_TOKENS,
} from "../../providers/nano-gpt/nano-gpt";
import { attemptReplacedMarkerSchema } from "../../providers/openrouter/replacement-attempts";
import {
  activeProviderFamilyHold,
  clearRouteStalls,
  formatFamilyHoldEnd,
  isRouteStalled,
  recordProviderFamilyHold,
} from "../../providers/routing/route-stall-breaker";
import {
  isProviderRequestFailureLogged,
  PROVIDER_FAILURE_LOGGED_HEADER,
  PROVIDER_FAILURE_PENDING_HEADER,
  registerPendingProviderReceipt,
  settlePendingProviderReceipt,
} from "../../providers/wire/provider-failure-receipt";
import { createVeniceAI } from "../../providers/venice-ai";
import { scopedTranslation as aiStreamScopedTranslation } from "../../stream/i18n";
import { runCompactingLLM } from "../compacting/core";
import { ProviderFactory } from "./infra";
import {
  activeFamilyHoldForModel,
  isLoggedUncensoredRouteFilter,
  logRouteRefusalOutcome,
  modelFamilyPausedMessage,
  nextRouteAfter,
  nextWiderContextRoute,
  resolveRouteRefusalFailover,
  withRouteRefusalFailover,
} from "./route-refusal-failover";
import { ToolExecutionContextImpl } from "../run-state/stream";

const endsAt = new Date(
  Math.floor((Date.now() + 22 * 3_600_000) / 60_000) * 60_000,
);
const endStamp = endsAt.toISOString().slice(0, 16).replace("T", " ");
const restrictionBody = JSON.stringify({
  error: {
    message: `Access to Claude (Anthropic) is temporarily restricted for this account because of content policy violations. Current restriction ends at ${endStamp} UTC. Other model families are not affected by this restriction. Choose a model outside the affected family in the model picker, or change the model ID in your API request. For help or an appeal, visit https://nano-gpt.com/support and include error reference: account_temporarily_restricted.`,
    type: "permission_error",
    code: "account_temporarily_restricted",
  },
});

function restricted(): Response {
  return new Response(restrictionBody, {
    status: 403,
    statusText: "Forbidden",
    headers: { "content-type": "application/json", "retry-after": "76300" },
  });
}

function chunk(body: WidgetData): string {
  return `data: ${JSON.stringify(body)}\n\n`;
}

function sseCompletion(text: string): Response {
  const base = {
    id: "fixture",
    object: "chat.completion.chunk",
    created: 1,
    model: "fixture",
  };
  return new Response(
    `${
      chunk({
        ...base,
        choices: [
          {
            index: 0,
            delta: { role: "assistant", content: text },
            finish_reason: null,
          },
        ],
      }) +
      chunk({
        ...base,
        choices: [{ index: 0, delta: {}, finish_reason: "stop" }],
        usage: { prompt_tokens: 40, completion_tokens: 4, total_tokens: 44 },
      })
    }data: [DONE]\n\n`,
    { status: 200, headers: { "content-type": "text/event-stream" } },
  );
}

const overloaded = (): Response =>
  new Response(
    JSON.stringify({
      error: {
        code: "model_overloaded",
        message:
          "Model is temporarily overloaded. Please try again after 60 seconds.",
      },
    }),
    {
      status: 429,
      headers: {
        "content-type": "application/json",
        "retry-after": "60",
      },
    },
  );

const rejected = (code: string, receipt: string): Response =>
  Response.json(
    { error: { code, message: "Model is temporarily overloaded." } },
    { status: 429, headers: { "x-request-id": receipt } },
  );

function fetchOf(answer: () => Response): ReturnType<
  typeof mock<() => Promise<Response>>
> & {
  preconnect: typeof fetch.preconnect;
} {
  return Object.assign(
    mock(async () => answer()),
    { preconnect: fetch.preconnect },
  );
}

function route(
  apiProvider: ApiProvider,
): (typeof chatModelOptionsPool)[number] {
  const option = chatModelOptionsPool.find(
    (candidate) =>
      candidate.id === ChatModelId.CLAUDE_SONNET_5_5 &&
      candidate.apiProvider === apiProvider,
  );
  if (!option) {
    expect.unreachable(`Claude Sonnet 5.5 ${apiProvider} route is required`);
  }
  return option;
}

const user = {
  isPublic: true as const,
  leadId: crypto.randomUUID(),
  roles: [UserPermissionRole.PUBLIC],
};

const availability = spyOn(envAvailabilityModule, "getEnvAvailability");
/** Gab plan routes on: Claude Sonnet 5.5 = NanoGPT, then Gab. */
const withGab: AgentEnvAvailability = {
  openRouter: false,
  claudeCode: false,
  voice: false,
  braveSearch: false,
  mojeekSearch: false,
  yepSearch: false,
  kagiSearch: false,
  anySearch: false,
  uncensoredAI: false,
  freedomGPT: false,
  gabAI: true,
  gabPlanRoutes: true,
  veniceAI: false,
  nanoGPT: true,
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
/** Only NanoGPT carries Claude Sonnet 5.5. */
const nanoOnly: AgentEnvAvailability = {
  ...withGab,
  gabAI: false,
  gabPlanRoutes: false,
};

const reserveHold = spyOn(CreditRepository, "reserveModelRequest");
const releaseHolds = spyOn(CreditRepository, "releaseCreditHolds");
const providerFactory = spyOn(ProviderFactory, "getProviderForModel");

beforeEach(() => {
  clearRouteStalls();
  availability.mockResolvedValue(withGab);
  reserveHold.mockImplementation(async (params) =>
    success({
      holdId: "compaction-hold-fixture",
      granted: params.desired,
      available: params.desired,
      spendable: params.desired,
      reserved: 0,
    }),
  );
  releaseHolds.mockResolvedValue(undefined);
});
afterEach(() => {
  providerFactory.mockReset();
  clearRouteStalls();
});
afterAll(() => {
  availability.mockRestore();
  reserveHold.mockRestore();
  releaseHolds.mockRestore();
  providerFactory.mockRestore();
});

it("keeps an unconfigured catalog default out of recovery", async () => {
  availability.mockResolvedValue({
    ...nanoOnly,
    nanoGPT: false,
  });
  const failed = route(ApiProvider.GAB_AI);
  expect(await nextRouteAfter(failed, user, null)).toBeUndefined();
  expect(await nextWiderContextRoute(failed, 100, user, null)).toBeUndefined();
});

it("keeps native video off a same-model route which only accepts text and images", async () => {
  availability.mockResolvedValue(nanoOnly);
  const failed = chatModelOptionsPool.find(
    (option) =>
      option.id === ChatModelId.GEMINI_3_5_FLASH_LITE &&
      option.apiProvider === ApiProvider.AIMLAPI,
  );
  if (!failed) {
    return expect.unreachable("AI/ML API Gemini route is required");
  }
  const context = {
    user,
    logger: createEndpointLogger(false, "en-US"),
    toolExecutionContext: rootlessToolExecutionContext(),
    threadId: null,
    source: "chat" as const,
  };
  expect(await nextRouteAfter(failed, user, null)).toMatchObject({
    apiProvider: ApiProvider.NANO_GPT,
    id: failed.id,
  });
  expect(
    await resolveRouteRefusalFailover(
      failed,
      "provider-unreachable",
      context,
      () => undefined,
      new TypeError("fetch failed"),
      {
        prompt: [{
          role: "user",
          content: [{
            type: "file",
            data: { type: "data", data: new Uint8Array([0]) },
            mediaType: "video/mp4",
          }],
        }],
      },
    ),
  ).toBeUndefined();
  expect(providerFactory).not.toHaveBeenCalled();
});

describe("Venice model overload", () => {
  it.each([false, true])(
    "uses a compatible alternate for a prompt with an image: %s",
    async (withImage) => {
      availability.mockResolvedValue({
        ...withGab,
        veniceAI: true,
        openUncensored: true,
      });
      const logger = createEndpointLogger(false, "en-US");
      const error = spyOn(logger, "error").mockImplementation(() => undefined);
      const primary = chatModelOptionsPool.find(
        (option) =>
          option.id === ChatModelId.GEMMA_4_UNCENSORED &&
          option.apiProvider === ApiProvider.VENICE_AI,
      );
      if (!primary) {
        expect.unreachable("Venice Gemma route is required");
      }
      const request = fetchOf(() =>
        Response.json(
          {
            error: "The model is currently overloaded. Please try again later.",
            venice_request_id: "00000000-0000-4000-8000-000000000002",
          },
          { status: 429 },
        ),
      );
      providerFactory.mockReturnValue(
        createNanoGPT(
          logger,
          fetchOf(() => sseCompletion("Alternate answer")),
        ),
      );
      const served: ApiProvider[] = [];
      const model = withRouteRefusalFailover(
        createVeniceAI(logger, request).chat(primary.providerModel),
        primary,
        {
          user,
          logger,
          toolExecutionContext: rootlessToolExecutionContext(),
          threadId: null,
          source: "chat",
        },
        (next) => served.push(next.apiProvider),
      );
      const result = await model
        .doStream({
          prompt: [
            {
              role: "user",
              content: withImage
                ? [
                    {
                      type: "file",
                      data: { type: "data", data: new Uint8Array([0]) },
                      mediaType: "image/png",
                    },
                  ]
                : [{ type: "text", text: "Offline fixture" }],
            },
          ],
        })
        .then(
          (value) => ({ value }),
          (cause: Error) => ({ cause }),
        );
      if (withImage) {
        expect(result).toHaveProperty("cause.statusCode", 429);
        expect(served).toEqual([]);
      } else {
        if (!("value" in result)) {
          expect.unreachable(result.cause.message);
        }
        const parts = await Array.fromAsync(result.value.stream);
        expect(parts).toContainEqual(
          expect.objectContaining({
            type: "text-delta",
            delta: "Alternate answer",
          }),
        );
        expect(served).toEqual([ApiProvider.OPENUNCENSORED]);
      }
      expect(request).toHaveBeenCalledTimes(1);
      expect(error).toHaveBeenCalledWith(
        "[Venice.ai] API Error",
        expect.objectContaining({ status: 429 }),
      );
    },
  );
});

// Prod 2026-12-25 4thcmuSS6kglWsLX: Venice ended a started answer with this
// event after 149 s; the turn ended although two other hosts have the model.
it("continues a Venice answer that breaks mid-stream at the next route", async () => {
  availability.mockResolvedValue({
    ...withGab,
    veniceAI: true,
    openUncensored: true,
  });
  const logger = createEndpointLogger(false, "en-US");
  const error = spyOn(logger, "error").mockImplementation(() => undefined);
  const primary = chatModelOptionsPool.find(
    (option) =>
      option.id === ChatModelId.GEMMA_4_UNCENSORED &&
      option.apiProvider === ApiProvider.VENICE_AI,
  );
  if (!primary) {
    expect.unreachable("Venice Gemma route is required");
  }
  const request = fetchOf(
    () =>
      new Response(
        chunk({
          id: "chatcmpl-first",
          choices: [{ index: 0, delta: { content: "Half an ans" } }],
        }) +
          chunk({
            error: {
              message: "The stream was inactive for too long",
              code: "stream_inactivity_timeout",
            },
          }),
        { status: 200, headers: { "content-type": "text/event-stream" } },
      ),
  );
  providerFactory.mockReturnValue(
    createNanoGPT(
      logger,
      fetchOf(() => sseCompletion("Alternate answer")),
    ),
  );
  const served: ApiProvider[] = [];
  const { stream } = await withRouteRefusalFailover(
    createVeniceAI(logger, request).chat(primary.providerModel),
    primary,
    {
      user,
      logger,
      toolExecutionContext: rootlessToolExecutionContext(),
      threadId: null,
      source: "chat",
    },
    (next) => served.push(next.apiProvider),
  ).doStream({
    prompt: [{ role: "user", content: [{ type: "text", text: "Offline" }] }],
    includeRawChunks: true,
  });
  const parts = await Array.fromAsync(stream);
  expect(served).toEqual([ApiProvider.OPENUNCENSORED]);
  expect(parts.some((part) => part.type === "error")).toBe(false);
  const marker = parts.findIndex(
    (part) =>
      part.type === "raw" &&
      attemptReplacedMarkerSchema.safeParse(part.rawValue).success,
  );
  const text = (from: number, to?: number): string =>
    parts
      .slice(from, to)
      .map((part) => (part.type === "text-delta" ? part.delta : ""))
      .join("");
  expect(marker).toBeGreaterThan(0);
  expect(text(0, marker)).toBe("Half an ans");
  expect(text(marker)).toBe("Alternate answer");
  // Venice's own row stays the one error for this event.
  expect(error.mock.calls.map(([message]) => message)).toEqual([
    "[Venice.ai] Upstream stream ended before the completion event",
  ]);
});

describe("Gab stream authorization refusal", () => {
  it.each([false, true])(
    "only switches routes before partial output (%s)",
    async (partial) => {
      const logger = createEndpointLogger(false, "en-US");
      const gabRoute = route(ApiProvider.GAB_AI);
      const request = fetchOf(
        () =>
          new Response(
            `${
              partial
                ? 'data: {"choices":[{"index":0,"delta":{"content":"Partial answer."}}]}\n\n'
                : ""
            }data: {"error":{"code":"insufficient_credit_authorization","message":"Account authorization refused."}}\n\n` +
              `data: [DONE]\n\n`,
            { headers: { "content-type": "text/event-stream" } },
          ),
      );
      providerFactory.mockReturnValue(
        createNanoGPT(
          logger,
          fetchOf(() => sseCompletion("Alternate answer.")),
        ),
      );
      const served: ApiProvider[] = [];
      const model = withRouteRefusalFailover(
        createGabAI(logger, request).chat(gabRoute.providerModel),
        gabRoute,
        {
          user,
          logger,
          toolExecutionContext: rootlessToolExecutionContext(),
          threadId: null,
          source: "chat",
        },
        (next) => served.push(next.apiProvider),
      );
      const result = streamText({
        model,
        prompt: "Offline fixture",
        onError: () => undefined,
      });
      const parts = await Array.fromAsync(result.fullStream);
      expect(request).toHaveBeenCalledTimes(1);
      expect(served).toEqual(partial ? [] : [ApiProvider.NANO_GPT]);
      expect(parts).toContainEqual(
        expect.objectContaining({
          type: "text-delta",
          text: partial ? "Partial answer." : "Alternate answer.",
        }),
      );
      expect(parts.some((part) => part.type === "error")).toBe(partial);
    },
  );
});

describe("NanoGPT paused model family", () => {
  it("reads the family and the stated end from the provider's answer", () => {
    expect(parseModelFamilyRestriction(403, restrictionBody)).toEqual({
      familyLabel: "Claude (Anthropic)",
      endsAt: endsAt.getTime(),
    });
    expect(parseModelFamilyRestriction(400, restrictionBody)).toBeNull();
    expect(
      parseModelFamilyRestriction(
        403,
        JSON.stringify({ error: { code: "forbidden" } }),
      ),
    ).toBeNull();
  });

  it("holds the family for every NanoGPT Claude route until the stated end, nothing else", async () => {
    const logger = createEndpointLogger(false, "en-US");
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    spyOn(logger, "info").mockImplementation(() => undefined);
    const request = fetchOf(restricted);
    const nano = createNanoGPT(logger, request);

    const refusal = await generateText({
      model: nano.chat("anthropic/claude-sonnet-5.5"),
      prompt: "Offline fixture",
    }).catch((caught: Error) => caught);
    expect(refusal).toMatchObject({ statusCode: 403, isRetryable: false });
    expect(refusal instanceof Error && classifyRouteRefusal(refusal)).toBe(
      "model-family-restricted",
    );
    expect(
      activeProviderFamilyHold(
        ApiProvider.NANO_GPT,
        "anthropic/claude-opus-5.5",
      )?.until,
    ).toBe(endsAt.getTime());
    expect(isRouteStalled(route(ApiProvider.NANO_GPT))).toBe(true);
    expect(isRouteStalled(route(ApiProvider.GAB_AI))).toBe(false);
    expect(
      isRouteStalled({
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "openai/gpt-6.2-sol",
      }),
    ).toBe(false);

    // Another Claude model while held: answered locally, no request sent.
    const heldRefusal = await generateText({
      model: nano.chat("anthropic/claude-opus-5.5"),
      prompt: "Offline fixture",
    }).catch((caught: Error) => caught);
    expect(heldRefusal).toMatchObject({
      statusCode: 403,
      responseBody: restrictionBody,
    });
    expect(request).toHaveBeenCalledTimes(1);
    // The provider failure: one error row per family episode.
    expect(error).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledWith(
      "[NanoGPT] Provider paused a model family for our account",
      expect.objectContaining({ family: "anthropic", status: 403 }),
    );
    expect(
      activeProviderFamilyHold(
        ApiProvider.NANO_GPT,
        "anthropic/claude-opus-5.5",
        endsAt.getTime(),
      ),
    ).toBeUndefined();
  });

  it("sends a refused chat request to the model's next route and logs it as recovered", async () => {
    const logger = createEndpointLogger(false, "en-US");
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    spyOn(logger, "info").mockImplementation(() => undefined);
    const nanoRoute = route(ApiProvider.NANO_GPT);
    const next = createNanoGPT(
      logger,
      fetchOf(() => sseCompletion("Answer from the next route.")),
    );
    providerFactory.mockReturnValue(next);
    const served: ApiProvider[] = [];

    const model = withRouteRefusalFailover(
      createNanoGPT(logger, fetchOf(restricted)).chat(nanoRoute.providerModel),
      nanoRoute,
      {
        user,
        logger,
        toolExecutionContext: rootlessToolExecutionContext(),
        threadId: null,
        source: "chat",
      },
      (option) => {
        served.push(option.apiProvider);
      },
    );
    const result = streamText({ model, prompt: "Offline fixture" });
    expect(await result.text).toBe("Answer from the next route.");
    expect(served).toEqual([ApiProvider.GAB_AI]);
    expect(providerFactory.mock.calls[0]?.[0]).toMatchObject({
      apiProvider: ApiProvider.GAB_AI,
      providerModel: route(ApiProvider.GAB_AI).providerModel,
    });
    expect(error).toHaveBeenCalledWith(
      "[Route failover] Provider paused the model family",
      expect.objectContaining({
        kind: "model-family-restricted",
        source: "chat",
        apiProvider: ApiProvider.NANO_GPT,
        recovered: true,
        ending: "recovered",
      }),
    );
  });

  it("fails over the same chat turn when NanoGPT answers 429 model_overloaded", async () => {
    const logger = createEndpointLogger(false, "en-US");
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    const nanoRoute = route(ApiProvider.NANO_GPT);
    const next = createNanoGPT(
      logger,
      fetchOf(() => sseCompletion("Answer after overload failover.")),
    );
    providerFactory.mockReturnValue(next);
    const served: ApiProvider[] = [];

    const model = withRouteRefusalFailover(
      createNanoGPT(logger, fetchOf(overloaded)).chat(nanoRoute.providerModel),
      nanoRoute,
      {
        user,
        logger,
        toolExecutionContext: rootlessToolExecutionContext(),
        threadId: null,
        source: "chat",
      },
      (option) => {
        served.push(option.apiProvider);
      },
    );
    const result = streamText({ model, prompt: "Offline fixture" });
    expect(await result.text).toBe("Answer after overload failover.");
    expect(served).toEqual([ApiProvider.GAB_AI]);
    expect(error).toHaveBeenCalledWith(
      "[NanoGPT] API Error",
      expect.objectContaining({ recovered: false }),
    );
    expect(info).toHaveBeenCalledWith(
      "[Route failover] Recovered the recorded provider failure",
      expect.objectContaining({
        kind: "upstream-overloaded",
        source: "chat",
        apiProvider: ApiProvider.NANO_GPT,
        recovered: true,
        ending: "recovered",
      }),
    );
  });

  it("keeps both providers and HTTP receipts when the replacement rejects the request", async () => {
    const logger = createEndpointLogger(false, "en-US");
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    const nanoRoute = route(ApiProvider.NANO_GPT);
    const gabRoute = route(ApiProvider.GAB_AI);
    providerFactory.mockReturnValue(
      createNanoGPT(
        logger,
        fetchOf(() => rejected("rate_limit_exceeded", "fixture-next")),
      ),
    );
    const model = withRouteRefusalFailover(
      createNanoGPT(
        logger,
        fetchOf(() => rejected("model_overloaded", "fixture-primary")),
      ).chat(nanoRoute.providerModel),
      nanoRoute,
      {
        user,
        logger,
        toolExecutionContext: rootlessToolExecutionContext(),
        threadId: null,
        source: "chat",
      },
      () => undefined,
    );
    const result = streamText({
      model,
      prompt: "Offline fixture",
      maxRetries: 0,
    });
    await result.consumeStream();
    expect(error.mock.calls.map(([message]) => message)).toEqual([
      "[NanoGPT] API Error",
      "[NanoGPT] API Error",
    ]);
    const routeOutcome = info.mock.calls.find(
      ([message]) => message === "[Route failover] Both provider failures already recorded",
    );
    expect(routeOutcome?.[1]).toMatchObject({
      apiProvider: ApiProvider.NANO_GPT,
      ending: "next-route-failed",
      providerStepEvidence: {
        refusedAttempt: {
          status: 429,
          providerRequestId: "fixture-primary",
          code: "model_overloaded",
        },
        nextRoute: {
          apiProvider: ApiProvider.GAB_AI,
          providerModel: gabRoute.providerModel,
        },
        nextAttempt: {
          status: 429,
          providerRequestId: "fixture-next",
          code: "rate_limit_exceeded",
        },
      },
    });
  });

  it("routes an empty GPT-6.1 Terra response to the alternate and retains the original error", async () => {
    const logger = createEndpointLogger(false, "en-US");
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    const nanoTerra = chatModelOptionsPool.find(
      (candidate) =>
        candidate.id === ChatModelId.GPT_6_1_TERRA &&
        candidate.apiProvider === ApiProvider.NANO_GPT,
    );
    const gabTerra = chatModelOptionsPool.find(
      (candidate) =>
        candidate.id === ChatModelId.GPT_6_1_TERRA &&
        candidate.apiProvider === ApiProvider.GAB_AI,
    );
    if (!nanoTerra || !gabTerra) {
      expect.unreachable("GPT 6.1 Terra NanoGPT and Gab routes are required");
    }
    const next = createNanoGPT(
      logger,
      fetchOf(() => sseCompletion("Answer from Gab after empty_response.")),
    );
    providerFactory.mockReturnValue(next);
    const served: ApiProvider[] = [];
    const seenMaxTokens: Array<number | undefined> = [];
    const maxTokensSchema = z.object({
      max_tokens: z.number().optional(),
    });
    const emptyFetch = Object.assign(
      mock(async (...[, init]: [RequestInfo | URL, RequestInit?]) => {
        const parsed =
          typeof init?.body === "string"
            ? maxTokensSchema.safeParse(JSON.parse(init.body)).data
            : undefined;
        seenMaxTokens.push(parsed?.max_tokens);
        return new Response(
          JSON.stringify({
            error: {
              code: "empty_response",
              message:
                "The model returned an empty response despite retries across available sources.",
            },
          }),
          {
            status: 502,
            headers: {
              "content-type": "application/json",
              "retry-after-ms": "1",
            },
          },
        );
      }),
      { preconnect: fetch.preconnect },
    );

    const model = withRouteRefusalFailover(
      createNanoGPT(logger, emptyFetch).chat(nanoTerra.providerModel),
      nanoTerra,
      {
        user,
        logger,
        toolExecutionContext: rootlessToolExecutionContext(),
        threadId: null,
        source: "chat",
      },
      (option) => {
        served.push(option.apiProvider);
      },
    );
    const result = streamText({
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
    expect(await result.text).toBe("Answer from Gab after empty_response.");
    // No identical retry while another host is there, and max_tokens is
    // capped to 16384 for image+tool payloads.
    expect(emptyFetch).toHaveBeenCalledTimes(1);
    expect(seenMaxTokens).toEqual([NANO_GPT_TERRA_MULTIMODAL_TOOL_MAX_TOKENS]);
    expect(served).toEqual([ApiProvider.GAB_AI]);
    // This request failed over; the NanoGPT route stays open for every other
    // request (prod 2026-12-14 19:41: a route-wide hold blocked all users).
    expect(isRouteStalled(nanoTerra)).toBe(false);
    expect(providerFactory.mock.calls[0]?.[0]).toMatchObject({
      apiProvider: ApiProvider.GAB_AI,
      providerModel: gabTerra.providerModel,
    });
    expect(error).toHaveBeenCalledWith(
      "[NanoGPT] API Error",
      expect.objectContaining({ upstreamErrorCode: "empty_response" }),
    );
    expect(info).toHaveBeenCalledWith(
      "[Route failover] Recovered a provider failure with a pending receipt",
      expect.objectContaining({
        kind: "upstream-empty-response",
        source: "chat",
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: nanoTerra.providerModel,
        recovered: true,
        ending: "recovered",
      }),
    );
  });

  it.each([
    { preferAlternate: false, retryAfter: "60", pendingReceipt: false },
    { preferAlternate: true, retryAfter: "1", pendingReceipt: false },
    { preferAlternate: false, retryAfter: "1", pendingReceipt: true },
  ])(
    "fails over when NanoGPT exhausts its routes %j",
    async ({ preferAlternate, retryAfter, pendingReceipt }) => {
      const logger = createEndpointLogger(false, "en-US");
      const error = spyOn(logger, "error").mockImplementation(() => undefined);
      const info = spyOn(logger, "info").mockImplementation(() => undefined);
      const nanoRoute = route(ApiProvider.NANO_GPT);
      const next = createNanoGPT(
        logger,
        fetchOf(() => sseCompletion("Answer after 503 failover.")),
      );
      providerFactory.mockReturnValue(next);
      const served: ApiProvider[] = [];
      const unavailable = mock(
        (): Response =>
          new Response(
            JSON.stringify({
              error: {
                type: "service_unavailable",
                code: "all_fallbacks_failed",
                message:
                  "The requested service is temporarily unavailable. Please try again later.",
              },
            }),
            {
              status: 503,
              headers: {
                "content-type": "application/json",
                "retry-after": retryAfter,
              },
            },
          ),
      );

      const model = withRouteRefusalFailover(
        createNanoGPT(
          logger,
          fetchOf(unavailable),
          undefined,
          undefined,
          undefined,
          preferAlternate,
        ).chat(nanoRoute.providerModel),
        nanoRoute,
        {
          user,
          logger,
          toolExecutionContext: rootlessToolExecutionContext(),
          threadId: null,
          source: "chat",
        },
        (option) => {
          served.push(option.apiProvider);
        },
      );
      const abortController = new AbortController();
      const result = streamText({
        model,
        prompt: "Offline fixture",
        abortSignal: abortController.signal,
      });
      expect(await result.text).toBe("Answer after 503 failover.");
      // The completed turn ends the SDK request without another NanoGPT attempt.
      abortController.abort();
      expect(served).toEqual([ApiProvider.GAB_AI]);
      expect(unavailable).toHaveBeenCalledTimes(1);
      expect(isRouteStalled(nanoRoute)).toBe(!pendingReceipt);
      expect(error.mock.calls.map(([message]) => message)).not.toContain(
        "[Route failover] Provider overloaded on route",
      );
      expect(
        error.mock.calls.filter(([message]) => message === "[NanoGPT] API Error"),
      ).toHaveLength(1);
      expect(error).toHaveBeenCalledWith(
        "[NanoGPT] API Error",
        expect.objectContaining({ recovered: pendingReceipt }),
      );
      expect(info).toHaveBeenCalledWith(
        pendingReceipt
          ? "[Route failover] Recovered a provider failure with a pending receipt"
          : "[Route failover] Recovered the recorded provider failure",
        expect.objectContaining({
          kind: "upstream-overloaded",
          source: "chat",
          apiProvider: ApiProvider.NANO_GPT,
          providerModel: nanoRoute.providerModel,
          recovered: true,
          ending: "recovered",
        }),
      );
    },
  );
});

function compactionContext(
  logger: ReturnType<typeof createEndpointLogger>,
): ToolExecutionContextImpl {
  return new ToolExecutionContextImpl({
    sequenceId: crypto.randomUUID(),
    initialParentId: null,
    initialAssistantMessageId: crypto.randomUUID(),
    isIncognito: true,
    logger,
    creditsT: creditsScopedTranslation.scopedT("en-US").t,
    locale: "en-US",
    wsEmit: (): ReturnType<ToolExecutionContextImpl["wsEmit"]> => ({
      delivered: false,
      relayed: false,
      dropped: true,
    }),
    emitTitle: (): void => undefined,
    streamRunId: undefined,
    toolExecutionContext: rootlessToolExecutionContext(),
  });
}

async function compact(
  logger: ReturnType<typeof createEndpointLogger>,
  ctx: ToolExecutionContextImpl,
): ReturnType<typeof runCompactingLLM> {
  const nanoRoute = route(ApiProvider.NANO_GPT);
  return await runCompactingLLM({
    compactingMessages: [{ role: "user", content: "Summarize this thread." }],
    providerModel: createNanoGPT(logger, fetchOf(restricted)).chat(
      nanoRoute.providerModel,
    ),
    modelConfig: nanoRoute,
    remainingCredits: 100,
    model: nanoRoute.id,
    compactingMessageId: crypto.randomUUID(),
    threadId: crypto.randomUUID(),
    isIncognito: true,
    messagesToCompact: [],
    user,
    abortSignal: new AbortController().signal,
    ctx,
    logger,
    toolExecutionContext: rootlessToolExecutionContext(),
  });
}

describe("compaction on a paused model family", () => {
  it("summarizes on the next route and bills that route", async () => {
    const logger = createEndpointLogger(false, "en-US");
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    spyOn(logger, "info").mockImplementation(() => undefined);
    const ctx = compactionContext(logger);
    const done = spyOn(ctx.dbWriter, "emitCompactingDone").mockResolvedValue(
      undefined,
    );
    providerFactory.mockReturnValue(
      createNanoGPT(
        logger,
        fetchOf(() => sseCompletion("Compacted summary.")),
      ),
    );

    expect(await compact(logger, ctx)).toEqual({
      status: "done",
      compactedSummary: "Compacted summary.",
    });
    expect(done.mock.calls[0]?.[0]).toMatchObject({
      apiProvider: ApiProvider.GAB_AI,
    });
    expect(error).toHaveBeenCalledWith(
      "[Route failover] Provider paused the model family",
      expect.objectContaining({ source: "compaction", recovered: true }),
    );
  });

  it("ends with the paused-until message when no other route carries the model", async () => {
    availability.mockResolvedValue(nanoOnly);
    const logger = createEndpointLogger(false, "en-US");
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    spyOn(logger, "info").mockImplementation(() => undefined);

    const outcome = await compact(logger, compactionContext(logger));
    expect(outcome.status).toBe("route-paused");
    expect(providerFactory).not.toHaveBeenCalled();
    const hold = activeFamilyHoldForModel(ChatModelId.CLAUDE_SONNET_5_5);
    if (!hold) {
      expect.unreachable("the refusal records the family hold");
    }
    const message: string = modelFamilyPausedMessage(
      aiStreamScopedTranslation.scopedT("en-US").t,
      hold,
      ChatModelId.CLAUDE_SONNET_5_5,
    );
    expect(message).toBe(
      `Our provider paused Claude models until ${endStamp} UTC. Pick another model to keep going. You were not charged.`,
    );
    expect(error).toHaveBeenCalledWith(
      "[Route failover] Provider paused the model family",
      expect.objectContaining({
        source: "compaction",
        recovered: false,
        ending: "no-other-route",
      }),
    );
  });
});

describe("a pause without an end from the provider", () => {
  const { t } = aiStreamScopedTranslation.scopedT("en-US");
  const refusal = { status: 403, statusText: "", body: "", contentType: null };
  const model = ChatModelId.CLAUDE_SONNET_5_5;
  const pause = (option: ChatModelOption, until?: number): void => {
    recordProviderFamilyHold(option.apiProvider, option.providerModel, {
      familyLabel: "Claude (Anthropic)",
      ...(until !== undefined && { until }),
      refusal,
    });
  };
  const shown = (): string => {
    const hold = activeFamilyHoldForModel(model);
    return hold ? modelFamilyPausedMessage(t, hold, model) : "no hold";
  };

  it("names no time, until another route's provider states one", () => {
    clearRouteStalls();
    try {
      pause(route(ApiProvider.GAB_AI));
      expect(shown()).toBe(
        t("errors.providerAccountHeld", { model: getChatModelById(model).name }),
      );
      const until = Date.now() + 3 * 60 * 60_000;
      pause(route(ApiProvider.NANO_GPT), until);
      expect(shown()).toBe(
        t("errors.providerModelFamilyPaused", {
          family: "Claude",
          until: formatFamilyHoldEnd(until),
        }),
      );
    } finally {
      clearRouteStalls();
    }
  });
});

describe("Gab AI 402 low-balance failover", () => {
  it("fails over in-flight from Gab AI to NanoGPT when Gab reports insufficient balance without lowering max_tokens", async () => {
    const logger = createEndpointLogger(false, "en-US");
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
    spyOn(logger, "info").mockImplementation(() => undefined);
    const gabRoute = route(ApiProvider.GAB_AI);
    const nanoRoute = route(ApiProvider.NANO_GPT);
    const next = createNanoGPT(
      logger,
      fetchOf(() =>
        sseCompletion("Answer from NanoGPT after Gab low balance."),
      ),
    );
    providerFactory.mockReturnValue(next);
    const served: ApiProvider[] = [];
    const gabLowBalance = fetchOf(() =>
      Response.json(
        {
          error: {
            message:
              "This request can use up to 268 credits based on its maximum output setting, but only 266 credits are available. This is a temporary authorization, not the expected final charge; only actual usage is billed. Reduce max_tokens, choose a less expensive model, or add credits.",
          },
        },
        { status: 402 },
      ),
    );
    const model = withRouteRefusalFailover(
      createGabAI(logger, gabLowBalance).chat(gabRoute.providerModel),
      gabRoute,
      {
        user,
        logger,
        toolExecutionContext: rootlessToolExecutionContext(),
        threadId: null,
        source: "chat",
      },
      (option) => {
        served.push(option.apiProvider);
      },
    );
    const result = streamText({
      model,
      prompt: "Offline fixture",
      maxOutputTokens: 128_000,
    });
    expect(await result.text).toBe(
      "Answer from NanoGPT after Gab low balance.",
    );
    expect(gabLowBalance).toHaveBeenCalledTimes(1);
    expect(served).toEqual([ApiProvider.NANO_GPT]);
    expect(isRouteStalled(gabRoute)).toBe(true);
    expect(providerFactory.mock.calls[0]?.[0]).toMatchObject({
      apiProvider: ApiProvider.NANO_GPT,
      providerModel: nanoRoute.providerModel,
    });
    expect(error).toHaveBeenCalledWith(
      "[Route failover] Provider account balance too low",
      expect.objectContaining({
        kind: "insufficient-balance",
        source: "chat",
        apiProvider: ApiProvider.GAB_AI,
        providerModel: gabRoute.providerModel,
        recovered: true,
        ending: "recovered",
      }),
    );
    warn.mockRestore();
    error.mockRestore();
  });
});

/**
 * Prod 2026-12-17 06:03 (IDDepH8IVg_TdrDO): NanoGPT answered the DealignAI
 * Qwen4 abliterated route (its only provider) with 400
 * content_policy_violation "Your prompt was blocked by safety filters". An
 * uncensored model's route is listed as unfiltered, so the filter is the
 * route failing: one ERROR per provider and route. A mainstream model's
 * content refusal stays info.
 */
describe("safety filter on an uncensored route", () => {
  const safetyFilterBody = JSON.stringify({
    error: {
      message:
        "Your prompt was blocked by safety filters. Please revise and try again.",
      status: 400,
      type: "content_policy_violation",
      param: null,
      code: "content_policy_violation",
    },
  });
  const safetyFiltered = (): Response =>
    new Response(safetyFilterBody, {
      status: 400,
      statusText: "Bad Request",
      headers: { "content-type": "application/json" },
    });

  async function refuse(
    option: (typeof chatModelOptionsPool)[number],
  ): Promise<{
    error: ReturnType<
      typeof spyOn<ReturnType<typeof createEndpointLogger>, "error">
    >;
    info: ReturnType<
      typeof spyOn<ReturnType<typeof createEndpointLogger>, "info">
    >;
    served: ApiProvider[];
  }> {
    const logger = createEndpointLogger(false, "en-US");
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    const served: ApiProvider[] = [];
    const model = withRouteRefusalFailover(
      createNanoGPT(logger, fetchOf(safetyFiltered)).chat(option.providerModel),
      option,
      {
        user,
        logger,
        toolExecutionContext: rootlessToolExecutionContext(),
        threadId: null,
        source: "chat",
      },
      (next) => {
        served.push(next.apiProvider);
      },
    );
    await generateText({ model, prompt: "Offline fixture" }).catch(
      () => undefined,
    );
    return { error, info, served };
  }

  it("logs a single-host uncensored route's filter as an ERROR with no other route", async () => {
    const singleHost = chatModelOptionsPool.find(
      (option) => option.id === ChatModelId.GEMMA_4_31B_SDFT_HERETIC_RP,
    );
    if (!singleHost) {
      expect.unreachable("the single-host Gemma SDFT route is required");
    }
    expect(singleHost.apiProvider).toBe(ApiProvider.NANO_GPT);
    expect(isLoggedUncensoredRouteFilter(singleHost)).toBe(true);
    const { error, served } = await refuse(singleHost);
    expect(served).toEqual([]);
    expect(error).toHaveBeenCalledWith(
      "[Route failover] Provider filtered an uncensored route",
      expect.objectContaining({
        kind: "content-policy",
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "Gemma-4-31B-SDFT-Heretic-RP",
        recovered: false,
        ending: "no-other-route",
      }),
    );
  });

  it("leaves a 503 all_fallbacks_failed with no other route to the SDK retry receipt", async () => {
    // Prod 2026-12-18 04:19: NanoGPT 503 all_fallbacks_failed on the DealignAI
    // route, recovered by the SDK retry 2.4 s later. The failover wrapper had
    // already logged "Provider overloaded on route ... recovered: false"
    // (UZctLj2k3qGcI-em) next to the receipt "[NanoGPT] API Error ...
    // recovered: true" (wewZA15oJ9m8jY0n): one request, two contradicting rows.
    const singleHost = chatModelOptionsPool.find(
      (option) => option.id === ChatModelId.GEMMA_4_31B_SDFT_HERETIC_RP,
    );
    if (!singleHost) {
      expect.unreachable("the single-host Gemma SDFT route is required");
    }
    const logger = createEndpointLogger(false, "en-US");
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    let calls = 0;
    const answers = fetchOf(() => {
      calls += 1;
      return calls === 1
        ? new Response(
            JSON.stringify({
              error: {
                message: "All fallback providers failed",
                type: "service_unavailable",
                code: "all_fallbacks_failed",
              },
            }),
            {
              status: 503,
              headers: {
                "content-type": "application/json",
                "retry-after-ms": "10",
              },
            },
          )
        : sseCompletion("Answer after the retry.");
    });
    const served: ApiProvider[] = [];
    const model = withRouteRefusalFailover(
      createNanoGPT(logger, answers).chat(singleHost.providerModel),
      singleHost,
      {
        user,
        logger,
        toolExecutionContext: rootlessToolExecutionContext(),
        threadId: null,
        source: "chat",
      },
      (next) => {
        served.push(next.apiProvider);
      },
    );
    const result = streamText({ model, prompt: "Offline fixture" });
    expect(await result.text).toBe("Answer after the retry.");
    expect(served).toEqual([]);
    expect(calls).toBe(2);
    expect(error.mock.calls.map(([message]) => message)).not.toContain(
      "[Route failover] Provider overloaded on route",
    );
    expect(info).toHaveBeenCalledWith(
      "[Route failover] No other route: the same route is retried",
      expect.objectContaining({
        kind: "upstream-overloaded",
        ending: "no-other-route",
        recovered: false,
      }),
    );
    expect(error).toHaveBeenCalledWith(
      "[NanoGPT] API Error",
      expect.objectContaining({ recovered: true }),
    );
  });

  it("keeps a mainstream model's content refusal at info", async () => {
    availability.mockResolvedValue(nanoOnly);
    const sonnet = route(ApiProvider.NANO_GPT);
    expect(isLoggedUncensoredRouteFilter(sonnet)).toBe(false);
    const { error, info } = await refuse(sonnet);
    expect(error).not.toHaveBeenCalled();
    expect(info).toHaveBeenCalledWith(
      "[Route failover] Content-policy refusal outcome",
      expect.objectContaining({
        kind: "content-policy",
        ending: "no-other-route",
      }),
    );
  });

  it.each([400, 200])(
    "keeps OpenAI's HTTP %i policy refusal on the original route",
    async (status) => {
      const terra = chatModelOptionsPool.find(
        (option) =>
          option.id === ChatModelId.GPT_6_1_TERRA &&
          option.apiProvider === ApiProvider.NANO_GPT,
      );
      if (!terra) {
        expect.unreachable("NanoGPT GPT-6.1 Terra route is required");
      }
      availability.mockResolvedValue({ ...withGab, aimlApi: true });
      const alternate = fetchOf(() => sseCompletion("Alternate answer."));
      const logger = createEndpointLogger(false, "en-US");
      providerFactory.mockReturnValue(createNanoGPT(logger, alternate));
      const request = fetchOf(() =>
        status === 400
          ? safetyFiltered()
          : new Response(
              chunk({
                id: "fixture",
                object: "chat.completion.chunk",
                created: 1,
                model: terra.providerModel,
                choices: [
                  { index: 0, delta: {}, finish_reason: "content_filter" },
                ],
              }) + "data: [DONE]\n\n",
              { headers: { "content-type": "text/event-stream" } },
            ),
      );
      const model = withRouteRefusalFailover(
        createNanoGPT(logger, request).chat(terra.providerModel),
        terra,
        {
          user,
          logger,
          toolExecutionContext: rootlessToolExecutionContext(),
          threadId: null,
          source: "chat",
        },
        () => undefined,
      );
      const result = streamText({
        model,
        prompt: "Offline fixture",
        onError: () => undefined,
      });
      const parts = await Array.fromAsync(result.fullStream);
      expect(request).toHaveBeenCalledTimes(1);
      expect(alternate).not.toHaveBeenCalled();
      expect(parts).toContainEqual(
        expect.objectContaining(
          status === 400
            ? { type: "error", error: expect.any(APICallError) }
            : { type: "finish", finishReason: "content-filter" },
        ),
      );
    },
  );
});

describe("next route that fails before its provider answers", () => {
  it("is our failover failing: an error row, not the refusal's info line (prod 12-17 c1vzH9dD)", () => {
    const logger = createEndpointLogger(false, "en-US");
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    const sonnet = chatModelOptionsPool.find(
      (option) =>
        option.id === ChatModelId.CLAUDE_SONNET_5_5 &&
        option.apiProvider === ApiProvider.NANO_GPT,
    );
    const aiml = chatModelOptionsPool.find(
      (option) =>
        option.id === ChatModelId.CLAUDE_SONNET_5_5 &&
        option.apiProvider === ApiProvider.AIMLAPI,
    );
    if (!sonnet || !aiml) {
      expect.unreachable("Claude Sonnet 5.5 routes missing");
      return;
    }
    const context = { logger, threadId: null, source: "chat" as const };
    logRouteRefusalOutcome(
      sonnet,
      {
        kind: "content-policy",
        recovered: false,
        ending: "next-route-failed",
        error: new Error("Provider content filter before any output"),
        nextError: new Error("Unsupported content part"),
      },
      context,
      aiml,
    );
    expect(error).toHaveBeenCalledWith(
      "[Route failover] Next route failed before its provider answered",
      expect.objectContaining({ kind: "content-policy" }),
    );
    expect(info).not.toHaveBeenCalled();

    error.mockClear();
    const abort = new Error("aborted");
    abort.name = "AbortError";
    logRouteRefusalOutcome(
      sonnet,
      {
        kind: "content-policy",
        recovered: false,
        ending: "next-route-failed",
        error: new Error("Provider content filter before any output"),
        nextError: abort,
      },
      context,
      aiml,
    );
    // A stop while the next route started is not a failover failure.
    expect(error).not.toHaveBeenCalled();
  });
});

describe("empty close after the written answer", () => {
  it.each([PROVIDER_FAILURE_LOGGED_HEADER, PROVIDER_FAILURE_PENDING_HEADER])(
    "links the NanoGPT 503 and AI/ML API 403 without a third error (%s)",
    (nanoReceiptHeader) => {
      const logger = createEndpointLogger(false, "en-US");
      const error = spyOn(logger, "error").mockImplementation(() => undefined);
      const info = spyOn(logger, "info").mockImplementation(() => undefined);
      const nano = route(ApiProvider.NANO_GPT);
      const aiml = route(ApiProvider.AIMLAPI);
      logRouteRefusalOutcome(
        nano,
        {
          kind: "upstream-overloaded",
          recovered: false,
          ending: "next-route-failed",
          error: new APICallError({
            message: "All fallback providers failed",
            url: "https://example.test/completions",
            requestBodyValues: {},
            responseBody: '{"error":{"code":"all_fallbacks_failed"}}',
            statusCode: 503,
            responseHeaders: {
              [nanoReceiptHeader]: "1",
              "retry-after": "1",
              "x-request-id": "req_outage",
            },
          }),
          nextError: new APICallError({
            message: "Usage policy restriction: access to openai models is closed for this account",
            url: "https://example.test/completions",
            requestBodyValues: {},
            statusCode: 403,
            responseHeaders: {
              [PROVIDER_FAILURE_LOGGED_HEADER]: "1",
              "x-request-id": "req_restricted",
            },
          }),
        },
        { logger, threadId: null, source: "chat" },
        aiml,
      );
      expect(error).not.toHaveBeenCalled();
      expect(info).toHaveBeenCalledWith(
        nanoReceiptHeader === PROVIDER_FAILURE_PENDING_HEADER
          ? "[Route failover] Both providers own the failure receipts"
          : "[Route failover] Both provider failures already recorded",
        expect.objectContaining({
          recovered: false,
          providerStepEvidence: expect.objectContaining({
            refusedAttempt: expect.objectContaining({
              providerRequestId: "req_outage",
              status: 503,
            }),
            nextAttempt: expect.objectContaining({
              providerRequestId: "req_restricted",
              status: 403,
            }),
          }),
        }),
      );
    },
  );

  it("reports an empty response with no eligible replacement as a provider error", () => {
    const logger = createEndpointLogger(false, "en-US");
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const nano = route(ApiProvider.NANO_GPT);
    logRouteRefusalOutcome(
      nano,
      {
        kind: "upstream-empty-response",
        recovered: false,
        ending: "no-other-route",
        error: new Error("empty_response"),
        nextError: null,
        refusedStream: {
          requestId: "req-fixture-empty-no-replacement",
          responseId: null,
        },
      },
      { logger, threadId: null, source: "chat" },
      undefined,
    );
    expect(error).toHaveBeenCalledWith(
      "[Route failover] Provider returned an empty response with no eligible replacement",
      expect.objectContaining({
        apiProvider: nano.apiProvider,
        providerModel: nano.providerModel,
      }),
    );
    expect(
      isProviderRequestFailureLogged("req-fixture-empty-no-replacement"),
    ).toBe(true);
  });

  it.each([true, false])("keeps a replacement HTTP failure distinct from an empty response (receipt already logged: %s)", (replacementLogged) => {
    const logger = createEndpointLogger(false, "en-US");
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    const nano = route(ApiProvider.NANO_GPT);
    const aiml = route(ApiProvider.AIMLAPI);
    const context = { logger, threadId: null, source: "chat" as const };
    logRouteRefusalOutcome(nano, {
      kind: "upstream-empty-response",
      recovered: false,
      ending: "next-route-failed",
      error: new APICallError({
        message: "empty_response",
        url: "https://example.test/completions",
        requestBodyValues: {},
        statusCode: 502,
        responseHeaders: { "x-request-id": "req_empty", [PROVIDER_FAILURE_LOGGED_HEADER]: "1" },
      }),
      nextError: new APICallError({
        message: "Forbidden",
        url: "https://example.test/completions",
        requestBodyValues: {},
        statusCode: 403,
        responseHeaders: {
          "x-request-id": "req_forbidden",
          ...(replacementLogged && { [PROVIDER_FAILURE_LOGGED_HEADER]: "1" }),
        },
      }),
    }, context, aiml);

    const receipts = expect.objectContaining({
      refusedAttempt: expect.objectContaining({ providerRequestId: "req_empty", status: 502 }),
      nextAttempt: expect.objectContaining({ providerRequestId: "req_forbidden", status: 403 }),
    });
    if (replacementLogged) {
      expect(error).not.toHaveBeenCalled();
      expect(info).toHaveBeenCalledWith(
        "[Route failover] Both provider failures already recorded",
        expect.objectContaining({ providerStepEvidence: receipts }),
      );
    } else {
      expect(error).toHaveBeenCalledWith(
        "[Route failover] Replacement route failed after an empty response",
        expect.objectContaining({ apiProvider: aiml.apiProvider, providerStepEvidence: receipts }),
      );
    }
  });

  it.each([ApiProvider.NANO_GPT, ApiProvider.OPENUNCENSORED])(
    "keeps the %s provider's receipt pending when the same route can retry",
    (apiProvider) => {
      const model = chatModelOptionsPool.find(
        (option) => option.apiProvider === apiProvider,
      );
      if (!model) {
        expect.unreachable(`Expected a ${apiProvider} route`);
        return;
      }
      const requestId = `fixture-no-alternate-${apiProvider}`;
      const flush = mock();
      const logger = createEndpointLogger(false, "en-US");
      registerPendingProviderReceipt(requestId, flush);
      logRouteRefusalOutcome(
        model,
        {
          kind: "upstream-overloaded",
          recovered: false,
          ending: "no-other-route",
          sdkRetries: true,
          error: new APICallError({
            message: "Temporarily overloaded",
            url: "https://example.test/completions",
            requestBodyValues: {},
            statusCode: 429,
            responseHeaders: {
              "x-request-id": requestId,
              [PROVIDER_FAILURE_PENDING_HEADER]: "1",
            },
          }),
          nextError: null,
        },
        { logger, threadId: null, source: "chat" },
        undefined,
      );
      expect(flush).not.toHaveBeenCalled();
      expect(settlePendingProviderReceipt(requestId, { recovered: true })).toBe(
        true,
      );
      expect(flush).toHaveBeenCalledWith({ recovered: true });
    },
  );

  it("logs both routes' empty close as owed nothing only when the prompt owed nothing", () => {
    // Prod 2026-12-18 11:02 XWzs9e8mACe9ARgP: answer + rename-thread, then
    // NanoGPT 502 empty_response and an empty AI/ML API close.
    const logger = createEndpointLogger(false, "en-US");
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    const nano = route(ApiProvider.NANO_GPT);
    const aiml = route(ApiProvider.AIMLAPI);
    const context = { logger, threadId: null, source: "chat" as const };
    const outcome = {
      kind: "upstream-empty-response" as const,
      recovered: false,
      ending: "next-route-empty" as const,
      error: new Error("empty_response"),
      nextError: null,
      replacementStream: {
        responseId: "chatcmpl-fixture",
        requestId: null,
        finishReason: "stop",
        reasoningChars: 0,
        textChars: 0,
      },
    };
    logRouteRefusalOutcome(nano, outcome, context, aiml, true);
    expect(info).toHaveBeenCalledWith(
      "[Route failover] Empty close after the written answer: nothing was owed",
      expect.objectContaining({ kind: "upstream-empty-response" }),
    );
    expect(error).not.toHaveBeenCalled();

    logRouteRefusalOutcome(nano, outcome, context, aiml);
    expect(error).toHaveBeenCalledWith(
      "[Route failover] Provider returned repeated empty responses",
      expect.objectContaining({ kind: "upstream-empty-response" }),
    );
  });
});

describe("nextWiderContextRoute (prod 2026-12-21 d8L0nDBWCMdHwl8s)", () => {
  it("picks a sibling route of the same model whose context window fits the prompt", async () => {
    const route = chatModelOptionsPool.find(
      (option) =>
        option.id === ChatModelId.DEEPSEEK_V4_1_FLASH_1214_UNCENSORED &&
        option.providerModel ===
          "openuncensored/deepseek-v4.1-flash-1214-uncensored",
    );
    expect(route).toBeDefined();
    if (!route) {
      return;
    }
    // The host of the incident served 262,144 tokens of the model's 1,000,000.
    const narrow = {
      ...route,
      providerModel: "narrow-host/deepseek-v4.1-flash-1214-uncensored",
      contextWindow: 262_144,
    };
    const wider = await nextWiderContextRoute(
      narrow,
      266_198,
      user,
      null,
      false,
    );
    expect(wider).toBeDefined();
    expect(wider?.id).toBe(narrow.id);
    expect(wider?.providerModel).not.toBe(narrow.providerModel);
    expect(wider?.contextWindow).toBeGreaterThan(266_198 + 4096);
  });

  it("returns undefined when no route of the model can fit the prompt", async () => {
    const route = chatModelOptionsPool.find(
      (option) =>
        option.id === ChatModelId.DEEPSEEK_V4_1_FLASH_1214_UNCENSORED &&
        option.providerModel ===
          "openuncensored/deepseek-v4.1-flash-1214-uncensored",
    );
    expect(route).toBeDefined();
    if (!route) {
      return;
    }
    // The host of the incident served 262,144 tokens of the model's 1,000,000.
    const narrow = {
      ...route,
      providerModel: "narrow-host/deepseek-v4.1-flash-1214-uncensored",
      contextWindow: 262_144,
    };
    expect(
      await nextWiderContextRoute(narrow, 1_100_000, user, null, false),
    ).toBeUndefined();
  });
});
