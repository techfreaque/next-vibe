import { createOpenRouter } from "@openrouter/ai-sdk-provider";
import { afterEach, expect, it, mock, spyOn } from "bun:test";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import {
  ErrorResponseTypes,
  success,
} from "next-vibe/core/route/response.schema";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import { httpFailureSource } from "next-vibe/logger/security-event";
import { createEndpointLogger } from "next-vibe/logger/server";
import * as inferenceState from "next-vibe/remote-connection/inference-state";

import * as spending from "@/credits/anti-farming/spending";
import { CreditRepository } from "@/credits/repository";

import { createNanoGPT } from "../../ai-stream/providers/nano-gpt/nano-gpt";
import { OpenRouterGenerationAttempts } from "../../ai-stream/providers/openrouter/generation-attempts";
import { ProviderFactory } from "../../ai-stream/repository/model-choice/infra";
import { ModalityResolver } from "../../ai-stream/repository/model-choice/modality-resolver";
import {
  ImageVisionModelId,
  imageVisionModelOptions,
  VideoVisionModelId,
  videoVisionModelOptions,
} from "../../ai-stream/vision-models";
import * as visionModels from "../../ai-stream/vision-models";
import * as fixtureDownload from "../shared/fixture-download";
import * as videoCompaction from "./compact-video";
import { scopedTranslation } from "./i18n";
import { DescribeVideoRepository } from "./repository";
import { frameTimestamps, VIDEO_FRAME_COUNT } from "./video-frames";

afterEach(() => mock.restore());

/** ffmpeg's output when it is handed a still image as a "clip". */
function zeroFrameMp4(): Uint8Array {
  const dir = mkdtempSync(path.join(tmpdir(), "describe-video-test-"));
  try {
    const still = path.join(dir, "still.webp");
    const output = path.join(dir, "empty.mp4");
    const make = spawnSync("ffmpeg", [
      "-v",
      "error",
      "-y",
      "-f",
      "lavfi",
      "-i",
      "testsrc=size=64x64:rate=1",
      "-frames:v",
      "1",
      still,
    ]);
    expect(make.status).toBe(0);
    // Same shape as concat_video's re-encode of a still: zero frames, exit 0.
    const join = spawnSync("ffmpeg", [
      "-v",
      "error",
      "-y",
      "-i",
      still,
      "-vf",
      "setpts=PTS-STARTPTS,fps=5",
      "-c:v",
      "libx264",
      "-fps_mode",
      "cfr",
      "-r",
      "5",
      "-movflags",
      "+faststart",
      output,
    ]);
    expect(join.status).toBe(0);
    return new Uint8Array(readFileSync(output));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

it("refuses an MP4 without a picture stream before paying for any vision call", async () => {
  // Prod 2026-12-15 (nE5_CQsC27avd2qp, 3hRj_ViwgRmScioG, ycZsspulj256f12b):
  // a zero-frame MP4 went to glm-5.3-flash ("Output file does not contain
  // any stream") and qwen-3.8-flash ("Invalid video file"); the user got
  // both raw vendor errors in English.
  const locale = "es-ES";
  const logger = createEndpointLogger(false, locale);
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  const { t } = scopedTranslation.scopedT(locale);
  const dispatch = spyOn(ProviderFactory, "getProviderForModel");
  const deduct = spyOn(CreditRepository, "deductCreditsForModelUsage");
  spyOn(inferenceState, "getInstanceInferenceState").mockResolvedValue({
    hasSystem: false,
    forceSystem: false,
  });
  spyOn(ModalityResolver, "resolveVideoVisionModel").mockReturnValue(
    videoVisionModelOptions[0] ?? null,
  );
  spyOn(CreditRepository, "getBalance").mockResolvedValue(
    success({
      total: 100,
      free: 100,
      expiring: 0,
      permanent: 0,
      earned: 0,
      capacity: 100,
      expiresAt: null,
    }),
  );
  const mp4 = zeroFrameMp4();
  spyOn(fixtureDownload, "downloadVisionMedia").mockResolvedValue({
    ok: true,
    data: mp4,
    mediaType: "video/mp4",
    evidence: {
      host: "media.example.com",
      status: 200,
      mimeType: "video",
      container: "iso-bmff",
      elapsedMs: 9,
      byteLength: mp4.byteLength,
      disposition: "downloaded",
      redirectHops: 0,
    },
  });
  const result = await DescribeVideoRepository.describeVideo(
    { fileUrl: "https://media.example.com/joined.mp4" },
    {
      isPublic: true,
      leadId: crypto.randomUUID(),
      roles: [UserPermissionRole.PUBLIC],
    },
    locale,
    logger,
    t,
    undefined,
    rootlessToolExecutionContext(),
  );
  expect(result).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.INVALID_FORMAT_ERROR,
    expected: true,
  });
  expect(httpFailureSource(result)).toMatchObject({
    stage: "handler-result",
    denialCode: "describe-video-unplayable-input",
    evidence: {
      reason: "no-video-stream",
      mimeType: "video/mp4",
      bytes: mp4.byteLength,
    },
  });
  if (!result.success) {
    expect(result.message).toContain("no tiene imagen de vídeo reproducible");
  }
  expect(dispatch).not.toHaveBeenCalled();
  expect(deduct).not.toHaveBeenCalled();
  expect(info).toHaveBeenCalledWith(
    OperationalOutcome.UNPLAYABLE_VIDEO_REJECTED,
    {
      tool: "describe-video",
      reason: "no-video-stream",
      mimeType: "video/mp4",
      bytes: mp4.byteLength,
    },
  );
});

/** A 4-second 64x64 test pattern clip. */
function testPatternMp4(): Uint8Array {
  const dir = mkdtempSync(path.join(tmpdir(), "describe-video-test-"));
  try {
    const output = path.join(dir, "clip.mp4");
    const make = spawnSync("ffmpeg", [
      "-v",
      "error",
      "-y",
      "-f",
      "lavfi",
      "-i",
      "testsrc=size=64x64:rate=10:duration=4",
      "-c:v",
      "libx264",
      "-pix_fmt",
      "yuv420p",
      output,
    ]);
    expect(make.status).toBe(0);
    return new Uint8Array(readFileSync(output));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

it("samples frames in the middle of evenly spaced segments", () => {
  expect(frameTimestamps(12)).toEqual([1, 3, 5, 7, 9, 11]);
  expect(frameTimestamps(0)).toEqual([0]);
  expect(frameTimestamps(4, 2)).toEqual([1, 3]);
});

/**
 * describe_video against a mocked provider transport: the first call answers
 * `firstResponse`, later calls describe the clip.
 */
async function describeClip(
  firstResponse: () => Response,
  signal?: AbortSignal,
  transport: "nano" | "openrouter" = "nano",
) {
  const locale = "en-US";
  const logger = createEndpointLogger(false, locale);
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
  const error = spyOn(logger, "error").mockImplementation(() => undefined);
  const { t } = scopedTranslation.scopedT(locale);
  const videoModel = videoVisionModelOptions.find(
    (option) => option.id === VideoVisionModelId.QWEN_3_8_FLASH,
  );
  const imageModel = imageVisionModelOptions.find(
    (option) => option.id === ImageVisionModelId.QWEN_3_8_FLASH,
  );
  if (!videoModel || !imageModel) {
    throw new Error("fixture models missing");
  }
  spyOn(inferenceState, "getInstanceInferenceState").mockResolvedValue({
    hasSystem: false,
    forceSystem: false,
  });
  spyOn(ModalityResolver, "resolveVideoVisionModel").mockReturnValue(
    videoModel,
  );
  // No second host of the model: the chain ends on the picked model.
  spyOn(ModalityResolver, "nextSameModelRoute").mockReturnValue(null);
  spyOn(visionModels, "filterImageVisionModels").mockReturnValue([imageModel]);
  spyOn(spending, "protectedBalance").mockResolvedValue(success(100));
  const deduct = spyOn(
    CreditRepository,
    "deductCreditsForModelUsage",
  ).mockResolvedValue(success({ charged: 0 }));
  spyOn(CreditRepository, "getBalance").mockResolvedValue(
    success({
      total: 100,
      free: 100,
      expiring: 0,
      permanent: 0,
      earned: 0,
      capacity: 100,
      expiresAt: null,
    }),
  );
  const bodies: string[] = [];
  const send = mock(async (_input: RequestInfo | URL, init?: RequestInit) => {
    bodies.push(String(init?.body));
    if (bodies.length === 1) {
      return firstResponse();
    }
    return Response.json({
      choices: [
        {
          message: {
            role: "assistant",
            content: "A colour test pattern with a moving counter.",
          },
          finish_reason: "stop",
        },
      ],
      usage: {
        prompt_tokens: 10,
        completion_tokens: 8,
        total_tokens: 18,
        cost: 0.0001,
      },
    });
  });
  const fetchImpl = Object.assign(send, { preconnect: fetch.preconnect });
  const provider =
    transport === "openrouter"
      ? {
          chat: createOpenRouter({ apiKey: "fixture", fetch: fetchImpl }).chat,
          generationAttempts: new OpenRouterGenerationAttempts({
            modelId: videoModel.id,
            recorder: {
              started: () => Promise.resolve(),
              ended: () => Promise.resolve(),
            },
          }),
        }
      : createNanoGPT(logger, fetchImpl);
  spyOn(ProviderFactory, "getProviderForModel").mockReturnValue(provider);
  const mp4 = testPatternMp4();
  spyOn(fixtureDownload, "downloadVisionMedia").mockResolvedValue({
    ok: true,
    data: mp4,
    mediaType: "video/mp4",
    evidence: {
      host: "media.example.com",
      status: 200,
      mimeType: "video",
      container: "iso-bmff",
      elapsedMs: 9,
      byteLength: mp4.byteLength,
      disposition: "downloaded",
      redirectHops: 0,
    },
  });
  const result = await DescribeVideoRepository.describeVideo(
    { fileUrl: "https://media.example.com/clip.mp4" },
    {
      isPublic: true,
      leadId: crypto.randomUUID(),
      roles: [UserPermissionRole.PUBLIC],
    },
    locale,
    logger,
    t,
    undefined,
    signal
      ? { ...rootlessToolExecutionContext(), abortSignal: signal }
      : rootlessToolExecutionContext(),
  );
  return { result, send, bodies, deduct, info, warn, error, videoModel };
}

it("stops a cancelled local video preparation before provider dispatch or debit", async () => {
  const controller = new AbortController();
  const prepare = spyOn(
    videoCompaction,
    "compactVideoForVision",
  ).mockImplementation(async (bytes, mimeType, _logger, signal) => {
    expect(signal).toBe(controller.signal);
    controller.abort();
    return { bytes, mimeType, compacted: false, transcodeMs: 16 };
  });
  const { result, send, deduct } = await describeClip(
    () => new Response(null, { status: 500 }),
    controller.signal,
  );
  expect(prepare).toHaveBeenCalledTimes(1);
  expect(result).toMatchObject({
    success: false,
    message: "Tool execution was cancelled.",
  });
  expect(send).not.toHaveBeenCalled();
  expect(deduct).not.toHaveBeenCalled();
});

it("a refused clip names the refusing model and never goes to another model (prod 7aY2RLu4oXcmCSZ9)", async () => {
  const { result, send, deduct, videoModel } = await describeClip(() =>
    Response.json({
      choices: [
        {
          message: { content: "I'm sorry, but I can't help with that." },
          finish_reason: "stop",
        },
      ],
      usage: { prompt_tokens: 10, completion_tokens: 8, total_tokens: 18 },
    }),
  );
  expect(result.success).toBe(false);
  if (!result.success) {
    expect(result.message).toContain(videoModel.name);
    expect(result.message).toContain("refused to describe this video");
  }
  // One call to the picked model: no frames, no other model.
  expect(send).toHaveBeenCalledTimes(1);
  expect(deduct).not.toHaveBeenCalled();
});

it("a moderation block is refused without frames and never logs a frames step (prod mEFvJgNRde5s9d3-)", async () => {
  const { result, send, deduct, warn, videoModel } = await describeClip(() =>
    Response.json(
      {
        error: {
          message: "Input blocked by content filter",
          type: "invalid_request_error",
        },
      },
      { status: 400 },
    ),
  );
  expect(result.success).toBe(false);
  if (!result.success) {
    expect(result.message).toContain(videoModel.name);
  }
  // The picked model only: no still frames after a content refusal.
  expect(send).toHaveBeenCalledTimes(1);
  expect(deduct).not.toHaveBeenCalled();
  expect(warn.mock.calls.map(([message]) => message)).not.toContain(
    "[DescribeVideo] Vision models gave no description, trying still frames",
  );
});

it("a clip the video model fails on is described from still frames by the same model", async () => {
  const { result, send, bodies, deduct, info, warn, error } =
    await describeClip(() =>
      Response.json(
        { error: { message: "video decode failed", type: "invalid_request" } },
        { status: 400 },
      ),
    );
  expect(result).toMatchObject({
    success: true,
    data: { model: VideoVisionModelId.QWEN_3_8_FLASH },
  });
  if (result.success) {
    expect(result.data.text).toContain(
      `Described from ${VIDEO_FRAME_COUNT} still frames`,
    );
    expect(result.data.text).toContain(
      "A colour test pattern with a moving counter.",
    );
  }
  expect(send).toHaveBeenCalledTimes(2);
  expect(bodies[1]?.match(/data:image\/jpeg;base64,/g)).toHaveLength(
    VIDEO_FRAME_COUNT,
  );
  expect(bodies[1]).toContain("still frames from one 4.0-second video");
  // The provider's 400 keeps its own error row; the user got a description,
  // so there is no terminal describe row.
  expect(error.mock.calls.map(([message]) => message)).toEqual([
    "[NanoGPT] API Error",
  ]);
  expect(warn).toHaveBeenCalledWith(
    "[DescribeVideo] Vision model failed",
    expect.objectContaining({
      continuesWith: "still frames",
      inlineVideo: {
        inputBytes: expect.any(Number),
        submittedBytes: expect.any(Number),
        compacted: false,
      },
    }),
  );
  expect(warn.mock.calls.map(([message]) => message)).not.toContain(
    "[DescribeVideo] Vision models gave no description, trying still frames",
  );
  expect(info).toHaveBeenCalledWith(
    OperationalOutcome.VIDEO_DESCRIBED_FROM_FRAMES,
    expect.objectContaining({
      imageModelId: ImageVisionModelId.QWEN_3_8_FLASH,
      frameCount: VIDEO_FRAME_COUNT,
    }),
  );
  // Only the call that produced the description is billed.
  expect(deduct).toHaveBeenCalledTimes(1);
  expect(deduct.mock.calls[0]?.[2]).toBe(ImageVisionModelId.QWEN_3_8_FLASH);
});

it("disables OpenRouter reasoning on both video and frame description requests", async () => {
  const { result, bodies, deduct, error } = await describeClip(
    () =>
      Response.json({
        choices: [
          {
            message: { role: "assistant", content: null },
            finish_reason: "error",
          },
        ],
        usage: {
          prompt_tokens: 9341,
          completion_tokens: 148,
          total_tokens: 9489,
          completion_tokens_details: { reasoning_tokens: 148 },
        },
      }),
    undefined,
    "openrouter",
  );
  expect(result).toMatchObject({
    success: true,
    data: {
      model: VideoVisionModelId.QWEN_3_8_FLASH,
      text: expect.stringContaining("A colour test pattern with a moving counter."),
    },
  });
  expect(bodies).toHaveLength(2);
  for (const body of bodies) {
    expect(JSON.parse(body)).toMatchObject({
      model: "qwen/qwen3.8-flash",
      reasoning: { enabled: false },
    });
  }
  expect(bodies[0]).toContain("data:video/mp4;base64,");
  expect(bodies[1]?.match(/data:image\/jpeg;base64,/g)).toHaveLength(
    VIDEO_FRAME_COUNT,
  );
  expect(error).toHaveBeenCalledWith(
    "[DescribeVideo] Vision model failed",
    expect.objectContaining({
      visionAttempt: expect.objectContaining({
        rawFinishReason: "error",
        reasoningTokens: 148,
      }),
    }),
  );
  expect(deduct).toHaveBeenCalledTimes(1);
});

it("sends still frames alone when the prepared clip exceeds the inline budget", async () => {
  spyOn(videoCompaction, "compactVideoForVision").mockImplementation(
    async (bytes, mimeType) => ({
      bytes,
      mimeType,
      compacted: false,
      transcodeMs: 16,
      inlineLimitExceeded: true,
    }),
  );
  const { result, send, bodies, deduct } = await describeClip(() =>
    Response.json({
      choices: [
        {
          message: { content: "A colour test pattern." },
          finish_reason: "stop",
        },
      ],
      usage: { prompt_tokens: 10, completion_tokens: 8, total_tokens: 18 },
    }),
  );
  expect(result).toMatchObject({
    success: true,
    data: { model: VideoVisionModelId.QWEN_3_8_FLASH },
  });
  expect(send).toHaveBeenCalledTimes(1);
  expect(bodies[0]).not.toContain("data:video/");
  expect(bodies[0]?.match(/data:image\/jpeg;base64,/g)).toHaveLength(
    VIDEO_FRAME_COUNT,
  );
  expect(deduct).toHaveBeenCalledTimes(1);
});

it("sends still frames directly for sub-2s clips on Qwen video models (prod oOrAS5MAg8cAgKw2)", async () => {
  spyOn(videoCompaction, "compactVideoForVision").mockImplementation(
    async (bytes, mimeType) => ({
      bytes,
      mimeType,
      compacted: false,
      transcodeMs: 0,
      durationSeconds: 0.85,
    }),
  );
  const { result, send, bodies, deduct, info, error } = await describeClip(() =>
    Response.json({
      choices: [
        {
          message: { content: "A brief flash of colour bars." },
          finish_reason: "stop",
        },
      ],
      usage: { prompt_tokens: 10, completion_tokens: 8, total_tokens: 18 },
    }),
  );
  expect(result).toMatchObject({
    success: true,
    data: { model: VideoVisionModelId.QWEN_3_8_FLASH },
  });
  expect(send).toHaveBeenCalledTimes(1);
  expect(bodies[0]).not.toContain("data:video/");
  expect(bodies[0]?.match(/data:image\/jpeg;base64,/g)).toHaveLength(
    VIDEO_FRAME_COUNT,
  );
  expect(error).not.toHaveBeenCalled();
  expect(info).toHaveBeenCalledWith(
    OperationalOutcome.VIDEO_DESCRIBED_FROM_FRAMES,
    expect.objectContaining({
      imageModelId: ImageVisionModelId.QWEN_3_8_FLASH,
      frameCount: VIDEO_FRAME_COUNT,
    }),
  );
  expect(deduct).toHaveBeenCalledTimes(1);
});

it.each([
  { status: 404, message: "The video was not found" },
  { status: 403, message: "The server refused the download" },
])("explains remote download failures with HTTP $status", async ({ status, message }) => {
  const locale = "en-US";
  const logger = createEndpointLogger(false, locale);
  spyOn(logger, "warn").mockImplementation(() => undefined);
  const { t } = scopedTranslation.scopedT(locale);
  spyOn(inferenceState, "getInstanceInferenceState").mockResolvedValue({
    hasSystem: false,
    forceSystem: false,
  });
  spyOn(ModalityResolver, "resolveVideoVisionModel").mockReturnValue(
    videoVisionModelOptions[0] ?? null,
  );
  spyOn(CreditRepository, "getBalance").mockResolvedValue(
    success({
      total: 100,
      free: 100,
      expiring: 0,
      permanent: 0,
      earned: 0,
      capacity: 100,
      expiresAt: null,
    }),
  );
  spyOn(fixtureDownload, "downloadVisionMedia").mockResolvedValue({
    ok: false,
    evidence: {
      host: "media.example.com",
      status,
      elapsedMs: 12,
      disposition: "http-failure",
      redirectHops: 0,
    },
  });

  const result = await DescribeVideoRepository.describeVideo(
    { fileUrl: "https://media.example.com/missing.mp4" },
    {
      isPublic: true,
      leadId: crypto.randomUUID(),
      roles: [UserPermissionRole.PUBLIC],
    },
    locale,
    logger,
    t,
    undefined,
    rootlessToolExecutionContext(),
  );

  expect(result).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.NOT_FOUND,
  });
  if (!result.success) {
    expect(result.message).toContain(message);
  }
  expect(httpFailureSource(result)).toMatchObject({
    stage: "handler-result",
    denialCode: "describe-video-remote-download-failed",
    evidence: {
      disposition: "http-failure",
      status,
      host: "media.example.com",
      htmlResponse: false,
      redirectHops: 0,
    },
  });
});

it("tags still-image inputs with describe-video-still-image-input", async () => {
  const locale = "en-US";
  const logger = createEndpointLogger(false, locale);
  spyOn(logger, "info").mockImplementation(() => undefined);
  const { t } = scopedTranslation.scopedT(locale);
  spyOn(inferenceState, "getInstanceInferenceState").mockResolvedValue({
    hasSystem: false,
    forceSystem: false,
  });
  spyOn(ModalityResolver, "resolveVideoVisionModel").mockReturnValue(
    videoVisionModelOptions[0] ?? null,
  );
  spyOn(CreditRepository, "getBalance").mockResolvedValue(
    success({
      total: 100,
      free: 100,
      expiring: 0,
      permanent: 0,
      earned: 0,
      capacity: 100,
      expiresAt: null,
    }),
  );
  const pngBytes = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);
  spyOn(fixtureDownload, "downloadVisionMedia").mockResolvedValue({
    ok: true,
    data: pngBytes,
    mediaType: "image/png",
    evidence: {
      host: "media.example.com",
      status: 200,
      mimeType: "image/png",
      elapsedMs: 5,
      byteLength: pngBytes.byteLength,
      disposition: "downloaded",
      redirectHops: 0,
    },
  });
  spyOn(videoCompaction, "compactVideoForVision").mockResolvedValue({
    bytes: Buffer.from(pngBytes),
    mimeType: "image/png",
    compacted: false,
    transcodeMs: 1,
    unplayable: "still-image",
  });

  const result = await DescribeVideoRepository.describeVideo(
    { fileUrl: "https://media.example.com/photo.png" },
    {
      isPublic: true,
      leadId: crypto.randomUUID(),
      roles: [UserPermissionRole.PUBLIC],
    },
    locale,
    logger,
    t,
    undefined,
    rootlessToolExecutionContext(),
  );

  expect(result).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.INVALID_FORMAT_ERROR,
    expected: true,
  });
  expect(httpFailureSource(result)).toEqual({
    stage: "handler-result",
    denialCode: "describe-video-still-image-input",
    evidence: {
      reason: "still-image",
      mimeType: "image/png",
      bytes: pngBytes.byteLength,
    },
  });
});

it.each([471, 403])(
  "counts foreign CDN HTTP %i HTML blocks as blocked media instead of 404 (prod P34Hm9qYfoytqBZY, V-1r8R7tdr1EzzD2)",
  async (status) => {
    const locale = "en-GLOBAL";
    const logger = createEndpointLogger(false, locale);
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
    const { t } = scopedTranslation.scopedT(locale);
    spyOn(inferenceState, "getInstanceInferenceState").mockResolvedValue({
      hasSystem: false,
      forceSystem: false,
    });
    spyOn(ModalityResolver, "resolveVideoVisionModel").mockReturnValue(
      videoVisionModelOptions[0] ?? null,
    );
    spyOn(CreditRepository, "getBalance").mockResolvedValue(
      success({
        total: 100,
        free: 100,
        expiring: 0,
        permanent: 0,
        earned: 0,
        capacity: 100,
        expiresAt: null,
      }),
    );
    spyOn(fixtureDownload, "downloadVisionMedia").mockResolvedValue({
      ok: false,
      evidence: {
        host: "pix-fl.example.invalid",
        status,
        mimeType: "text/html",
        elapsedMs: 4,
        disposition: "http-failure",
        redirectHops: 0,
      },
    });

    const result = await DescribeVideoRepository.describeVideo(
      { fileUrl: "https://pix-fl.example.invalid/video.mp4" },
      {
        isPublic: true,
        leadId: crypto.randomUUID(),
        roles: [UserPermissionRole.PUBLIC],
      },
      locale,
      logger,
      t,
      undefined,
      rootlessToolExecutionContext(),
    );

    expect(result).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.FORBIDDEN,
    });
    expect(httpFailureSource(result)).toMatchObject({
      stage: "handler-result",
      denialCode: "describe-video-remote-blocked",
      evidence: {
        disposition: "http-failure",
        status,
        host: "pix-fl.example.invalid",
      },
    });
    expect(info).toHaveBeenCalledWith(
      OperationalOutcome.REMOTE_MEDIA_ACCESS_BLOCKED,
      expect.objectContaining({
        tool: "describe-video",
        host: "pix-fl.example.invalid",
        status,
      }),
    );
    expect(warn).not.toHaveBeenCalled();
  },
);

it("refuses 200 text/html web pages early with describe-video-web-page-input and resolves cloud-drive share links", async () => {
  const locale = "en-GLOBAL";
  const logger = createEndpointLogger(false, locale);
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  const { t } = scopedTranslation.scopedT(locale);
  spyOn(inferenceState, "getInstanceInferenceState").mockResolvedValue({
    hasSystem: false,
    forceSystem: false,
  });
  spyOn(ModalityResolver, "resolveVideoVisionModel").mockReturnValue(
    videoVisionModelOptions[0] ?? null,
  );
  spyOn(CreditRepository, "getBalance").mockResolvedValue(
    success({
      total: 100,
      free: 100,
      expiring: 0,
      permanent: 0,
      earned: 0,
      capacity: 100,
      expiresAt: null,
    }),
  );
  const html = new TextEncoder().encode(
    "<!DOCTYPE html><html><head><title>Watch</title></head><body>page</body></html>",
  );
  const downloadSpy = spyOn(
    fixtureDownload,
    "downloadVisionMedia",
  ).mockResolvedValue({
    ok: true,
    data: html,
    mediaType: "text/html; charset=utf-8",
    evidence: {
      host: "drive.google.com",
      status: 200,
      mimeType: "text/html",
      elapsedMs: 6,
      byteLength: html.byteLength,
      disposition: "downloaded",
      redirectHops: 0,
    },
  });

  const result = await DescribeVideoRepository.describeVideo(
    { fileUrl: "https://drive.google.com/file/d/1a2b3c4d5e6f7g8h/view" },
    {
      isPublic: true,
      leadId: crypto.randomUUID(),
      roles: [UserPermissionRole.PUBLIC],
    },
    locale,
    logger,
    t,
    undefined,
    rootlessToolExecutionContext(),
  );

  expect(downloadSpy).toHaveBeenCalledTimes(1);
  expect(downloadSpy.mock.calls[0]?.[0]?.toString()).toBe(
    "https://drive.google.com/uc?export=download&id=1a2b3c4d5e6f7g8h",
  );
  expect(result).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.INVALID_FORMAT_ERROR,
    expected: true,
  });
  expect(httpFailureSource(result)).toMatchObject({
    stage: "handler-result",
    denialCode: "describe-video-web-page-input",
    evidence: {
      reason: "web-page",
      mimeType: "text/html; charset=utf-8",
      bytes: html.byteLength,
    },
  });
  if (!result.success) {
    expect(result.message).toContain("returned a web page, not a video file");
  }
  expect(info).toHaveBeenCalledWith(
    OperationalOutcome.UNPLAYABLE_VIDEO_REJECTED,
    {
      tool: "describe-video",
      reason: "web-page",
      mimeType: "text/html; charset=utf-8",
      bytes: html.byteLength,
    },
  );
});

it("downloads the video a web page names", async () => {
  const locale = "en-GLOBAL";
  const logger = createEndpointLogger(false, locale);
  const { t } = scopedTranslation.scopedT(locale);
  spyOn(inferenceState, "getInstanceInferenceState").mockResolvedValue({
    hasSystem: false,
    forceSystem: false,
  });
  spyOn(ModalityResolver, "resolveVideoVisionModel").mockReturnValue(
    videoVisionModelOptions[0] ?? null,
  );
  spyOn(CreditRepository, "getBalance").mockResolvedValue(
    success({
      total: 100,
      free: 100,
      expiring: 0,
      permanent: 0,
      earned: 0,
      capacity: 100,
      expiresAt: null,
    }),
  );
  const page = new TextEncoder().encode(
    '<!DOCTYPE html><meta property="og:video" content="/clip.mp4">',
  );
  const downloadSpy = spyOn(
    fixtureDownload,
    "downloadVisionMedia",
  ).mockResolvedValue({
    ok: true,
    data: page,
    mediaType: "text/html",
    evidence: {
      host: "media.example.invalid",
      status: 200,
      mimeType: "text/html",
      elapsedMs: 6,
      byteLength: page.byteLength,
      disposition: "downloaded",
      redirectHops: 0,
    },
  });
  downloadSpy.mockClear();

  await DescribeVideoRepository.describeVideo(
    { fileUrl: "https://media.example.invalid/watch/1" },
    {
      isPublic: true,
      leadId: crypto.randomUUID(),
      roles: [UserPermissionRole.PUBLIC],
    },
    locale,
    logger,
    t,
    undefined,
    rootlessToolExecutionContext(),
  );

  expect(downloadSpy.mock.calls.map((call) => call[0]?.toString())).toEqual([
    "https://media.example.invalid/watch/1",
    "https://media.example.invalid/clip.mp4",
  ]);
});
