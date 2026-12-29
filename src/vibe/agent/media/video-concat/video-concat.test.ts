/**
 * Video concat through the real repository, storage and ffmpeg: matching
 * clips join by stream copy, mixed clips re-encode to the first clip's frame
 * (silent clips get silence), only the caller's own clips open, nothing is
 * billed.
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
} from "../../ai-stream/testing/e2e-credit-user";
import { getStorageAdapter } from "../../chat/storage/index";
import { parseStorageFileRef } from "../../chat/storage/storage-url";
import { ChatFileRepository } from "../../chat/threads/files/[threadId]/[filename]/repository";
import { probeMedia } from "../shared/ffmpeg";
import type { VideoConcatQuality, VideoConcatTransition } from "./constants";
import definition from "./definition";
import { scopedTranslation } from "./i18n";
import { CONCAT_KEYFRAME_SECONDS } from "./plan";
import { VideoConcatRepository } from "./repository";

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);
const work = mkdtempSync(path.join(tmpdir(), "video-concat-test-"));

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

/** A short test-pattern MP4 made by ffmpeg (H.264, optional AAC tone). */
function makeClip(name: string, size: string, withAudio: boolean): Buffer {
  const file = path.join(work, name);
  const args = [
    "-hide_banner",
    "-y",
    "-f",
    "lavfi",
    "-i",
    `testsrc=size=${size}:rate=24:duration=1`,
    ...(withAudio
      ? ["-f", "lavfi", "-i", "sine=frequency=440:sample_rate=48000:duration=1"]
      : []),
    "-c:v",
    "libx264",
    "-pix_fmt",
    "yuv420p",
    ...(withAudio ? ["-c:a", "aac", "-ac", "2", "-shortest"] : []),
    file,
  ];
  const run = spawnSync("ffmpeg", args, { stdio: "ignore" });
  if (run.status !== 0) {
    throw new Error(`ffmpeg could not make ${name}`);
  }
  return readFileSync(file);
}

/** Simulates a legacy 1 fps still-image MP4 with slightly longer mono audio. */
function makeLegacyStillClip(name: string): Buffer {
  const file = path.join(work, name);
  const run = spawnSync(
    "ffmpeg",
    [
      "-hide_banner",
      "-y",
      "-f",
      "lavfi",
      "-i",
      "testsrc=size=320x240:rate=1:duration=5",
      "-f",
      "lavfi",
      "-i",
      "sine=frequency=330:sample_rate=44100:duration=5.4",
      "-c:v",
      "libx264",
      "-g",
      "250",
      "-pix_fmt",
      "yuv420p",
      "-c:a",
      "aac",
      "-ac",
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

/** Variable frame rate clip with irregular frame timestamps. */
function makeVfrClip(name: string): Buffer {
  const file = path.join(work, name);
  const run = spawnSync(
    "ffmpeg",
    [
      "-hide_banner",
      "-y",
      "-f",
      "lavfi",
      "-i",
      "testsrc=size=320x240:rate=30:duration=4.5",
      "-f",
      "lavfi",
      "-i",
      "sine=frequency=520:sample_rate=48000:duration=4.5",
      "-vf",
      "select='eq(mod(n,3),0)+eq(mod(n,5),0)',setpts=PTS-STARTPTS",
      "-fps_mode",
      "vfr",
      "-c:v",
      "libx264",
      "-pix_fmt",
      "yuv420p",
      "-c:a",
      "aac",
      "-ar",
      "48000",
      "-ac",
      "2",
      file,
    ],
    { stdio: "ignore" },
  );
  if (run.status !== 0) {
    throw new Error(`ffmpeg could not make ${name}`);
  }
  return readFileSync(file);
}

/** Simulates a bloated 25 fps 1072x1920 still-image MP4 (pre-compact fix). */
function makeBloatedStillClip(name: string): Buffer {
  const img = path.join(work, "bloated-still.png");
  const imgRun = spawnSync(
    "ffmpeg",
    [
      "-hide_banner",
      "-y",
      "-f",
      "lavfi",
      "-i",
      "mandelbrot=size=1072x1920:rate=1",
      "-vf",
      "noise=alls=10:allf=u,gblur=sigma=0.6",
      "-frames:v",
      "1",
      img,
    ],
    { stdio: "ignore" },
  );
  if (imgRun.status !== 0) {
    throw new Error("ffmpeg could not make bloated-still.png");
  }
  const file = path.join(work, name);
  const run = spawnSync(
    "ffmpeg",
    [
      "-hide_banner",
      "-y",
      "-framerate",
      "25",
      "-i",
      img,
      "-f",
      "lavfi",
      "-i",
      "sine=frequency=330:sample_rate=48000:duration=10",
      "-vf",
      "scale=1072:1920,setsar=1,format=yuv420p,loop=loop=-1:size=1,fps=25",
      "-c:v",
      "libx264",
      "-preset",
      "veryfast",
      "-tune",
      "stillimage",
      "-g",
      "50",
      "-keyint_min",
      "50",
      "-sc_threshold",
      "0",
      "-x264-params",
      "open-gop=0",
      "-bf",
      "0",
      "-fps_mode",
      "cfr",
      "-r",
      "25",
      "-t",
      "10",
      "-c:a",
      "aac",
      "-ar",
      "48000",
      "-ac",
      "2",
      "-b:a",
      "192k",
      "-shortest",
      file,
    ],
    { stdio: "ignore" },
  );
  if (run.status !== 0) {
    throw new Error(`ffmpeg could not make ${name}`);
  }
  return readFileSync(file);
}

/** A single WebP picture: ffprobe lists it as a zero-length video stream. */
function makeWebpStill(name: string): Buffer {
  const file = path.join(work, name);
  const run = spawnSync(
    "ffmpeg",
    [
      "-hide_banner",
      "-y",
      "-f",
      "lavfi",
      "-i",
      "testsrc=size=320x240:rate=1",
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

describe("video concat (repository + storage + ffmpeg)", () => {
  let owner: E2ECreditUser | undefined;
  let stranger: E2ECreditUser | undefined;
  const threadId = crypto.randomUUID();
  const urls = {
    a: "",
    b: "",
    wide: "",
    silent: "",
    legacy1fps: "",
    vfr: "",
    bloatedStill: "",
    webpStill: "",
  };
  let bloatedStillBytes = 0;
  const stored: Array<{ fileId: string; threadId: string }> = [];

  async function upload(bytes: Buffer, userId: string): Promise<string> {
    const result = await getStorageAdapter().uploadFile(bytes, {
      filename: `concat-test-${String(stored.length)}.mp4`,
      mimeType: "video/mp4",
      threadId,
      userId,
    });
    stored.push({ fileId: result.fileId, threadId });
    return result.url;
  }

  beforeAll(async () => {
    owner = await createE2ECreditUser("video-concat-owner", 0);
    stranger = await createE2ECreditUser("video-concat-stranger", 0);
    urls.a = await upload(makeClip("a.mp4", "320x240", true), owner.user.id);
    urls.b = await upload(makeClip("b.mp4", "320x240", true), owner.user.id);
    urls.wide = await upload(makeClip("wide.mp4", "640x360", true), owner.user.id);
    urls.silent = await upload(makeClip("silent.mp4", "320x240", false), owner.user.id);
    urls.legacy1fps = await upload(makeLegacyStillClip("legacy1fps.mp4"), owner.user.id);
    urls.vfr = await upload(makeVfrClip("vfr.mp4"), owner.user.id);
    const bloated = makeBloatedStillClip("bloated-still.mp4");
    bloatedStillBytes = bloated.byteLength;
    urls.bloatedStill = await upload(bloated, owner.user.id);
    urls.webpStill = await upload(makeWebpStill("still.webp"), owner.user.id);
  }, 60_000);

  afterAll(async () => {
    for (const file of stored) {
      await getStorageAdapter().deleteFile(file.fileId, file.threadId);
    }
    await owner?.remove();
    await stranger?.remove();
    rmSync(work, { recursive: true, force: true });
    // Two account deletions take ~3.5 s each, past bun's 5 s hook default.
  }, 60_000);

  function run(
    videoUrls: string[],
    user: E2ECreditUser["user"],
    options?: {
      reencode?: boolean;
      quality?: VideoConcatQuality;
      crf?: number;
      fps?: number;
      transition?: VideoConcatTransition;
      transitionDuration?: number;
    },
  ): ReturnType<typeof VideoConcatRepository.concat> {
    return VideoConcatRepository.concat(
      definition.POST.requestSchema.parse({ videoUrls, ...options }),
      user,
      defaultLocale,
      logger,
      t,
      makeHeadlessContext(undefined, undefined, "UTC"),
    );
  }

  async function fetchOutputFile(
    videoUrl: string,
    user: E2ECreditUser["user"],
  ): Promise<{ target: string; buffer: Buffer; probed: Awaited<ReturnType<typeof probeMedia>> }> {
    const ref = parseStorageFileRef(videoUrl);
    if (!ref) {
      throw new Error("result is not a storage URL");
    }
    stored.push({ fileId: ref.filename.replace(/\.mp4$/, ""), threadId: ref.threadId });
    const file = await ChatFileRepository.getFile(ref, user, logger, defaultLocale);
    const target = path.join(work, `${ref.filename}`);
    writeFileSync(target, file.buffer);
    const probed = await probeMedia(target, logger);
    return { target, buffer: file.buffer, probed };
  }

  async function probeResult(
    videoUrl: string,
    user: E2ECreditUser["user"],
  ): ReturnType<typeof probeMedia> {
    const { probed } = await fetchOutputFile(videoUrl, user);
    return probed;
  }

  it("joins matching clips by stream copy", async () => {
    if (!owner) {
      expect.unreachable("owner not created");
    }
    const result = await run([urls.a, urls.b], owner.user);
    expect(result.success, JSON.stringify(result).slice(0, 400)).toBe(true);
    if (!result.success) {
      return;
    }
    expect(result.data.reencoded).toBe(false);
    expect(result.data.clipCount).toBe(2);
    expect(result.data.durationSeconds).toBeGreaterThan(1.8);
    expect(result.data.durationSeconds).toBeLessThan(2.3);
    const probed = await probeResult(result.data.videoUrl, owner.user);
    expect(probed.probe?.video).toMatchObject({ codec: "h264", width: 320, height: 240 });
    expect(probed.probe?.audio?.codec).toBe("aac");
  }, 60_000);

  it("re-encodes mixed clips to the first clip's frame, silence for a silent clip", async () => {
    if (!owner) {
      expect.unreachable("owner not created");
    }
    const result = await run([urls.a, urls.wide, urls.silent], owner.user);
    expect(result.success, JSON.stringify(result).slice(0, 400)).toBe(true);
    if (!result.success) {
      return;
    }
    expect(result.data.reencoded).toBe(true);
    expect(result.data.durationSeconds).toBeGreaterThan(2.7);
    expect(result.data.durationSeconds).toBeLessThan(3.4);
    const probed = await probeResult(result.data.videoUrl, owner.user);
    expect(probed.probe?.video).toMatchObject({ codec: "h264", width: 320, height: 240 });
    expect(probed.probe?.audio).toMatchObject({ codec: "aac", sampleRate: 48000, channels: 2 });
    // Someone else cannot open the joined file.
    if (stranger) {
      const ref = parseStorageFileRef(result.data.videoUrl);
      if (ref) {
        const foreign = await ChatFileRepository.getFile(ref, stranger.user, logger, defaultLocale);
        expect(foreign.buffer.length).toBe(0);
      }
    }
  }, 120_000);

  it("refuses another user's clips and outside links", async () => {
    if (!stranger || !owner) {
      expect.unreachable("users not created");
    }
    const foreign = await run([urls.a, urls.b], stranger.user);
    expect(foreign).toMatchObject({ success: false, errorType: ErrorResponseTypes.NOT_FOUND });
    if (!foreign.success) {
      expect(foreign.message).toBe(t("post.errors.clipUnavailable", { position: 1 }));
    }
    const outside = await run([urls.a, "https://example.com/clip.mp4"], owner.user);
    expect(outside).toMatchObject({ success: false, errorType: ErrorResponseTypes.NOT_FOUND });
    if (!outside.success) {
      expect(outside.message).toBe(t("post.errors.clipUnavailable", { position: 2 }));
    }
  }, 60_000);

  it("refuses still images instead of storing a zero-frame MP4", async () => {
    // Prod 2026-12-15: ten WebP stills joined "successfully" into an MP4
    // with no picture (durationSeconds 0); both vision models then refused it.
    if (!owner) {
      expect.unreachable("owner not created");
    }
    const result = await run([urls.a, urls.webpStill], owner.user, {
      quality: "compact",
      fps: 5,
    });
    expect(result).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.INVALID_FORMAT_ERROR,
      expected: true,
    });
    if (!result.success) {
      expect(result.message).toBe(t("post.errors.stillImage", { position: 2 }));
      expect(result.message).toContain("image_audio_to_video");
    }
  }, 60_000);

  it("re-encodes a single MP4 and compatible clips on request", async () => {
    if (!owner) {
      expect.unreachable("owner not created");
    }
    const single = await run([urls.a], owner.user);
    expect(single).toMatchObject({ success: true, data: { reencoded: true, clipCount: 1 } });
    const forced = await run([urls.a, urls.b], owner.user, { reencode: true, crf: 18 });
    expect(forced).toMatchObject({ success: true, data: { reencoded: true, clipCount: 2 } });
    if (single.success && forced.success) {
      for (const result of [single, forced]) {
        const output = await probeResult(result.data.videoUrl, owner.user);
        expect(output.probe?.video?.codec).toBe("h264");
        expect(output.probe?.audio?.codec).toBe("aac");
      }
    }
  }, 60_000);

  it("normalizes 1 fps and VFR inputs to CFR, 2s keyframes, faststart and matching durations", async () => {
    if (!owner) {
      expect.unreachable("owner not created");
    }
    const fixedLegacy = await run([urls.legacy1fps], owner.user, { reencode: true });
    expect(fixedLegacy.success, JSON.stringify(fixedLegacy).slice(0, 400)).toBe(true);
    const joinedVfr = await run([urls.vfr, urls.a], owner.user);
    expect(joinedVfr.success, JSON.stringify(joinedVfr).slice(0, 400)).toBe(true);

    if (!fixedLegacy.success || !joinedVfr.success) {
      return;
    }
    expect(fixedLegacy.data.reencoded).toBe(true);
    expect(joinedVfr.data.reencoded).toBe(true);

    for (const [label, videoUrl, minDuration] of [
      ["legacy1fps", fixedLegacy.data.videoUrl, 5.2],
      ["vfr+cfr", joinedVfr.data.videoUrl, 5.2],
    ] as const) {
      const { target, buffer, probed } = await fetchOutputFile(videoUrl, owner.user);
      const video = probed.probe?.video;
      const audio = probed.probe?.audio;
      expect(video, `${label} video stream`).toMatchObject({
        codec: "h264",
        pixelFormat: "yuv420p",
      });
      expect(audio, `${label} audio stream`).toMatchObject({
        codec: "aac",
        sampleRate: 48000,
        channels: 2,
      });
      if (!video || !audio) {
        continue;
      }
      // CFR >= 24 fps with matching r_frame_rate and avg_frame_rate.
      expect(video.fps, `${label} fps`).toBeGreaterThanOrEqual(24);
      expect(Math.abs(video.fps - video.avgFps), `${label} CFR drift`).toBeLessThanOrEqual(0.05);

      // Uniform packet durations (no irregular timing inherited).
      const packets = probeVideoPackets(target);
      const expectedStep = 1 / video.fps;
      expect(packets.length).toBeGreaterThan(minDuration * video.fps - 5);
      for (const packet of packets) {
        expect(Math.abs(packet.duration - expectedStep)).toBeLessThan(0.002);
      }

      // Keyframes at least every CONCAT_KEYFRAME_SECONDS starting at 0.
      const keyframes = probeKeyframeTimes(target);
      expect(keyframes.length, `${label} keyframes`).toBeGreaterThanOrEqual(2);
      expect(keyframes[0]).toBeCloseTo(0, 2);
      for (let i = 1; i < keyframes.length; i++) {
        expect(keyframes[i] - keyframes[i - 1]).toBeLessThanOrEqual(
          CONCAT_KEYFRAME_SECONDS + 0.05,
        );
      }
      expect(
        video.durationSeconds - (keyframes.at(-1) ?? 0),
      ).toBeLessThanOrEqual(CONCAT_KEYFRAME_SECONDS + 0.05);

      // Audio and video end together.
      expect(video.durationSeconds).toBeGreaterThan(minDuration);
      expect(audio.durationSeconds).toBeGreaterThan(minDuration);
      expect(Math.abs(video.durationSeconds - audio.durationSeconds)).toBeLessThanOrEqual(0.1);

      // Faststart: moov before mdat.
      const boxes = findMp4BoxOffsets(buffer);
      expect(boxes.moov).toBeDefined();
      expect(boxes.mdat).toBeDefined();
      expect(boxes.moov).toBeLessThan(boxes.mdat ?? -1);
    }
  }, 120_000);

  it("shrinks a bloated 25 fps still-image clip monotonically at CRF 26 and meets the compact size budget", async () => {
    if (!owner) {
      expect.unreachable("owner not created");
    }
    const atCrf26 = await run([urls.bloatedStill], owner.user, { crf: 26 });
    expect(atCrf26.success, JSON.stringify(atCrf26).slice(0, 400)).toBe(true);
    const compact = await run([urls.bloatedStill], owner.user, {
      quality: "compact",
    });
    expect(compact.success, JSON.stringify(compact).slice(0, 400)).toBe(true);
    if (!atCrf26.success || !compact.success) {
      return;
    }

    const crf26Out = await fetchOutputFile(atCrf26.data.videoUrl, owner.user);
    expect(crf26Out.buffer.byteLength).toBeLessThan(bloatedStillBytes);

    const compactOut = await fetchOutputFile(compact.data.videoUrl, owner.user);
    const video = compactOut.probed.probe?.video;
    const audio = compactOut.probed.probe?.audio;
    expect(video).toMatchObject({
      codec: "h264",
      width: 1072,
      height: 1920,
      pixelFormat: "yuv420p",
      fps: 10,
      avgFps: 10,
    });
    expect(audio).toMatchObject({
      codec: "aac",
      sampleRate: 48000,
      channels: 2,
    });
    if (video && audio) {
      expect(Math.abs(video.durationSeconds - audio.durationSeconds)).toBeLessThanOrEqual(
        0.15,
      );
      const packets = probeVideoPackets(compactOut.target);
      const videoBytes = packets.reduce((sum, pkt) => sum + pkt.size, 0);
      const projected18MinVideoMb =
        ((videoBytes / video.durationSeconds) * 18 * 60) / (1024 * 1024);
      expect(projected18MinVideoMb).toBeLessThan(15);

      const keyframes = probeKeyframeTimes(compactOut.target);
      expect(keyframes[0]).toBeCloseTo(0, 2);
      for (let i = 1; i < keyframes.length; i++) {
        expect(keyframes[i] - keyframes[i - 1]).toBeCloseTo(5, 2);
      }
    }
    const boxes = findMp4BoxOffsets(compactOut.buffer);
    expect(boxes.moov).toBeDefined();
    expect(boxes.mdat).toBeDefined();
    expect(boxes.moov).toBeLessThan(boxes.mdat ?? -1);
  }, 120_000);

  it("takes 1 to 20 clips and validates quality, crf and fps", () => {
    expect(definition.POST.requestSchema.safeParse({ videoUrls: [] }).success).toBe(false);
    expect(definition.POST.requestSchema.safeParse({ videoUrls: [urls.a], crf: 52 }).success).toBe(false);
    expect(definition.POST.requestSchema.safeParse({ videoUrls: [urls.a], fps: 1 }).success).toBe(false);
    expect(definition.POST.requestSchema.safeParse({ videoUrls: [urls.a], fps: 61 }).success).toBe(false);
    expect(
      definition.POST.requestSchema.safeParse({
        videoUrls: [urls.a],
        quality: "compact",
        fps: 10,
        crf: 30,
        transition: "crossfade",
        transitionDuration: 0.75,
      }).success,
    ).toBe(true);
    expect(
      definition.POST.requestSchema.safeParse({
        videoUrls: [urls.a],
        transition: "wipe",
      }).success,
    ).toBe(false);
    expect(
      definition.POST.requestSchema.safeParse({
        videoUrls: [urls.a],
        transition: "fadeToBlack",
        transitionDuration: 0.05,
      }).success,
    ).toBe(false);
    expect(
      definition.POST.requestSchema.safeParse({
        videoUrls: [urls.a],
        transition: "fadeToBlack",
        transitionDuration: 5.5,
      }).success,
    ).toBe(false);
    expect(
      definition.POST.requestSchema.safeParse({
        videoUrls: Array.from({ length: 21 }, () => urls.a),
      }).success,
    ).toBe(false);
  });

  it("preserves clip order and exact duration when joining clips with differing timebases", async () => {
    if (!owner) {
      expect.unreachable("owner not created");
    }
    const redClip = path.join(work, "order-red.mp4");
    const blueClip = path.join(work, "order-blue.mp4");
    const mkRed = spawnSync(
      "ffmpeg",
      [
        "-hide_banner",
        "-y",
        "-f",
        "lavfi",
        "-i",
        "color=c=red:size=320x240:rate=24:duration=1.25",
        "-c:v",
        "libx264",
        "-pix_fmt",
        "yuv420p",
        redClip,
      ],
      { stdio: "ignore" },
    );
    const mkBlue = spawnSync(
      "ffmpeg",
      [
        "-hide_banner",
        "-y",
        "-f",
        "lavfi",
        "-i",
        "color=c=blue:size=320x240:rate=24:duration=1.5",
        "-c:v",
        "libx264",
        "-pix_fmt",
        "yuv420p",
        "-video_track_timescale",
        "24000",
        blueClip,
      ],
      { stdio: "ignore" },
    );
    expect(mkRed.status).toBe(0);
    expect(mkBlue.status).toBe(0);
    const redUrl = await upload(readFileSync(redClip), owner.user.id);
    const blueUrl = await upload(readFileSync(blueClip), owner.user.id);

    const joined = await run([redUrl, blueUrl], owner.user);
    expect(joined.success, JSON.stringify(joined).slice(0, 400)).toBe(true);
    if (!joined.success) {
      return;
    }
    expect(joined.data.reencoded).toBe(true);
    expect(joined.data.clipCount).toBe(2);
    expect(Math.abs(joined.data.durationSeconds - 2.75)).toBeLessThanOrEqual(
      0.08,
    );

    const { target } = await fetchOutputFile(joined.data.videoUrl, owner.user);
    const sampleRgb = (ss: string): [number, number, number] => {
      const res = spawnSync(
        "ffmpeg",
        [
          "-hide_banner",
          "-v",
          "error",
          "-ss",
          ss,
          "-i",
          target,
          "-frames:v",
          "1",
          "-vf",
          "scale=1:1",
          "-f",
          "rawvideo",
          "-pix_fmt",
          "rgb24",
          "-",
        ],
        { encoding: null },
      );
      expect(res.status).toBe(0);
      const buf = res.stdout;
      return [buf[0] ?? 0, buf[1] ?? 0, buf[2] ?? 0];
    };
    const [r1, , b1] = sampleRgb("0.200");
    const [r2, , b2] = sampleRgb("2.000");
    expect(r1).toBeGreaterThan(200);
    expect(b1).toBeLessThan(60);
    expect(b2).toBeGreaterThan(200);
    expect(r2).toBeLessThan(60);
  }, 60_000);

  it("joins mixed-resolution, mixed-fps and silent clips with crossfade and fadeToBlack transitions", async () => {
    if (!owner) {
      expect.unreachable("owner not created");
    }
    const makeColorClip = (
      name: string,
      color: string,
      size: string,
      rate: number,
      duration: number,
      withAudio: boolean,
    ): string => {
      const file = path.join(work, name);
      const res = spawnSync(
        "ffmpeg",
        [
          "-hide_banner",
          "-y",
          "-f",
          "lavfi",
          "-i",
          `color=c=${color}:size=${size}:rate=${String(rate)}:duration=${String(duration)}`,
          ...(withAudio
            ? [
                "-f",
                "lavfi",
                "-i",
                `sine=frequency=440:sample_rate=48000:duration=${String(duration)}`,
              ]
            : []),
          "-c:v",
          "libx264",
          "-pix_fmt",
          "yuv420p",
          ...(withAudio ? ["-c:a", "aac", "-ac", "2", "-shortest"] : []),
          file,
        ],
        { stdio: "ignore" },
      );
      expect(res.status).toBe(0);
      return file;
    };

    const redUrl = await upload(
      readFileSync(makeColorClip("tr-red.mp4", "red", "320x240", 24, 1.5, true)),
      owner.user.id,
    );
    const greenSilentUrl = await upload(
      readFileSync(
        makeColorClip("tr-green.mp4", "green", "640x360", 30, 1.5, false),
      ),
      owner.user.id,
    );
    const blueUrl = await upload(
      readFileSync(makeColorClip("tr-blue.mp4", "blue", "320x240", 24, 1.5, true)),
      owner.user.id,
    );
    const blueSilentUrl = await upload(
      readFileSync(
        makeColorClip("tr-blue-silent.mp4", "blue", "320x240", 24, 1.5, false),
      ),
      owner.user.id,
    );

    const sampleRgb = (target: string, ss: string): [number, number, number] => {
      const res = spawnSync(
        "ffmpeg",
        [
          "-hide_banner",
          "-v",
          "error",
          "-ss",
          ss,
          "-i",
          target,
          "-frames:v",
          "1",
          "-vf",
          "scale=1:1",
          "-f",
          "rawvideo",
          "-pix_fmt",
          "rgb24",
          "-",
        ],
        { encoding: null },
      );
      expect(res.status).toBe(0);
      const buf = res.stdout;
      return [buf[0] ?? 0, buf[1] ?? 0, buf[2] ?? 0];
    };

    // 1. Crossfade across mixed resolution, fps and audio/silent clips.
    const crossfade = await run([redUrl, blueSilentUrl], owner.user, {
      transition: "crossfade",
      transitionDuration: 0.5,
    });
    expect(crossfade.success, JSON.stringify(crossfade).slice(0, 400)).toBe(true);
    if (crossfade.success) {
      expect(crossfade.data.reencoded).toBe(true);
      expect(Math.abs(crossfade.data.durationSeconds - 2.5)).toBeLessThanOrEqual(
        0.1,
      );
      const { target, probed } = await fetchOutputFile(
        crossfade.data.videoUrl,
        owner.user,
      );
      expect(probed.probe?.video).toMatchObject({
        codec: "h264",
        width: 320,
        height: 240,
      });
      expect(probed.probe?.audio).toMatchObject({
        codec: "aac",
        sampleRate: 48000,
        channels: 2,
      });
      const [rMid, , bMid] = sampleRgb(target, "1.250");
      expect(rMid).toBeGreaterThan(80);
      expect(bMid).toBeGreaterThan(80);
    }

    // 2. Fade-to-black across 3 clips (mixed resolution/fps/silent middle).
    const fadeBlack = await run(
      [redUrl, greenSilentUrl, blueUrl],
      owner.user,
      {
        transition: "fadeToBlack",
        transitionDuration: 0.5,
      },
    );
    expect(fadeBlack.success, JSON.stringify(fadeBlack).slice(0, 400)).toBe(true);
    if (fadeBlack.success) {
      expect(fadeBlack.data.reencoded).toBe(true);
      expect(Math.abs(fadeBlack.data.durationSeconds - 3.5)).toBeLessThanOrEqual(
        0.1,
      );
      const { target, probed } = await fetchOutputFile(
        fadeBlack.data.videoUrl,
        owner.user,
      );
      expect(probed.probe?.audio).toMatchObject({
        codec: "aac",
        sampleRate: 48000,
        channels: 2,
      });
      const [rMid, gMid, bMid] = sampleRgb(target, "1.250");
      expect(rMid).toBeLessThan(40);
      expect(gMid).toBeLessThan(40);
      expect(bMid).toBeLessThan(40);
    }

    // 3. Video-only clips (no audio stream on any clip) with crossfade.
    const videoOnly = await run([greenSilentUrl, blueSilentUrl], owner.user, {
      transition: "crossfade",
      transitionDuration: 0.5,
    });
    expect(videoOnly.success, JSON.stringify(videoOnly).slice(0, 400)).toBe(true);
    if (videoOnly.success) {
      expect(Math.abs(videoOnly.data.durationSeconds - 2.5)).toBeLessThanOrEqual(
        0.1,
      );
      const probed = await probeResult(videoOnly.data.videoUrl, owner.user);
      expect(probed.probe?.audio).toBeNull();
    }
  }, 120_000);
});
