import { afterEach, beforeEach, expect, it, mock, spyOn } from "bun:test";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { createEndpointLogger } from "next-vibe/logger/server";
import sharp from "sharp";

import { agentEnv } from "../../env";
import { generateVideoWithOpenRouter } from "./openrouter";

let originalKey: typeof agentEnv.OPENROUTER_API_KEY;
beforeEach(() => {
  originalKey = agentEnv.OPENROUTER_API_KEY;
  agentEnv.OPENROUTER_API_KEY = "local-provider-fixture";
});
afterEach(() => {
  agentEnv.OPENROUTER_API_KEY = originalKey;
});

it("records a non-JSON submit outage without copying its body into the error log", async () => {
  const logger = createEndpointLogger(false, "en-US");
  const error = spyOn(logger, "error").mockImplementation(() => undefined);
  const handler = mock(async () => new Response("<html>private fixture</html>", {
    status: 502,
    headers: { "content-type": "text/html", "x-request-id": "fixture-outage" },
  }));
  const result = await generateVideoWithOpenRouter({
    providerModel: "fixture",
    prompt: "fixture",
    fetchImpl: Object.assign(handler, { preconnect: fetch.preconnect }),
    logger,
    locale: "en-US",
  });
  expect(result.success).toBe(false);
  expect(handler).toHaveBeenCalledTimes(1);
  expect(error).toHaveBeenCalledWith(
    "[OpenRouter Video] Submit failed",
    expect.objectContaining({
      status: 502,
      submittedSettings: { duration: null, aspectRatio: null, resolution: null },
      providerJobId: "fixture-outage",
      failureKind: "outage",
      responseKind: "non-json",
    }),
  );
  expect(JSON.stringify(error.mock.calls)).not.toContain("private fixture");
});

it.each(["text", "image"])(
  "logs a bounded submit policy decision for %s without copying provider text",
  async (subject) => {
    const logger = createEndpointLogger(false, "en-US");
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const reason = `Input ${subject} 'content[0]' may contain sensitive information. private fixture`;
    const handler = mock(async () =>
      Response.json({ error: { code: 400, message: reason } }, { status: 400 }),
    );

    const result = await generateVideoWithOpenRouter({
      providerModel: "fixture",
      prompt: "local prompt fixture",
      fetchImpl: Object.assign(handler, { preconnect: fetch.preconnect }),
      logger,
      locale: "en-US",
    });

    expect(result).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      message: expect.stringContaining(reason),
    });
    expect(handler).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledWith(
      "[OpenRouter Video] Submit failed",
      expect.objectContaining({
        status: 400,
        failureKind: "contentPolicy",
        responseKind: "json",
        providerStepEvidence: expect.objectContaining({
          contentType: "application/json",
          hasProviderMessage: true,
          reportedPolicySubject: subject,
          providerErrorCode: 400,
        }),
      }),
    );
    const logged = JSON.stringify(error.mock.calls);
    expect(logged).not.toContain("private fixture");
    expect(logged).not.toContain("local prompt fixture");
  },
);

it("submits WebP bookends as PNG, preserves audio references and returns a structured rejection's message", async () => {
  const webp = await sharp({
    create: { width: 4, height: 3, channels: 4, background: "#1358" },
  })
    .webp()
    .toBuffer();
  const detail = "Unsupported reference video duration";
  const handler = mock(
    async (input: RequestInfo | URL, init?: RequestInit) => {
      expect(String(input)).toBe("https://openrouter.ai/api/v1/videos");
      const body: {
        frame_images: { image_url: { url: string } }[];
        input_references: { type: string }[];
      } = JSON.parse(String(init?.body));
      const frame = body.frame_images[0]?.image_url.url ?? "";
      expect(frame).toStartWith("data:image/png;base64,");
      expect(
        await sharp(
          Buffer.from(frame.split(",")[1] ?? "", "base64"),
        ).metadata(),
      ).toMatchObject({
        format: "png",
        width: 4,
        height: 3,
        hasAlpha: true,
      });
      expect(body.input_references[0]?.type).toBe("audio_url");
      return Response.json(
        { error: { code: 400, message: detail } },
        { status: 400 },
      );
    },
  );
  const result = await generateVideoWithOpenRouter({
    providerModel: "fixture",
    prompt: "fixture",
    frameReferences: [
      {
        role: "first",
        url: `data:image/webp;base64,${webp.toString("base64")}`,
      },
      { role: "reference", url: "data:audio/mpeg;base64,AAAA" },
    ],
    fetchImpl: Object.assign(handler, { preconnect: fetch.preconnect }),
    logger: createEndpointLogger(false, "en-US"),
    locale: "en-US",
  });
  expect(handler).toHaveBeenCalledTimes(1);
  expect(result.success).toBe(false);
  if (!result.success) {
    expect(result.message).toContain(detail);
  }
});

it("stops retrying a BYOK-only model on the same unconfigured account", async () => {
  const handler = mock(async () =>
    Response.json(
      {
        error: {
          code: 404,
          message: "No endpoints found for minimax/hailuo-3.",
          metadata: {
            routing_funnel: [
              { step: "Initial Endpoints", endpoint_count: 1 },
              {
                step: "Add BYOK Endpoints",
                endpoint_count: 0,
                reason: "The matches are BYOK-only and you have no MiniMax key",
              },
            ],
          },
        },
      },
      { status: 404 },
    ),
  );
  const params = {
    providerModel: "minimax/hailuo-3",
    prompt: "fixture",
    fetchImpl: Object.assign(handler, { preconnect: fetch.preconnect }),
    logger: createEndpointLogger(false, "en-US"),
    locale: "en-US",
  } satisfies Parameters<typeof generateVideoWithOpenRouter>[0];
  const result = await generateVideoWithOpenRouter(params);
  expect(result.success).toBe(false);
  if (!result.success) {
    expect(result.message).toContain("minimax/hailuo-3");
  }
  await generateVideoWithOpenRouter(params);
  expect(handler).toHaveBeenCalledTimes(1);
  const clock = spyOn(Date, "now").mockReturnValue(Date.now() + 300_001);
  try {
    await generateVideoWithOpenRouter(params);
    expect(handler).toHaveBeenCalledTimes(2);
  } finally {
    clock.mockRestore();
  }
  agentEnv.OPENROUTER_API_KEY = "another-local-provider-fixture";
  await generateVideoWithOpenRouter(params);
  expect(handler).toHaveBeenCalledTimes(3);
});

it("keeps the generation and poll receipts when a terminal job has no reason", async () => {
  const logger = createEndpointLogger(false, "en-US");
  const error = spyOn(logger, "error").mockImplementation(() => undefined);
  const fetchFixture = mock(async (input: RequestInfo | URL) =>
    String(input).endsWith("/videos")
      ? Response.json(
          { id: "fixture-job", status: "pending" },
          { status: 202, headers: { "x-vibe-fixture-replay": "true" } },
        )
      : Response.json(
          { id: "fixture-job", generation_id: "fixture-gen", status: "failed" },
          { headers: { "x-request-id": "fixture-poll" } },
        ),
  );
  const result = await generateVideoWithOpenRouter({
    providerModel: "fixture",
    prompt: "fixture",
    durationSeconds: 8,
    aspectRatio: "16:9",
    resolution: "720p",
    fetchImpl: Object.assign(fetchFixture, { preconnect: fetch.preconnect }),
    logger,
    locale: "en-US",
  });

  expect(result).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
  });
  expect(fetchFixture).toHaveBeenCalledTimes(2);
  expect(error).toHaveBeenCalledWith(
    "[OpenRouter Video] Job terminal failure",
    expect.objectContaining({
      jobId: "fixture-job",
      providerJobId: "fixture-gen",
      pollRequestId: "fixture-poll",
      hasProviderMessage: false,
      submittedSettings: { duration: 8, aspectRatio: "16:9", resolution: "720p" },
      terminalUsage: { costReported: false, outputUrlCount: 0 },
    }),
  );
});

it("names an external frame the serving model could not download", async () => {
  const logger = createEndpointLogger(false, "en-US");
  const error = spyOn(logger, "error").mockImplementation(() => undefined);
  const frame = "https://images.example.test/frame.png?signed=fixture";
  const fetchFixture = mock(async (input: RequestInfo | URL) =>
    String(input).endsWith("/videos")
      ? Response.json(
          { id: "fixture-job", status: "pending" },
          { headers: { "x-vibe-fixture-replay": "true" } },
        )
      : Response.json({
          status: "failed",
          error: {
            message: `Failed to download the image (HTTP status: 403) from ${frame}`,
          },
        }),
  );
  const result = await generateVideoWithOpenRouter({
    providerModel: "fixture",
    prompt: "fixture",
    frameReferences: [{ url: frame, role: "first" }],
    fetchImpl: Object.assign(fetchFixture, { preconnect: fetch.preconnect }),
    logger,
    locale: "en-US",
  });
  expect(fetchFixture).toHaveBeenCalledTimes(2);
  expect(result).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.VALIDATION_ERROR,
  });
  if (!result.success) {
    expect(result.message).toContain(
      "The image link on images.example.test does not load (HTTP 403).",
    );
    expect(result.message).toContain("upload the image");
  }
  expect(error).toHaveBeenCalledWith(
    "[OpenRouter Video] Job terminal failure",
    expect.objectContaining({
      failureKind: "reference-download-blocked",
      referenceDownloadStatus: 403,
      submittedMedia: expect.objectContaining({
        remoteImageCount: 1,
        inlineImageCount: 0,
      }),
    }),
  );
  expect(JSON.stringify(error.mock.calls)).not.toContain("signed=fixture");
});
