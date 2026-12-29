/**
 * Video + audio mux through the real repository, storage and ffmpeg:
 * - Adds audio to silent videos (like Grok Imagine) into H.264 + AAC MP4
 * - Replaces or mixes with existing video audio with volume control
 * - Trims longer audio or loops shorter audio to match exact video duration
 * - Enforces caller ownership and incognito (leadId) rules; free (0 credits)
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
import { createEndpointLogger } from "next-vibe/logger/server";

import {
  createE2ECreditUser,
  type E2ECreditUser,
} from "../../ai-stream/testing/e2e-credit-user";
import { ChatMessageRole } from "../../chat/enum";
import { getStorageAdapter } from "../../chat/storage/index";
import { parseStorageFileRef } from "../../chat/storage/storage-url";
import { ChatFileRepository } from "../../chat/threads/files/[threadId]/[filename]/repository";
import { ThreadMediaType } from "../../chat/threads/media/enum";
import { readThreadMediaItem } from "../../chat/threads/media/items";
import { type MediaProbe, probeMedia } from "../shared/ffmpeg";
import {
  VIDEO_AUDIO_MUX_ALIAS,
  type VideoAudioMuxFit,
  type VideoAudioMuxMode,
} from "./constants";
import definition from "./definition";
import { scopedTranslation } from "./i18n";
import { buildVideoAudioMuxArgs, planVideoAudioMux } from "./plan";
import { VideoAudioMuxRepository } from "./repository";

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);
const work = mkdtempSync(path.join(tmpdir(), "video-audio-mux-test-"));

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

function makeVideoProbe(withAudio: boolean, durationSeconds = 3): MediaProbe {
  return {
    durationSeconds,
    formatName: "mov,mp4,m4a,3gp,3g2,mj2",
    video: {
      codec: "h264",
      width: 320,
      height: 240,
      pixelFormat: "yuv420p",
      fps: 24,
      avgFps: 24,
      durationSeconds,
    },
    audio: withAudio
      ? { codec: "aac", sampleRate: 48000, channels: 2, durationSeconds }
      : null,
  };
}

function makeAudioProbe(durationSeconds = 5): MediaProbe {
  return {
    durationSeconds,
    formatName: "mp3",
    video: null,
    audio: { codec: "mp3", sampleRate: 44100, channels: 2, durationSeconds },
  };
}

describe("video-audio-mux planning", () => {
  it("stream-copies clean H.264 video and sets loop/mix flags accurately", () => {
    const silentPlan = planVideoAudioMux({
      videoProbe: makeVideoProbe(false, 4),
      audioProbe: makeAudioProbe(1.5),
      audioMode: "mix",
      audioFit: "loop",
      audioVolume: 0.5,
    });
    expect(silentPlan).toMatchObject({
      reencodeVideo: false,
      audioMode: "replace",
      mixedExistingAudio: false,
      loopAudioInput: true,
      audioVolume: 0.5,
    });

    const mixPlan = planVideoAudioMux({
      videoProbe: makeVideoProbe(true, 3),
      audioProbe: makeAudioProbe(5),
      audioMode: "mix",
      audioFit: "trim",
      audioVolume: 0.35,
      videoAudioVolume: 0.9,
    });
    expect(mixPlan).toMatchObject({
      reencodeVideo: false,
      audioMode: "mix",
      mixedExistingAudio: true,
      loopAudioInput: false,
    });

    const args = buildVideoAudioMuxArgs({
      videoFile: "v.mp4",
      audioFile: "a.mp3",
      outputFile: "out.mp4",
      plan: mixPlan,
    });
    expect(args[args.indexOf("-c:v") + 1]).toBe("copy");
    expect(args[args.indexOf("-c:a") + 1]).toBe("aac");
    const graph = args[args.indexOf("-filter_complex") + 1] ?? "";
    expect(graph).toContain("amix=inputs=2");
    expect(graph).toContain("volume=0.350");
    expect(graph).toContain("volume=0.900");
    expect(args[args.indexOf("-movflags") + 1]).toBe("+faststart");
  });
});

describe("video + audio mux (repository + storage + ffmpeg)", () => {
  let owner: E2ECreditUser | undefined;
  let stranger: E2ECreditUser | undefined;
  const threadId = crypto.randomUUID();
  const urls = {
    silentVideo: "",
    voicedVideo: "",
    longAudio: "",
    shortAudio: "",
    stillImage: "",
  };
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
    owner = await createE2ECreditUser("video-audio-mux-owner", 0);
    stranger = await createE2ECreditUser("video-audio-mux-stranger", 0);

    // Silent 3s video (like a Grok Imagine clip)
    urls.silentVideo = await upload(
      ffmpegMake("silent.mp4", [
        "-f",
        "lavfi",
        "-i",
        "testsrc=size=320x240:rate=24:duration=3",
        "-c:v",
        "libx264",
        "-pix_fmt",
        "yuv420p",
      ]),
      "silent.mp4",
      "video/mp4",
      owner.user.id,
    );
    // 2.5s video with existing 440Hz audio
    urls.voicedVideo = await upload(
      ffmpegMake("voiced.mp4", [
        "-f",
        "lavfi",
        "-i",
        "testsrc=size=320x240:rate=24:duration=2.5",
        "-f",
        "lavfi",
        "-i",
        "sine=frequency=440:sample_rate=48000:duration=2.5",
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
      ]),
      "voiced.mp4",
      "video/mp4",
      owner.user.id,
    );
    // 5s MP3 audio (longer than video)
    urls.longAudio = await upload(
      ffmpegMake("long.mp3", [
        "-f",
        "lavfi",
        "-i",
        "sine=frequency=660:sample_rate=44100:duration=5",
        "-c:a",
        "libmp3lame",
      ]),
      "long.mp3",
      "audio/mpeg",
      owner.user.id,
    );
    // 1s MP3 audio (shorter than video -> test loop)
    urls.shortAudio = await upload(
      ffmpegMake("short.mp3", [
        "-f",
        "lavfi",
        "-i",
        "sine=frequency=880:sample_rate=44100:duration=1",
        "-c:a",
        "libmp3lame",
      ]),
      "short.mp3",
      "audio/mpeg",
      owner.user.id,
    );
    urls.stillImage = await upload(
      ffmpegMake("still.png", [
        "-f",
        "lavfi",
        "-i",
        "testsrc=size=160x120:rate=1",
        "-frames:v",
        "1",
      ]),
      "still.png",
      "image/png",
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
  }, 60_000);

  function run(
    input: {
      inputVideoUrl: string;
      audioUrl: string;
      audioMode?: VideoAudioMuxMode;
      audioVolume?: number;
      videoAudioVolume?: number;
      audioFit?: VideoAudioMuxFit;
    },
    user: E2ECreditUser["user"],
    context = makeHeadlessContext(undefined, undefined, "UTC"),
  ): ReturnType<typeof VideoAudioMuxRepository.mux> {
    return VideoAudioMuxRepository.mux(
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

  it("adds trimmed AAC audio to a silent video without re-encoding video", async () => {
    if (!owner) {
      expect.unreachable("owner not created");
    }
    const result = await run(
      {
        inputVideoUrl: urls.silentVideo,
        audioUrl: urls.longAudio,
        audioMode: "replace",
        audioFit: "trim",
        audioVolume: 0.8,
      },
      owner.user,
    );
    expect(result.success, JSON.stringify(result).slice(0, 400)).toBe(true);
    if (!result.success) {
      return;
    }
    expect(result.data.reencodedVideo).toBe(false);
    expect(result.data.mixedExistingAudio).toBe(false);
    expect(result.data.durationSeconds).toBeGreaterThan(2.9);
    expect(result.data.durationSeconds).toBeLessThan(3.15);
    expect(result.data.videoUrl.startsWith("data:")).toBe(false);

    const { probed } = await saveOutput(
      result.data.videoUrl,
      "mux-silent-trim.mp4",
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
    const audioDur = probed.probe?.audio?.durationSeconds ?? 0;
    expect(Math.abs(audioDur - 3)).toBeLessThanOrEqual(0.15);

    const item = readThreadMediaItem({
      id: "msg-mux-1",
      role: ChatMessageRole.TOOL,
      model: null,
      createdAt: new Date(),
      metadata: {
        toolCall: {
          toolCallId: "tc-mux-1",
          toolName: VIDEO_AUDIO_MUX_ALIAS,
          args: { inputVideoUrl: urls.silentVideo, audioUrl: urls.longAudio },
          result: result.data,
        },
      },
    });
    expect(item?.type).toBe(ThreadMediaType.VIDEO);
    expect(item?.url).toBe(result.data.videoUrl);
  }, 60_000);

  it("mixes looped audio with existing video audio and preserves video duration", async () => {
    if (!owner) {
      expect.unreachable("owner not created");
    }
    const result = await run(
      {
        inputVideoUrl: urls.voicedVideo,
        audioUrl: urls.shortAudio,
        audioMode: "mix",
        audioFit: "loop",
        audioVolume: 0.4,
        videoAudioVolume: 1.0,
      },
      owner.user,
    );
    expect(result.success, JSON.stringify(result).slice(0, 400)).toBe(true);
    if (!result.success) {
      return;
    }
    expect(result.data.appliedAudioMode).toBe("mix");
    expect(result.data.mixedExistingAudio).toBe(true);
    expect(result.data.reencodedVideo).toBe(false);
    expect(Math.abs(result.data.durationSeconds - 2.5)).toBeLessThanOrEqual(
      0.15,
    );

    const { probed } = await saveOutput(
      result.data.videoUrl,
      "mux-mix-loop.mp4",
      owner.user,
    );
    expect(probed.probe?.audio).toMatchObject({
      codec: "aac",
      sampleRate: 48000,
      channels: 2,
    });
    expect(
      Math.abs((probed.probe?.audio?.durationSeconds ?? 0) - 2.5),
    ).toBeLessThanOrEqual(0.15);
  }, 60_000);

  it("enforces ownership, incognito leadId storage, and format checks", async () => {
    if (!owner || !stranger) {
      expect.unreachable("users not created");
    }
    const foreign = await run(
      { inputVideoUrl: urls.silentVideo, audioUrl: urls.longAudio },
      stranger.user,
    );
    expect(foreign).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.NOT_FOUND,
    });

    const imageAsVideo = await run(
      { inputVideoUrl: urls.stillImage, audioUrl: urls.longAudio },
      owner.user,
    );
    expect(imageAsVideo).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.INVALID_FORMAT_ERROR,
    });

    const imageAsAudio = await run(
      { inputVideoUrl: urls.silentVideo, audioUrl: urls.stillImage },
      owner.user,
    );
    expect(imageAsAudio).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.INVALID_FORMAT_ERROR,
    });

    // Incognito thread stores result under leadId
    const incogCtx = {
      ...makeHeadlessContext(undefined, undefined, "UTC"),
      threadId: crypto.randomUUID(),
      rootFolderId: DefaultFolderId.INCOGNITO,
    };
    const incog = await run(
      { inputVideoUrl: urls.silentVideo, audioUrl: urls.shortAudio },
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
      }
    }
  }, 60_000);
});
