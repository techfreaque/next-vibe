/**
 * Video trim through the real repository, storage and ffmpeg:
 * - Frame-accurate re-encode when the cut is not on a keyframe (+-1 frame)
 * - Exact stream copy when start/end land on keyframes of a B-frame-free MP4
 * - Caller ownership and incognito (leadId) rules enforced; free (0 credits)
 */

import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import {
  DefaultFolderId,
  makeHeadlessContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { httpFailureSource } from "next-vibe/logger/security-event";
import { createEndpointLogger } from "next-vibe/logger/server";

import {
  createE2ECreditUser,
  type E2ECreditUser,
} from "../../ai-stream/testing/e2e-credit-user";
import { servePublicMedia } from "../../ai-stream/testing/public-media-server";
import { ChatMessageRole } from "../../chat/enum";
import { getStorageAdapter } from "../../chat/storage/index";
import { parseStorageFileRef } from "../../chat/storage/storage-url";
import { ChatFileRepository } from "../../chat/threads/files/[threadId]/[filename]/repository";
import { ThreadMediaType } from "../../chat/threads/media/enum";
import { readThreadMediaItem } from "../../chat/threads/media/items";
import { type MediaProbe, probeMedia } from "../shared/ffmpeg";
import { VIDEO_TRIM_ALIAS } from "./constants";
import definition from "./definition";
import { scopedTranslation } from "./i18n";
import { buildTrimArgs, formatTrimMs, planVideoTrim } from "./plan";
import { VideoTrimRepository } from "./repository";

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);
const work = mkdtempSync(path.join(tmpdir(), "video-trim-test-"));

it("keeps the upstream status when the source video cannot be opened", async () => {
  const server = servePublicMedia({});
  try {
    const result = await VideoTrimRepository.trim(
      definition.POST.requestSchema.parse({
        inputVideoUrl: server.url("/missing.mp4"),
        startMs: 0,
        endMs: 1000,
      }),
      {
        isPublic: true,
        leadId: crypto.randomUUID(),
        roles: [UserPermissionRole.PUBLIC],
      },
      defaultLocale,
      logger,
      t,
      makeHeadlessContext(undefined, undefined, "UTC"),
    );
    expect(server.requested).toContain("/missing.mp4");
    expect(result).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
    expect(result.success ? null : httpFailureSource(result)).toEqual({
      stage: "handler-result",
      denialCode: "video-trim-source-unavailable",
      evidence: {
        referenceFailure: "public-url-http-status",
        storedFilesShown: 0,
        publicHttpStatus: 404,
      },
    });
  } finally {
    server.stop();
  }
});

function makeProbe(overrides?: {
  video?: Partial<NonNullable<MediaProbe["video"]>>;
  audio?: MediaProbe["audio"];
  formatName?: string;
  durationSeconds?: number;
}): MediaProbe {
  const durationSeconds = overrides?.durationSeconds ?? 4;
  return {
    durationSeconds,
    formatName: overrides?.formatName ?? "mov,mp4,m4a,3gp,3g2,mj2",
    video: {
      codec: "h264",
      width: 320,
      height: 240,
      pixelFormat: "yuv420p",
      fps: 24,
      avgFps: 24,
      durationSeconds,
      hasBFrames: 0,
      ...overrides?.video,
    },
    audio:
      overrides?.audio === undefined
        ? { codec: "aac", sampleRate: 48000, channels: 2, durationSeconds }
        : overrides.audio,
  };
}

function makeColourClip(
  name: string,
  options: { withAudio: boolean; bFrames: number },
): Buffer {
  const file = path.join(work, name);
  const run = spawnSync(
    "ffmpeg",
    [
      "-hide_banner",
      "-y",
      "-f",
      "lavfi",
      "-i",
      "color=c=red:size=320x240:rate=24:duration=1",
      "-f",
      "lavfi",
      "-i",
      "color=c=lime:size=320x240:rate=24:duration=1",
      "-f",
      "lavfi",
      "-i",
      "color=c=blue:size=320x240:rate=24:duration=1",
      ...(options.withAudio
        ? [
            "-f",
            "lavfi",
            "-i",
            "sine=frequency=440:sample_rate=48000:duration=3",
          ]
        : []),
      "-filter_complex",
      "[0:v][1:v][2:v]concat=n=3:v=1:a=0[v]",
      "-map",
      "[v]",
      ...(options.withAudio ? ["-map", "3:a"] : []),
      "-c:v",
      "libx264",
      "-pix_fmt",
      "yuv420p",
      "-g",
      "24",
      "-keyint_min",
      "24",
      "-sc_threshold",
      "0",
      "-bf",
      String(options.bFrames),
      ...(options.withAudio ? ["-c:a", "aac", "-ar", "48000", "-ac", "2"] : []),
      file,
    ],
    { stdio: "ignore" },
  );
  if (run.status !== 0) {
    throw new Error(`ffmpeg could not make ${name}`);
  }
  return readFileSync(file);
}

function makeStillImage(name: string): Buffer {
  const file = path.join(work, name);
  const run = spawnSync(
    "ffmpeg",
    [
      "-hide_banner",
      "-y",
      "-f",
      "lavfi",
      "-i",
      "testsrc=size=160x120:rate=1",
      "-frames:v",
      "1",
      file,
    ],
    { stdio: "ignore" },
  );
  if (run.status !== 0) {
    throw new Error(`ffmpeg could not make ${name}`);
  }
  return readFileSync(file);
}

describe("video trim planning", () => {
  it("formats milliseconds cleanly", () => {
    expect(formatTrimMs(0)).toBe("0:00.000");
    expect(formatTrimMs(1250)).toBe("0:01.250");
    expect(formatTrimMs(74500)).toBe("1:14.500");
  });

  it("stream-copies only on exact keyframe boundaries of a B-frame-free H.264 MP4", () => {
    const probe = makeProbe({ durationSeconds: 3 });
    const keyframes = [0, 1, 2];
    const copy = planVideoTrim({
      probe,
      keyframesSeconds: keyframes,
      startMs: 1000,
      endMs: 3000,
    });
    expect(copy).toMatchObject({
      ok: true,
      mode: "copy",
      startMs: 1000,
      endMs: 3000,
    });

    const nonKeyframeStart = planVideoTrim({
      probe,
      keyframesSeconds: keyframes,
      startMs: 1250,
      endMs: 3000,
    });
    expect(nonKeyframeStart).toMatchObject({
      ok: true,
      mode: "reencode",
      startMs: 1250,
      endMs: 3000,
    });

    const nonKeyframeEnd = planVideoTrim({
      probe,
      keyframesSeconds: keyframes,
      startMs: 1000,
      endMs: 2500,
    });
    expect(nonKeyframeEnd).toMatchObject({
      ok: true,
      mode: "reencode",
      startMs: 1000,
      endMs: 2500,
    });

    const withBFrames = planVideoTrim({
      probe: makeProbe({ durationSeconds: 3, video: { hasBFrames: 2 } }),
      keyframesSeconds: keyframes,
      startMs: 1000,
      endMs: 3000,
    });
    expect(withBFrames).toMatchObject({ ok: true, mode: "reencode" });
  });

  it("rejects invalid trim ranges and builds accurate ffmpeg args", () => {
    const probe = makeProbe({ durationSeconds: 3 });
    expect(
      planVideoTrim({ probe, keyframesSeconds: [0] }),
    ).toMatchObject({ ok: false, error: "bounds-missing" });
    expect(
      planVideoTrim({ probe, keyframesSeconds: [0], startMs: 2000, endMs: 1000 }),
    ).toMatchObject({ ok: false, error: "end-before-start" });
    expect(
      planVideoTrim({ probe, keyframesSeconds: [0], startMs: 3500 }),
    ).toMatchObject({ ok: false, error: "start-past-end" });
    expect(
      planVideoTrim({ probe, keyframesSeconds: [0], startMs: 0, endMs: 5000 }),
    ).toMatchObject({ ok: false, error: "end-past-end" });

    const plan = planVideoTrim({
      probe,
      keyframesSeconds: [0, 1, 2],
      startMs: 750,
      endMs: 2250,
    });
    if (!plan.ok) {
      expect.unreachable("expected ok plan");
    }
    const args = buildTrimArgs(plan, "in.mp4", "out.mp4");
    expect(args[args.indexOf("-ss") + 1]).toBe("0.750");
    expect(args[args.indexOf("-t") + 1]).toBe("1.500");
    expect(args[args.indexOf("-c:v") + 1]).toBe("libx264");
    expect(args[args.indexOf("-c:a") + 1]).toBe("aac");
    expect(args[args.indexOf("-movflags") + 1]).toBe("+faststart");
  });
});

describe("video trim (repository + storage + ffmpeg)", () => {
  let owner: E2ECreditUser | undefined;
  let stranger: E2ECreditUser | undefined;
  const threadId = crypto.randomUUID();
  const urls = { withAudio: "", silentNoB: "", still: "" };
  const stored: Array<{ fileId: string; threadId: string }> = [];

  async function upload(
    bytes: Buffer,
    filename: string,
    mimeType: string,
    opts: { userId?: string; leadId?: string },
  ): Promise<string> {
    const result = await getStorageAdapter().uploadFile(bytes, {
      filename,
      mimeType,
      threadId,
      userId: opts.userId,
      leadId: opts.leadId,
    });
    stored.push({ fileId: result.fileId, threadId });
    return result.url;
  }

  beforeAll(async () => {
    owner = await createE2ECreditUser("video-trim-owner", 0);
    stranger = await createE2ECreditUser("video-trim-stranger", 0);
    urls.withAudio = await upload(
      makeColourClip("colour-audio.mp4", { withAudio: true, bFrames: 2 }),
      "colour-audio.mp4",
      "video/mp4",
      { userId: owner.user.id },
    );
    urls.silentNoB = await upload(
      makeColourClip("colour-silent-nob.mp4", { withAudio: false, bFrames: 0 }),
      "colour-silent-nob.mp4",
      "video/mp4",
      { userId: owner.user.id },
    );
    urls.still = await upload(
      makeStillImage("still.png"),
      "still.png",
      "image/png",
      { userId: owner.user.id },
    );
  }, 60_000);

  afterAll(async () => {
    for (const file of stored) {
      await getStorageAdapter().deleteFile(file.fileId, file.threadId);
    }
    await owner?.remove();
    await stranger?.remove();
    rmSync(work, { recursive: true, force: true });
  }, 60_000);

  function run(
    input: {
      inputVideoUrl: string;
      startMs?: number;
      endMs?: number;
      reencode?: boolean;
    },
    user: E2ECreditUser["user"],
    context = makeHeadlessContext(undefined, undefined, "UTC"),
  ): ReturnType<typeof VideoTrimRepository.trim> {
    return VideoTrimRepository.trim(
      definition.POST.requestSchema.parse(input),
      user,
      defaultLocale,
      logger,
      t,
      context,
    );
  }

  async function saveOutput(
    videoUrl: string,
    filename: string,
    user: E2ECreditUser["user"],
  ): Promise<{ target: string; probed: Awaited<ReturnType<typeof probeMedia>> }> {
    const ref = parseStorageFileRef(videoUrl);
    if (!ref) {
      throw new Error("result is not a storage URL");
    }
    stored.push({
      fileId: ref.filename.replace(/\.mp4$/, ""),
      threadId: ref.threadId,
    });
    const file = await ChatFileRepository.getFile(
      ref,
      user,
      logger,
      defaultLocale,
    );
    const target = path.join(work, filename);
    writeFileSync(target, file.buffer);
    const probed = await probeMedia(target, logger);
    return { target, probed };
  }

  it("re-encodes non-keyframe cuts to within +-1 frame accuracy", async () => {
    if (!owner) {
      expect.unreachable("owner not created");
    }
    // 750ms..2250ms = 1500ms at 24 fps (1 frame = 41.67 ms)
    const result = await run(
      { inputVideoUrl: urls.withAudio, startMs: 750, endMs: 2250 },
      owner.user,
    );
    expect(result.success, JSON.stringify(result).slice(0, 400)).toBe(true);
    if (!result.success) {
      return;
    }
    expect(result.data.reencoded).toBe(true);
    expect(result.data.trimmedStartMs).toBe(750);
    expect(result.data.trimmedEndMs).toBe(2250);
    // +-1 frame at 24 fps = +-42 ms
    expect(Math.abs(result.data.durationMs - 1500)).toBeLessThanOrEqual(45);
    expect(result.data.videoUrl.startsWith("data:")).toBe(false);

    const { probed } = await saveOutput(
      result.data.videoUrl,
      "trimmed-reenc.mp4",
      owner.user,
    );
    expect(probed.probe?.video).toMatchObject({
      codec: "h264",
      width: 320,
      height: 240,
      pixelFormat: "yuv420p",
    });
    expect(probed.probe?.audio).toMatchObject({
      codec: "aac",
      sampleRate: 48000,
      channels: 2,
    });
    const videoDurMs = (probed.probe?.video?.durationSeconds ?? 0) * 1000;
    expect(Math.abs(videoDurMs - 1500)).toBeLessThanOrEqual(45);

    // Appears in thread media history as VIDEO
    const item = readThreadMediaItem({
      id: "msg-trim-1",
      role: ChatMessageRole.TOOL,
      model: null,
      createdAt: new Date(),
      metadata: {
        toolCall: {
          toolCallId: "tc-1",
          toolName: VIDEO_TRIM_ALIAS,
          args: { inputVideoUrl: urls.withAudio, startMs: 750, endMs: 2250 },
          result: result.data,
        },
      },
    });
    expect(item?.type).toBe(ThreadMediaType.VIDEO);
    expect(item?.url).toBe(result.data.videoUrl);
  }, 60_000);

  it("stream-copies when start and end align exactly on keyframes", async () => {
    if (!owner) {
      expect.unreachable("owner not created");
    }
    const result = await run(
      { inputVideoUrl: urls.silentNoB, startMs: 1000, endMs: 3000 },
      owner.user,
    );
    expect(result.success, JSON.stringify(result).slice(0, 400)).toBe(true);
    if (!result.success) {
      return;
    }
    expect(result.data.reencoded).toBe(false);
    expect(Math.abs(result.data.durationMs - 2000)).toBeLessThanOrEqual(45);
    const { probed } = await saveOutput(
      result.data.videoUrl,
      "trimmed-copy.mp4",
      owner.user,
    );
    expect(probed.probe?.video).toMatchObject({
      codec: "h264",
      width: 320,
      height: 240,
    });
    expect(probed.probe?.audio).toBeNull();
  }, 60_000);

  it("enforces ownership, incognito leadId storage, and format validation", async () => {
    if (!owner || !stranger) {
      expect.unreachable("users not created");
    }
    const foreign = await run(
      { inputVideoUrl: urls.withAudio, startMs: 0, endMs: 1000 },
      stranger.user,
    );
    expect(foreign).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.NOT_FOUND,
    });

    const outside = await run(
      {
        inputVideoUrl: "https://example.com/clip.mp4",
        startMs: 0,
        endMs: 1000,
      },
      owner.user,
    );
    expect(outside).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.NOT_FOUND,
    });

    const still = await run(
      { inputVideoUrl: urls.still, startMs: 0, endMs: 500 },
      owner.user,
    );
    expect(still).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.INVALID_FORMAT_ERROR,
    });

    const badRange = await run(
      { inputVideoUrl: urls.withAudio, startMs: 2000, endMs: 1000 },
      owner.user,
    );
    expect(badRange).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });

    // Incognito thread stores result under leadId, unreadable by stranger
    const incogThreadId = crypto.randomUUID();
    const incogCtx = {
      ...makeHeadlessContext(undefined, undefined, "UTC"),
      threadId: incogThreadId,
      rootFolderId: DefaultFolderId.INCOGNITO,
    };
    const incog = await run(
      { inputVideoUrl: urls.silentNoB, startMs: 0, endMs: 1000 },
      owner.user,
      incogCtx,
    );
    expect(incog.success, JSON.stringify(incog).slice(0, 400)).toBe(true);
    if (incog.success) {
      const ref = parseStorageFileRef(incog.data.videoUrl);
      expect(ref).not.toBeNull();
      if (ref) {
        stored.push({
          fileId: ref.filename.replace(/\.mp4$/, ""),
          threadId: ref.threadId,
        });
        const meta = await getStorageAdapter().getFileMetadata(
          ref.filename.replace(/\.mp4$/, ""),
          ref.threadId,
        );
        expect(meta?.leadId).toBe(owner.user.leadId);
        expect(meta?.uploadedBy).toBeUndefined();
        const blocked = await ChatFileRepository.getFile(
          ref,
          stranger.user,
          logger,
          defaultLocale,
        );
        expect(blocked.buffer.length).toBe(0);
      }
    }
  }, 60_000);
});
