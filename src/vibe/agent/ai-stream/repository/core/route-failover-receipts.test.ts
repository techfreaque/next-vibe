import { APICallError } from "@ai-sdk/provider";
import { expect, it, mock } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import { ApiProvider } from "../../../models/models";
import { ChatModelId, chatModelOptionsPool } from "../../models";
import { markProviderFailureLogged } from "../../providers/shared/provider-failure-receipt";
import { logRouteRefusalOutcome } from "./route-refusal-failover";

it.each([true, false])(
  "keeps a failed route transition once the provider errors are recorded (alternate recorded: %s)",
  (alternateLogged) => {
    const logger = createEndpointLogger(false, defaultLocale);
    const error = mock<typeof logger.error>(() => undefined);
    const info = mock<typeof logger.info>(() => undefined);
    const primary = chatModelOptionsPool.find(
      (option) =>
        option.id === ChatModelId.CLAUDE_SONNET_5_5 &&
        option.apiProvider === ApiProvider.NANO_GPT,
    );
    const alternate = chatModelOptionsPool.find(
      (option) =>
        option.id === ChatModelId.CLAUDE_SONNET_5_5 &&
        option.apiProvider === ApiProvider.AIMLAPI,
    );
    if (!primary || !alternate) {
      expect.unreachable("Expected both configured provider routes");
      return;
    }

    const primaryError = markProviderFailureLogged(
      new APICallError({
        message: "Provider account balance too low",
        url: "https://provider.test/completions",
        requestBodyValues: {},
        statusCode: 402,
        responseHeaders: { "x-request-id": "fixture-primary" },
      }),
    );
    const alternateError = new APICallError({
      message: "Forbidden",
      url: "https://alternate.test/completions",
      requestBodyValues: {},
      statusCode: 403,
      responseHeaders: { "x-request-id": "fixture-alternate" },
    });
    if (alternateLogged) {
      markProviderFailureLogged(alternateError);
    }

    logRouteRefusalOutcome(
      primary,
      {
        kind: "insufficient-balance",
        ending: "next-route-failed",
        recovered: false,
        error: primaryError,
        nextError: alternateError,
      },
      { logger: { ...logger, info, error }, threadId: null, source: "chat" },
      alternate,
    );

    if (alternateLogged) {
      expect(error).not.toHaveBeenCalled();
      expect(info.mock.calls[0]?.[0]).toBe(
        "[Route failover] Both provider failures already recorded",
      );
      expect(info.mock.calls[0]?.[1]).toMatchObject({
        providerStepEvidence: {
          refusedAttempt: { providerRequestId: "fixture-primary", status: 402 },
          nextAttempt: { providerRequestId: "fixture-alternate", status: 403 },
        },
      });
    } else {
      expect(info).not.toHaveBeenCalled();
      expect(error.mock.calls[0]?.[0]).toBe(
        "[Route failover] Provider account balance too low",
      );
    }
  },
);
