/**
 * Image + audio to MP4 through the real repository, storage and ffmpeg: the
 * still image becomes an H.264 picture with even sides, the audio an AAC
 * track, the video lasts as long as the audio; only the caller's own files
 * open, nothing is billed.
 */

import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { makeHeadlessContext } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { createEndpointLogger } from "next-vibe/logger/server";

import {
  createE2ECreditUser,
  type E2ECreditUser,
} from "../ai-stream/testing/e2e-credit-user";
import { getStorageAdapter } from "../chat/storage/index";
import { parseStorageFileRef } from "../chat/storage/storage-url";
import { ChatFileRepository } from "../chat/threads/files/[threadId]/[filename]/repository";
import { probeMedia } from "../shared/ffmpeg";
import {
  buildImageAudioArgs,
  buildStillVideoArgs,
  STILL_FPS,
  STILL_KEYFRAME_SECONDS,
  stillFrameSize,
} from "./args";
import definition from "./definition";
import { scopedTranslation } from "./i18n";
import { ImageAudioVideoRepository } from "./repository";

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);
const work = mkdtempSync(path.join(tmpdir(), "image-audio-video-test-"));

function ffmpegMake(name: string, args: string[]): Buffer {
  const file = path.join(work, name);
  const run = spawnSync("ffmpeg", ["-hide_banner", "-y", ...args, file], {
    stdio: "ignore",
  });
  if (run.status !== 0) {
    throw new Error(`ffmpeg could not make ${name}`);
  }
  return readFileSync(file);
}

function findMp4BoxOffsets(bytes: Buffer): Record<string, number> {
  const offsets: Record<string, number> = {};
  let offset = 0;
  while (offset + 8 <= bytes.length) {
    const size = bytes.readUInt32BE(offset);
    const type = bytes.subarray(offset + 4, offset + 8).toString("latin1");
    if (offsets[type] === undefined) {
      offsets[type] = offset;
    }
    if (size === 0) {
      break;
    }
    const step =
      size === 1 && offset + 16 <= bytes.length
        ? Number(bytes.readBigUInt64BE(offset + 8))
        : size;
    if (step < 8) {
      break;
    }
    offset += step;
  }
  return offsets;
}

function ffprobeLines(file: string, args: string[]): string[] {
  const run = spawnSync("ffprobe", ["-v", "error", ...args, file], {
    encoding: "utf8",
  });
  if (run.status !== 0) {
    throw new Error(`ffprobe failed on ${file}: ${run.stderr}`);
  }
  return run.stdout
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

function probeKeyframeTimes(file: string): number[] {
  return ffprobeLines(file, [
    "-select_streams",
    "v:0",
    "-skip_frame",
    "nokey",
    "-show_entries",
    "frame=pts_time",
    "-of",
    "csv=p=0",
  ]).map((line) => Number(line.split(",")[0]));
}

function probeVideoPackets(
  file: string,
): Array<{ pts: number; duration: number }> {
  return ffprobeLines(file, [
    "-select_streams",
    "v:0",
    "-show_entries",
    "packet=pts_time,duration_time",
    "-of",
    "csv=p=0",
  ]).map((line) => {
    const [ptsRaw, durRaw] = line.split(",");
    return { pts: Number(ptsRaw), duration: Number(durRaw) };
  });
}

describe("stillFrameSize", () => {
  it("keeps small images, makes sides even, caps the long side at 1920", () => {
    expect(stillFrameSize(1024, 1024)).toEqual({ width: 1024, height: 1024 });
    expect(stillFrameSize(333, 201)).toEqual({ width: 332, height: 200 });
    expect(stillFrameSize(4000, 3000)).toEqual({ width: 1920, height: 1440 });
  });

  it("ends the video with the audio and normalizes AAC 48k stereo + faststart", () => {
    const args = buildImageAudioArgs({
      video: "still.mp4",
      audio: "a.mp3",
      output: "o.mp4",
      durationSeconds: 3.25,
    });
    expect(args).toContain("-shortest");
    expect(args[args.indexOf("-t") + 1]).toBe("3.250");
    expect(args[args.indexOf("-c:v") + 1]).toBe("copy");
    expect(args[args.indexOf("-stream_loop") + 1]).toBe("-1");
    expect(args[args.indexOf("-c:a") + 1]).toBe("aac");
    expect(args[args.indexOf("-ar") + 1]).toBe("48000");
    expect(args[args.indexOf("-ac") + 1]).toBe("2");
    expect(args[args.indexOf("-movflags") + 1]).toBe("+faststart");
  });

  it("encodes a 25 fps CFR closed-GOP still segment with 2-second keyframes", () => {
    const args = buildStillVideoArgs({
      image: "i.png",
      output: "still.mp4",
      width: 2,
      height: 2,
    });
    const gop = String(STILL_FPS * STILL_KEYFRAME_SECONDS);
    expect(args[args.indexOf("-r") + 1]).toBe(String(STILL_FPS));
    expect(args[args.indexOf("-fps_mode") + 1]).toBe("cfr");
    expect(args[args.indexOf("-g") + 1]).toBe(gop);
    expect(args[args.indexOf("-keyint_min") + 1]).toBe(gop);
    expect(args[args.indexOf("-sc_threshold") + 1]).toBe("0");
    expect(args[args.indexOf("-x264-params") + 1]).toContain("open-gop=0");
    expect(args[args.indexOf("-tune") + 1]).toBe("stillimage");
    expect(args[args.indexOf("-pix_fmt") + 1]).toBe("yuv420p");
    expect(args[args.indexOf("-frames:v") + 1]).toBe(String(Number(gop) * 2));
  });
});

describe("image + audio to video (repository + storage + ffmpeg)", () => {
  let owner: E2ECreditUser | undefined;
  let stranger: E2ECreditUser | undefined;
  const threadId = crypto.randomUUID();
  const urls = { image: "", audio: "", video: "" };
  const stored: Array<{ fileId: string; threadId: string }> = [];

  async function upload(
    bytes: Buffer,
    filename: string,
    mimeType: string,
    userId: string,
  ): Promise<string> {
    const result = await getStorageAdapter().uploadFile(bytes, {
      filename,
      mimeType,
      threadId,
      userId,
    });
    stored.push({ fileId: result.fileId, threadId });
    return result.url;
  }

  beforeAll(async () => {
    owner = await createE2ECreditUser("image-audio-video-owner", 0);
    stranger = await createE2ECreditUser("image-audio-video-stranger", 0);
    // Odd sides on purpose: H.264 + yuv420p need even ones.
    urls.image = await upload(
      ffmpegMake("cover.png", ["-f", "lavfi", "-i", "testsrc=size=333x201:duration=1", "-frames:v", "1"]),
      "cover.png",
      "image/png",
      owner.user.id,
    );
    urls.audio = await upload(
      ffmpegMake("voice.mp3", [
        "-f",
        "lavfi",
        "-i",
        "sine=frequency=330:sample_rate=44100:duration=5.5",
        "-c:a",
        "libmp3lame",
      ]),
      "voice.mp3",
      "audio/mpeg",
      owner.user.id,
    );
    urls.video = await upload(
      ffmpegMake("clip.mp4", ["-f", "lavfi", "-i", "testsrc=size=160x120:rate=24:duration=2", "-pix_fmt", "yuv420p"]),
      "clip.mp4",
      "video/mp4",
      owner.user.id,
    );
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
    imageUrl: string,
    audioUrl: string,
    user: E2ECreditUser["user"],
  ): ReturnType<typeof ImageAudioVideoRepository.create> {
    return ImageAudioVideoRepository.create(
      definition.POST.requestSchema.parse({ imageUrl, audioUrl }),
      user,
      defaultLocale,
      logger,
      t,
      makeHeadlessContext(undefined, undefined, "UTC"),
    );
  }

  it("muxes the still image and the audio into an MP4 as long as the audio", async () => {
    if (!owner) {
      expect.unreachable("owner not created");
    }
    const result = await run(urls.image, urls.audio, owner.user);
    expect(result.success, JSON.stringify(result).slice(0, 400)).toBe(true);
    if (!result.success) {
      return;
    }
    expect(result.data).toMatchObject({ width: 332, height: 200 });
    expect(result.data.durationSeconds).toBeGreaterThan(5.3);
    expect(result.data.durationSeconds).toBeLessThan(5.8);
    const ref = parseStorageFileRef(result.data.videoUrl);
    expect(ref).not.toBeNull();
    if (!ref) {
      return;
    }
    stored.push({
      fileId: ref.filename.replace(/\.mp4$/, ""),
      threadId: ref.threadId,
    });
    const file = await ChatFileRepository.getFile(
      ref,
      owner.user,
      logger,
      defaultLocale,
    );
    const target = path.join(work, "result.mp4");
    writeFileSync(target, file.buffer);
    const probed = await probeMedia(target, logger);
    expect(probed.probe?.video).toMatchObject({
      codec: "h264",
      width: 332,
      height: 200,
      pixelFormat: "yuv420p",
      fps: STILL_FPS,
      avgFps: STILL_FPS,
    });
    expect(probed.probe?.audio).toMatchObject({
      codec: "aac",
      sampleRate: 48000,
      channels: 2,
    });
    // Video and audio tracks end together (within one 25 fps frame).
    const videoDur = probed.probe?.video?.durationSeconds ?? 0;
    const audioDur = probed.probe?.audio?.durationSeconds ?? 0;
    expect(videoDur).toBeGreaterThan(5.3);
    expect(audioDur).toBeGreaterThan(5.3);
    expect(Math.abs(videoDur - audioDur)).toBeLessThanOrEqual(0.05);

    // Constant frame rate: every video packet has uniform 1/25 s spacing.
    const packets = probeVideoPackets(target);
    const expectedStep = 1 / STILL_FPS;
    expect(packets.length).toBeGreaterThanOrEqual(Math.floor(5.4 * STILL_FPS));
    for (let i = 0; i < packets.length; i++) {
      expect(Math.abs(packets[i].duration - expectedStep)).toBeLessThan(0.002);
      if (i > 0) {
        const delta = packets[i].pts - packets[i - 1].pts;
        expect(Math.abs(delta - expectedStep)).toBeLessThan(0.002);
      }
    }

    // Regular keyframes every 2 seconds starting at 0.
    const keyframes = probeKeyframeTimes(target);
    expect(keyframes.length).toBeGreaterThanOrEqual(3);
    expect(keyframes[0]).toBeCloseTo(0, 2);
    for (let i = 1; i < keyframes.length; i++) {
      expect(keyframes[i] - keyframes[i - 1]).toBeCloseTo(
        STILL_KEYFRAME_SECONDS,
        2,
      );
    }
    expect(videoDur - (keyframes.at(-1) ?? 0)).toBeLessThanOrEqual(
      STILL_KEYFRAME_SECONDS + 0.05,
    );

    // Faststart: moov atom precedes mdat for immediate offline/mobile seeking.
    const boxes = findMp4BoxOffsets(file.buffer);
    expect(boxes.moov).toBeDefined();
    expect(boxes.mdat).toBeDefined();
    expect(boxes.moov).toBeLessThan(boxes.mdat ?? -1);

    if (stranger) {
      const foreign = await ChatFileRepository.getFile(
        ref,
        stranger.user,
        logger,
        defaultLocale,
      );
      expect(foreign.buffer.length).toBe(0);
    }
  }, 60_000);

  it("refuses a video as the image and an image as the audio", async () => {
    if (!owner) {
      expect.unreachable("owner not created");
    }
    const videoAsImage = await run(urls.video, urls.audio, owner.user);
    expect(videoAsImage).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.INVALID_FORMAT_ERROR,
    });
    const imageAsAudio = await run(urls.image, urls.image, owner.user);
    expect(imageAsAudio).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.INVALID_FORMAT_ERROR,
    });
    if (!imageAsAudio.success) {
      expect(imageAsAudio.message).toBe(t("post.errors.notAudio"));
    }
  }, 60_000);

  it("refuses another user's files", async () => {
    if (!stranger) {
      expect.unreachable("stranger not created");
    }
    const result = await run(urls.image, urls.audio, stranger.user);
    expect(result).toMatchObject({ success: false, errorType: ErrorResponseTypes.NOT_FOUND });
    if (!result.success) {
      expect(result.message).toBe(t("post.errors.imageUnavailable"));
    }
  });
});
