import { expect, it, mock } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import {
  hasReportedHttpRefusal,
  httpFailureSource,
} from "next-vibe/logger/security-event";
import { createEndpointLogger } from "next-vibe/logger/server";

import {
  activeProviderFamilyHold,
  clearRouteStalls,
} from "../../../ai-stream/providers/routing/route-stall-breaker";
import { agentEnv } from "../../../env";
import { ApiProvider } from "../../../models/models";
import { generateVideoWithAimlapi } from "./aimlapi";

it("keeps the supplier receipt for a video submit rejected before a job exists", async () => {
  const originalKey = agentEnv.AIMLAPI_API_KEY;
  agentEnv.AIMLAPI_API_KEY = "local-provider-fixture";
  try {
    const reason = "The account is restricted.";
    const send = mock(async () =>
      Response.json(
        { message: reason },
        {
          status: 403,
          headers: {
            "x-request-id": "aiml-video-fixture",
            "cf-ray": "aabbccddeeff1234-FRA",
          },
        },
      ),
    );
    const logger = createEndpointLogger(false, defaultLocale);
    const error = mock<typeof logger.error>(() => undefined);
    const onProviderJobId = mock(() => undefined);
    const model = "google/veo-3.1-i2v-fast";
    const result = await generateVideoWithAimlapi({
      providerModel: model,
      prompt: "A paper kite moves across the sky",
      safetyIdentifier: "a".repeat(64),
      durationSeconds: 4,
      locale: defaultLocale,
      fetchImpl: Object.assign(send, { preconnect: fetch.preconnect }),
      logger: { ...logger, error },
      onProviderJobId,
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.message).toContain(reason);
    }
    expect(error.mock.calls[0]?.[0]).toBe("[AIMLAPI Video] Submit failed");
    expect(error.mock.calls[0]?.[1]).toMatchObject({
      status: 403,
      occurrenceEvidence: {
        model,
        status: 403,
        providerRequestId: "aiml-video-fixture",
        edgeRequestId: "aabbccddeeff1234-FRA",
      },
    });
    expect(
      activeProviderFamilyHold(ApiProvider.AIMLAPI, "google/veo-3.1-t2v"),
    ).toBeUndefined();
    expect(send).toHaveBeenCalledTimes(1);
    expect(onProviderJobId).not.toHaveBeenCalled();
  } finally {
    clearRouteStalls();
    agentEnv.AIMLAPI_API_KEY = originalKey;
  }
});

it("tells the reason of a refusal whose envelope holds a numeric status", async () => {
  const originalKey = agentEnv.AIMLAPI_API_KEY;
  agentEnv.AIMLAPI_API_KEY = "local-provider-fixture";
  try {
    const reason = "The reference photo cannot be used.";
    const send = mock(async () =>
      Response.json(
        {
          title: "Bad Request",
          status: 400,
          message: reason,
          requestId: "aiml-refusal-fixture",
          timestamp: "2026-12-30T22:51:19.923Z",
          error: { message: reason },
        },
        { status: 400 },
      ),
    );
    const logger = createEndpointLogger(false, defaultLocale);
    const error = mock<typeof logger.error>(() => undefined);
    const result = await generateVideoWithAimlapi({
      providerModel: "aimlapi/seedance-2.5-uncensored",
      prompt: "A paper kite moves across the sky",
      safetyIdentifier: "a".repeat(64),
      durationSeconds: 5,
      locale: defaultLocale,
      fetchImpl: Object.assign(send, { preconnect: fetch.preconnect }),
      logger: { ...logger, error },
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.message).toContain(reason);
      expect(result.message).not.toContain("aiml-refusal-fixture");
    }
    // One reason is one error group: no id or time of the request in it.
    expect(error.mock.calls[0]?.[1]).toMatchObject({ error: reason });
  } finally {
    clearRouteStalls();
    agentEnv.AIMLAPI_API_KEY = originalKey;
  }
});

it("reports an account restriction without asking the user to change the prompt", async () => {
  const originalKey = agentEnv.AIMLAPI_API_KEY;
  agentEnv.AIMLAPI_API_KEY = "local-provider-fixture";
  try {
    const send = mock(async () =>
      Response.json(
        {
          title: "Access restricted",
          detail: {
            message:
              "Usage Policy Restriction: requests are disabled for this account after usage policy violations.",
          },
        },
        { status: 403, headers: { "x-request-id": "aiml-account-fixture" } },
      ),
    );
    const logger = createEndpointLogger(false, defaultLocale);
    const error = mock<typeof logger.error>(() => undefined);
    const onProviderJobId = mock(() => undefined);
    const result = await generateVideoWithAimlapi({
      providerModel: "google/veo-3.1-t2v",
      prompt: "A paper kite moves across the sky",
      safetyIdentifier: "a".repeat(64),
      durationSeconds: 8,
      locale: defaultLocale,
      fetchImpl: Object.assign(send, { preconnect: fetch.preconnect }),
      logger: { ...logger, error },
      onProviderJobId,
    });

    expect(result).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
    });
    if (!result.success) {
      expect(result.message).toContain("You were not charged");
      expect(result.message).not.toContain("usage policy violations");
      expect(httpFailureSource(result)?.denialCode).toBe("aimlapi-video-account-policy");
      expect(hasReportedHttpRefusal(result)).toBe(true);
    }
    expect(error.mock.calls[0]?.[0]).toBe(
      "[AIMLAPI Video] Provider restricted video requests for the account",
    );
    expect(error.mock.calls[0]?.[1]).toMatchObject({
      occurrenceEvidence: {
        providerRequestId: "aiml-account-fixture",
        status: 403,
      },
    });
    expect(
      activeProviderFamilyHold(ApiProvider.AIMLAPI, "google/veo-3.1-t2v"),
    ).toBeDefined();
    expect(send).toHaveBeenCalledTimes(1);
    expect(onProviderJobId).not.toHaveBeenCalled();
  } finally {
    clearRouteStalls();
    agentEnv.AIMLAPI_API_KEY = originalKey;
  }
});

it.each([
  ["duration", "duration"],
  ["private sample value", null],
])("keeps safe validation evidence without a receipt for field %s", async (param, field) => {
  const originalKey = agentEnv.AIMLAPI_API_KEY;
  agentEnv.AIMLAPI_API_KEY = "local-provider-fixture";
  try {
    const send = mock(async () =>
      Response.json(
        { error: { param, message: "Private sample message" } },
        { status: 400 },
      ),
    );
    const logger = createEndpointLogger(false, defaultLocale);
    const error = mock<typeof logger.error>(() => undefined);
    const result = await generateVideoWithAimlapi({
      providerModel: "aimlapi/seedance-2.5-uncensored",
      prompt: "A paper kite moves across the sky",
      safetyIdentifier: "a".repeat(64),
      durationSeconds: 5,
      locale: defaultLocale,
      fetchImpl: Object.assign(send, { preconnect: fetch.preconnect }),
      logger: { ...logger, error },
    });

    expect(result).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.BAD_REQUEST,
    });
    expect(error.mock.calls[0]?.[0]).toBe("[AIMLAPI Video] Submit failed");
    expect(error.mock.calls[0]?.[1]).toMatchObject({
      occurrenceEvidence: {
        model: "aimlapi/seedance-2.5-uncensored",
        status: 400,
        rejectedField: field,
        refusalKind: field === null ? "unclassified" : "request-field",
      },
    });
    expect(error.mock.calls[0]?.[1]).not.toMatchObject({
      occurrenceEvidence: expect.objectContaining({ error: expect.anything() }),
    });
  } finally {
    clearRouteStalls();
    agentEnv.AIMLAPI_API_KEY = originalKey;
  }
});
