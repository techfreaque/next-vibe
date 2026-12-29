/**
 * Image + audio to MP4 through the real repository, storage and ffmpeg: the
 * still image becomes a compact H.264 picture with even sides, the audio an
 * AAC track, the video lasts as long as the audio; only the caller's own
 * files open, nothing is billed.
 */

import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { makeHeadlessContext } from "next-vibe/core/execution-context";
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
import { getStorageAdapter } from "../../chat/storage/index";
import { parseStorageFileRef } from "../../chat/storage/storage-url";
import { ChatFileRepository } from "../../chat/threads/files/[threadId]/[filename]/repository";
import { probeMedia } from "../shared/ffmpeg";
import {
  buildImageAudioArgs,
  buildStillVideoArgs,
  resolveStillEncodingOptions,
  STILL_AUDIO_BITRATE_KBPS,
  STILL_FPS,
  STILL_KEYFRAME_SECONDS,
  stillFrameSize,
} from "./args";
import type { ImageAudioVideoQuality } from "./constants";
import definition from "./definition";
import { scopedTranslation } from "./i18n";
import { ImageAudioVideoRepository } from "./repository";

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);
const work = mkdtempSync(path.join(tmpdir(), "image-audio-video-test-"));

it.each(["image", "audio"])("preserves the unavailable %s source receipt", async (missing) => {
  const server = servePublicMedia({
    "/cover.png": { bytes: Buffer.from("fixture image"), contentType: "image/png" },
  });
  try {
    const imagePath = missing === "image" ? "/missing.png" : "/cover.png";
    const result = await ImageAudioVideoRepository.create(
      definition.POST.requestSchema.parse({
        imageUrl: server.url(imagePath),
        audioUrl: server.url("/missing.mp3"),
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
    expect(server.requested).toContain(
      missing === "image" ? "/missing.png" : "/missing.mp3",
    );
    expect(result).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
    expect(result.success ? null : httpFailureSource(result)).toEqual({
      stage: "handler-result",
      denialCode: `image-audio-video-${missing}-unavailable`,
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
): Array<{ pts: number; duration: number; size: number }> {
  return ffprobeLines(file, [
    "-select_streams",
    "v:0",
    "-show_entries",
    "packet=pts_time,duration_time,size",
    "-of",
    "csv=p=0",
  ]).map((line) => {
    const [ptsRaw, durRaw, sizeRaw] = line.split(",");
    return {
      pts: Number(ptsRaw),
      duration: Number(durRaw),
      size: Number(sizeRaw),
    };
  });
}

describe("stillFrameSize and encoding args", () => {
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
    expect(args[args.indexOf("-b:a") + 1]).toBe(
      `${String(STILL_AUDIO_BITRATE_KBPS)}k`,
    );
    expect(args[args.indexOf("-movflags") + 1]).toBe("+faststart");
  });

  it("defaults to compact 10 fps CFR closed-GOP still segment with VBV cap and qpmin", () => {
    const args = buildStillVideoArgs({
      image: "i.png",
      output: "still.mp4",
      width: 1072,
      height: 1920,
    });
    const gop = String(STILL_FPS * STILL_KEYFRAME_SECONDS);
    expect(args[args.indexOf("-r") + 1]).toBe(String(STILL_FPS));
    expect(args[args.indexOf("-fps_mode") + 1]).toBe("cfr");
    expect(args[args.indexOf("-g") + 1]).toBe(gop);
    expect(args[args.indexOf("-keyint_min") + 1]).toBe(gop);
    expect(args[args.indexOf("-sc_threshold") + 1]).toBe("0");
    expect(args[args.indexOf("-x264-params") + 1]).toBe("open-gop=0:qpmin=28");
    expect(args[args.indexOf("-tune") + 1]).toBe("stillimage");
    expect(args[args.indexOf("-crf") + 1]).toBe("30");
    expect(args[args.indexOf("-maxrate") + 1]).toBe("80k");
    expect(args[args.indexOf("-bufsize") + 1]).toBe("400k");
    expect(args[args.indexOf("-bf") + 1]).toBe("0");
    expect(args[args.indexOf("-pix_fmt") + 1]).toBe("yuv420p");
    expect(args[args.indexOf("-frames:v") + 1]).toBe(String(Number(gop) * 2));
  });

  it("lifts the VBV cap when caller requests a lower CRF than the preset default", () => {
    const custom = resolveStillEncodingOptions({
      quality: "compact",
      crf: 18,
      fps: 15,
    });
    expect(custom).toMatchObject({
      fps: 15,
      crf: 18,
      qpmin: 16,
      maxrateKbps: null,
      bufsizeKbps: null,
    });
    const args = buildStillVideoArgs({
      image: "i.png",
      output: "still.mp4",
      width: 640,
      height: 360,
      encoding: custom,
    });
    expect(args).not.toContain("-maxrate");
    expect(args[args.indexOf("-crf") + 1]).toBe("18");
    expect(args[args.indexOf("-r") + 1]).toBe("15");
    expect(args[args.indexOf("-x264-params") + 1]).toBe("open-gop=0:qpmin=16");
  });
});

describe("image + audio to video (repository + storage + ffmpeg)", () => {
  let owner: E2ECreditUser | undefined;
  let stranger: E2ECreditUser | undefined;
  const threadId = crypto.randomUUID();
  const urls = { image: "", coverHd: "", audio: "", video: "" };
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
      ffmpegMake("cover.png", [
        "-f",
        "lavfi",
        "-i",
        "testsrc=size=333x201:duration=1",
        "-frames:v",
        "1",
      ]),
      "cover.png",
      "image/png",
      owner.user.id,
    );
    // Detailed 1072x1920 cover image to verify the 18-minute size budget.
    urls.coverHd = await upload(
      ffmpegMake("cover-hd.png", [
        "-f",
        "lavfi",
        "-i",
        "mandelbrot=size=1072x1920:rate=1",
        "-vf",
        "noise=alls=10:allf=u,gblur=sigma=0.6",
        "-frames:v",
        "1",
      ]),
      "cover-hd.png",
      "image/png",
      owner.user.id,
    );
    urls.audio = await upload(
      ffmpegMake("voice.mp3", [
        "-f",
        "lavfi",
        "-i",
        "sine=frequency=330:sample_rate=44100:duration=10.5",
        "-c:a",
        "libmp3lame",
      ]),
      "voice.mp3",
      "audio/mpeg",
      owner.user.id,
    );
    urls.video = await upload(
      ffmpegMake("clip.mp4", [
        "-f",
        "lavfi",
        "-i",
        "testsrc=size=160x120:rate=24:duration=2",
        "-pix_fmt",
        "yuv420p",
      ]),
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
    options?: { quality?: ImageAudioVideoQuality; crf?: number; fps?: number },
  ): ReturnType<typeof ImageAudioVideoRepository.create> {
    return ImageAudioVideoRepository.create(
      definition.POST.requestSchema.parse({ imageUrl, audioUrl, ...options }),
      user,
      defaultLocale,
      logger,
      t,
      makeHeadlessContext(undefined, undefined, "UTC"),
    );
  }

  async function saveResult(
    videoUrl: string,
    filename: string,
    user: E2ECreditUser["user"],
  ): Promise<{ target: string; buffer: Buffer }> {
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
    return { target, buffer: file.buffer };
  }

  it("muxes the still image and the audio into a compact CFR MP4 as long as the audio", async () => {
    if (!owner) {
      expect.unreachable("owner not created");
    }
    const result = await run(urls.image, urls.audio, owner.user);
    expect(result.success, JSON.stringify(result).slice(0, 400)).toBe(true);
    if (!result.success) {
      return;
    }
    expect(result.data).toMatchObject({ width: 332, height: 200 });
    expect(result.data.durationSeconds).toBeGreaterThan(10.3);
    expect(result.data.durationSeconds).toBeLessThan(10.8);
    const ref = parseStorageFileRef(result.data.videoUrl);
    expect(ref).not.toBeNull();
    if (!ref) {
      return;
    }
    const { target, buffer } = await saveResult(
      result.data.videoUrl,
      "result.mp4",
      owner.user,
    );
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
    // Video and audio tracks end together (within one 10 fps frame).
    const videoDur = probed.probe?.video?.durationSeconds ?? 0;
    const audioDur = probed.probe?.audio?.durationSeconds ?? 0;
    expect(videoDur).toBeGreaterThan(10.3);
    expect(audioDur).toBeGreaterThan(10.3);
    expect(Math.abs(videoDur - audioDur)).toBeLessThanOrEqual(0.11);

    // Constant frame rate: every video packet has uniform 1/10 s spacing.
    const packets = probeVideoPackets(target);
    const expectedStep = 1 / STILL_FPS;
    expect(packets.length).toBeGreaterThanOrEqual(Math.floor(10.4 * STILL_FPS));
    for (let i = 0; i < packets.length; i++) {
      expect(Math.abs(packets[i].duration - expectedStep)).toBeLessThan(0.002);
      if (i > 0) {
        const delta = packets[i].pts - packets[i - 1].pts;
        expect(Math.abs(delta - expectedStep)).toBeLessThan(0.002);
      }
    }

    // Regular closed keyframes every 5 seconds starting at 0.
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
      STILL_KEYFRAME_SECONDS + 0.1,
    );

    // Faststart: moov atom precedes mdat for immediate offline/mobile seeking.
    const boxes = findMp4BoxOffsets(buffer);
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

  it("keeps a detailed 1072x1920 still video within the 15 MB / 18 min video size budget and supports presets/overrides", async () => {
    if (!owner) {
      expect.unreachable("owner not created");
    }
    const compact = await run(urls.coverHd, urls.audio, owner.user);
    expect(compact.success, JSON.stringify(compact).slice(0, 400)).toBe(true);
    if (!compact.success) {
      return;
    }
    const { target: compactFile, buffer: compactBuf } = await saveResult(
      compact.data.videoUrl,
      "compact-hd.mp4",
      owner.user,
    );
    const compactProbe = await probeMedia(compactFile, logger);
    expect(compactProbe.probe?.video).toMatchObject({
      width: 1072,
      height: 1920,
      fps: 10,
      avgFps: 10,
    });
    const compactPackets = probeVideoPackets(compactFile);
    // The short clip ends partway through a GOP. Scale the complete GOPs so
    // the final partial group's keyframe does not count once per short clip.
    const completeDuration = probeKeyframeTimes(compactFile).at(-1);
    if (completeDuration === undefined || completeDuration <= 0) {
      expect.unreachable("The compact fixture must contain a complete GOP");
    }
    const videoBytes = compactPackets
      .filter((packet) => packet.pts < completeDuration)
      .reduce((sum, packet) => sum + packet.size, 0);
    const projected18MinVideoMb =
      ((videoBytes / completeDuration) * 18 * 60) / (1024 * 1024);
    expect(projected18MinVideoMb).toBeLessThan(15);

    const boxes = findMp4BoxOffsets(compactBuf);
    expect(boxes.moov).toBeLessThan(boxes.mdat ?? -1);

    // Quality preset + fps override produce the requested frame rate and GOP.
    const high = await run(urls.image, urls.audio, owner.user, {
      quality: "high",
    });
    expect(high.success, JSON.stringify(high).slice(0, 400)).toBe(true);
    if (high.success) {
      const { target: highFile } = await saveResult(
        high.data.videoUrl,
        "high.mp4",
        owner.user,
      );
      const highProbe = await probeMedia(highFile, logger);
      expect(highProbe.probe?.video).toMatchObject({ fps: 25, avgFps: 25 });
      const highKfs = probeKeyframeTimes(highFile);
      expect(highKfs[1] - highKfs[0]).toBeCloseTo(2, 2);
    }

    const customFps = await run(urls.image, urls.audio, owner.user, {
      fps: 12,
      crf: 28,
    });
    expect(customFps.success, JSON.stringify(customFps).slice(0, 400)).toBe(
      true,
    );
    if (customFps.success) {
      const { target: customFile } = await saveResult(
        customFps.data.videoUrl,
        "custom-fps.mp4",
        owner.user,
      );
      const customProbe = await probeMedia(customFile, logger);
      expect(customProbe.probe?.video).toMatchObject({ fps: 12, avgFps: 12 });
    }
  }, 60_000);

  it("opens a public https image and audio link like own files", async () => {
    if (!owner) {
      expect.unreachable("owner not created");
    }
    const server = servePublicMedia({
      "/cover.png": {
        bytes: ffmpegMake("public-cover.png", [
          "-f",
          "lavfi",
          "-i",
          "testsrc=size=160x120:duration=1",
          "-frames:v",
          "1",
        ]),
        contentType: "image/png",
      },
      "/voice.mp3": {
        bytes: ffmpegMake("public-voice.mp3", [
          "-f",
          "lavfi",
          "-i",
          "sine=frequency=440:sample_rate=44100:duration=1.5",
          "-c:a",
          "libmp3lame",
        ]),
        contentType: "audio/mpeg",
      },
    });
    try {
      const result = await run(
        server.url("/cover.png"),
        server.url("/voice.mp3"),
        owner.user,
      );
      expect(result.success, JSON.stringify(result).slice(0, 400)).toBe(true);
      if (!result.success) {
        return;
      }
      expect(result.data).toMatchObject({ width: 160, height: 120 });
      await saveResult(result.data.videoUrl, "public.mp4", owner.user);
      expect(server.requested).toEqual(
        expect.arrayContaining(["/cover.png", "/voice.mp3"]),
      );
    } finally {
      server.stop();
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

  it("refuses another user's files and validates encoding overrides", async () => {
    if (!stranger) {
      expect.unreachable("stranger not created");
    }
    const result = await run(urls.image, urls.audio, stranger.user);
    expect(result).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
    if (!result.success) {
      expect(result.message).toBe(t("post.errors.imageUnavailable"));
    }
    expect(
      definition.POST.requestSchema.safeParse({
        imageUrl: urls.image,
        audioUrl: urls.audio,
        fps: 1,
      }).success,
    ).toBe(false);
    expect(
      definition.POST.requestSchema.safeParse({
        imageUrl: urls.image,
        audioUrl: urls.audio,
        crf: 52,
      }).success,
    ).toBe(false);
  });
});
