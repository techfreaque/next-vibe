import { APICallError } from "ai";
import { expect, mock, test } from "bun:test";
import { createEndpointLogger } from "next-vibe/logger/server";

import { imageVisionModelOptions } from "../../vision-models";
import { describeWithVisionFallback } from "./vision-describe";

test("keeps one provider report for moderation on the only still-frame route", async () => {
  const model = imageVisionModelOptions[0];
  if (!model) {
    expect.unreachable("Expected a vision model for the offline fixture");
  }
  const logger = createEndpointLogger(false, "en-US");
  const warn = mock<typeof logger.warn>(() => undefined);
  const error = mock<typeof logger.error>(() => undefined);
  const info = mock<typeof logger.info>(() => undefined);
  const outcome = await describeWithVisionFallback({
    model,
    mediaSource: "storage-file",
    resolveFallback: () => null,
    run: () =>
      Promise.reject(
        new APICallError({
          message: "PROHIBITED_CONTENT",
          url: "https://provider.example.test/vision",
          requestBodyValues: {},
          statusCode: 403,
          responseHeaders: { "x-generation-id": "gen-frames-refused" },
          isRetryable: false,
        }),
      ),
    logger: { ...logger, warn, error, info },
    logTag: "[DescribeVideo] Frames",
  });

  expect(outcome).toMatchObject({ ok: false, contentRefused: true });
  expect(warn.mock.calls.map(([message]) => message)).toEqual([
    "[DescribeVideo] Frames Vision model refused by provider moderation",
  ]);
  expect(warn.mock.calls[0]?.[1]).toMatchObject({
    visionAttempt: { requestId: "gen-frames-refused", upstreamStatus: 403 },
  });
  expect(error).not.toHaveBeenCalled();
  expect(info.mock.calls.map(([message]) => message)).toContain(
    "[DescribeVideo] Frames Vision description ended after provider moderation",
  );
});

test.each([
  {
    provider: "NanoGPT",
    message:
      "Access to OpenAI models (GPT) is temporarily restricted for this account because of content policy violations. Current restriction ends at 2026-12-31 12:38 UTC.",
    error: { code: "account_temporarily_restricted" },
  },
  {
    provider: "AI/ML API",
    message:
      "Usage policy restriction: access to openai models is closed for this account after usage policy violations reported by the provider. Other models remain available.",
    error: { data: { kind: "err_trust_provider_closed" } },
  },
])(
  "reports the pause of our $provider account as an outage, not as a refusal of the image",
  async ({ message, error }) => {
    const model =
      imageVisionModelOptions.find((option) => option.provider === "openAI") ??
      imageVisionModelOptions[0];
    if (!model) {
      expect.unreachable("Expected a vision model for the offline fixture");
    }
    const outcome = await describeWithVisionFallback({
      model,
      mediaSource: "storage-file",
      resolveFallback: () => null,
      run: () =>
        Promise.reject(
          new APICallError({
            message,
            url: "https://provider.example.test/vision",
            requestBodyValues: {},
            statusCode: 403,
            responseBody: JSON.stringify({ error: { ...error, message } }),
            isRetryable: false,
          }),
        ),
      logger: createEndpointLogger(false, "en-US"),
      logTag: "[DescribeImage]",
    });

    expect(outcome).toMatchObject({ ok: false, modelPaused: true });
    expect(outcome).not.toHaveProperty("contentRefused");
    expect(outcome).toHaveProperty(
      "reason",
      expect.not.stringMatching(/restrict|violation|account|openai models/i),
    );
  },
);
