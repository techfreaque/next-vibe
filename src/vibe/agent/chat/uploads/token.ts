/**
 * Upload session tokens for large chat uploads.
 *
 * Stateless: the token carries the storage target and the owner, signed with
 * HMAC-SHA256 (JWT secret, own context prefix so no other token type can pass
 * as one). Every part and the completion present it; the server never trusts
 * a target the client names itself.
 */

import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";

import { identityEnv } from "next-vibe/identity/env";
import { z } from "zod";

import type { MultipartUploadTarget } from "../storage/index";
import { CHAT_LARGE_UPLOAD_UNNAMED_PART_BYTES } from "./constants";

const TOKEN_CONTEXT = "chat-large-upload:v1:";
const SIGNATURE_SHAPE = /^[0-9a-f]{64}$/;

const uploadSessionSchema = z.object({
  threadId: z.string().min(1).max(200),
  purpose: z.literal("chat-import").optional(),
  fileId: z.string().min(1).max(100),
  storedFilename: z.string().min(1).max(300),
  uploadId: z.string().min(1).max(1024),
  filename: z.string().min(1).max(255),
  mimeType: z.string().min(1).max(200),
  size: z.number().int().positive(),
  partCount: z.number().int().positive(),
  /** Part size of this upload, so a release that changes it can finish it. */
  partSize: z
    .number()
    .int()
    .positive()
    .default(CHAT_LARGE_UPLOAD_UNNAMED_PART_BYTES),
  /** "user": owned by the account (uploadedBy); "lead": incognito/guest. */
  ownerKind: z.enum(["user", "lead"]),
  ownerId: z.string().min(1).max(100),
  expiresAt: z.number().int().positive(),
});

export type UploadSession = z.infer<typeof uploadSessionSchema>;

export function uploadSessionTarget(
  session: UploadSession,
): MultipartUploadTarget {
  return {
    threadId: session.threadId,
    fileId: session.fileId,
    storedFilename: session.storedFilename,
    uploadId: session.uploadId,
  };
}

function sign(payload: string): string {
  return createHmac("sha256", identityEnv.JWT_SECRET_KEY)
    .update(`${TOKEN_CONTEXT}${payload}`)
    .digest("hex");
}

export function encodeUploadSessionToken(session: UploadSession): string {
  const payload = Buffer.from(JSON.stringify(session), "utf8").toString(
    "base64url",
  );
  return `${payload}.${sign(payload)}`;
}

export type UploadSessionTokenFailure = "malformed" | "signature" | "expired";

/** Check the signature and expiry, then return the session it carries. */
export function decodeUploadSessionToken(
  token: string,
  now: number = Date.now(),
):
  | { ok: true; session: UploadSession }
  | { ok: false; reason: UploadSessionTokenFailure } {
  const separator = token.lastIndexOf(".");
  if (separator <= 0) {
    return { ok: false, reason: "malformed" };
  }
  const payload = token.slice(0, separator);
  const signature = token.slice(separator + 1);
  if (!SIGNATURE_SHAPE.test(signature)) {
    return { ok: false, reason: "malformed" };
  }
  if (
    !timingSafeEqual(
      Buffer.from(sign(payload), "utf8"),
      Buffer.from(signature, "utf8"),
    )
  ) {
    return { ok: false, reason: "signature" };
  }
  let decoded: string;
  try {
    decoded = Buffer.from(payload, "base64url").toString("utf8");
  } catch {
    return { ok: false, reason: "malformed" };
  }
  let parsed: ReturnType<typeof uploadSessionSchema.safeParse>;
  try {
    parsed = uploadSessionSchema.safeParse(JSON.parse(decoded));
  } catch {
    return { ok: false, reason: "malformed" };
  }
  if (!parsed.success) {
    return { ok: false, reason: "malformed" };
  }
  if (parsed.data.expiresAt <= now) {
    return { ok: false, reason: "expired" };
  }
  return { ok: true, session: parsed.data };
}
