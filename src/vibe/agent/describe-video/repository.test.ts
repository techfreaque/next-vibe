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

import { CreditRepository } from "@/credits/repository";

import { ProviderFactory } from "../ai-stream/repository/core/infra";
import { ModalityResolver } from "../ai-stream/repository/core/modality-resolver";
import { videoVisionModelOptions } from "../ai-stream/vision-models";
import * as fixtureDownload from "../shared/fixture-download";
import { scopedTranslation } from "./i18n";
import { DescribeVideoRepository } from "./repository";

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
