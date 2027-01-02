/**
 * crop_image through the real repository, storage and sharp: a crop box, an
 * aspect ratio by centre crop, padding or stretching, an exact target size
 * and EXIF orientation all land at the reported size; only the caller's own
 * files open, nothing is billed.
 */

import { afterAll, beforeAll, describe, expect, it, spyOn } from "bun:test";
import { makeHeadlessContext } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { PRIVATE_ADDRESS_REFUSAL } from "next-vibe/core/utils/ssrf-guard";
import { httpFailureSource } from "next-vibe/logger/security-event";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import sharp from "sharp";

import {
  createE2ECreditUser,
  type E2ECreditUser,
} from "../../ai-stream/testing/e2e-credit-user";
import { servePublicMedia } from "../../ai-stream/testing/public-media-server";
import { getStorageAdapter } from "../../chat/storage/index";
import { parseStorageFileRef } from "../../chat/storage/storage-url";
import { ChatFileRepository } from "../../chat/threads/files/[threadId]/[filename]/repository";
import * as directFetch from "../../tools/fetch-url-content/direct-fetch";
import * as ownMediaFile from "../shared/own-media-file";
import definition from "./definition";
import { scopedTranslation } from "./i18n";
import { planImageCrop } from "./plan";
import { ImageCropRepository } from "./repository";

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);

/** 400x200: left half red, right half blue. */
function halves(): Promise<Buffer> {
  return sharp({
    create: {
      width: 400,
      height: 200,
      channels: 3,
      background: { r: 255, g: 0, b: 0 },
    },
  })
    .composite([
      {
        input: {
          create: {
            width: 200,
            height: 200,
            channels: 3,
            background: { r: 0, g: 0, b: 255 },
          },
        },
        left: 200,
        top: 0,
      },
    ])
    .png()
    .toBuffer();
}

async function pixel(
  bytes: Buffer,
  x: number,
  y: number,
): Promise<[number, number, number, number]> {
  const { data, info } = await sharp(bytes)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const offset = (y * info.width + x) * 4;
  return [
    data[offset] ?? -1,
    data[offset + 1] ?? -1,
    data[offset + 2] ?? -1,
    data[offset + 3] ?? -1,
  ];
}

describe("planImageCrop", () => {
  const source = { width: 1360, height: 2420 };

  it("centre-crops to a ratio without scaling", () => {
    const plan = planImageCrop(
      { width: 1600, height: 900 },
      { ratio: 1, fit: "crop" },
    );
    expect(plan).toMatchObject({
      ok: true,
      extract: null,
      width: 900,
      height: 900,
      resize: { width: 900, height: 900, fit: "cover" },
    });
  });

  it("pads to a ratio by growing the short side", () => {
    const plan = planImageCrop(
      { width: 1600, height: 900 },
      { ratio: 1, fit: "pad" },
    );
    expect(plan).toMatchObject({ ok: true, width: 1600, height: 1600 });
  });

  it("reaches an exact 9:16 size from a near-9:16 source", () => {
    const plan = planImageCrop(source, {
      ratio: 9 / 16,
      fit: "crop",
      targetWidth: 1080,
      targetHeight: 1920,
    });
    expect(plan).toMatchObject({
      ok: true,
      width: 1080,
      height: 1920,
      resize: { width: 1080, height: 1920, fit: "cover" },
    });
  });

  it("follows the shape when only one target side is given", () => {
    const plan = planImageCrop(source, {
      ratio: null,
      fit: "crop",
      targetWidth: 680,
    });
    expect(plan).toMatchObject({ ok: true, width: 680, height: 1210 });
  });

  it("runs a box side that was left out to the image edge (prod XHAJ56Na)", () => {
    expect(
      planImageCrop(source, { ratio: null, fit: "crop", x: 0, y: 0, cropHeight: 600 }),
    ).toMatchObject({
      ok: true,
      extract: { left: 0, top: 0, width: source.width, height: 600 },
      width: source.width,
      height: 600,
    });
    expect(planImageCrop(source, { ratio: null, fit: "crop", x: 10 })).toMatchObject({
      ok: true,
      extract: { left: 10, top: 0, width: source.width - 10, height: source.height },
    });
  });

  it("ends a box at the edge when it reaches past it by up to 1 % (prod U_T6L25_)", () => {
    const strip = { width: 482, height: 1851 };
    const box = { ratio: null, fit: "crop" as const, x: 85, y: 10, cropHeight: 1640 };
    expect(planImageCrop(strip, { ...box, cropWidth: 400 })).toMatchObject({
      ok: true,
      extract: { left: 85, top: 10, width: 397, height: 1640 },
    });
    expect(planImageCrop(strip, { ...box, cropWidth: 403 })).toEqual({
      ok: false,
      reason: "boxOutside",
    });
  });

  it("refuses outside and conflicting requests", () => {
    expect(
      planImageCrop(source, {
        ratio: null,
        fit: "crop",
        x: 1000,
        cropWidth: 500,
        cropHeight: 500,
      }),
    ).toEqual({ ok: false, reason: "boxOutside" });
    expect(
      planImageCrop(source, {
        ratio: 1,
        fit: "crop",
        targetWidth: 1080,
        targetHeight: 1920,
      }),
    ).toEqual({ ok: false, reason: "ratioConflict" });
  });
});

it("rejects conflicting output dimensions before opening the source image", async () => {
  const load = spyOn(ownMediaFile, "loadOwnMediaFile").mockResolvedValue(null);
  try {
    const result = await ImageCropRepository.crop(
      {
        inputMediaUrl: "https://example.test/fixture.png",
        aspectRatio: "1:1",
        targetWidth: 1080,
        targetHeight: 1920,
        cropHeight: 100,
      },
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
    expect(result).toMatchObject({
      success: false,
      message: t("post.errors.ratioConflict"),
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
    if (!result.success) {
      expect(httpFailureSource(result)).toMatchObject({
        denialCode: "image-crop-invalid-plan",
        evidence: { reason: "ratioConflict" },
      });
    }
    expect(load).not.toHaveBeenCalled();
  } finally {
    load.mockRestore();
  }
});

describe("crop_image (repository + storage + sharp)", () => {
  let owner: E2ECreditUser | undefined;
  let stranger: E2ECreditUser | undefined;
  const threadId = crypto.randomUUID();
  const urls = { halves: "", rotated: "" };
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
    owner = await createE2ECreditUser("image-crop-owner", 0);
    stranger = await createE2ECreditUser("image-crop-stranger", 0);
    urls.halves = await upload(
      await halves(),
      "halves.png",
      "image/png",
      owner.user.id,
    );
    // Stored 300x200 landscape, EXIF says "rotate 90": viewers show 200x300.
    urls.rotated = await upload(
      await sharp({
        create: {
          width: 300,
          height: 200,
          channels: 3,
          background: { r: 0, g: 128, b: 0 },
        },
      })
        .jpeg()
        .withMetadata({ orientation: 6 })
        .toBuffer(),
      "rotated.jpg",
      "image/jpeg",
      owner.user.id,
    );
  }, 60_000);

  afterAll(async () => {
    for (const file of stored) {
      await getStorageAdapter().deleteFile(file.fileId, file.threadId);
    }
    await owner?.remove();
    await stranger?.remove();
  });

  function run(
    input: Record<string, string | number>,
    user: E2ECreditUser["user"],
  ): ReturnType<typeof ImageCropRepository.crop> {
    return ImageCropRepository.crop(
      definition.POST.requestSchema.parse(input),
      user,
      defaultLocale,
      logger,
      t,
      makeHeadlessContext(undefined, undefined, "UTC"),
    );
  }

  async function readResult(
    imageUrl: string,
    user: E2ECreditUser["user"],
  ): Promise<Buffer> {
    expect(imageUrl.startsWith("data:")).toBe(false);
    const ref = parseStorageFileRef(imageUrl);
    expect(ref).not.toBeNull();
    if (!ref) {
      return Buffer.alloc(0);
    }
    stored.push({
      fileId: ref.filename.replace(/\.[a-z]+$/, ""),
      threadId: ref.threadId,
    });
    const file = await ChatFileRepository.getFile(
      ref,
      user,
      logger,
      defaultLocale,
    );
    return file.buffer;
  }

  it("cuts out a box in source pixels", async () => {
    if (!owner) {
      expect.unreachable("owner not created");
    }
    const result = await run(
      {
        inputMediaUrl: urls.halves,
        x: 220,
        y: 20,
        cropWidth: 100,
        cropHeight: 50,
      },
      owner.user,
    );
    expect(result.success, JSON.stringify(result).slice(0, 400)).toBe(true);
    if (!result.success) {
      return;
    }
    expect(result.data).toMatchObject({
      width: 100,
      height: 50,
      sourceWidth: 400,
      sourceHeight: 200,
    });
    const bytes = await readResult(result.data.imageUrl, owner.user);
    const meta = await sharp(bytes).metadata();
    expect({ width: meta.width, height: meta.height }).toEqual({
      width: 100,
      height: 50,
    });
    // The box lies in the blue half.
    expect(await pixel(bytes, 50, 25)).toEqual([0, 0, 255, 255]);
  }, 60_000);

  it("opens a public https link like an own file (prod Z7igYDbB)", async () => {
    if (!owner) {
      expect.unreachable("owner not created");
    }
    const png = await sharp({
      create: {
        width: 120,
        height: 80,
        channels: 3,
        background: { r: 255, g: 0, b: 0 },
      },
    })
      .png()
      .toBuffer();
    const server = servePublicMedia({
      "/red.png": { bytes: png, contentType: "image/png" },
    });
    try {
      const result = await run(
        { inputMediaUrl: server.url("/red.png"), aspectRatio: "1:1" },
        owner.user,
      );
      expect(result.success, JSON.stringify(result).slice(0, 400)).toBe(true);
      if (!result.success) {
        return;
      }
      expect(result.data).toMatchObject({
        width: 80,
        height: 80,
        sourceWidth: 120,
        sourceHeight: 80,
      });
      await readResult(result.data.imageUrl, owner.user);
      expect(server.requested).toContain("/red.png");
    } finally {
      server.stop();
    }
  }, 60_000);

  it("takes the main picture a web page names, and says so when it names none", async () => {
    if (!owner) {
      expect.unreachable("owner not created");
    }
    const png = await sharp({
      create: {
        width: 120,
        height: 80,
        channels: 3,
        background: { r: 255, g: 0, b: 0 },
      },
    })
      .png()
      .toBuffer();
    const page = (head: string): Buffer =>
      Buffer.from(`<!doctype html><html><head>${head}</head></html>`);
    const server = servePublicMedia({
      "/red.png": { bytes: png, contentType: "image/png" },
      "/post": {
        bytes: page('<meta property="og:image" content="/red.png">'),
        contentType: "text/html",
      },
      "/plain": { bytes: page(""), contentType: "text/html" },
    });
    try {
      const followed = await run(
        { inputMediaUrl: server.url("/post"), aspectRatio: "1:1" },
        owner.user,
      );
      expect(followed.success, JSON.stringify(followed).slice(0, 400)).toBe(
        true,
      );
      expect(followed.success && followed.data.sourceWidth).toBe(120);
      const refused = await run(
        { inputMediaUrl: server.url("/plain"), aspectRatio: "1:1" },
        owner.user,
      );
      expect(refused.success ? null : refused.message).toContain(
        "no image at that link",
      );
      expect(refused.success ? null : httpFailureSource(refused)).toMatchObject(
        { denialCode: "media-image-input-web-page" },
      );
    } finally {
      server.stop();
    }
  }, 60_000);

  it("centre-crops to 9:16 at an exact size, as WebP", async () => {
    if (!owner) {
      expect.unreachable("owner not created");
    }
    const result = await run(
      {
        inputMediaUrl: urls.halves,
        aspectRatio: "9:16",
        targetWidth: 90,
        targetHeight: 160,
        format: "webp",
      },
      owner.user,
    );
    expect(result.success, JSON.stringify(result).slice(0, 400)).toBe(true);
    if (!result.success) {
      return;
    }
    expect(result.data).toMatchObject({ width: 90, height: 160 });
    const bytes = await readResult(result.data.imageUrl, owner.user);
    const meta = await sharp(bytes).metadata();
    expect(meta.format).toBe("webp");
    expect({ width: meta.width, height: meta.height }).toEqual({
      width: 90,
      height: 160,
    });
  }, 60_000);

  it("writes a JPEG when asked for one", async () => {
    if (!owner) {
      expect.unreachable("owner not created");
    }
    const result = await run(
      { inputMediaUrl: urls.halves, aspectRatio: "1:1", format: "jpeg" },
      owner.user,
    );
    expect(result.success, JSON.stringify(result).slice(0, 400)).toBe(true);
    if (!result.success) {
      return;
    }
    const bytes = await readResult(result.data.imageUrl, owner.user);
    expect((await sharp(bytes).metadata()).format).toBe("jpeg");
  }, 60_000);

  it("pads to 1:1 with the background colour", async () => {
    if (!owner) {
      expect.unreachable("owner not created");
    }
    const result = await run(
      {
        inputMediaUrl: urls.halves,
        aspectRatio: "1:1",
        fit: "pad",
        background: "#ffffff",
        format: "png",
      },
      owner.user,
    );
    expect(result.success, JSON.stringify(result).slice(0, 400)).toBe(true);
    if (!result.success) {
      return;
    }
    expect(result.data).toMatchObject({ width: 400, height: 400 });
    const bytes = await readResult(result.data.imageUrl, owner.user);
    expect(await pixel(bytes, 200, 10)).toEqual([255, 255, 255, 255]);
    expect(await pixel(bytes, 50, 200)).toEqual([255, 0, 0, 255]);
  }, 60_000);

  it("stretches to a ratio keeping the width", async () => {
    if (!owner) {
      expect.unreachable("owner not created");
    }
    const result = await run(
      { inputMediaUrl: urls.halves, aspectRatio: "1:1", fit: "stretch" },
      owner.user,
    );
    expect(result.success, JSON.stringify(result).slice(0, 400)).toBe(true);
    if (!result.success) {
      return;
    }
    expect(result.data).toMatchObject({ width: 400, height: 400 });
  }, 60_000);

  it("measures and crops the upright image (EXIF orientation)", async () => {
    if (!owner) {
      expect.unreachable("owner not created");
    }
    const result = await run(
      { inputMediaUrl: urls.rotated, cropWidth: 200, cropHeight: 250 },
      owner.user,
    );
    expect(result.success, JSON.stringify(result).slice(0, 400)).toBe(true);
    if (!result.success) {
      return;
    }
    expect(result.data).toMatchObject({
      width: 200,
      height: 250,
      sourceWidth: 200,
      sourceHeight: 300,
    });
  }, 60_000);

  it("names the image size when the box reaches past the edge", async () => {
    if (!owner) {
      expect.unreachable("owner not created");
    }
    const result = await run(
      { inputMediaUrl: urls.halves, x: 300, cropWidth: 200, cropHeight: 100 },
      owner.user,
    );
    expect(result).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
    if (!result.success) {
      expect(result.message).toContain("400 x 200");
    }
  }, 60_000);

  it("answers an id never stored in the chat with the stored paths to copy (prod nQggUZqh)", async () => {
    if (!owner) {
      expect.unreachable("owner not created");
    }
    const invented = urls.halves.replace(
      /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}(?=\.png$)/,
      crypto.randomUUID(),
    );
    expect(invented).not.toBe(urls.halves);
    const result = await run(
      { inputMediaUrl: invented, aspectRatio: "1:1" },
      owner.user,
    );
    expect(result).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
    const halvesRef = parseStorageFileRef(urls.halves);
    const rotatedRef = parseStorageFileRef(urls.rotated);
    if (!result.success && halvesRef && rotatedRef) {
      expect(result.message).toContain(halvesRef.filename);
      expect(result.message).toContain(rotatedRef.filename);
    }
    expect(result.success ? null : httpFailureSource(result)).toMatchObject({
      evidence: {
        referenceFailure: "attachment-no-thread-or-metadata",
        storedFilesShown: 2,
      },
    });
  }, 60_000);

  it("says a private address is why a link did not load", async () => {
    if (!owner) {
      expect.unreachable("owner not created");
    }
    // Development allows private targets, so the guard's production answer is
    // stubbed (prod Z9E2f4hg).
    const fetchFile = spyOn(directFetch, "fetchDirectFile").mockResolvedValue({
      ok: false,
      evidence: {
        outcome: "ssrf-refused",
        refusal: PRIVATE_ADDRESS_REFUSAL,
        deadlineMs: 5000,
        elapsedMs: 1,
        startedAt: new Date(0).toISOString(),
        phase: "target-request",
      },
    });
    try {
      const result = await run(
        { inputMediaUrl: "https://192.168.1.20/photo.png", aspectRatio: "1:1" },
        owner.user,
      );
      expect(result.success ? "" : result.message).toContain(
        "private or local",
      );
      expect(result.success ? null : httpFailureSource(result)).toMatchObject({
        evidence: { referenceFailure: "public-url-private-address" },
      });
    } finally {
      fetchFile.mockRestore();
    }
  }, 60_000);

  it("refuses another user's image", async () => {
    if (!stranger) {
      expect.unreachable("stranger not created");
    }
    const result = await run(
      { inputMediaUrl: urls.halves, aspectRatio: "1:1" },
      stranger.user,
    );
    expect(result).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
    expect(result.success ? null : httpFailureSource(result)).toMatchObject({
      denialCode: "image-crop-source-unavailable",
      evidence: { referenceFailure: expect.any(String) },
    });
  }, 60_000);
});
