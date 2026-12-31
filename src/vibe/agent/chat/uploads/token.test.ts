import { describe, expect, it } from "bun:test";
import { createHmac } from "node:crypto";

import { DefaultFolderId } from "next-vibe/core/execution-context";
import type {
  JwtPrivatePayloadType,
  JWTPublicPayloadType,
} from "next-vibe/identity/auth/types";

import { MAX_UPLOAD_BYTES } from "next-vibe/core/route/body-limit";
import { identityEnv } from "next-vibe/identity/env";

import {
  CHAT_LARGE_UPLOAD_MAX_BYTES,
  CHAT_LARGE_UPLOAD_MAX_FILES,
  CHAT_LARGE_UPLOAD_PART_BYTES,
  CHAT_PREUPLOAD_THRESHOLD_BYTES,
  maxPreUploadBytes,
  splitPreUploadedAttachments,
  usesLargeUpload,
} from "./constants";
import { expectedPartBytes, uploadOwner } from "./repository";
import {
  decodeUploadSessionToken,
  encodeUploadSessionToken,
  type UploadSession,
} from "./token";

const session: UploadSession = {
  threadId: "550e8400-e29b-41d4-a716-446655440000",
  fileId: "7c9e6679-7425-40de-944b-e07fc1f90ae7",
  storedFilename: "7c9e6679-7425-40de-944b-e07fc1f90ae7.mp4",
  uploadId: "upload-1",
  filename: "clip.mp4",
  mimeType: "video/mp4",
  size: CHAT_LARGE_UPLOAD_PART_BYTES * 2 + 5,
  partCount: 3,
  partSize: CHAT_LARGE_UPLOAD_PART_BYTES,
  ownerKind: "user",
  ownerId: "0b6f2f4e-2f53-4c39-9b1d-6f0f6c1f0a01",
  expiresAt: Date.now() + 60_000,
};

describe("upload session token", () => {
  it("round-trips a signed session", () => {
    const decoded = decodeUploadSessionToken(encodeUploadSessionToken(session));
    expect(decoded).toEqual({ ok: true, session });
  });

  it("finishes an upload that was started before the token named a part size", () => {
    const mb = 1024 * 1024;
    const { partSize: _partSize, ...unnamed } = session;
    const payload = Buffer.from(
      JSON.stringify({ ...unnamed, size: 17 * mb }),
    ).toString("base64url");
    const signature = createHmac("sha256", identityEnv.JWT_SECRET_KEY)
      .update(`chat-large-upload:v1:${payload}`)
      .digest("hex");
    const decoded = decodeUploadSessionToken(`${payload}.${signature}`);
    expect(
      decoded.ok &&
        [1, 2, 3].map((part) => expectedPartBytes(decoded.session, part)),
    ).toEqual([8 * mb, 8 * mb, 1 * mb]);
  });

  it("refuses a changed payload", () => {
    const token = encodeUploadSessionToken(session);
    const [, signature] = token.split(".");
    const forged = Buffer.from(
      JSON.stringify({ ...session, ownerId: "someone-else" }),
    ).toString("base64url");
    expect(decodeUploadSessionToken(`${forged}.${signature}`)).toEqual({
      ok: false,
      reason: "signature",
    });
  });

  it("refuses expired and malformed tokens", () => {
    const expired = encodeUploadSessionToken({
      ...session,
      expiresAt: Date.now() - 1,
    });
    expect(decodeUploadSessionToken(expired)).toEqual({
      ok: false,
      reason: "expired",
    });
    expect(decodeUploadSessionToken("not-a-token")).toEqual({
      ok: false,
      reason: "malformed",
    });
  });
});

describe("large upload rules", () => {
  it("expects full parts and a remainder last part", () => {
    expect(expectedPartBytes(session, 1)).toBe(CHAT_LARGE_UPLOAD_PART_BYTES);
    expect(expectedPartBytes(session, 2)).toBe(CHAT_LARGE_UPLOAD_PART_BYTES);
    expect(expectedPartBytes(session, 3)).toBe(5);
  });

  it("takes the parted path only for large video and audio", () => {
    const big = 20 * 1024 * 1024;
    expect(usesLargeUpload({ size: big, type: "video/mp4" })).toBe(true);
    expect(usesLargeUpload({ size: big, type: "audio/mpeg" })).toBe(true);
    expect(usesLargeUpload({ size: big, type: "application/pdf" })).toBe(false);
    expect(usesLargeUpload({ size: 1024, type: "video/mp4" })).toBe(false);
  });

  it("puts incognito and guest uploads under the lead", () => {
    const signedIn: JwtPrivatePayloadType = {
      isPublic: false,
      id: "0b6f2f4e-2f53-4c39-9b1d-6f0f6c1f0a01",
      leadId: "7c1d9a52-8e7b-4f0e-a4c2-3d5b9e2f7b02",
      roles: [],
    };
    const guest: JWTPublicPayloadType = {
      isPublic: true,
      leadId: "3d5b9e2f-8e7b-4f0e-a4c2-7c1d9a527b02",
      roles: [],
    };
    expect(uploadOwner(signedIn, DefaultFolderId.PRIVATE)).toEqual({
      ownerKind: "user",
      ownerId: signedIn.id,
    });
    expect(uploadOwner(signedIn, DefaultFolderId.INCOGNITO)).toEqual({
      ownerKind: "lead",
      ownerId: signedIn.leadId,
    });
    expect(uploadOwner(guest, DefaultFolderId.PUBLIC)).toEqual({
      ownerKind: "lead",
      ownerId: guest.leadId,
    });
  });

  it("caps pre-uploads at 500 MB for video/audio and MAX_UPLOAD_BYTES for other files", () => {
    expect(maxPreUploadBytes("video/mp4")).toBe(CHAT_LARGE_UPLOAD_MAX_BYTES);
    expect(maxPreUploadBytes("audio/mpeg")).toBe(CHAT_LARGE_UPLOAD_MAX_BYTES);
    expect(maxPreUploadBytes("application/pdf")).toBe(MAX_UPLOAD_BYTES);
    expect(maxPreUploadBytes("image/png")).toBe(MAX_UPLOAD_BYTES);
  });

  it("routes heavy multi-file server batches through parted pre-upload while keeping small/incognito batches inline", () => {
    const mb = 1024 * 1024;
    const travisBatch = [
      { name: "manual.pdf", size: 8.44 * mb, type: "application/pdf" },
      { name: "wire1.jpg", size: 1.5 * mb, type: "image/jpeg" },
      { name: "wire2.jpg", size: 1.4 * mb, type: "image/jpeg" },
      { name: "wire3.jpg", size: 1.4 * mb, type: "image/jpeg" },
      { name: "wire4.jpg", size: 1.3 * mb, type: "image/jpeg" },
    ];
    expect(
      splitPreUploadedAttachments(travisBatch, { isIncognito: false }),
    ).toEqual({
      preUpload: travisBatch,
      inline: [],
    });

    // Incognito keeps non-large files local in browser storage.
    expect(
      splitPreUploadedAttachments(travisBatch, { isIncognito: true }),
    ).toEqual({
      preUpload: [],
      inline: travisBatch,
    });

    // Small server batches stay inline to avoid extra round-trips.
    const smallBatch = [
      { name: "shot.png", size: 500 * 1024, type: "image/png" },
      { name: "notes.txt", size: 4 * 1024, type: "text/plain" },
    ];
    expect(
      splitPreUploadedAttachments(smallBatch, { isIncognito: false }),
    ).toEqual({
      preUpload: [],
      inline: smallBatch,
    });

    // More than CHAT_LARGE_UPLOAD_MAX_FILES promotes the largest files up to the cap.
    const twelveFiles = Array.from(
      { length: CHAT_LARGE_UPLOAD_MAX_FILES + 2 },
      (_, i) => ({
        name: `img-${i}.png`,
        size: (i + 1) * mb,
        type: "image/png",
      }),
    );
    const split = splitPreUploadedAttachments(twelveFiles, {
      isIncognito: false,
    });
    expect(split.preUpload).toHaveLength(CHAT_LARGE_UPLOAD_MAX_FILES);
    expect(split.inline).toHaveLength(2);
    expect(split.inline.map((f) => f.name)).toEqual(["img-0.png", "img-1.png"]);
  });
});
