/**
 * Prod 2026-12-19 12:27 (xq7hGOrXjdZjP-WY): NanoGPT answered
 * TEE/qwen3.8-27b-uncensored-fp8 with 503 `tee_verification_unavailable`
 * ("this model is temporarily unavailable while enclave measurements await
 * independent verification"), Retry-After 30. We sent three attempts and
 * waited out both Retry-Afters: the user read a generic error after 65 s.
 *
 * Covered here: the first such answer holds the route (one request, no SDK
 * retry, one error row), held requests are answered locally, the hold shows
 * in the availability data the picker reads, the chat message names the
 * model and when to try again, and the next success clears the hold.
 */

import { generateText } from "ai";
import {
  afterEach,
  describe,
  expect,
  it,
  jest,
  mock,
  spyOn,
} from "bun:test";
import { createEndpointLogger } from "next-vibe/logger/server";

import { ApiProvider } from "../../../models/models";
import { isRouteProviderPaused } from "../../../availability/route-availability";
import { ChatModelId, chatModelOptionsPool } from "../../models";
import {
  activeModelHoldForModel,
  modelDownMessage,
} from "../../repository/model-choice/route-refusal-failover";
import { scopedTranslation as aiStreamScopedTranslation } from "../../stream/i18n";
import { createNanoGPT } from "./nano-gpt";
import {
  updateNanoGptCatalogModelHolds,
  watchNanoGptCatalogModelHolds,
} from "./nano-gpt-model-availability";
import {
  activeProviderModelHold,
  activeProviderModelHolds,
  clearRouteStalls,
  isRouteStalled,
  MIN_PROVIDER_MODEL_HOLD_MS,
  PROVIDER_MODEL_REPROBE_MS,
  providerModelHoldMs,
  recordProviderModelHold,
  ROUTE_STALL_HOLD_MS,
} from "../routing/route-stall-breaker";

const TEE_MODEL = "TEE/qwen3.8-27b-uncensored-fp8";

const teeDownBody = JSON.stringify({
  error: {
    message:
      "TEE verification unavailable: this model is temporarily unavailable while enclave measurements await independent verification. Please choose another verified TEE model.",
    type: "service_unavailable",
    code: "tee_verification_unavailable",
  },
});

function teeDown(): Response {
  return new Response(teeDownBody, {
    status: 503,
    statusText: "Service Unavailable",
    headers: { "content-type": "application/json", "retry-after": "30" },
  });
}

function completion(text: string): Response {
  return Response.json({
    id: "fixture",
    object: "chat.completion",
    created: 1,
    model: TEE_MODEL,
    choices: [
      {
        index: 0,
        message: { role: "assistant", content: text },
        finish_reason: "stop",
      },
    ],
    usage: { prompt_tokens: 10, completion_tokens: 2, total_tokens: 12 },
  });
}

function scripted(responses: (() => Response)[]): ReturnType<
  typeof mock<() => Promise<Response>>
> & { preconnect: typeof fetch.preconnect } {
  const queue = [...responses];
  return Object.assign(
    mock(async () => (queue.shift() ?? teeDown)()),
    { preconnect: fetch.preconnect },
  );
}

/** Lets the mocked catalog answers arrive; fake timers do not hold these back. */
async function settled(): Promise<void> {
  for (let turn = 0; turn < 50; turn++) {
    await Promise.resolve();
  }
}

afterEach(() => {
  clearRouteStalls();
});

describe("provider model hold", () => {
  it("holds the paused catalog route before dispatch and clears it when listed as available", async () => {
    const now = Date.now();
    const otherModel = "qwen/qwen3.8-27b-uncensored";
    updateNanoGptCatalogModelHolds([
        { id: TEE_MODEL, status: "paused", available: false, unavailable_reason: "tee_verification" },
        { id: otherModel, status: "active", available: true },
      ], now);
    expect(activeProviderModelHolds(now)).toMatchObject([
      { providerModel: TEE_MODEL, code: "tee_verification_unavailable" },
    ]);

    const logger = createEndpointLogger(false, "en-US");
    const request = scripted([() => completion("Back.")]);
    const nano = createNanoGPT(logger, request);
    await expect(
      generateText({ model: nano.chat(TEE_MODEL), prompt: "Offline fixture" }),
    ).rejects.toMatchObject({ statusCode: 503, isRetryable: false });
    expect(request).not.toHaveBeenCalled();

    updateNanoGptCatalogModelHolds([{ id: TEE_MODEL, status: "active", available: true }], now + 1);
    expect(activeProviderModelHold(ApiProvider.NANO_GPT, TEE_MODEL, now + 1)).toBeUndefined();
    const answer = await generateText({
      model: nano.chat(TEE_MODEL),
      prompt: "Offline fixture",
    });
    expect(answer.text).toBe("Back.");
    expect(request).toHaveBeenCalledTimes(1);
  });

  it("reads each enclave model on its own clock, so a listed pause never lapses", async () => {
    const asked: string[] = [];
    const fetched = spyOn(globalThis, "fetch").mockImplementation(
      Object.assign(
        async (input: string | URL | Request) => {
          const url = input instanceof Request ? input.url : String(input);
          asked.push(url);
          return url.includes(TEE_MODEL)
            ? Response.json({ id: TEE_MODEL, status: "paused", available: false, unavailable_reason: "tee_verification" })
            : new Response("", { status: 404 });
        },
        { preconnect: fetch.preconnect },
      ),
    );
    jest.useFakeTimers();
    try {
      watchNanoGptCatalogModelHolds();
      watchNanoGptCatalogModelHolds();
      await settled();
      // One read per model, although two callers asked.
      expect(asked.length).toBeGreaterThan(1);
      expect(new Set(asked).size).toBe(asked.length);
      expect(asked.every((url) => url.includes("/models/TEE/"))).toBe(true);
      const first = activeProviderModelHold(ApiProvider.NANO_GPT, TEE_MODEL);
      if (!first) {
        return expect.unreachable("catalog hold expected");
      }
      // Nobody renders a page, and the vendor still lists the model as paused.
      for (let read = 0; read < 4; read++) {
        jest.advanceTimersByTime(PROVIDER_MODEL_REPROBE_MS / 2);
        await settled();
      }
      expect(Date.now()).toBeGreaterThan(first.until);
      expect(
        activeProviderModelHold(ApiProvider.NANO_GPT, TEE_MODEL),
      ).toBeDefined();
    } finally {
      clearInterval(globalThis.__vibeNanoGptCatalogWatch);
      globalThis.__vibeNanoGptCatalogWatch = undefined;
      jest.useRealTimers();
      fetched.mockRestore();
    }
  });

  it("keeps a completion hold when the catalog and the completion service disagree", () => {
    const now = Date.now();
    const { hold } = recordProviderModelHold(ApiProvider.NANO_GPT, TEE_MODEL, {
      code: "tee_verification_unavailable",
      holdMs: MIN_PROVIDER_MODEL_HOLD_MS,
      refusal: { status: 503, statusText: "Service Unavailable", body: teeDownBody, contentType: "application/json" },
    }, now);
    updateNanoGptCatalogModelHolds([{ id: TEE_MODEL, status: "paused", available: false, unavailable_reason: "tee_verification" }], now + 1);
    expect(activeProviderModelHold(ApiProvider.NANO_GPT, TEE_MODEL, now + 1)).toBe(hold);
    updateNanoGptCatalogModelHolds([{ id: TEE_MODEL, status: "active", available: true }], now + 2);
    expect(activeProviderModelHold(ApiProvider.NANO_GPT, TEE_MODEL, now + 2)).toBe(hold);
  });

  it("hold length follows the provider's Retry-After within a floor and a cap", () => {
    expect(providerModelHoldMs(30_000)).toBe(MIN_PROVIDER_MODEL_HOLD_MS);
    expect(providerModelHoldMs(240_000)).toBe(240_000);
    expect(providerModelHoldMs(10 * 3_600_000)).toBe(ROUTE_STALL_HOLD_MS);
    expect(providerModelHoldMs(Number.NaN)).toBe(PROVIDER_MODEL_REPROBE_MS);
  });

  it("holds the route on the first model-down answer and answers held requests locally", async () => {
    const logger = createEndpointLogger(false, "en-US");
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    spyOn(logger, "info").mockImplementation(() => undefined);
    const request = scripted([teeDown]);
    const nano = createNanoGPT(logger, request);

    const startedAt = Date.now();
    const refusal = await generateText({
      model: nano.chat(TEE_MODEL),
      prompt: "Offline fixture",
    }).catch((caught: Error) => caught);
    // One request, no Retry-After waits.
    expect(refusal).toMatchObject({ statusCode: 503, isRetryable: false });
    expect(request).toHaveBeenCalledTimes(1);
    expect(Date.now() - startedAt).toBeLessThan(5_000);

    const hold = activeProviderModelHold(ApiProvider.NANO_GPT, TEE_MODEL);
    expect(hold?.code).toBe("tee_verification_unavailable");
    expect(
      isRouteStalled({ apiProvider: ApiProvider.NANO_GPT, providerModel: TEE_MODEL }),
    ).toBe(true);
    // Another model on the same provider keeps serving.
    expect(
      isRouteStalled({
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "qwen/qwen3.8-27b-uncensored",
      }),
    ).toBe(false);

    // A held request: answered from the recorded refusal, nothing sent.
    await expect(
      generateText({ model: nano.chat(TEE_MODEL), prompt: "Offline fixture" }),
    ).rejects.toMatchObject({ statusCode: 503, responseBody: teeDownBody, isRetryable: false });
    expect(request).toHaveBeenCalledTimes(1);
    // The provider failure: one error row per route episode.
    expect(error).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledWith(
      "[NanoGPT] Provider reported the model down: route held",
      expect.objectContaining({
        upstreamErrorCode: "tee_verification_unavailable",
        status: 503,
      }),
    );
  });

  it("lists the held route for the picker and names the model in the chat error", async () => {
    const logger = createEndpointLogger(false, "en-US");
    spyOn(logger, "error").mockImplementation(() => undefined);
    spyOn(logger, "info").mockImplementation(() => undefined);
    const nano = createNanoGPT(logger, scripted([teeDown]));
    await generateText({ model: nano.chat(TEE_MODEL), prompt: "Offline fixture" }).catch(
      () => undefined,
    );

    const heldRoutes = activeProviderModelHolds().map((hold) => ({
      apiProvider: hold.apiProvider,
      providerModel: hold.providerModel,
      until: hold.until,
      code: hold.code,
    }));
    const teeRoute = chatModelOptionsPool.find(
      (option) => option.id === ChatModelId.QWEN_3_8_27B_UNCENSORED_TEE,
    );
    if (!teeRoute) {
      return expect.unreachable("Qwen 3.8 27B Uncensored TEE route is required");
    }
    expect(isRouteProviderPaused(teeRoute, { heldRoutes })?.code).toBe(
      "tee_verification_unavailable",
    );
    expect(isRouteProviderPaused(teeRoute, {})).toBeUndefined();
    const held = heldRoutes[0];
    if (!held) {
      return expect.unreachable("one held route expected");
    }
    expect(isRouteProviderPaused(teeRoute, { heldRoutes }, held.until)).toBeUndefined();

    const hold = activeModelHoldForModel(ChatModelId.QWEN_3_8_27B_UNCENSORED_TEE);
    if (!hold) {
      return expect.unreachable("model hold expected");
    }
    const { t } = aiStreamScopedTranslation.scopedT("en-US");
    const message = modelDownMessage(t, hold, ChatModelId.QWEN_3_8_27B_UNCENSORED_TEE);
    expect(message).toContain("Qwen 3.8 27B Uncensored TEE");
    expect(message).toContain("temporarily down");
    expect(message).toContain("UTC");
  });

  it("clears the hold when the route answers again after the hold", async () => {
    const logger = createEndpointLogger(false, "en-US");
    spyOn(logger, "error").mockImplementation(() => undefined);
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    const request = scripted([teeDown, () => completion("Back.")]);
    const nano = createNanoGPT(logger, request);
    await generateText({ model: nano.chat(TEE_MODEL), prompt: "Offline fixture" }).catch(
      () => undefined,
    );
    const hold = activeProviderModelHold(ApiProvider.NANO_GPT, TEE_MODEL);
    if (!hold) {
      return expect.unreachable("model hold expected");
    }
    // Past the hold: the next request probes the provider.
    const realNow = Date.now;
    const now = spyOn(Date, "now").mockImplementation(() => hold.until + 1);
    try {
      const answer = await generateText({
        model: nano.chat(TEE_MODEL),
        prompt: "Offline fixture",
      });
      expect(answer.text).toBe("Back.");
    } finally {
      now.mockRestore();
    }
    expect(Date.now).toBe(realNow);
    expect(request).toHaveBeenCalledTimes(2);
    expect(activeProviderModelHolds()).toEqual([]);
    expect(info).toHaveBeenCalledWith(
      "[NanoGPT] Model route answered again: hold cleared",
      expect.objectContaining({ upstreamErrorCode: "tee_verification_unavailable" }),
    );
  });
});
