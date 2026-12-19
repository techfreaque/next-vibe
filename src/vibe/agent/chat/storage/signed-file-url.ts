/**
 * Short-lived signed links for stored chat files.
 *
 * Issued only to a viewer who passed the normal file access check
 * (threads/files/signed-urls). The link opens exactly one file
 * (`{threadId}/{filename}`, the filename carries the file id) for GET/HEAD and
 * Range reads until it expires (6 h). Cookie access stays as it is; the link is for
 * fetchers that cannot send our cookies (Android media player and download
 * manager, proxy browsers).
 *
 * HMAC-SHA256 with the JWT secret under its own purpose prefix, so no other
 * token type (upload sessions, ticket links, /v1 media links) can pass as one.
 */

import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";

import { identityEnv } from "next-vibe/identity/env";

import {
  SIGNED_FILE_EXPIRES_PARAM,
  SIGNED_FILE_SIG_PARAM,
  withSignedFileParams,
} from "./signed-file-url-params";
import { buildStorageFilePath, parseStorageFileRef } from "./storage-url";

/**
 * How long a signed chat file link stays valid. Long enough that a video or
 * audio file started on the link finishes on it: a player keeps sending Range
 * requests to the same src, and swapping the src for a renewed link restarts
 * playback. Still scoped to one file and issued only after the access check.
 */
export const CHAT_FILE_URL_TTL_SECONDS = 6 * 60 * 60;

/** Clock skew between nodes tolerated on a link's expiry horizon. */
const MAX_FUTURE_SKEW_SECONDS = 5 * 60;

const TOKEN_PURPOSE = "chat-file-get:v1:";
const SIG_SHAPE = /^[0-9a-f]{64}$/;
const EXPIRES_SHAPE = /^\d{1,12}$/;

function sign(threadId: string, filename: string, expires: number): string {
  return createHmac("sha256", identityEnv.JWT_SECRET_KEY)
    .update(`${TOKEN_PURPOSE}${threadId}/${filename}:${String(expires)}`)
    .digest("hex");
}

export interface SignedChatFileUrl {
  /** Root-relative signed path (same origin as the page). */
  url: string;
  /** Unix seconds. */
  expiresAt: number;
}

/**
 * Signed link for a storage path the caller may read; null when the path is
 * not one of our stored chat files.
 */
export function signChatFileUrl(
  storagePath: string,
  nowSeconds: number = Math.floor(Date.now() / 1000),
): SignedChatFileUrl | null {
  const ref = parseStorageFileRef(storagePath);
  if (!ref) {
    return null;
  }
  const expiresAt = nowSeconds + CHAT_FILE_URL_TTL_SECONDS;
  return {
    url: withSignedFileParams(
      buildStorageFilePath(ref.threadId, ref.filename),
      expiresAt,
      sign(ref.threadId, ref.filename, expiresAt),
    ),
    expiresAt,
  };
}

export type SignedChatFileFailure =
  | "malformed"
  | "expired"
  | "beyond-lifetime"
  | "signature";

export type SignedChatFileCheck =
  | { ok: true }
  | {
      ok: false;
      reason: SignedChatFileFailure;
      /** Seconds past expiry (expired) or beyond the maximum lifetime. */
      offsetSeconds: number | null;
    };

/**
 * Check a signed link's parameters for this file. Never logs or returns the
 * signature; the reason and expiry offset are the evidence.
 */
export function verifyChatFileSignature(
  threadId: string,
  filename: string,
  query: URLSearchParams,
  nowSeconds: number = Math.floor(Date.now() / 1000),
): SignedChatFileCheck {
  const rawExpires = query.get(SIGNED_FILE_EXPIRES_PARAM) ?? "";
  const sig = query.get(SIGNED_FILE_SIG_PARAM) ?? "";
  if (!EXPIRES_SHAPE.test(rawExpires) || !SIG_SHAPE.test(sig)) {
    return { ok: false, reason: "malformed", offsetSeconds: null };
  }
  const expires = Number(rawExpires);
  if (
    !timingSafeEqual(
      Buffer.from(sign(threadId, filename, expires), "utf8"),
      Buffer.from(sig, "utf8"),
    )
  ) {
    return { ok: false, reason: "signature", offsetSeconds: null };
  }
  if (expires <= nowSeconds) {
    return {
      ok: false,
      reason: "expired",
      offsetSeconds: nowSeconds - expires,
    };
  }
  const horizon =
    nowSeconds + CHAT_FILE_URL_TTL_SECONDS + MAX_FUTURE_SKEW_SECONDS;
  if (expires > horizon) {
    return {
      ok: false,
      reason: "beyond-lifetime",
      offsetSeconds: expires - horizon,
    };
  }
  return { ok: true };
}
