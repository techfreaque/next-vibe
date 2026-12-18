import { describe, expect, it } from "bun:test";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import type {
  JwtPrivatePayloadType,
  JWTPublicPayloadType,
} from "next-vibe/identity/auth/types";

import { CHAT_LARGE_UPLOAD_PART_BYTES, usesLargeUpload } from "./constants";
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
  ownerKind: "user",
  ownerId: "0b6f2f4e-2f53-4c39-9b1d-6f0f6c1f0a01",
  expiresAt: Date.now() + 60_000,
};

describe("upload session token", () => {
  it("round-trips a signed session", () => {
    const decoded = decodeUploadSessionToken(encodeUploadSessionToken(session));
    expect(decoded).toEqual({ ok: true, session });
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
});
