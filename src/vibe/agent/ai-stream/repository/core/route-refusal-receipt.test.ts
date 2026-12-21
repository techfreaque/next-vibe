import { APICallError } from "ai";
import { expect, it, spyOn } from "bun:test";
import { createEndpointLogger } from "next-vibe/logger/server";

import { ApiProvider } from "../../../models/models";
import { ChatModelId, chatModelOptionsPool } from "../../models";
import {
  isProviderRequestFailureLogged,
  PROVIDER_FAILURE_LOGGED_HEADER,
  PROVIDER_FAILURE_PENDING_HEADER,
} from "../../providers/shared/provider-failure-receipt";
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
      expect.objectContaining({ occurrenceEvidence: {
        providerRequestId: "fixture-no-replacement",
        upstreamStatus: 400,
        replacementRequestId: null,
        replacementFinish: null,
        recovered: false,
        ending: "no-other-route",
      } }),
    );
    expect(error).toHaveBeenNthCalledWith(
      2,
      "[Route failover] Provider filtered an uncensored route",
      expect.objectContaining({ occurrenceEvidence: {
        providerRequestId: "fixture-refused",
        upstreamStatus: 400,
        replacementRequestId: "fixture-replacement",
        replacementFinish: "tool-calls",
        recovered: true,
        ending: "recovered",
      } }),
    );
  } finally {
    error.mockRestore();
  }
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
