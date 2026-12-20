import { APICallError } from "ai";
import { expect, it, spyOn } from "bun:test";
import { createEndpointLogger } from "next-vibe/logger/server";

import { ApiProvider } from "../../../models/models";
import { chatModelOptionsPool } from "../../models";
import { PROVIDER_FAILURE_LOGGED_HEADER } from "../../providers/shared/provider-failure-receipt";
import { logRouteRefusalOutcome } from "./route-refusal-failover";

it("keeps a no-alternate outcome attached to the provider's recorded failure", () => {
  const logger = createEndpointLogger(false, "en-US");
  const error = spyOn(logger, "error").mockImplementation(() => undefined);
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  const refused = chatModelOptionsPool.find(
    (model) => model.apiProvider === ApiProvider.NANO_GPT,
  );
  if (!refused) {
    expect.unreachable("NanoGPT route missing");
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
    logRouteRefusalOutcome(
      refused,
      {
        ...outcome,
        error: new APICallError({
          ...refusal,
          responseHeaders: { [PROVIDER_FAILURE_LOGGED_HEADER]: "1" },
        }),
      },
      context,
      undefined,
    );
    expect(error).toHaveBeenCalledTimes(1);
    expect(info).toHaveBeenCalledTimes(1);
  } finally {
    error.mockRestore();
    info.mockRestore();
  }
});
