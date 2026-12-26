import { and, eq } from "drizzle-orm";
import { coreEnv } from "next-vibe/core/env";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { userLeadLinks } from "next-vibe/identity/lead/db";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import {
  buildStorageFilePath,
  parseStorageFileRef,
  toPortableStorageUrl,
} from "./storage-url";

/**
 * Converts a relative storage URL to an absolute URL on THIS instance.
 * Only for consumers that genuinely need a fully-qualified URL at call time
 * (third-party providers, external links). Never persist the result: stored
 * references stay portable (see ./storage-url.ts).
 * Only root-relative paths (`/api/...`) are rebased. Anything else (absolute
 * http(s) URLs, `data:` / `blob:` URIs, other schemes) is returned as-is:
 * prefixing the origin to a data: URI produced
 * `https://unbottled.aidata:image/jpeg;base64,...`.
 *
 * Uses the SERVER env (`coreEnv`, server-only), NOT the client env: this module
 * runs server-side only (storage adapters), and NEXT_PUBLIC_* values on the
 * client env are INLINED at build time. The Docker prod image is built with
 * placeholder env and no NEXT_PUBLIC_APP_URL, so the client value is baked to the
 * `http://localhost:3000` schema default and never patched at runtime (no sentinel
 * is injected for a key absent from the build env). `coreEnv` re-reads
 * `process.env.NEXT_PUBLIC_APP_URL` at runtime, so prod gets the real
 * `https://unbottled.ai` and dev keeps `http://localhost:3000` (incl. the
 * Hermes preview-port rewrite, which `coreEnv` applies identically).
 */
export function makeAbsoluteStorageUrl(relativeUrl: string): string {
  if (!relativeUrl.startsWith("/") || relativeUrl.startsWith("//")) {
    return relativeUrl;
  }

  // Remove trailing slash from app URL before joining
  const base = coreEnv.NEXT_PUBLIC_APP_URL.replace(/\/$/, "");
  return `${base}${relativeUrl}`;
}

/**
 * Resolve any URL for a consumer that needs it fully qualified: storage URLs
 * (portable, legacy route, or minted on another host) are rebased onto THIS
 * instance; other URLs pass through unchanged.
 */
export function resolveStorageUrl(url: string): string {
  return makeAbsoluteStorageUrl(toPortableStorageUrl(url));
}

/**
 * Portable URL of a file served by the thread-files endpoint
 * (vibe/agent/chat/threads/files/[threadId]/[filename]). Single source for
 * every storage adapter — a hand-built path that drifts from the endpoint's
 * route 404s every attachment. Root-relative on purpose: it is persisted into
 * message content/metadata and synced across instances, so it must not carry
 * the writing instance's host.
 */
export function buildStorageFileUrl(
  threadId: string,
  filename: string,
): string {
  return buildStorageFilePath(threadId, filename);
}

/** True for a plain file or directory name: no separators, NULs, "." or "..". */
export function isSinglePathSegment(name: string): boolean {
  return name !== "" && name !== "." && name !== ".." && !/[/\\\0]/.test(name);
}

/**
 * The storage adapter indexes metadata by file id. Use the same URL
 * recognition as the renderer and signed-link resolver before removing the
 * extension from the filename.
 */
export function parseStorageUrl(
  url: string,
): { threadId: string; fileId: string } | null {
  const ref = parseStorageFileRef(url);
  if (ref) {
    return {
      threadId: ref.threadId,
      fileId: ref.filename.slice(0, ref.filename.lastIndexOf(".")),
    };
  }
  // Older uploads kept the uploader's suffix, including punctuation.
  const path = url.split(/[?#]/u, 1)[0] ?? "";
  const legacy =
    /\/agent\/chat\/threads\/files\/([^/]+)\/([^/.]+)\.[^/]+$/u.exec(path);
  const threadId = legacy?.[1];
  const fileId = legacy?.[2];
  return threadId &&
    fileId &&
    isSinglePathSegment(threadId) &&
    isSinglePathSegment(fileId)
    ? { threadId, fileId }
    : null;
}

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Does `user` own this stored file? A logged-in user owns files they
 * uploaded (`uploadedBy`); anyone owns files stamped with their own `leadId`
 * (incognito uploads, same rule as the files route). Never true on a missing
 * id: comparing `uploadedBy !== userId` let every public user (userId
 * undefined) pass on any file without `uploadedBy`.
 */
export function isStorageFileOwner(
  meta: { uploadedBy?: string; leadId?: string },
  user: JwtPayloadType,
): boolean {
  if (!user.isPublic && meta.uploadedBy && meta.uploadedBy === user.id) {
    return true;
  }
  return !!meta.leadId && meta.leadId === user.leadId;
}

/**
 * Check whether a signed-in user owns a guest/incognito file's `leadId` via
 * `user_lead_links` (e.g. uploaded before signing in or on another linked
 * device whose cookie carries a different `leadId`).
 */
export async function hasLinkedStorageFileLead(
  fileLeadId: string | undefined,
  user: JwtPayloadType,
): Promise<boolean> {
  if (
    user.isPublic ||
    !fileLeadId ||
    !UUID_RE.test(fileLeadId) ||
    !UUID_RE.test(user.id)
  ) {
    return false;
  }
  const [link] = await db
    .select({ leadId: userLeadLinks.leadId })
    .from(userLeadLinks)
    .where(
      and(
        eq(userLeadLinks.userId, user.id),
        eq(userLeadLinks.leadId, fileLeadId),
      ),
    )
    .limit(1);
  return link !== undefined;
}

/**
 * May `user` read this stored file? Admins read any file; everyone else only
 * files they own (`isStorageFileOwner` or a guest `leadId` linked to their
 * account in `user_lead_links`).
 * Strict metadata reads surface storage errors separately from missing files.
 */
export async function checkStorageFileAccess(
  parsed: { threadId: string; fileId: string },
  user: JwtPayloadType,
  metadataOptions?: { strict: boolean },
): Promise<"allowed" | "storage-metadata-missing" | "storage-access-denied"> {
  if (!user.isPublic && user.roles.includes(UserPermissionRole.ADMIN)) {
    return "allowed";
  }
  // Lazy import: adapters <- index <- url-utils is a module cycle.
  const { getStorageAdapter } = await import("./index");
  const meta = await getStorageAdapter().getFileMetadata(
    parsed.fileId,
    parsed.threadId,
    metadataOptions,
  );
  if (!meta) {
    return "storage-metadata-missing";
  }
  if (
    isStorageFileOwner(meta, user) ||
    (await hasLinkedStorageFileLead(meta.leadId, user))
  ) {
    return "allowed";
  }
  return "storage-access-denied";
}

export type StorageFileReadFailure =
  | { kind: "public-url-refused" }
  | { kind: "upstream-http"; status: number }
  | { kind: "upstream-fetch" | "upstream-body" | "empty-content" }
  | {
      kind:
        | "storage-metadata-missing"
        | "storage-access-denied"
        | "storage-read";
    };

/**
 * Resolve a storage URL to base64 data using the storage adapter directly.
 *
 * When `user` is provided, ownership is verified: the file's `uploadedBy` must
 * match `user.id`, or the user must be an ADMIN. Returns null if the file is not
 * found, ownership check fails, or the URL is not a recognised storage URL.
 *
 * For external URLs (non-storage), pass no user and use a plain fetch instead.
 */
export async function fetchStorageFileAsBase64(
  url: string,
  user?: JwtPayloadType,
  /** Fixture-aware fetch when called inside a stream; defaults to live fetch. */
  // oxlint-disable-next-line restricted/restricted-syntax -- live-fetch default for callers without a fixture chain
  fetchImpl: typeof globalThis.fetch = fetch,
  onFailure?: (failure: StorageFileReadFailure) => void,
  signal?: AbortSignal,
): Promise<string | null> {
  if (signal?.aborted) {
    return null;
  }
  const parsed = parseStorageUrl(url);
  if (!parsed) {
    // External URL — user/AI supplied, so never let it reach internal hosts
    // (cloud metadata, local services). Lazy: ssrf-guard is server-only.
    let stage: "upstream-fetch" | "upstream-body" = "upstream-fetch";
    try {
      const { fetchPublicUrl } = await import("../../../core/utils/ssrf-guard");
      const response = await fetchPublicUrl(url, fetchImpl, { signal });
      if (!response) {
        onFailure?.({ kind: "public-url-refused" });
        return null;
      }
      if (!response.ok) {
        onFailure?.({ kind: "upstream-http", status: response.status });
        return null;
      }
      stage = "upstream-body";
      const buffer = await response.arrayBuffer();
      if (buffer.byteLength === 0) {
        onFailure?.({ kind: "empty-content" });
      }
      return Buffer.from(buffer).toString("base64");
    } catch {
      onFailure?.({ kind: stage });
      return null;
    }
  }

  // Lazy import: adapters ← index ← url-utils is a module cycle; a static
  // import here TDZ-crashes SSR after partial HMR invalidation
  const { getStorageAdapter } = await import("./index");
  const storage = getStorageAdapter();

  // Verify ownership when a user is provided
  if (user) {
    const access = await checkStorageFileAccess(parsed, user);
    if (access !== "allowed") {
      onFailure?.({ kind: access });
      return null;
    }
  }

  try {
    const data = await storage.readFileAsBase64(parsed.fileId, parsed.threadId);
    if (!data) {
      onFailure?.({ kind: "empty-content" });
    }
    return data;
  } catch {
    onFailure?.({ kind: "storage-read" });
    return null;
  }
}

/** MIME type from a URL/file extension (for building data URIs). */
export function mimeFromUrl(url: string): string {
  const clean = url.split("?")[0]?.split("#")[0]?.toLowerCase() ?? "";
  const ext = clean.slice(clean.lastIndexOf(".") + 1);
  switch (ext) {
    case "jpg":
    case "jpeg":
      return "image/jpeg";
    case "webp":
      return "image/webp";
    case "gif":
      return "image/gif";
    case "mp4":
      return "video/mp4";
    case "webm":
      return "video/webm";
    case "mp3":
      return "audio/mpeg";
    case "wav":
      return "audio/wav";
    case "m4a":
      return "audio/mp4";
    default:
      return "image/png";
  }
}
