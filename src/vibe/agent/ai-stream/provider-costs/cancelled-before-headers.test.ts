import { streamText } from "ai";
import { expect, it, mock } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import { ApiProvider } from "../../models/models";
import { createNanoGPT } from "../providers/nano-gpt/nano-gpt";
import { createVeniceAI } from "../providers/venice-ai";
import {
  type CancelEstimateRoute,
  withCancelledBeforeHeadersEstimate,
} from "./cancelled-before-headers";
import type {
  createUnreportedChatAttemptRecorder,
  UnreportedChatAttempt,
} from "./estimated-attempts";

const logger = createEndpointLogger(false, defaultLocale);

const veniceRoute: CancelEstimateRoute = {
  apiProvider: ApiProvider.VENICE_AI,
  id: "fixture-venice-route",
  providerModel: "fixture-venice-model",
  inputTokenCost: 1,
  outputTokenCost: 2,
};
const nanoRoute: CancelEstimateRoute = {
  apiProvider: ApiProvider.NANO_GPT,
  id: "fixture-nano-route",
  providerModel: "fixture-nano-model",
  inputTokenCost: 1,
  outputTokenCost: 2,
};

function recorderSpy(): {
  calls: Array<{ route: CancelEstimateRoute; attempt: UnreportedChatAttempt }>;
  create: typeof createUnreportedChatAttemptRecorder;
} {
  const calls: Array<{
    route: CancelEstimateRoute;
    attempt: UnreportedChatAttempt;
  }> = [];
  return {
    calls,
    create: (route) => (attempt) => {
      calls.push({ route, attempt });
    },
  };
}

/** The provider is still reading the prompt when the caller stops. */
function prefillUntilAbort(
  controller: AbortController,
): typeof globalThis.fetch {
  return Object.assign(
    mock(
      (_input: RequestInfo | URL, init?: RequestInit): Promise<Response> =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener("abort", () => {
            reject(
              new DOMException("The operation was aborted.", "AbortError"),
            );
          });
          controller.abort();
        }),
    ),
    { preconnect: fetch.preconnect },
  );
}

const chatBody = JSON.stringify({
  model: "fixture-body-model",
  stream: true,
  messages: [{ role: "user", content: "A long prompt" }],
});

it.each([
  ["Venice (shared prompt-engineered wrapper)", veniceRoute],
  ["NanoGPT (own fetch wrapper)", nanoRoute],
] as const)(
  "records a %s request cancelled before response headers (prod 2026-12-18 hhTicXzYjZua7LNC)",
  async (_name, route) => {
    const spy = recorderSpy();
    const controller = new AbortController();
    const fetchImpl = withCancelledBeforeHeadersEstimate(
      prefillUntilAbort(controller),
      [route],
      logger,
      { threadId: "fixture-thread", messageId: "fixture-message" },
      spy.create,
    );
    const provider =
      route.apiProvider === ApiProvider.VENICE_AI
        ? createVeniceAI(logger, fetchImpl)
        : createNanoGPT(logger, fetchImpl);
    const result = streamText({
      model: provider.chat(route.providerModel),
      prompt: "A long prompt the provider is still reading",
      maxRetries: 0,
      abortSignal: controller.signal,
    });
    await result.consumeStream();

    expect(spy.calls).toHaveLength(1);
    expect(spy.calls[0]?.route.apiProvider).toBe(route.apiProvider);
    expect(spy.calls[0]?.attempt).toMatchObject({
      endedBy: "cancelled",
      finishReason: null,
      outputChars: 0,
    });
    expect(spy.calls[0]?.attempt.requestChars).toBeGreaterThan(0);
  },
);

it("records a failover attempt under the route that received it", async () => {
  const spy = recorderSpy();
  const controller = new AbortController();
  const fetchImpl = withCancelledBeforeHeadersEstimate(
    prefillUntilAbort(controller),
    [nanoRoute, veniceRoute],
    logger,
    {},
    spy.create,
  );
  await fetchImpl("https://api.venice.ai/api/v1/chat/completions", {
    method: "POST",
    body: chatBody,
    signal: controller.signal,
  }).catch(() => null);

  expect(spy.calls.map(({ route }) => route.id)).toEqual([veniceRoute.id]);
});

it("records a host no route names under its provider at the primary tariff", async () => {
  const spy = recorderSpy();
  const controller = new AbortController();
  const fetchImpl = withCancelledBeforeHeadersEstimate(
    prefillUntilAbort(controller),
    [nanoRoute, undefined],
    logger,
    {},
    spy.create,
  );
  await fetchImpl("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    body: chatBody,
    signal: controller.signal,
  }).catch(() => null);

  expect(spy.calls[0]?.route).toMatchObject({
    apiProvider: ApiProvider.OPENROUTER,
    providerModel: "fixture-body-model",
    inputTokenCost: nanoRoute.inputTokenCost,
  });
});

it("records nothing for a failure without a cancel or a request never sent", async () => {
  const spy = recorderSpy();
  const failing = Object.assign(
    mock((): Promise<Response> => Promise.reject(new TypeError("fetch failed"))),
    { preconnect: fetch.preconnect },
  );
  const fetchImpl = withCancelledBeforeHeadersEstimate(
    failing,
    [veniceRoute],
    logger,
    {},
    spy.create,
  );
  await fetchImpl("https://api.venice.ai/api/v1/chat/completions", {
    method: "POST",
    body: chatBody,
    signal: new AbortController().signal,
  }).catch(() => null);
  const cancelled = new AbortController();
  cancelled.abort();
  await fetchImpl("https://api.venice.ai/api/v1/chat/completions", {
    method: "POST",
    body: chatBody,
    signal: cancelled.signal,
  }).catch(() => null);

  expect(failing).toHaveBeenCalledTimes(2);
  expect(spy.calls).toEqual([]);
});
