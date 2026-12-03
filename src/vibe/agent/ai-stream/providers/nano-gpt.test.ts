import { generateText } from "ai";
import { describe, expect, it, spyOn } from "bun:test";
import { createEndpointLogger } from "next-vibe/logger/server";

import { createNanoGPT } from "./nano-gpt";

describe("NanoGPT upstream errors", () => {
  it("preserves the SDK error and retry hint while logging stable model outage evidence", async () => {
    const reporter = createEndpointLogger(false, "en-US");
    const error = spyOn(reporter, "error").mockImplementation(() => undefined);
    const modelId = "TheDrummer/Artemis-v1.1";
    const body = JSON.stringify({
      error: {
        message: "Model temporarily unavailable. Supplier detail fixture.",
        type: "service_unavailable",
        code: "model_temporarily_unavailable",
      },
    });
    const fetchImpl = Object.assign(
      async () =>
        new Response(body, {
          status: 503,
          headers: {
            "content-type": "application/json",
            "retry-after": "30",
            "x-request-id": "nano-outage-fixture",
          },
        }),
      { preconnect: fetch.preconnect },
    );
    const model = createNanoGPT(reporter, fetchImpl).chat(modelId);

    await expect(
      generateText({ model, prompt: "Offline fixture", maxRetries: 0 }),
    ).rejects.toMatchObject({
      statusCode: 503,
      responseBody: body,
      responseHeaders: { "retry-after": "30" },
    });
    expect(error).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledWith("[NanoGPT] API Error", {
      status: 503,
      upstreamResponseKind: "api",
      upstreamErrorCode: "model_temporarily_unavailable",
      model: modelId,
      providerStepEvidence: expect.objectContaining({
        providerRequestId: "nano-outage-fixture",
        retryAfter: "30",
        requestShape: expect.objectContaining({ parsed: true, messages: 1 }),
      }),
    });
    expect(JSON.stringify(error.mock.calls)).not.toContain("Supplier detail fixture.");
  });
});
