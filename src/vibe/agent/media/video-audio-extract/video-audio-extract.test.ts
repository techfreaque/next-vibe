/**
 * Video audio extract through the real repository, storage and ffmpeg:
 * - AAC / MP3 sound tracks are stream-copied (.m4a / .mp3), others re-encoded
 * - format "mp3" re-encodes an AAC track for concat_audio
 * - A video without sound fails with a clear INVALID_FORMAT error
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
import { ThreadMediaType } from "../../chat/threads/media/enum";
import { readThreadMediaItem } from "../../chat/threads/media/items";
import {
  buildAudioOutputArgs,
  planAudioOutput,
} from "../shared/audio-output";
import { probeMedia } from "../shared/ffmpeg";
import { VIDEO_AUDIO_EXTRACT_ALIAS } from "./constants";
import definition from "./definition";
import { scopedTranslation } from "./i18n";
import { VideoAudioExtractRepository } from "./repository";

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);
const work = mkdtempSync(path.join(tmpdir(), "video-audio-extract-test-"));

function makeClip(
  name: string,
  audio: "aac" | "mp3" | "pcm" | "none",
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
      "color=c=blue:size=160x120:rate=24:duration=3",
      ...(audio === "none"
        ? []
        : [
            "-f",
            "lavfi",
            "-i",
            "sine=frequency=440:sample_rate=48000:duration=3",
          ]),
      "-map",
      "0:v",
      ...(audio === "none" ? [] : ["-map", "1:a"]),
      "-c:v",
      "libx264",
      "-pix_fmt",
      "yuv420p",
      ...(audio === "aac" ? ["-c:a", "aac", "-b:a", "128k"] : []),
      ...(audio === "mp3" ? ["-c:a", "libmp3lame", "-b:a", "128k"] : []),
      ...(audio === "pcm" ? ["-c:a", "pcm_s16le"] : []),
      file,
    ],
    { stdio: "ignore" },
  );
  if (run.status !== 0) {
    throw new Error(`ffmpeg could not make ${name}`);
  }
  return readFileSync(file);
}

describe("audio output planning", () => {
  it("keeps AAC and MP3 by stream copy and re-encodes everything else", () => {
    expect(planAudioOutput({ sourceCodec: "aac" })).toMatchObject({
      mode: "copy",
      codec: "aac",
      extension: "m4a",
      mimeType: "audio/mp4",
    });
    expect(planAudioOutput({ sourceCodec: "mp3" })).toMatchObject({
      mode: "copy",
      codec: "mp3",
      extension: "mp3",
      mimeType: "audio/mpeg",
    });
    expect(planAudioOutput({ sourceCodec: "opus" })).toMatchObject({
      mode: "reencode",
      codec: "aac",
      extension: "m4a",
    });
    expect(
      planAudioOutput({ sourceCodec: "aac", format: "mp3" }),
    ).toMatchObject({ mode: "reencode", codec: "mp3", extension: "mp3" });
    expect(
      planAudioOutput({ sourceCodec: "mp3", format: "m4a" }),
    ).toMatchObject({ mode: "reencode", codec: "aac", extension: "m4a" });
    expect(
      planAudioOutput({ sourceCodec: "mp3", reencode: true }),
    ).toMatchObject({ mode: "reencode", codec: "mp3" });
  });

  it("maps only the first audio track and cuts with input seeking", () => {
    const args = buildAudioOutputArgs({
      input: "in.mp4",
      output: "out.m4a",
      plan: planAudioOutput({ sourceCodec: "aac" }),
      startMs: 1250,
      endMs: 4000,
    });
    expect(args.indexOf("-ss")).toBeLessThan(args.indexOf("-i"));
    expect(args[args.indexOf("-ss") + 1]).toBe("1.250");
    expect(args[args.indexOf("-t") + 1]).toBe("2.750");
    expect(args[args.indexOf("-map") + 1]).toBe("0:a:0");
    expect(args[args.indexOf("-c:a") + 1]).toBe("copy");
    expect(args).toContain("-vn");
    expect(args.at(-1)).toBe("out.m4a");
  });
});

describe("video audio extract (repository + storage + ffmpeg)", () => {
  let owner: E2ECreditUser | undefined;
  let stranger: E2ECreditUser | undefined;
  const threadId = crypto.randomUUID();
  const urls = { aac: "", mp3: "", pcm: "", silent: "" };
  const stored: Array<{ fileId: string; threadId: string }> = [];

  async function upload(bytes: Buffer, filename: string): Promise<string> {
    if (!owner) {
      throw new Error("owner not created");
    }
    const result = await getStorageAdapter().uploadFile(bytes, {
      filename,
      mimeType: "video/mp4",
      threadId,
      userId: owner.user.id,
    });
    stored.push({ fileId: result.fileId, threadId });
    return result.url;
  }

  beforeAll(async () => {
    owner = await createE2ECreditUser("video-audio-extract-owner", 0);
    stranger = await createE2ECreditUser("video-audio-extract-stranger", 0);
    urls.aac = await upload(makeClip("aac.mp4", "aac"), "aac.mp4");
    urls.mp3 = await upload(makeClip("mp3.mp4", "mp3"), "mp3.mp4");
    urls.pcm = await upload(makeClip("pcm.mov", "pcm"), "pcm.mov");
    urls.silent = await upload(makeClip("silent.mp4", "none"), "silent.mp4");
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
    input: { inputVideoUrl: string; format?: "auto" | "mp3" | "m4a" },
    user: E2ECreditUser["user"],
    context = makeHeadlessContext(undefined, undefined, "UTC"),
  ): ReturnType<typeof VideoAudioExtractRepository.extract> {
    return VideoAudioExtractRepository.extract(
      definition.POST.requestSchema.parse(input),
      user,
      defaultLocale,
      logger,
      t,
      context,
    );
  }

  async function probeOutput(
    audioUrl: string,
    user: E2ECreditUser["user"],
  ): Promise<Awaited<ReturnType<typeof probeMedia>>> {
    const ref = parseStorageFileRef(audioUrl);
    if (!ref) {
      throw new Error("result is not a storage URL");
    }
    const fileId = ref.filename.replace(/\.[a-z0-9]+$/, "");
    stored.push({ fileId, threadId: ref.threadId });
    const file = await ChatFileRepository.getFile(
      ref,
      user,
      logger,
      defaultLocale,
    );
    const target = path.join(work, `out-${ref.filename}`);
    writeFileSync(target, file.buffer);
    return probeMedia(target, logger);
  }

  it("stream-copies an AAC sound track into an .m4a file", async () => {
    if (!owner) {
      expect.unreachable("owner not created");
    }
    const result = await run({ inputVideoUrl: urls.aac }, owner.user);
    expect(result.success, JSON.stringify(result).slice(0, 400)).toBe(true);
    if (!result.success) {
      return;
    }
    expect(result.data).toMatchObject({
      codec: "aac",
      sourceCodec: "aac",
      reencoded: false,
    });
    expect(result.data.audioUrl.startsWith("data:")).toBe(false);
    expect(result.data.audioUrl.endsWith(".m4a")).toBe(true);
    expect(Math.abs(result.data.durationSeconds - 3)).toBeLessThanOrEqual(0.1);
    const probed = await probeOutput(result.data.audioUrl, owner.user);
    expect(probed.probe?.video).toBeNull();
    expect(probed.probe?.audio).toMatchObject({ codec: "aac" });

    const item = readThreadMediaItem({
      id: "msg-extract-1",
      role: ChatMessageRole.TOOL,
      model: null,
      createdAt: new Date(),
      metadata: {
        toolCall: {
          toolCallId: "tc-extract-1",
          toolName: VIDEO_AUDIO_EXTRACT_ALIAS,
          args: { inputVideoUrl: urls.aac },
          result: result.data,
        },
      },
    });
    expect(item?.type).toBe(ThreadMediaType.AUDIO);
    expect(item?.url).toBe(result.data.audioUrl);
  }, 60_000);

  it("keeps an MP3 track as .mp3 and re-encodes other codecs to AAC", async () => {
    if (!owner) {
      expect.unreachable("owner not created");
    }
    const mp3 = await run({ inputVideoUrl: urls.mp3 }, owner.user);
    expect(mp3.success, JSON.stringify(mp3).slice(0, 400)).toBe(true);
    if (mp3.success) {
      expect(mp3.data).toMatchObject({ codec: "mp3", reencoded: false });
      expect(mp3.data.audioUrl.endsWith(".mp3")).toBe(true);
      const probed = await probeOutput(mp3.data.audioUrl, owner.user);
      expect(probed.probe?.audio).toMatchObject({ codec: "mp3" });
    }

    const pcm = await run({ inputVideoUrl: urls.pcm }, owner.user);
    expect(pcm.success, JSON.stringify(pcm).slice(0, 400)).toBe(true);
    if (pcm.success) {
      expect(pcm.data).toMatchObject({
        codec: "aac",
        sourceCodec: "pcm_s16le",
        reencoded: true,
      });
      const probed = await probeOutput(pcm.data.audioUrl, owner.user);
      expect(probed.probe?.audio).toMatchObject({ codec: "aac" });
    }

    const asMp3 = await run(
      { inputVideoUrl: urls.aac, format: "mp3" },
      owner.user,
    );
    expect(asMp3.success, JSON.stringify(asMp3).slice(0, 400)).toBe(true);
    if (asMp3.success) {
      expect(asMp3.data).toMatchObject({ codec: "mp3", reencoded: true });
      const probed = await probeOutput(asMp3.data.audioUrl, owner.user);
      expect(probed.probe?.audio).toMatchObject({ codec: "mp3" });
    }
  }, 60_000);

  it("refuses silent videos, foreign files and stores incognito output by leadId", async () => {
    if (!owner || !stranger) {
      expect.unreachable("users not created");
    }
    const silent = await run({ inputVideoUrl: urls.silent }, owner.user);
    expect(silent).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.INVALID_FORMAT_ERROR,
      message: t("post.errors.noAudioTrack"),
    });
    if (!silent.success) {
      expect(httpFailureSource(silent)).toMatchObject({
        denialCode: "media-audio-track-missing",
        evidence: { hasVideoTrack: true },
      });
    }

    const foreign = await run({ inputVideoUrl: urls.aac }, stranger.user);
    expect(foreign).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
    if (!foreign.success) {
      expect(httpFailureSource(foreign)).toMatchObject({
        denialCode: "video-audio-extract-source-unavailable",
        evidence: { referenceFailure: expect.any(String), storedFilesShown: 0 },
      });
    }

    const incog = await run({ inputVideoUrl: urls.aac }, owner.user, {
      ...makeHeadlessContext(undefined, undefined, "UTC"),
      threadId: crypto.randomUUID(),
      rootFolderId: DefaultFolderId.INCOGNITO,
    });
    expect(incog.success, JSON.stringify(incog).slice(0, 400)).toBe(true);
    if (incog.success) {
      const ref = parseStorageFileRef(incog.data.audioUrl);
      expect(ref).not.toBeNull();
      if (ref) {
        const fileId = ref.filename.replace(/\.m4a$/, "");
        stored.push({ fileId, threadId: ref.threadId });
        const meta = await getStorageAdapter().getFileMetadata(
          fileId,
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
