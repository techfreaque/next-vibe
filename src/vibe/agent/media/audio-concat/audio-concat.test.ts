/**
 * Audio concat through the real repository and storage: only the caller's
 * own clips open, the joined MP3 lands in storage owned by the caller and
 * holds every frame in order, format mismatches are refused, nothing is
 * billed.
 */

import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { makeHeadlessContext } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { createEndpointLogger } from "next-vibe/logger/server";

import {
  createE2ECreditUser,
  type E2ECreditUser,
} from "../../ai-stream/testing/e2e-credit-user";
import { servePublicMedia } from "../../ai-stream/testing/public-media-server";
import { getStorageAdapter } from "../../chat/storage/index";
import { parseStorageFileRef } from "../../chat/storage/storage-url";
import { ChatFileRepository } from "../../chat/threads/files/[threadId]/[filename]/repository";
import definition from "./definition";
import { scopedTranslation } from "./i18n";
import { parseMp3 } from "./mp3";
import { AudioConcatRepository } from "./repository";

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);

/** MPEG-1 Layer III 128 kbps 44.1 kHz mono frame (417 bytes). */
function mono44k(frames: number, fill: number): Buffer {
  const out = Buffer.alloc(frames * 417, fill);
  for (let i = 0; i < frames; i++) {
    out.set([0xff, 0xfb, 0x90, 0xc0], i * 417);
  }
  return out;
}

/** MPEG-2 Layer III 64 kbps 24 kHz mono frame (192 bytes). */
function mono24k(frames: number): Buffer {
  const out = Buffer.alloc(frames * 192, 0x33);
  for (let i = 0; i < frames; i++) {
    out.set([0xff, 0xf3, 0x84, 0xc0], i * 192);
  }
  return out;
}

describe("audio concat (repository + storage)", () => {
  let owner: E2ECreditUser | undefined;
  let stranger: E2ECreditUser | undefined;
  const threadId = crypto.randomUUID();
  const urls: { first: string; second: string; other: string } = {
    first: "",
    second: "",
    other: "",
  };
  const stored: Array<{ fileId: string; threadId: string }> = [];

  async function upload(bytes: Buffer, userId: string): Promise<string> {
    const result = await getStorageAdapter().uploadFile(bytes, {
      filename: `concat-test-${String(stored.length)}.mp3`,
      mimeType: "audio/mpeg",
      threadId,
      userId,
    });
    stored.push({ fileId: result.fileId, threadId });
    return result.url;
  }

  beforeAll(async () => {
    owner = await createE2ECreditUser("audio-concat-owner", 0);
    stranger = await createE2ECreditUser("audio-concat-stranger", 0);
    urls.first = await upload(mono44k(3, 0x0a), owner.user.id);
    urls.second = await upload(mono44k(4, 0x0b), owner.user.id);
    urls.other = await upload(mono24k(2), owner.user.id);
  }, 60_000);

  afterAll(async () => {
    for (const file of stored) {
      await getStorageAdapter().deleteFile(file.fileId, file.threadId);
    }
    await owner?.remove();
    await stranger?.remove();
  });

  function run(
    audioUrls: string[],
    user: E2ECreditUser["user"],
  ): ReturnType<typeof AudioConcatRepository.concat> {
    return AudioConcatRepository.concat(
      definition.POST.requestSchema.parse({ audioUrls }),
      user,
      defaultLocale,
      logger,
      t,
      makeHeadlessContext(undefined, undefined, "UTC"),
    );
  }

  it("joins an own clip with a public https link", async () => {
    if (!owner) {
      expect.unreachable("owner not created");
    }
    const server = servePublicMedia({
      "/clip.mp3": { bytes: mono44k(2, 0x0c), contentType: "audio/mpeg" },
    });
    try {
      const result = await run([urls.first, server.url("/clip.mp3")], owner.user);
      expect(result.success, JSON.stringify(result).slice(0, 400)).toBe(true);
      if (!result.success) {
        return;
      }
      expect(result.data.clipCount).toBe(2);
      const ref = parseStorageFileRef(result.data.audioUrl);
      expect(ref).not.toBeNull();
      if (!ref) {
        return;
      }
      stored.push({ fileId: ref.filename.replace(/\.mp3$/, ""), threadId: ref.threadId });
      const file = await ChatFileRepository.getFile(ref, owner.user, logger, defaultLocale);
      expect(parseMp3(file.buffer)?.frames.map((frame) => frame[4])).toEqual([
        0x0a, 0x0a, 0x0a, 0x0c, 0x0c,
      ]);
    } finally {
      server.stop();
    }
  }, 60_000);

  it("joins the owner's clips in order into a stored MP3 the owner can read", async () => {
    if (!owner) {
      expect.unreachable("owner not created");
    }
    const result = await run([urls.second, urls.first], owner.user);
    expect(result.success, JSON.stringify(result).slice(0, 400)).toBe(true);
    if (!result.success) {
      return;
    }
    expect(result.data.clipCount).toBe(2);
    expect(result.data.durationSeconds).toBeCloseTo((7 * 1152) / 44100, 1);
    const ref = parseStorageFileRef(result.data.audioUrl);
    expect(ref).not.toBeNull();
    if (!ref) {
      return;
    }
    stored.push({ fileId: ref.filename.replace(/\.mp3$/, ""), threadId: ref.threadId });
    const file = await ChatFileRepository.getFile(ref, owner.user, logger, defaultLocale);
    const joined = parseMp3(file.buffer);
    expect(joined?.frames.map((frame) => frame[4])).toEqual([
      0x0b, 0x0b, 0x0b, 0x0b, 0x0a, 0x0a, 0x0a,
    ]);
    // Someone else cannot open the joined file either.
    if (stranger) {
      const foreign = await ChatFileRepository.getFile(ref, stranger.user, logger, defaultLocale);
      expect(foreign.buffer.length).toBe(0);
    }
  }, 60_000);

  it("refuses another user's clips", async () => {
    if (!stranger) {
      expect.unreachable("stranger not created");
    }
    const result = await run([urls.first, urls.second], stranger.user);
    expect(result.success).toBe(false);
    if (result.success) {
      return;
    }
    expect(result.errorType).toBe(ErrorResponseTypes.NOT_FOUND);
    expect(result.message).toBe(t("post.errors.clipUnavailable", { position: 1 }));
  });

  it("refuses outside links: nothing proves they are the caller's", async () => {
    if (!owner) {
      expect.unreachable("owner not created");
    }
    const result = await run([urls.first, "https://example.com/clip.mp3"], owner.user);
    expect(result.success).toBe(false);
    if (result.success) {
      return;
    }
    expect(result.message).toBe(t("post.errors.clipUnavailable", { position: 2 }));
  });

  it("refuses a clip with another sample rate and names it", async () => {
    if (!owner) {
      expect.unreachable("owner not created");
    }
    const result = await run([urls.first, urls.other], owner.user);
    expect(result.success).toBe(false);
    if (result.success) {
      return;
    }
    expect(result.errorType).toBe(ErrorResponseTypes.INVALID_FORMAT_ERROR);
    expect(result.message).toContain("24000 Hz");
  });

  it("takes 2 to 50 clips", () => {
    expect(definition.POST.requestSchema.safeParse({ audioUrls: [urls.first] }).success).toBe(false);
    expect(
      definition.POST.requestSchema.safeParse({
        audioUrls: Array.from({ length: 51 }, () => urls.first),
      }).success,
    ).toBe(false);
  });
});
