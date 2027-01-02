/**
 * Video frame export through the real repository, storage, ffmpeg and sharp:
 * the last, first and timestamped frame come back as an image in the
 * caller's storage, timestamps past the end are refused with the video's
 * length, only the caller's own videos open, nothing is billed.
 */

import { afterAll, beforeAll, describe, expect, it, spyOn } from "bun:test";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { makeHeadlessContext } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { httpFailureSource } from "next-vibe/logger/security-event";
import { createEndpointLogger } from "next-vibe/logger/server";

import {
  createE2ECreditUser,
  type E2ECreditUser,
} from "../../ai-stream/testing/e2e-credit-user";
import { ChatMessageRole } from "../../chat/enum";
import { getStorageAdapter } from "../../chat/storage/index";
import { parseStorageFileRef } from "../../chat/storage/storage-url";
import { ChatFileRepository } from "../../chat/threads/files/[threadId]/[filename]/repository";
import { readThreadMediaItem } from "../../chat/threads/media/items";
import { ThreadMediaType } from "../../chat/threads/media/enum";
import { probeImage } from "../shared/image-ops";
import { loadOwnMediaFile } from "../shared/own-media-file";
import { takeMediaToolTiming } from "../shared/media-tool-timing";
import { VIDEO_FRAME_ALIAS } from "./constants";
import definition from "./definition";
import { scopedTranslation } from "./i18n";
import {
  buildFrameArgs,
  formatFrameTimestamp,
  parseFrameTimestamp,
  planVideoFrame,
} from "./plan";
import { VideoFrameRepository } from "./repository";

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);
const work = mkdtempSync(path.join(tmpdir(), "video-frame-test-"));

/**
 * A 3 s 320x240 clip at 10 fps whose colour tells the time: red for the
 * first second, green for the second, blue for the last.
 */
function makeColourClip(): Buffer {
  const file = path.join(work, "colours.mp4");
  const run = spawnSync(
    "ffmpeg",
    [
      "-hide_banner",
      "-y",
      "-f",
      "lavfi",
      "-i",
      "color=c=red:size=320x240:rate=10:duration=1",
      "-f",
      "lavfi",
      "-i",
      "color=c=lime:size=320x240:rate=10:duration=1",
      "-f",
      "lavfi",
      "-i",
      "color=c=blue:size=320x240:rate=10:duration=1",
      "-filter_complex",
      "[0:v][1:v][2:v]concat=n=3:v=1:a=0[v]",
      "-map",
      "[v]",
      "-c:v",
      "libx264",
      "-pix_fmt",
      "yuv420p",
      file,
    ],
    { stdio: "ignore" },
  );
  if (run.status !== 0) {
    throw new Error("ffmpeg could not make the test clip");
  }
  return readFileSync(file);
}

describe("frame planning", () => {
  it("reads seconds, m:ss and h:mm:ss timestamps", () => {
    expect(parseFrameTimestamp("14.9")).toBeCloseTo(14.9, 5);
    expect(parseFrameTimestamp("0:14.9")).toBeCloseTo(14.9, 5);
    expect(parseFrameTimestamp("0:14,9")).toBeCloseTo(14.9, 5);
    expect(parseFrameTimestamp("1:02:03.5")).toBeCloseTo(3723.5, 5);
    expect(parseFrameTimestamp("0:75")).toBeNull();
    expect(parseFrameTimestamp("abc")).toBeNull();
    expect(formatFrameTimestamp(14.96)).toBe("0:14.9");
    expect(formatFrameTimestamp(3)).toBe("0:03.0");
    expect(formatFrameTimestamp(74.2)).toBe("1:14.2");
  });

  it("defaults to the last frame and snaps the very end to it", () => {
    const base = { durationSeconds: 15, fps: 24 };
    expect(
      planVideoFrame({ ...base, position: undefined, timestampSeconds: undefined }),
    ).toEqual({ kind: "last", seconds: 15 - 1 / 24 });
    expect(
      planVideoFrame({ ...base, position: undefined, timestampSeconds: 14.99 }),
    ).toEqual({ kind: "last", seconds: 15 - 1 / 24 });
    expect(
      planVideoFrame({ ...base, position: undefined, timestampSeconds: 7.5 }),
    ).toEqual({ kind: "at", seconds: 7.5 });
    expect(
      planVideoFrame({ ...base, position: "first", timestampSeconds: 7.5 }),
    ).toEqual({ kind: "first", seconds: 0 });
    expect(
      planVideoFrame({ ...base, position: "timestamp", timestampSeconds: 16 }),
    ).toBeNull();
    expect(buildFrameArgs({ kind: "last", seconds: 14.9 }, "in", "out.png")).toContain(
      "-sseof",
    );
  });

  it("validates the request schema", () => {
    const videoUrl =
      "/api/en-GLOBAL/vibe/agent/chat/threads/files/7d3c1e6a-1b2f-4c55-9a0e-2f4b8c1d9e70/a.mp4";
    expect(definition.POST.requestSchema.safeParse({ videoUrl }).success).toBe(true);
    expect(
      definition.POST.requestSchema.safeParse({ videoUrl, timestamp: "0:14.9" }).success,
    ).toBe(true);
    expect(
      definition.POST.requestSchema.safeParse({ videoUrl, timestamp: "soon" }).success,
    ).toBe(false);
    expect(
      definition.POST.requestSchema.safeParse({ videoUrl, position: "middle" }).success,
    ).toBe(false);
  });

  it("takes seconds written as a number", () => {
    const videoUrl =
      "/api/en-GLOBAL/vibe/agent/chat/threads/files/7d3c1e6a-1b2f-4c55-9a0e-2f4b8c1d9e70/a.mp4";
    // The shape qwen4 sent in prod on 2027-01-02, six times at once.
    expect(
      definition.POST.requestSchema.parse({
        videoUrl,
        position: "timestamp",
        timestamp: 5,
      }).timestamp,
    ).toBe("5");
    expect(
      definition.POST.requestSchema.safeParse({ videoUrl, timestamp: -1 })
        .success,
    ).toBe(false);
  });

  it("lists a saved frame as an image in the thread media", () => {
    const item = readThreadMediaItem({
      id: crypto.randomUUID(),
      role: ChatMessageRole.TOOL,
      model: null,
      createdAt: new Date(),
      metadata: {
        toolCall: {
          toolCallId: "call_frame",
          toolName: VIDEO_FRAME_ALIAS,
          args: {},
          result: {
            imageUrl:
              "/api/en-GLOBAL/vibe/agent/chat/threads/files/7d3c1e6a-1b2f-4c55-9a0e-2f4b8c1d9e70/frame.webp",
            timestampSeconds: 2.9,
            videoDurationSeconds: 3,
            width: 320,
            height: 240,
          },
        },
      },
    });
    expect(item?.type).toBe(ThreadMediaType.IMAGE);
  });
});

describe("video frame (repository + storage + ffmpeg)", () => {
  let owner: E2ECreditUser | undefined;
  let stranger: E2ECreditUser | undefined;
  const threadId = crypto.randomUUID();
  let clipUrl = "";
  const stored: Array<{ fileId: string; threadId: string }> = [];

  beforeAll(async () => {
    owner = await createE2ECreditUser("video-frame-owner", 0);
    stranger = await createE2ECreditUser("video-frame-stranger", 0);
    const uploaded = await getStorageAdapter().uploadFile(makeColourClip(), {
      filename: "frame-test.mp4",
      mimeType: "video/mp4",
      threadId,
      userId: owner.user.id,
    });
    stored.push({ fileId: uploaded.fileId, threadId });
    clipUrl = uploaded.url;
  }, 60_000);

  afterAll(async () => {
    for (const file of stored) {
      await getStorageAdapter().deleteFile(file.fileId, file.threadId);
    }
    await owner?.remove();
    await stranger?.remove();
    rmSync(work, { recursive: true, force: true });
  });

  function run(
    request: Record<string, string>,
    user: E2ECreditUser["user"],
    callerToolCallId?: string,
  ): ReturnType<typeof VideoFrameRepository.extract> {
    return VideoFrameRepository.extract(
      definition.POST.requestSchema.parse({ videoUrl: clipUrl, ...request }),
      user,
      defaultLocale,
      logger,
      t,
      { ...makeHeadlessContext(undefined, undefined, "UTC"), callerToolCallId },
    );
  }

  /** Mean RGB of the stored frame. */
  async function frameColour(
    imageUrl: string,
    user: E2ECreditUser["user"],
  ): Promise<{ r: number; g: number; b: number; width: number; height: number }> {
    const ref = parseStorageFileRef(imageUrl);
    if (!ref) {
      throw new Error("result is not a storage URL");
    }
    stored.push({ fileId: ref.filename.split(".")[0] ?? "", threadId: ref.threadId });
    const file = await ChatFileRepository.getFile(ref, user, logger, defaultLocale);
    const size = await probeImage(file.buffer);
    const { default: sharp } = await import("sharp");
    const stats = await sharp(file.buffer).stats();
    const [r, g, b] = stats.channels;
    return {
      r: r?.mean ?? 0,
      g: g?.mean ?? 0,
      b: b?.mean ?? 0,
      width: size?.width ?? 0,
      height: size?.height ?? 0,
    };
  }

  it("reads the video once for calls that run at the same time", async () => {
    if (!owner || !stranger) {
      expect.unreachable("users not created");
    }
    const getFile = spyOn(ChatFileRepository, "getFile");
    try {
      const load = (
        user: E2ECreditUser["user"],
      ): ReturnType<typeof loadOwnMediaFile> =>
        loadOwnMediaFile({
          url: clipUrl,
          position: 1,
          user,
          locale: defaultLocale,
          logger,
          logTag: "[VideoFrameTest]",
        });
      const own = owner.user;
      const [refused, ...loaded] = await Promise.all([
        load(stranger.user),
        ...Array.from({ length: 6 }, () => load(own)),
      ]);
      expect(refused).toBeNull();
      expect(loaded.every((file) => file?.bytes === loaded[0]?.bytes)).toBe(true);
      expect(loaded[0]?.bytes.length).toBeGreaterThan(0);
      expect(getFile).toHaveBeenCalledTimes(2);
      // Nothing is kept: a later call checks and reads again.
      await load(own);
      expect(getFile).toHaveBeenCalledTimes(3);
    } finally {
      getFile.mockRestore();
    }
  }, 60_000);

  it("saves the last frame by default", async () => {
    if (!owner) {
      expect.unreachable("owner not created");
    }
    const toolCallId = crypto.randomUUID();
    const result = await run({}, owner.user, toolCallId);
    expect(takeMediaToolTiming({ threadId: undefined, callerToolCallId: toolCallId })).toMatchObject({
      tool: VIDEO_FRAME_ALIAS,
      loadMs: expect.any(Number),
      sourceBytes: expect.any(Number),
      workspaceWaitMs: expect.any(Number),
      probeMs: expect.any(Number),
      encodeMs: expect.any(Number),
      outputMs: expect.any(Number),
      storeMs: expect.any(Number),
    });
    expect(result.success, JSON.stringify(result).slice(0, 400)).toBe(true);
    if (!result.success) {
      return;
    }
    expect(result.data.videoDurationSeconds).toBeCloseTo(3, 1);
    expect(result.data.timestampSeconds).toBeGreaterThan(2.8);
    expect(result.data.imageUrl).toMatch(/\.webp$/);
    expect(result.data.imageUrl.startsWith("data:")).toBe(false);
    const colour = await frameColour(result.data.imageUrl, owner.user);
    expect(colour).toMatchObject({ width: 320, height: 240 });
    expect(colour.b).toBeGreaterThan(150);
    expect(colour.r).toBeLessThan(80);
  }, 60_000);

  it("saves the first frame and a timestamped frame as PNG", async () => {
    if (!owner) {
      expect.unreachable("owner not created");
    }
    const first = await run({ position: "first", format: "png" }, owner.user);
    expect(first.success, JSON.stringify(first).slice(0, 400)).toBe(true);
    if (first.success) {
      expect(first.data.imageUrl).toMatch(/\.png$/);
      const colour = await frameColour(first.data.imageUrl, owner.user);
      expect(colour.r).toBeGreaterThan(150);
      expect(colour.g).toBeLessThan(80);
    }
    const middle = await run({ timestamp: "0:01.5" }, owner.user);
    expect(middle.success, JSON.stringify(middle).slice(0, 400)).toBe(true);
    if (middle.success) {
      expect(middle.data.timestampSeconds).toBeCloseTo(1.5, 2);
      const colour = await frameColour(middle.data.imageUrl, owner.user);
      expect(colour.g).toBeGreaterThan(150);
      expect(colour.r).toBeLessThan(80);
    }
  }, 60_000);

  it("refuses a timestamp past the end with the video's length", async () => {
    if (!owner) {
      expect.unreachable("owner not created");
    }
    const result = await run({ timestamp: "0:14.9" }, owner.user);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.errorType).toEqual(ErrorResponseTypes.VALIDATION_ERROR);
      expect(result.message).toContain("0:03.0");
      expect(httpFailureSource(result)).toMatchObject({
        denialCode: "video-frame-timestamp-past-end",
      });
    }
  }, 60_000);

  it("opens only the caller's own video", async () => {
    if (!stranger) {
      expect.unreachable("stranger not created");
    }
    const result = await run({}, stranger.user);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.errorType).toEqual(ErrorResponseTypes.NOT_FOUND);
      expect(httpFailureSource(result)).toMatchObject({
        denialCode: "video-frame-source-unavailable",
        evidence: { referenceFailure: expect.any(String), storedFilesShown: 0 },
      });
    }
  }, 60_000);
});
