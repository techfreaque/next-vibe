import { expect, it, mock } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import { agentEnv } from "../../env";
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
        requestId: "aiml-video-fixture",
        edgeRequestId: "aabbccddeeff1234-FRA",
      },
    });
    expect(send).toHaveBeenCalledTimes(1);
    expect(onProviderJobId).not.toHaveBeenCalled();
  } finally {
    agentEnv.AIMLAPI_API_KEY = originalKey;
  }
});
