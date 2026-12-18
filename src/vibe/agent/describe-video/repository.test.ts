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
import { createEndpointLogger } from "next-vibe/logger/server";
import * as inferenceState from "next-vibe/remote-connection/inference-state";

import * as spending from "@/credits/anti-farming/spending";
import { CreditRepository } from "@/credits/repository";

import { createNanoGPT } from "../ai-stream/providers/nano-gpt";
import { ProviderFactory } from "../ai-stream/repository/core/infra";
import { ModalityResolver } from "../ai-stream/repository/core/modality-resolver";
import {
  ImageVisionModelId,
  imageVisionModelOptions,
  videoVisionModelOptions,
} from "../ai-stream/vision-models";
import * as fixtureDownload from "../shared/fixture-download";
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

it("describes a clip from still frames with an uncensored image model when the video models refuse (prod Gq0FSzaO2QXSvLfs)", async () => {
  const locale = "en-US";
  const logger = createEndpointLogger(false, locale);
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
  const error = spyOn(logger, "error").mockImplementation(() => undefined);
  const { t } = scopedTranslation.scopedT(locale);
  const videoModel = videoVisionModelOptions[0];
  const imageModel = imageVisionModelOptions.find(
    (option) => option.id === ImageVisionModelId.GLM_5_3_FLASH_UNCENSORED,
  );
  if (!videoModel || !imageModel) {
    expect(videoModel).toBeDefined();
    expect(imageModel).toBeDefined();
    return;
  }
  spyOn(inferenceState, "getInstanceInferenceState").mockResolvedValue({
    hasSystem: false,
    forceSystem: false,
  });
  spyOn(ModalityResolver, "resolveVideoVisionModel").mockReturnValue(
    videoModel,
  );
  spyOn(ModalityResolver, "resolveVideoVisionFallback").mockReturnValue(null);
  spyOn(ModalityResolver, "resolveImageVisionFallback").mockImplementation(
    (failedId) => (failedId === null ? imageModel : null),
  );
  spyOn(spending, "protectedBalance").mockResolvedValue(success(100));
  const deduct = spyOn(
    CreditRepository,
    "deductCreditsForModelUsage",
  ).mockResolvedValue(success({}));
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
    const content =
      bodies.length === 1
        ? "I'm sorry, but I can't help with that."
        : "A colour test pattern with a moving counter.";
    return Response.json({
      choices: [{ message: { content }, finish_reason: "stop" }],
      usage: {
        prompt_tokens: 10,
        completion_tokens: 8,
        total_tokens: 18,
        cost: 0.0001,
      },
    });
  });
  spyOn(ProviderFactory, "getProviderForModel").mockReturnValue(
    createNanoGPT(logger, Object.assign(send, { preconnect: fetch.preconnect })),
  );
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
    rootlessToolExecutionContext(),
  );
  expect(result).toMatchObject({
    success: true,
    data: { model: imageModel.id },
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
  // The user got a description: no terminal error row.
  expect(error).not.toHaveBeenCalled();
  expect(warn).toHaveBeenCalledWith(
    "[DescribeVideo] Vision models gave no description, trying still frames",
    expect.objectContaining({ reason: expect.any(String) }),
  );
  expect(info).toHaveBeenCalledWith(
    OperationalOutcome.VIDEO_DESCRIBED_FROM_FRAMES,
    expect.objectContaining({
      imageModelId: imageModel.id,
      frameCount: VIDEO_FRAME_COUNT,
    }),
  );
  // Only the call that produced the description is billed.
  expect(deduct).toHaveBeenCalledTimes(1);
  expect(deduct.mock.calls[0]?.[2]).toBe(imageModel.id);
});
