/**
 * Audio trim through the real repository, storage and ffmpeg:
 * - MP3 / AAC cut by stream copy within one audio frame, codec kept
 * - reencode=true and other codecs cut sample-accurately
 * - A video's sound track can be trimmed directly
 * - Range validation, caller ownership and incognito (leadId) rules; free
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
import { probeMedia } from "../shared/ffmpeg";
import { AUDIO_TRIM_ALIAS } from "./constants";
import definition from "./definition";
import { scopedTranslation } from "./i18n";
import { planAudioTrim } from "./plan";
import { AudioTrimRepository } from "./repository";

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);
const work = mkdtempSync(path.join(tmpdir(), "audio-trim-test-"));

function ffmpeg(name: string, args: string[]): Buffer {
  const file = path.join(work, name);
  const run = spawnSync("ffmpeg", ["-hide_banner", "-y", ...args, file], {
    stdio: "ignore",
  });
  if (run.status !== 0) {
    throw new Error(`ffmpeg could not make ${name}`);
  }
  return readFileSync(file);
}

const SINE = ["-f", "lavfi", "-i", "sine=frequency=440:sample_rate=44100:duration=5"];

describe("audio trim range planning", () => {
  it("validates bounds against the source length", () => {
    expect(planAudioTrim({ sourceDurationMs: 5000 })).toMatchObject({
      ok: false,
      error: "bounds-missing",
    });
    expect(
      planAudioTrim({ sourceDurationMs: 5000, startMs: 3000, endMs: 2000 }),
    ).toMatchObject({ ok: false, error: "end-before-start" });
    expect(
      planAudioTrim({ sourceDurationMs: 5000, startMs: 5000 }),
    ).toMatchObject({ ok: false, error: "start-past-end" });
    expect(
      planAudioTrim({ sourceDurationMs: 5000, endMs: 7000 }),
    ).toMatchObject({ ok: false, error: "end-past-end" });
    expect(
      planAudioTrim({ sourceDurationMs: 5000, startMs: 1000 }),
    ).toEqual({ ok: true, startMs: 1000, endMs: 5000 });
    // endMs a few ms past the file end (container rounding) clamps
    expect(
      planAudioTrim({ sourceDurationMs: 5000, startMs: 0, endMs: 5050 }),
    ).toEqual({ ok: true, startMs: 0, endMs: 5000 });
  });
});

describe("audio trim (repository + storage + ffmpeg)", () => {
  let owner: E2ECreditUser | undefined;
  let stranger: E2ECreditUser | undefined;
  const threadId = crypto.randomUUID();
  const urls = { mp3: "", m4a: "", wav: "", video: "", still: "" };
  const stored: Array<{ fileId: string; threadId: string }> = [];

  async function upload(
    bytes: Buffer,
    filename: string,
    mimeType: string,
  ): Promise<string> {
    if (!owner) {
      throw new Error("owner not created");
    }
    const result = await getStorageAdapter().uploadFile(bytes, {
      filename,
      mimeType,
      threadId,
      userId: owner.user.id,
    });
    stored.push({ fileId: result.fileId, threadId });
    return result.url;
  }

  beforeAll(async () => {
    owner = await createE2ECreditUser("audio-trim-owner", 0);
    stranger = await createE2ECreditUser("audio-trim-stranger", 0);
    urls.mp3 = await upload(
      ffmpeg("tone.mp3", [...SINE, "-c:a", "libmp3lame", "-b:a", "128k"]),
      "tone.mp3",
      "audio/mpeg",
    );
    urls.m4a = await upload(
      ffmpeg("tone.m4a", [...SINE, "-c:a", "aac", "-b:a", "128k"]),
      "tone.m4a",
      "audio/mp4",
    );
    urls.wav = await upload(
      ffmpeg("tone.wav", [...SINE, "-c:a", "pcm_s16le"]),
      "tone.wav",
      "audio/wav",
    );
    urls.video = await upload(
      ffmpeg("clip.mp4", [
        "-f",
        "lavfi",
        "-i",
        "color=c=red:size=160x120:rate=24:duration=5",
        ...SINE,
        "-map",
        "0:v",
        "-map",
        "1:a",
        "-c:v",
        "libx264",
        "-pix_fmt",
        "yuv420p",
        "-c:a",
        "aac",
      ]),
      "clip.mp4",
      "video/mp4",
    );
    urls.still = await upload(
      ffmpeg("still.png", [
        "-f",
        "lavfi",
        "-i",
        "testsrc=size=160x120:rate=1",
        "-frames:v",
        "1",
      ]),
      "still.png",
      "image/png",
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
      inputAudioUrl: string;
      startMs?: number;
      endMs?: number;
      format?: "auto" | "mp3" | "m4a";
      reencode?: boolean;
    },
    user: E2ECreditUser["user"],
    context = makeHeadlessContext(undefined, undefined, "UTC"),
  ): ReturnType<typeof AudioTrimRepository.trim> {
    return AudioTrimRepository.trim(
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
    stored.push({
      fileId: ref.filename.replace(/\.[a-z0-9]+$/, ""),
      threadId: ref.threadId,
    });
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

  it("cuts an MP3 by stream copy within one audio frame", async () => {
    if (!owner) {
      expect.unreachable("owner not created");
    }
    const result = await run(
      { inputAudioUrl: urls.mp3, startMs: 1000, endMs: 3500 },
      owner.user,
    );
    expect(result.success, JSON.stringify(result).slice(0, 400)).toBe(true);
    if (!result.success) {
      return;
    }
    expect(result.data).toMatchObject({
      codec: "mp3",
      reencoded: false,
      trimmedStartMs: 1000,
      trimmedEndMs: 3500,
    });
    expect(result.data.audioUrl.startsWith("data:")).toBe(false);
    expect(result.data.audioUrl.endsWith(".mp3")).toBe(true);
    // one MP3 frame at 44.1 kHz = 26 ms, either end
    expect(Math.abs(result.data.durationMs - 2500)).toBeLessThanOrEqual(60);
    const probed = await probeOutput(result.data.audioUrl, owner.user);
    expect(probed.probe?.audio).toMatchObject({ codec: "mp3" });

    const item = readThreadMediaItem({
      id: "msg-audio-trim-1",
      role: ChatMessageRole.TOOL,
      model: null,
      createdAt: new Date(),
      metadata: {
        toolCall: {
          toolCallId: "tc-audio-trim-1",
          toolName: AUDIO_TRIM_ALIAS,
          args: { inputAudioUrl: urls.mp3, startMs: 1000, endMs: 3500 },
          result: result.data,
        },
      },
    });
    expect(item?.type).toBe(ThreadMediaType.AUDIO);
    expect(item?.url).toBe(result.data.audioUrl);
  }, 60_000);

  it("re-encodes sample-accurately on request and for other codecs", async () => {
    if (!owner) {
      expect.unreachable("owner not created");
    }
    const exact = await run(
      { inputAudioUrl: urls.mp3, startMs: 1250, endMs: 3750, reencode: true },
      owner.user,
    );
    expect(exact.success, JSON.stringify(exact).slice(0, 400)).toBe(true);
    if (exact.success) {
      expect(exact.data).toMatchObject({ codec: "mp3", reencoded: true });
      expect(Math.abs(exact.data.durationMs - 2500)).toBeLessThanOrEqual(60);
    }

    const wav = await run(
      { inputAudioUrl: urls.wav, startMs: 500, endMs: 2000 },
      owner.user,
    );
    expect(wav.success, JSON.stringify(wav).slice(0, 400)).toBe(true);
    if (wav.success) {
      expect(wav.data).toMatchObject({ codec: "aac", reencoded: true });
      expect(wav.data.audioUrl.endsWith(".m4a")).toBe(true);
      expect(Math.abs(wav.data.durationMs - 1500)).toBeLessThanOrEqual(60);
      const probed = await probeOutput(wav.data.audioUrl, owner.user);
      expect(probed.probe?.audio).toMatchObject({ codec: "aac" });
    }

    const m4a = await run(
      { inputAudioUrl: urls.m4a, endMs: 2000, format: "mp3" },
      owner.user,
    );
    expect(m4a.success, JSON.stringify(m4a).slice(0, 400)).toBe(true);
    if (m4a.success) {
      expect(m4a.data).toMatchObject({
        codec: "mp3",
        reencoded: true,
        trimmedStartMs: 0,
      });
    }

    const fullTrack = await run(
      { inputAudioUrl: urls.m4a, format: "mp3" },
      owner.user,
    );
    expect(fullTrack.success, JSON.stringify(fullTrack).slice(0, 400)).toBe(true);
    if (fullTrack.success) {
      expect(fullTrack.data).toMatchObject({
        codec: "mp3",
        reencoded: true,
        trimmedStartMs: 0,
      });
      expect(Math.abs(fullTrack.data.durationMs - 5000)).toBeLessThanOrEqual(60);
      const probed = await probeOutput(fullTrack.data.audioUrl, owner.user);
      expect(probed.probe?.audio).toMatchObject({ codec: "mp3" });
    }
  }, 60_000);

  it("trims a video's sound track into an audio-only file", async () => {
    if (!owner) {
      expect.unreachable("owner not created");
    }
    const result = await run(
      { inputAudioUrl: urls.video, startMs: 2000 },
      owner.user,
    );
    expect(result.success, JSON.stringify(result).slice(0, 400)).toBe(true);
    if (!result.success) {
      return;
    }
    expect(result.data).toMatchObject({
      codec: "aac",
      reencoded: false,
      trimmedStartMs: 2000,
    });
    expect(Math.abs(result.data.durationMs - 3000)).toBeLessThanOrEqual(60);
    const probed = await probeOutput(result.data.audioUrl, owner.user);
    expect(probed.probe?.video).toBeNull();
    expect(probed.probe?.audio).toMatchObject({ codec: "aac" });
  }, 60_000);

  it("validates ranges, formats, ownership and incognito leadId storage", async () => {
    if (!owner || !stranger) {
      expect.unreachable("users not created");
    }
    const pastEnd = await run(
      { inputAudioUrl: urls.mp3, startMs: 0, endMs: 9000 },
      owner.user,
    );
    expect(pastEnd).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
    const startPast = await run(
      { inputAudioUrl: urls.mp3, startMs: 6000 },
      owner.user,
    );
    expect(startPast).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
    const noBounds = await run({ inputAudioUrl: urls.mp3 }, owner.user);
    expect(noBounds).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
      message: t("post.errors.boundsMissing"),
    });
    const still = await run(
      { inputAudioUrl: urls.still, startMs: 0, endMs: 500 },
      owner.user,
    );
    expect(still).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.INVALID_FORMAT_ERROR,
      message: t("post.errors.notAudio"),
    });
    if (!still.success) {
      expect(httpFailureSource(still)).toMatchObject({
        denialCode: "media-audio-track-missing",
        evidence: { hasVideoTrack: true },
      });
    }
    const foreign = await run(
      { inputAudioUrl: urls.mp3, startMs: 0, endMs: 1000 },
      stranger.user,
    );
    expect(foreign).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
    if (!foreign.success) {
      expect(httpFailureSource(foreign)).toMatchObject({
        denialCode: "audio-trim-source-unavailable",
        evidence: { referenceFailure: expect.any(String), storedFilesShown: 0 },
      });
    }

    const incog = await run(
      { inputAudioUrl: urls.mp3, startMs: 0, endMs: 1000 },
      owner.user,
      {
        ...makeHeadlessContext(undefined, undefined, "UTC"),
        threadId: crypto.randomUUID(),
        rootFolderId: DefaultFolderId.INCOGNITO,
      },
    );
    expect(incog.success, JSON.stringify(incog).slice(0, 400)).toBe(true);
    if (incog.success) {
      const ref = parseStorageFileRef(incog.data.audioUrl);
      expect(ref).not.toBeNull();
      if (ref) {
        const fileId = ref.filename.replace(/\.mp3$/, "");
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
