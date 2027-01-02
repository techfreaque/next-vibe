import { afterEach, beforeEach, expect, it, mock, spyOn } from "bun:test";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import {
  ErrorResponseTypes,
  success,
} from "next-vibe/core/route/response.schema";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import { hasReportedHttpRefusal } from "next-vibe/logger/security-event";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import sharp from "sharp";

import { scopedTranslation as creditsTranslation } from "@/credits/i18n";

import * as fixtureFetch from "../../../ai-stream/testing/fetch-cache";
import { withSignedFileParams } from "../../../chat/storage/signed-file-url-params";
import { agentEnv } from "../../../env";
import { ApiProvider } from "../../../models/models";
import * as media from "../../shared/media-generation";
import definition from "../definition";
import { scopedTranslation } from "../i18n";
import * as models from "../models";
import { VideoGenerationRepository } from "../repository";
import {
  generateVideoWithOpenRouter,
  providerReasonPrefix,
  routeFrameReferences,
} from "./openrouter";
import { pendingVideoJobId } from "./pending-job";

let originalKey: typeof agentEnv.OPENROUTER_API_KEY;
beforeEach(() => {
  originalKey = agentEnv.OPENROUTER_API_KEY;
  agentEnv.OPENROUTER_API_KEY = "local-provider-fixture";
});
afterEach(() => {
  agentEnv.OPENROUTER_API_KEY = originalKey;
  mock.restore();
});

it("records a non-JSON submit outage without copying its body into the error log", async () => {
  const logger = createEndpointLogger(false, "en-US");
  const error = spyOn(logger, "error").mockImplementation(() => undefined);
  const handler = mock(
    async () =>
      new Response("<html>private fixture</html>", {
        status: 502,
        headers: {
          "content-type": "text/html",
          "x-request-id": "fixture-outage",
        },
      }),
  );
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
      submittedSettings: {
        duration: null,
        aspectRatio: null,
        resolution: null,
      },
      providerJobId: "fixture-outage",
      failureKind: "outage",
      responseKind: "non-json",
    }),
  );
  expect(JSON.stringify(error.mock.calls)).not.toContain("private fixture");
});

it.each(["text", "image"])(
  "recognizes a bounded submit policy decision for %s without copying provider text",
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
      success: true,
      data: {
        policyRefused: true,
        stage: "submit",
        policySubject: subject,
        httpStatus: 400,
      },
    });
    expect(handler).toHaveBeenCalledTimes(1);
    expect(error).not.toHaveBeenCalled();
    expect(JSON.stringify(result)).not.toContain("private fixture");
  },
);

it("submits WebP bookends as PNG, preserves audio references and returns a structured rejection's message", async () => {
  const webp = await sharp({
    create: { width: 4, height: 3, channels: 4, background: "#1358" },
  })
    .webp()
    .toBuffer();
  const detail = "Unsupported reference video duration";
  const handler = mock(async (input: RequestInfo | URL, init?: RequestInit) => {
    expect(String(input)).toBe("https://openrouter.ai/api/v1/videos");
    const body: {
      frame_images: { image_url: { url: string } }[];
      input_references: { type: string }[];
    } = JSON.parse(String(init?.body));
    const frame = body.frame_images[0]?.image_url.url ?? "";
    expect(frame).toStartWith("data:image/png;base64,");
    expect(
      await sharp(Buffer.from(frame.split(",")[1] ?? "", "base64")).metadata(),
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
  });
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
      submittedSettings: {
        duration: 8,
        aspectRatio: "16:9",
        resolution: "720p",
      },
      terminalUsage: { costReported: false, outputUrlCount: 0 },
    }),
  );
});

it.each([Platform.AI, Platform.NEXT_API])(
  "returns a visible no-charge Veo refusal to %s before probing or billing",
  async (platform) => {
    // OpenRouter's Veo route. The catalog carries none while OpenRouter
    // refuses Google models for this account (account-level 403 ToS), so the
    // route is built from the served Veo option.
    const served = models
      .getVideoGenRoutes(models.VideoGenModelId.VEO_3_1_FAST)
      .find(({ apiProvider }) => apiProvider === ApiProvider.AIMLAPI);
    if (!served) {
      expect.unreachable("missing Veo route");
    }
    const model: typeof served = {
      ...served,
      apiProvider: ApiProvider.OPENROUTER,
      providerModel: "google/veo-3.1-fast",
    };
    spyOn(models, "getVideoGenModelById").mockReturnValue(model);
    spyOn(media, "checkMediaBalance").mockResolvedValue(
      success({ tCredits: creditsTranslation.scopedT("en-US").t }),
    );
    const debit = spyOn(media, "deductMediaCredits");
    // The frame link is loaded by the repository before dispatch (a real
    // PNG signature) and reaches Veo as bytes.
    const frameBytes = Uint8Array.from([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0,
    ]);
    const fetchFixture = mock(async (input: RequestInfo | URL) =>
      String(input) === "https://images.example.test/frame.png"
        ? new Response(frameBytes, { headers: { "content-type": "image/png" } })
        : String(input).endsWith("/videos")
        ? Response.json(
            { id: "fixture-job", status: "pending" },
            { status: 202, headers: { "x-vibe-fixture-replay": "true" } },
          )
        : Response.json(
            {
              id: "fixture-job",
              generation_id: "fixture-generation",
              status: "failed",
              error: {
                message: "Responsible AI policy violation. Private fixture.",
              },
            },
            { headers: { "x-request-id": "fixture-poll" } },
          ),
    );
    spyOn(fixtureFetch, "createFixtureFetch").mockReturnValue(
      Object.assign(fetchFixture, { preconnect: fetch.preconnect }),
    );
    const logger = createEndpointLogger(false, "en-US");
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const { t } = scopedTranslation.scopedT("en-US");
    const result = await VideoGenerationRepository.generateVideo(
      definition.POST.requestSchema.parse({
        model: model.id,
        prompt: "Animate the lighthouse",
        duration: 4,
        frameReferences: [
          { url: "https://images.example.test/frame.png", role: "first" },
        ],
      }),
      {
        isPublic: true,
        leadId: crypto.randomUUID(),
        roles: [UserPermissionRole.PUBLIC],
      },
      "en-US",
      logger,
      t,
      rootlessToolExecutionContext(),
      platform,
    );

    expect(result).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.BAD_REQUEST,
    });
    const message = result.success ? "" : result.message;
    expect(message).toContain(
      t(
        platform === Platform.AI
          ? "post.errors.providerPolicyRefusedTool"
          : "post.errors.providerPolicyRefused",
      ),
    );
    // A tool caller also reads which models take such a prompt.
    expect(message.includes("Wan 3.0 Uncensored")).toBe(
      platform === Platform.AI,
    );
    expect(!result.success && hasReportedHttpRefusal(result)).toBe(true);
    expect(fetchFixture).toHaveBeenCalledTimes(3);
    expect(debit).not.toHaveBeenCalled();
    expect(error).not.toHaveBeenCalled();
    expect(info).toHaveBeenCalledTimes(1);
    expect(info).toHaveBeenCalledWith(
      OperationalOutcome.OPENROUTER_VIDEO_POLICY_REFUSED,
      expect.objectContaining({
        stage: "poll",
        providerJobId: "fixture-generation",
        providerRequestId: "fixture-poll",
        httpStatus: 200,
      }),
    );
    expect(JSON.stringify(info.mock.calls)).not.toContain("Private fixture");
  },
);

it.each([0, 0.31])(
  "looks up Grok Imagine's missing refusal receipt ($%s)",
  async (cost) => {
    const logger = createEndpointLogger(false, "en-US");
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const fetchFixture = mock(async (input: RequestInfo | URL) => {
      const url = new URL(String(input));
      if (url.pathname === "/api/v1/videos") {
        return Response.json(
          { id: "gen-vid-fixture", status: "pending" },
          { status: 202, headers: { "x-vibe-fixture-replay": "true" } },
        );
      }
      if (url.pathname === "/api/v1/generation") {
        expect(url.searchParams.get("id")).toBe("gen-vid-fixture");
        return Response.json({ data: { total_cost: cost } });
      }
      return Response.json({
        id: "gen-vid-fixture",
        status: "failed",
        error: { message: "Generated video rejected by content moderation." },
      });
    });
    const result = await generateVideoWithOpenRouter({
      providerModel: "x-ai/grok-imagine-video-1.5-lite",
      prompt: "Animate the lighthouse",
      fetchImpl: Object.assign(fetchFixture, { preconnect: fetch.preconnect }),
      logger,
      locale: "en-US",
    });

    expect(result).toMatchObject({
      success: true,
      data: {
        policyRefused: true,
        stage: "poll",
        httpStatus: 200,
        upstreamCostUsd: cost,
      },
    });
    expect(fetchFixture).toHaveBeenCalledTimes(3);
    expect(error).not.toHaveBeenCalled();
  },
);

it("keeps a billed refusal classified as a refusal when the poll already includes the receipt", async () => {
  const logger = createEndpointLogger(false, "en-US");
  const error = spyOn(logger, "error").mockImplementation(() => undefined);
  const fetchFixture = mock(async (input: RequestInfo | URL) =>
    String(input).endsWith("/videos")
      ? Response.json(
          { id: "fixture-job", status: "pending" },
          { status: 202, headers: { "x-vibe-fixture-replay": "true" } },
        )
      : Response.json({
          status: "failed",
          error: { message: "Responsible AI policy violation" },
          usage: { cost: 0.1 },
        }),
  );
  const result = await generateVideoWithOpenRouter({
    providerModel: "google/veo-3.1-fast",
    prompt: "Animate the lighthouse",
    fetchImpl: Object.assign(fetchFixture, { preconnect: fetch.preconnect }),
    logger,
    locale: "en-US",
  });

  expect(result).toMatchObject({
    success: true,
    data: { policyRefused: true, upstreamCostUsd: 0.1 },
  });
  expect(fetchFixture).toHaveBeenCalledTimes(2);
  expect(error).not.toHaveBeenCalled();
});

it("takes the bare CONTENT_POLICY_VIOLATION code as a refusal and keeps the vendor's error row", async () => {
  const logger = createEndpointLogger(false, "en-US");
  const error = spyOn(logger, "error").mockImplementation(() => undefined);
  const fetchFixture = mock(async (input: RequestInfo | URL) =>
    String(input).endsWith("/videos")
      ? Response.json(
          { id: "fixture-job", status: "pending" },
          { status: 202, headers: { "x-vibe-fixture-replay": "true" } },
        )
      : Response.json({
          status: "failed",
          error: "CONTENT_POLICY_VIOLATION",
          usage: { cost: 0.05 },
        }),
  );
  const result = await generateVideoWithOpenRouter({
    providerModel: "x-ai/grok-imagine-video-1.5-lite",
    prompt: "Animate the lighthouse",
    fetchImpl: Object.assign(fetchFixture, { preconnect: fetch.preconnect }),
    logger,
    locale: "en-US",
  });

  expect(result).toMatchObject({
    success: true,
    data: { policyRefused: true, stage: "poll", upstreamCostUsd: 0.05 },
  });
  expect(error).toHaveBeenCalledTimes(1);
  expect(error.mock.calls[0]?.[0]).toBe(
    "[OpenRouter Video] Job terminal failure",
  );
});

it("keeps a Wan input moderation refusal and omits the flagged content", async () => {
  const logger = createEndpointLogger(false, "en-US");
  const error = spyOn(logger, "error").mockImplementation(() => undefined);
  const fetchFixture = mock(async (input: RequestInfo | URL) =>
    String(input).endsWith("/videos")
      ? Response.json(
          { id: "fixture-job", status: "pending" },
          { status: 202, headers: { "x-vibe-fixture-replay": "true" } },
        )
      : Response.json(
          {
            status: "failed",
            generation_id: "fixture-wan-generation",
            error: "Job was rejected (input) The flagged content is fixture[private].",
          },
          { headers: { "x-request-id": "fixture-poll" } },
        ),
  );
  const result = await generateVideoWithOpenRouter({
    providerModel: "alibaba/wan-3.0",
    prompt: "fixture",
    fetchImpl: Object.assign(fetchFixture, { preconnect: fetch.preconnect }),
    logger,
    locale: "en-US",
  });

  expect(result).toMatchObject({
    success: true,
    data: {
      policyRefused: true,
      stage: "poll",
      providerJobId: "fixture-wan-generation",
    },
  });
  expect(fetchFixture).toHaveBeenCalledTimes(2);
  expect(error).toHaveBeenCalledWith(
    "[OpenRouter Video] Job terminal failure",
    expect.objectContaining({
      failureKind: "contentPolicy",
      providerJobId: "fixture-wan-generation",
      pollRequestId: "fixture-poll",
    }),
  );
  expect(JSON.stringify(error.mock.calls)).not.toContain("fixture[private]");
});

it("reports Hailuo's output moderation without passing the upstream charge to the wallet", async () => {
  const logger = createEndpointLogger(false, "en-US");
  const error = spyOn(logger, "error").mockImplementation(() => undefined);
  const fetchFixture = mock(async (input: RequestInfo | URL) =>
    String(input).endsWith("/videos")
      ? Response.json(
          { id: "fixture-job", status: "pending" },
          { status: 202, headers: { "x-vibe-fixture-replay": "true" } },
        )
      : Response.json({
          status: "failed",
          generation_id: "fixture-hailuo-generation",
          error: "output new_sensitive (1027): fixture[private]",
          usage: { cost: 0.1 },
        }),
  );
  const result = await generateVideoWithOpenRouter({
    providerModel: "minimax/hailuo-3",
    prompt: "fixture",
    fetchImpl: Object.assign(fetchFixture, { preconnect: fetch.preconnect }),
    logger,
    locale: "en-US",
  });

  expect(result).toMatchObject({
    success: true,
    data: {
      policyRefused: true,
      policySubject: "output",
      providerJobId: "fixture-hailuo-generation",
    },
  });
  if (result.success) {
    expect(result.data).not.toHaveProperty("upstreamCostUsd");
  }
  expect(fetchFixture).toHaveBeenCalledTimes(2);
  expect(error).toHaveBeenCalledWith(
    "[OpenRouter Video] Job terminal failure",
    expect.objectContaining({ failureKind: "contentPolicy" }),
  );
  expect(JSON.stringify(error.mock.calls)).not.toContain("fixture[private]");
});

it("classifies Wan Green net check input refusals as policyRefused", async () => {
  const logger = createEndpointLogger(false, "en-US");
  const error = spyOn(logger, "error").mockImplementation(() => undefined);
  const fetchFixture = mock(async (input: RequestInfo | URL) =>
    String(input).endsWith("/videos")
      ? Response.json(
          { id: "fixture-wan-greennet", status: "pending" },
          { headers: { "x-vibe-fixture-replay": "true" } },
        )
      : Response.json(
          {
            id: "fixture-wan-greennet",
            generation_id: "fixture-wan-greennet",
            status: "failed",
            error: "Green net check rejected text (input)",
          },
          { headers: { "x-request-id": "fixture-poll-greennet" } },
        ),
  );
  const result = await generateVideoWithOpenRouter({
    providerModel: "alibaba/wan-3.0",
    prompt: "fixture",
    fetchImpl: Object.assign(fetchFixture, { preconnect: fetch.preconnect }),
    logger,
    locale: "en-US",
  });

  expect(result).toMatchObject({
    success: true,
    data: {
      policyRefused: true,
      stage: "poll",
      providerJobId: "fixture-wan-greennet",
    },
  });
  expect(fetchFixture).toHaveBeenCalledTimes(2);
  expect(error).toHaveBeenCalledWith(
    "[OpenRouter Video] Job terminal failure",
    expect.objectContaining({
      failureKind: "contentPolicy",
      providerModel: "alibaba/wan-3.0",
      providerJobId: "fixture-wan-greennet",
      pollRequestId: "fixture-poll-greennet",
      occurrenceEvidence: expect.objectContaining({
        failureKind: "contentPolicy",
        policySubject: "input",
        providerJobId: "fixture-wan-greennet",
        pollRequestId: "fixture-poll-greennet",
        pollHttpStatus: 200,
        status: "failed",
      }),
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
      occurrenceEvidence: expect.objectContaining({
        failureKind: "reference-download-blocked",
        referenceDownloadStatus: 403,
        pollHttpStatus: 200,
      }),
      submittedMedia: expect.objectContaining({
        remoteImageCount: 1,
        inlineImageCount: 0,
      }),
    }),
  );
  expect(JSON.stringify(error.mock.calls)).not.toContain("signed=fixture");
});

it("logs attempt telemetry when OpenRouter video refusal stats stay 404", async () => {
  const logger = createEndpointLogger(false, "en-US");
  const error = spyOn(logger, "error").mockImplementation(() => undefined);
  const fetchFixture = mock(async (input: RequestInfo | URL) => {
    const url = String(input);
    if (url.endsWith("/videos")) {
      return Response.json(
        { id: "gen-vid-fixture-404", status: "pending" },
        { status: 202, headers: { "x-vibe-fixture-replay": "true" } },
      );
    }
    if (url.includes("/generation?id=")) {
      return new Response("Not Found", { status: 404 });
    }
    return Response.json(
      {
        id: "gen-vid-fixture-404",
        generation_id: "gen-vid-fixture-404",
        status: "failed",
        error: { message: "Blocked by content moderation" },
      },
      { headers: { "x-vibe-fixture-replay": "true" } },
    );
  });

  const result = await generateVideoWithOpenRouter({
    providerModel: "x-ai/grok-imagine-video",
    prompt: "Offline fixture",
    fetchImpl: Object.assign(fetchFixture, { preconnect: fetch.preconnect }),
    logger,
    locale: "en-US",
  });

  expect(result).toMatchObject({
    success: true,
    data: { policyRefused: true, providerJobId: "gen-vid-fixture-404" },
  });
  expect(error).toHaveBeenCalledWith(
    "[OpenRouter Video] Refusal cost could not be verified",
    expect.objectContaining({
      providerModel: "x-ai/grok-imagine-video",
      providerJobId: "gen-vid-fixture-404",
      reason: "stats-not-ready",
      lastFailure: "HTTP 404",
      attempts: 9,
      responseStatuses: Array.from({ length: 9 }, () => 404),
    }),
  );
});

it("logs the provider's leading wording of a submit 400, never its quoted input", async () => {
  const logger = createEndpointLogger(false, "en-US");
  const error = spyOn(logger, "error").mockImplementation(() => undefined);
  const handler = mock(async () =>
    Response.json(
      {
        error: {
          code: 400,
          message:
            "Reference image aspect ratio is not supported: 'private fixture'",
        },
      },
      { status: 400 },
    ),
  );
  const result = await generateVideoWithOpenRouter({
    providerModel: "fixture",
    prompt: "fixture",
    fetchImpl: Object.assign(handler, { preconnect: fetch.preconnect }),
    logger,
    locale: "en-US",
  });
  expect(result.success).toBe(false);
  expect(error).toHaveBeenCalledWith(
    "[OpenRouter Video] Submit failed",
    expect.objectContaining({
      providerStepEvidence: expect.objectContaining({
        providerReasonPrefix: "Reference image aspect ratio is not supported",
      }),
    }),
  );
  expect(JSON.stringify(error.mock.calls)).not.toContain("private fixture");
  expect(providerReasonPrefix(undefined)).toBeNull();
  expect(providerReasonPrefix("'quoted only'")).toBeNull();
  expect(
    providerReasonPrefix(
      "HTTP 400: Duration 15s is not supported for this model: details",
    ),
  ).toBe("Duration 15s is not supported for this model");
  expect(
    providerReasonPrefix(
      "Provider returned error: Reference image resolution too small.",
    ),
  ).toBe("Reference image resolution too small");
});

it("keeps an echoed reference signature out of a Seedance refusal", async () => {
  const signature = "a".repeat(64);
  const url = withSignedFileParams(
    "https://files.example.test/clip.mp4",
    1797860000,
    signature,
  );
  const logger = createEndpointLogger(false, "en-US");
  const error = spyOn(logger, "error").mockImplementation(() => undefined);
  const submit = mock(async (_input: RequestInfo | URL, _init?: RequestInit): Promise<Response> =>
    Response.json({
      error: { code: 400, message: `Invalid reference URL: ${url}` },
    }, { status: 400 }),
  );
  const result = await generateVideoWithOpenRouter({
    providerModel: "bytedance/seedance-2.0",
    prompt: "Continue the clip",
    frameReferences: [{ url, role: "reference" }],
    fetchImpl: Object.assign(submit, { preconnect: fetch.preconnect }),
    logger,
    locale: "en-US",
  });

  expect(result.success).toBe(false);
  expect(JSON.stringify(result)).not.toContain(signature);
  expect(JSON.stringify(error.mock.calls)).not.toContain(signature);
  expect(submit).toHaveBeenCalledTimes(1);
  expect(String(submit.mock.calls[0]?.[1]?.body)).toContain(JSON.stringify({
    type: "video_url",
    video_url: { url },
  }));
});

it("sends a frame-only route's guiding image as its first frame (prod 2026-12-17 coD-68XyyqO2w5Z9)", () => {
  const image = "https://example.com/a.png";
  expect(
    routeFrameReferences([{ url: image }], ["first_frame"], false),
  ).toEqual({
    frames: [{ url: image, role: "first" }],
    refusedImageReferences: 0,
  });
  // An explicit first frame stays; a video reference is not an image.
  expect(
    routeFrameReferences(
      [
        { url: "https://example.com/clip.mp4", role: "reference" },
        { url: image, role: "first" },
      ],
      ["first_frame"],
      false,
    ).refusedImageReferences,
  ).toBe(0);
  // Routes that take guiding images keep them as references.
  expect(
    routeFrameReferences([{ url: image }], ["first_frame"], undefined),
  ).toEqual({ frames: [{ url: image }], refusedImageReferences: 0 });
});

it("refuses a second guiding image on a frame-only route before any request (prod 2026-12-17 I4040iHmjF7GGCtS)", async () => {
  const logger = createEndpointLogger(false, "en-US");
  const error = spyOn(logger, "error").mockImplementation(() => undefined);
  const handler = mock(async () => new Response("{}", { status: 200 }));
  const result = await generateVideoWithOpenRouter({
    providerModel: "x-ai/grok-imagine-video-1.5-lite",
    modelName: "Grok Imagine Video 1.5 Lite",
    prompt: "fixture",
    frameReferences: [
      { url: "https://example.com/a.png", role: "reference" },
      { url: "https://example.com/b.png" },
    ],
    supportedFrameImages: ["first_frame"],
    referenceImages: false,
    fetchImpl: Object.assign(handler, { preconnect: fetch.preconnect }),
    logger,
    locale: "en-US",
  });
  expect(result.success).toBe(false);
  expect(result.success ? null : result.message).toBe(
    scopedTranslation
      .scopedT("en-US")
      .t("post.errors.referenceImagesUnsupported", {
        model: "Grok Imagine Video 1.5 Lite",
      }),
  );
  expect(result.success ? null : result.errorType?.errorKey).toBe(
    ErrorResponseTypes.VALIDATION_ERROR.errorKey,
  );
  expect(handler).not.toHaveBeenCalled();
  expect(error).not.toHaveBeenCalled();
});

it("leaves an error row naming the job when it is still running at the safety bound", async () => {
  const logger = createEndpointLogger(false, "en-US");
  const error = spyOn(logger, "error").mockImplementation(() => undefined);
  const replay = { "x-vibe-fixture-replay": "true" };
  let calls = 0;
  const handler = mock(async () => {
    calls++;
    return calls === 1
      ? Response.json(
          { id: "job-stuck", status: "pending", generation_id: "gen-stuck" },
          { headers: replay },
        )
      : Response.json({ id: "job-stuck", status: "in_progress" }, { headers: replay });
  });
  const result = await generateVideoWithOpenRouter({
    providerModel: "fixture",
    prompt: "fixture",
    fetchImpl: Object.assign(handler, { preconnect: fetch.preconnect }),
    logger,
    locale: "en-US",
  });
  expect(result.success).toBe(false);
  expect(!result.success && pendingVideoJobId(result)).toBe("job-stuck");
  expect(error).toHaveBeenCalledWith(
    "[OpenRouter Video] Job still running at the media-job safety bound",
    expect.objectContaining({
      providerJobId: "gen-stuck",
      jobId: "job-stuck",
      lastJobStatus: "in_progress",
      pollAttempts: 720,
    }),
  );}, 60_000);

it("stops polling at once when the job is unknown (404)", async () => {
  const logger = createEndpointLogger(false, "en-US");
  const error = spyOn(logger, "error").mockImplementation(() => undefined);
  const replay = { "x-vibe-fixture-replay": "true" };
  let calls = 0;
  const handler = mock(async () => {
    calls++;
    return calls === 1
      ? Response.json({ id: "job-gone", status: "pending" }, { headers: replay })
      : Response.json({ error: "not found" }, { status: 404, headers: replay });
  });
  const result = await generateVideoWithOpenRouter({
    providerModel: "fixture",
    prompt: "fixture",
    fetchImpl: Object.assign(handler, { preconnect: fetch.preconnect }),
    logger,
    locale: "en-US",
  });
  expect(result.success).toBe(false);
  expect(handler).toHaveBeenCalledTimes(2);
  expect(error).toHaveBeenCalledWith(
    "[OpenRouter Video] Poll failed",
    expect.objectContaining({ status: 404, jobId: "job-gone" }),
  );
});
