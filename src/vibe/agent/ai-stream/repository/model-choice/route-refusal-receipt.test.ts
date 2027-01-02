import { APICallError } from "ai";
import { expect, it, spyOn } from "bun:test";
import { createEndpointLogger } from "next-vibe/logger/server";

import { ApiProvider } from "../../../models/models";
import { ChatModelId, chatModelOptionsPool } from "../../models";
import {
  isProviderRequestFailureLogged,
  PROVIDER_FAILURE_LOGGED_HEADER,
  PROVIDER_FAILURE_PENDING_HEADER,
} from "../../providers/wire/provider-failure-receipt";
import { logRouteRefusalOutcome } from "./route-refusal-failover";

it("keeps each NanoGPT policy failure paired with its own replacement outcome", () => {
  const logger = createEndpointLogger(false, "en-US");
  const error = spyOn(logger, "error").mockImplementation(() => undefined);
  const routes = chatModelOptionsPool.filter(
    (model) => model.id === ChatModelId.GLM_5_3_UNCENSORED,
  );
  const refused = routes.find((route) => route.apiProvider === ApiProvider.NANO_GPT);
  const next = routes.find((route) => route.apiProvider === ApiProvider.OPENUNCENSORED);
  if (!refused || !next) {
    expect.unreachable("GLM routes missing");
  }
  const context = { logger, threadId: null, source: "chat" as const };
  const refusal = (requestId: string): APICallError => new APICallError({
    message: "Your request was blocked by safety filters",
    url: "https://provider.test/completions",
    requestBodyValues: {},
    statusCode: 400,
    responseHeaders: { "x-request-id": requestId },
  });
  try {
    logRouteRefusalOutcome(refused, {
      kind: "content-policy",
      error: refusal("fixture-no-replacement"),
      nextError: null,
      recovered: false,
      ending: "no-other-route",
    }, context, undefined);
    logRouteRefusalOutcome(refused, {
      kind: "content-policy",
      error: refusal("fixture-refused"),
      nextError: null,
      recovered: true,
      ending: "recovered",
      replacementStream: {
        responseId: null,
        requestId: "fixture-replacement",
        finishReason: "tool-calls",
        reasoningChars: 24,
        textChars: 100,
      },
    }, context, next);
    expect(error).toHaveBeenNthCalledWith(
      1,
      "[Route failover] Provider filtered an uncensored route",
      expect.objectContaining({ occurrenceEvidence: expect.objectContaining({
        providerRequestId: "fixture-no-replacement",
        upstreamStatus: 400,
        replacementRequestId: null,
        replacementFinish: null,
        recovered: false,
        ending: "no-other-route",
      }) }),
    );
    expect(error).toHaveBeenNthCalledWith(
      2,
      "[Route failover] Provider filtered an uncensored route",
      expect.objectContaining({ occurrenceEvidence: expect.objectContaining({
        providerRequestId: "fixture-refused",
        upstreamStatus: 400,
        replacementRequestId: "fixture-replacement",
        replacementFinish: "tool-calls",
        recovered: true,
        ending: "recovered",
      }) }),
    );
  } finally {
    error.mockRestore();
  }
});

it("keeps both HTTP receipts when Venice and its replacement filter the same request", () => {
  const logger = createEndpointLogger(false, "en-US");
  using error = spyOn(logger, "error").mockImplementation(() => undefined);
  const routes = chatModelOptionsPool.filter(
    (model) => model.id === ChatModelId.KIMI_K3_1_PRO_OBLITERATUS,
  );
  const refused = routes.find((route) => route.apiProvider === ApiProvider.VENICE_AI);
  const next = routes.find((route) => route.apiProvider === ApiProvider.NANO_GPT);
  if (!refused || !next) {
    expect.unreachable("fixture routes missing");
  }
  logRouteRefusalOutcome(
    refused,
    {
      kind: "content-policy",
      error: new APICallError({
        message: "Content policy refusal",
        url: "https://provider.test/completions",
        requestBodyValues: {},
        statusCode: 422,
        responseHeaders: { "x-venice-request-id": "fixture-original" },
      }),
      nextError: new APICallError({
        message: "Content policy refusal",
        url: "https://replacement.test/completions",
        requestBodyValues: {},
        statusCode: 400,
        responseHeaders: { "x-request-id": "fixture-replacement" },
        data: { error: { code: "content_policy_violation" } },
      }),
      recovered: false,
      ending: "next-route-failed",
    },
    { logger, threadId: null, source: "chat" },
    next,
  );
  expect(error).toHaveBeenCalledTimes(1);
  expect(error).toHaveBeenCalledWith(
    "[Route failover] Provider filtered an uncensored route",
    expect.objectContaining({
      occurrenceEvidence: expect.objectContaining({
        providerRequestId: "fixture-original",
        upstreamStatus: 422,
        replacementProvider: ApiProvider.NANO_GPT,
        replacementProviderModel: next.providerModel,
        replacementRequestId: "fixture-replacement",
        replacementStatus: 400,
        replacementCode: "content_policy_violation",
        recovered: false,
        ending: "next-route-failed",
      }),
    }),
  );
});

it("keeps routing outcomes attached to the provider's recorded failure", () => {
  const logger = createEndpointLogger(false, "en-US");
  const error = spyOn(logger, "error").mockImplementation(() => undefined);
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  const routes = chatModelOptionsPool.filter(
    (model) => model.id === ChatModelId.GLM_5_3_UNCENSORED,
  );
  const refused = routes.find(
    (model) => model.apiProvider === ApiProvider.NANO_GPT,
  );
  const next = routes.find(
    (model) => model.apiProvider === ApiProvider.OPENUNCENSORED,
  );
  if (!refused || !next) {
    expect.unreachable("GLM routes missing");
    return;
  }
  const context = {
    logger,
    threadId: null,
    source: "chat",
  } satisfies Parameters<typeof logRouteRefusalOutcome>[2];
  const refusal = {
    message: "model_overloaded",
    url: "https://provider.example/chat",
    requestBodyValues: {},
    statusCode: 429,
    isRetryable: false,
  };
  const outcome = {
    kind: "upstream-overloaded",
    recovered: false,
    ending: "no-other-route",
    error: new APICallError(refusal),
    nextError: null,
  } satisfies Parameters<typeof logRouteRefusalOutcome>[1];
  try {
    logRouteRefusalOutcome(refused, outcome, context, undefined);
    expect(error).toHaveBeenCalledTimes(1);
    const recorded = {
      ...outcome,
      error: new APICallError({
        ...refusal,
        responseHeaders: { [PROVIDER_FAILURE_LOGGED_HEADER]: "1" },
      }),
    };
    logRouteRefusalOutcome(refused, recorded, context, undefined);
    logRouteRefusalOutcome(
      refused,
      { ...recorded, ending: "recovered", recovered: true },
      context,
      next,
    );
    expect(error).toHaveBeenCalledTimes(1);
    expect(info.mock.calls.map(([message]) => message)).toEqual([
      "[Route failover] No other route for the recorded provider failure",
      "[Route failover] Recovered the recorded provider failure",
    ]);
  } finally {
    error.mockRestore();
    info.mockRestore();
  }
});

it.each([PROVIDER_FAILURE_LOGGED_HEADER, PROVIDER_FAILURE_PENDING_HEADER])(
  "attributes the empty replacement to its provider when the original has %s",
  (receiptHeader) => {
    const logger = createEndpointLogger(false, "en-US");
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    const routes = chatModelOptionsPool.filter(
      (model) => model.id === ChatModelId.KIMI_K3_1_PRO_OBLITERATUS,
    );
    const refused = routes.find((route) => route.apiProvider === ApiProvider.NANO_GPT);
    const next = routes.find((route) => route.apiProvider === ApiProvider.VENICE_AI);
    if (!refused || !next) {
      expect.unreachable("Kimi routes missing");
      return;
    }
    const context = { logger, threadId: null, source: "chat" as const };
    const responseId = `fixture-venice-reasoning-${receiptHeader}`;
    const requestId = `fixture-venice-http-${receiptHeader}`;
    const outcome = {
      kind: "upstream-overloaded",
      recovered: false,
      ending: "next-route-empty",
      error: new APICallError({
        message: "Model overloaded",
        url: "https://provider.test/completions",
        requestBodyValues: {},
        statusCode: 503,
        responseHeaders: { [receiptHeader]: "1" },
      }),
      nextError: null,
      replacementStream: { responseId, requestId, finishReason: "stop", reasoningChars: 150, textChars: 0 },
    } satisfies Parameters<typeof logRouteRefusalOutcome>[1];

    logRouteRefusalOutcome(refused, outcome, context, next);
    expect(error).toHaveBeenCalledWith(
      "[Route failover] Replacement provider returned no answer",
      expect.objectContaining({
        apiProvider: ApiProvider.VENICE_AI,
        providerModel: next.providerModel,
        kind: "upstream-empty-response",
        providerStepEvidence: expect.objectContaining({ replacementStream: outcome.replacementStream }),
      }),
    );
    expect(isProviderRequestFailureLogged(responseId)).toBe(true);
    expect(isProviderRequestFailureLogged(requestId)).toBe(true);

    logRouteRefusalOutcome(refused, outcome, context, next);
    expect(error).toHaveBeenCalledTimes(1);
    expect(info).toHaveBeenCalledWith(
      "[Route failover] Both provider failures already recorded",
      expect.any(Object),
    );
  },
);

it("lets the chat loop know a broken answer with no route left is logged", () => {
  const logger = createEndpointLogger(false, "en-US");
  const error = spyOn(logger, "error").mockImplementation(() => undefined);
  const refused = chatModelOptionsPool.find(
    (model) => model.id === ChatModelId.DEEPSEEK_1214_OBLITERATUS,
  );
  if (!refused) {
    expect.unreachable("Venice route missing");
  }
  try {
    logRouteRefusalOutcome(
      refused,
      {
        kind: "answer-interrupted",
        recovered: false,
        ending: "no-other-route",
        error: new Error("stream failed: the response ended"),
        nextError: null,
        refusedStream: { requestId: "request-2", responseId: "chatcmpl-2" },
      },
      { logger, threadId: null, source: "chat" },
      undefined,
    );
    expect(error).toHaveBeenCalledTimes(1);
    expect(isProviderRequestFailureLogged("chatcmpl-2")).toBe(true);
  } finally {
    error.mockRestore();
  }
});
