/**
 * Chat File Serving Repository
 * Handles serving files from filesystem storage
 */

import fs from "node:fs/promises";
import path from "node:path";

import { S3ServiceException } from "@aws-sdk/client-s3";
import { and, eq, or } from "drizzle-orm";
import { coreEnv } from "next-vibe/core/env";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  createFileResponse,
  createStreamingResponse,
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
  type HandlerResponse,
} from "next-vibe/core/route/response.schema";
import { trackBackgroundWork } from "next-vibe/core/utils/background-work";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import {
  leadLeadLinks,
  leads,
  userLeadLinks,
} from "next-vibe/identity/lead/db";
import { isSignedOutOfAccount } from "next-vibe/identity/lead/sign-out";
import { attachmentTargetTag } from "next-vibe/logger/attachment-target";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import { userAgentFamily } from "next-vibe/logger/request-diagnostics";
import {
  markHttpRefusalReported,
  withRouteFailureSource,
} from "next-vibe/logger/security-event";
import type { EndpointLogger } from "next-vibe/logger/types";
import { readEdgeRequestId } from "next-vibe/realtime/core/proxy-timing";
import { recordRequestReceipt } from "next-vibe/realtime/server/request-receipts";
import { ZodError } from "zod";

import { cortexDownloadUrl } from "../../../../../cortex/_shared/document-download";
import { linkedFilePath } from "../../../../../cortex/_shared/file-links";
import { agentEnv } from "../../../../../env";
import { SKILL_AVATAR_STORAGE_NAMESPACE } from "../../../../../skills/constants";
import { type ChatThread, chatThreads } from "../../../../db";
import { isOtherAccountsPrivateThread } from "../../../../permissions/permissions";
import { requirePublicFolderConsent } from "../../../../permissions/public-access";
import {
  PCM_PLAYBACK_FORMAT,
  PCM_PLAYBACK_PARAM,
} from "../../../../storage/audio-playback-url";
import { mayOpenGuestFile } from "../../../../storage/chat-pass";
import {
  DOWNLOAD_NAME_PARAM,
  fileDisposition,
  requestedDownloadName,
  savedFileName,
} from "../../../../storage/download-name";
import {
  serveStoredFile,
  type StoredFileSource,
} from "../../../../storage/file-response";
import type { FileMetadata } from "../../../../storage/index";
import { bufferStoredFile, getStorageAdapter } from "../../../../storage/index";
import { readInlineThreadImage } from "../../../../storage/inline-image";
import { storedFileMetadataSchema } from "../../../../storage/local-adapter";
import { findOwnedStoredFile } from "../../../../storage/owner-index/index-store";
import { pendingUploadSettled } from "../../../../storage/pending-uploads";
import {
  logChatFilesystemReadFailure,
  logChatStorageReadFailure,
} from "../../../../storage/read-error";
import { verifyChatFileSignature } from "../../../../storage/signed-file-url";
import { hasSignedFileParams } from "../../../../storage/signed-file-url-params";
import {
  isFileQueuedForDeletion,
  wasFileDeleted,
} from "../../../../storage/storage-purge/file-deletion";
import { findDeletedThreadNamespaces } from "../../../../storage/storage-purge/thread-deletion";
import {
  buildStorageFilePath,
  isStorageThreadUuid,
  knownMediaExtension,
  parseStorageFileRef,
} from "../../../../storage/storage-url";
import { THREAD_TOMBSTONES_LIVE_AT } from "../../../../storage/thread-orphan-sweep/constants";
import {
  chatNamesFile,
  findReferencedNamespaces,
  findStoredNamespaceReferences,
} from "../../../../storage/thread-orphan-sweep/references";
import { isThreadNamespaceCandidate } from "../../../../storage/thread-orphan-sweep/selection";
import {
  isSinglePathSegment,
  isStorageFileOwner,
} from "../../../../storage/url-utils";
import { threadReadAccess } from "../../../[threadId]/read-access";
import type { ChatFileResponseOutput } from "./definition";
import type { ChatFileUrlVariablesOutput } from "./definition";
import type { ChatFileT } from "./i18n";

/**
 * A thread-less, account-owned file written after thread deletes started
 * leaving tombstones belongs to a standalone tool run (CLI, MCP, tool page):
 * a chat deleted since then is tombstoned and refused before this check. An
 * older one may belong to a chat deleted before tombstones existed. (A 24 h
 * age window used here let files of chats deleted on 2026-12-04 through for
 * a day: prod report 2026-12-05.)
 */
function isPostTombstoneFile(uploadedAt: Date | string): boolean {
  const uploadedAtMs = new Date(uploadedAt).getTime();
  return (
    !Number.isNaN(uploadedAtMs) &&
    uploadedAtMs >= THREAD_TOMBSTONES_LIVE_AT.getTime()
  );
}

function describeAttachmentRequest(
  request?: Request,
  attachmentThreadId?: string,
): Record<string, string | boolean | null> {
  const requestUrl = request ? URL.parse(request.url) : null;
  const appOrigin = URL.parse(coreEnv.NEXT_PUBLIC_APP_URL)?.origin ?? null;
  const referer = URL.parse(request?.headers.get("referer") ?? "");
  const isSameOriginReferer =
    referer !== null &&
    (referer.origin === requestUrl?.origin ||
      (appOrigin !== null && referer.origin === appOrigin));
  const refererRoute = referer?.pathname.match(
    /^\/(?:[a-z]{2}-(?:[A-Z]{2}|GLOBAL)\/)?(threads|create|media-studio|skill|skills)(?:\/(.*)|$)/,
  );
  const refererPage = refererRoute?.[1];
  const referringChat =
    isSameOriginReferer && refererPage === "threads"
      ? refererRoute?.[2]?.split("/").filter(Boolean)
      : undefined;
  const referringThreadId =
    referringChat && referringChat.length > 1 ? referringChat.at(-1) : null;
  const destination = request?.headers.get("sec-fetch-dest");
  const fetchMode = request?.headers.get("sec-fetch-mode");
  const fetchUser = request?.headers.get("sec-fetch-user");
  const fetchSite = request?.headers.get("sec-fetch-site");
  const prefetch = [
    request?.headers.get("sec-purpose"),
    request?.headers.get("purpose"),
  ].some((value) => /(?:^|[;\s])prefetch(?:$|[;\s])/i.test(value ?? ""));
  return {
    transport: request ? "http" : "in-process",
    requestIntent: prefetch
      ? "prefetch"
      : request?.method === "HEAD"
        ? "head"
        : destination === "document" && fetchUser === "?1"
          ? "user-activated-navigation"
          : destination === "document" && fetchMode === "navigate"
            ? "document-navigation"
            : null,
    refererPage: referer
      ? isSameOriginReferer
        ? (refererPage ?? "other")
        : "external"
      : null,
    refererIsIncognito: referringChat?.[0]
      ? referringChat[0] === "incognito"
      : null,
    refererThreadMatchesAttachment:
      attachmentThreadId &&
      referringThreadId &&
      isThreadNamespaceCandidate(referringThreadId)
        ? referringThreadId.toLowerCase() === attachmentThreadId.toLowerCase()
        : null,
    destination:
      ["audio", "document", "empty", "image", "video"].find(
        (value) => value === destination,
      ) ?? null,
    fetchSite:
      ["same-origin", "same-site", "cross-site", "none"].find(
        (value) => value === fetchSite,
      ) ?? null,
    hasCookieHeader: request?.headers.has("cookie") ?? false,
    hasAuthorizationHeader: request?.headers.has("authorization") ?? false,
    downloadRequested:
      requestUrl?.searchParams.has(DOWNLOAD_NAME_PARAM) ?? false,
    rangeRequested: request?.headers.has("range") ?? false,
  };
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

/**
 * A signed-out caller whose lead does not own the thread asked for a private
 * file it cannot hold: the normal answer to a stale or foreign link.
 */
export function isForeignAnonymousCaller(
  user: { isPublic: boolean; leadId?: string | null },
  threadLeadId: string | null,
): boolean {
  return (
    user.isPublic && (threadLeadId === null || user.leadId !== threadLeadId)
  );
}

/**
 * Direct browser tab / bookmark navigation to a file whose chat thread was
 * deleted and tombstoned, with no active app referer. Returning a localized
 * HTML 404 page gives the user a clean recovery link back to Chat while
 * keeping embedded media loads and in-app broken references at warn.
 */
export function isStaleDeletedAttachmentNavigation(
  denialCode: string,
  request: Request,
): boolean {
  return (
    denialCode === "attachment-thread-deleted" &&
    isUserOpenedAttachmentDocument(request)
  );
}

/**
 * A user-opened tab or bookmark with no app referrer for a missing file gets
 * the same localized page with a way back to Chat, including when both the
 * chat row and object metadata are missing.
 */
export function isMissingAttachmentNavigation(
  denialCode: string,
  request: Request,
): boolean {
  return (
    (denialCode === "attachment-thread-has-no-matching-file" ||
      denialCode === "attachment-no-thread-or-metadata") &&
    isUserOpenedAttachmentDocument(request)
  );
}

export function isExternalMissingAttachmentNavigation(
  denialCode: string,
  request: Request,
): boolean {
  return (
    (denialCode === "attachment-thread-has-no-matching-file" ||
      denialCode === "attachment-content-unavailable") &&
    request.method === "GET" &&
    request.headers.get("sec-fetch-site") === "cross-site" &&
    request.headers.get("sec-fetch-mode") === "navigate" &&
    request.headers.get("sec-fetch-dest") === "document" &&
    request.headers.get("referer") === null &&
    !request.headers.has("range") &&
    !new URL(request.url).searchParams.has(DOWNLOAD_NAME_PARAM)
  );
}

const MEDIA_ELEMENT_DESTINATIONS: ReadonlySet<string> = new Set([
  "image",
  "video",
  "audio",
]);

/**
 * An image or player on one of our pages loading a file of a deleted thread
 * (prod 2026-12-04..30 XBMooYoZ: a page still holding the old thread's
 * file URLs). The thread and its files are gone; the 404 is the answer.
 */
export function isDeletedThreadMediaLoad(
  denialCode: string,
  request: Request,
): boolean {
  return (
    denialCode === "attachment-thread-deleted" &&
    request.method === "GET" &&
    MEDIA_ELEMENT_DESTINATIONS.has(
      request.headers.get("sec-fetch-dest") ?? "",
    ) &&
    request.headers.get("sec-fetch-site") === "same-origin"
  );
}

function isUserOpenedAttachmentDocument(request: Request): boolean {
  if (request.method !== "GET") {
    return false;
  }
  const requestUrl = URL.parse(request.url);
  return (
    request.headers.get("sec-fetch-mode") === "navigate" &&
    request.headers.get("sec-fetch-dest") === "document" &&
    // A tab the person opened (user activation) or a same-origin navigation a
    // script of our own page started without activation (prod 2026-12-15: a
    // .webp opened from a cookie-carrying session, no referrer, no stored
    // record). Both are a person following a link to a vanished file.
    (request.headers.get("sec-fetch-user") === "?1" ||
      request.headers.get("sec-fetch-site") === "same-origin") &&
    request.headers.get("referer") === null &&
    !(requestUrl?.searchParams.has(DOWNLOAD_NAME_PARAM) ?? false) &&
    !request.headers.has("range")
  );
}

/**
 * A signed file link opened as a page after it expired: the person gets a page
 * that says so instead of a JSON error (prod tpWXuW0OebEvVB1r 2026-12-24:
 * phones without our cookies opening a shared or saved link hours later).
 */
export function isExpiredAttachmentLinkNavigation(
  denialCode: string,
  request: Request,
): boolean {
  return (
    denialCode === "attachment-signed-link-expired" &&
    request.method === "GET" &&
    request.headers.get("sec-fetch-mode") === "navigate" &&
    request.headers.get("sec-fetch-dest") === "document" &&
    !new URL(request.url).searchParams.has(DOWNLOAD_NAME_PARAM)
  );
}

export function buildDeletedAttachmentNotFoundResponse(
  locale: CountryLanguage,
  t: ChatFileT,
): Response {
  return attachmentNoticePage(locale, t, 404, {
    title: t("get.errors.notFound.title"),
    description: t("get.errors.notFound.description"),
  });
}

export function buildExpiredAttachmentLinkResponse(
  locale: CountryLanguage,
  t: ChatFileT,
): Response {
  return attachmentNoticePage(locale, t, 403, {
    title: t("get.errors.linkExpired.title"),
    description: t("get.errors.linkExpired.description"),
  });
}

function attachmentNoticePage(
  locale: CountryLanguage,
  t: ChatFileT,
  status: 403 | 404,
  text: { title: string; description: string },
): Response {
  const lang = escapeHtml(locale.split("-")[0] ?? "en");
  const title = escapeHtml(text.title);
  const description = escapeHtml(text.description);
  const backLabel = escapeHtml(t("category"));
  const backHref = `/${escapeHtml(locale)}/threads`;
  const html = `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${title}</title>
  <style>
    :root { color-scheme: light dark; }
    body { margin: 0; min-height: 100vh; display: grid; place-items: center; padding: 24px; font-family: system-ui, -apple-system, sans-serif; background: Canvas; color: CanvasText; }
    main { max-width: 420px; width: 100%; border: 1px solid color-mix(in srgb, CanvasText 15%, transparent); border-radius: 12px; padding: 24px; }
    h1 { margin: 0 0 8px; font-size: 1.125rem; }
    p { margin: 0 0 18px; line-height: 1.5; opacity: 0.8; font-size: 0.9375rem; }
    a { display: inline-block; padding: 10px 16px; border-radius: 8px; text-decoration: none; font-weight: 500; background: CanvasText; color: Canvas; }
  </style>
</head>
<body>
  <main>
    <h1>${title}</h1>
    <p>${description}</p>
    <a href="${backHref}">${backLabel}</a>
  </main>
</body>
</html>`;
  return new Response(html, {
    status,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "private, no-store",
      "Referrer-Policy": "no-referrer",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy":
        "default-src 'none'; style-src 'unsafe-inline'",
    },
  });
}

/** File id: the filename up to its first dot (how metadata is keyed). */
function fileStem(filename: string): string {
  return (filename.split(".")[0] ?? "").toLowerCase();
}

/** Fewest differing characters to a stored id of the same length, or null. */
function nearestStemDistance(
  requested: string,
  stored: readonly string[],
): number | null {
  let nearest: number | null = null;
  for (const candidate of stored) {
    if (candidate.length !== requested.length) {
      continue;
    }
    let distance = 0;
    for (let index = 0; index < candidate.length; index++) {
      if (candidate[index] !== requested[index]) {
        distance++;
      }
    }
    nearest = nearest === null ? distance : Math.min(nearest, distance);
  }
  return nearest;
}

/** Most stored paths a refused in-process caller is shown. */
const OWN_FILE_PATHS_SHOWN = 10;

/** The files the caller owns in a namespace listing, newest first. */
function ownStoredFiles(
  files: readonly FileMetadata[] | null,
  user: JwtPayloadType,
): FileMetadata[] {
  return (files ?? [])
    .filter(
      (file) =>
        (!user.isPublic && file.uploadedBy === user.id) ||
        (!!user.leadId && file.leadId === user.leadId),
    )
    .toSorted(
      (left, right) =>
        new Date(right.uploadedAt).getTime() -
        new Date(left.uploadedAt).getTime(),
    );
}

/** Paths of the files the caller owns in a namespace listing, newest first. */
function ownStoredFilePaths(
  files: readonly FileMetadata[] | null,
  user: JwtPayloadType,
): string[] {
  return ownStoredFiles(files, user)
    .slice(0, OWN_FILE_PATHS_SHOWN)
    .map((file) => buildStorageFilePath(file.threadId, file.filename));
}

export class ChatFileRepository {
  /**
   * How a guest caller's lead relates to the file's lead: "signed-out" when
   * this browser signed out of the file's account, else the lead-to-lead link
   * reason, or "none". Diagnostic only: it never grants access.
   */
  private static async describeGuestFileLeadRelation(
    fileLeadId: string | undefined,
    callerLeadId: string | undefined,
  ): Promise<string | null> {
    if (
      !fileLeadId ||
      !callerLeadId ||
      !isThreadNamespaceCandidate(fileLeadId) ||
      !isThreadNamespaceCandidate(callerLeadId)
    ) {
      return null;
    }
    try {
      if (await isSignedOutOfAccount(callerLeadId, { leadId: fileLeadId })) {
        return "signed-out";
      }
      const [link] = await db
        .select({ reason: leadLeadLinks.linkReason })
        .from(leadLeadLinks)
        .where(
          or(
            and(
              eq(leadLeadLinks.leadId1, callerLeadId),
              eq(leadLeadLinks.leadId2, fileLeadId),
            ),
            and(
              eq(leadLeadLinks.leadId1, fileLeadId),
              eq(leadLeadLinks.leadId2, callerLeadId),
            ),
          ),
        )
        .limit(1);
      return link?.reason ?? "none";
    } catch {
      return "lookup-failed";
    }
  }

  /**
   * How a guest caller's lead relates to an account-owned file (prod
   * h_Kv9XhlWiAEuW3q: guests on /media-studio requesting signed-in images).
   * Diagnostic only: never grants access.
   */
  private static async describeGuestCallerAccountRelation(
    fileUploadedBy: string | undefined,
    callerLeadId: string | undefined,
  ): Promise<string | null> {
    if (
      !fileUploadedBy ||
      !callerLeadId ||
      !isThreadNamespaceCandidate(fileUploadedBy) ||
      !isThreadNamespaceCandidate(callerLeadId)
    ) {
      return null;
    }
    try {
      if (
        await isSignedOutOfAccount(callerLeadId, { userId: fileUploadedBy })
      ) {
        return "signed-out";
      }
      const links = await db
        .select({ userId: userLeadLinks.userId })
        .from(userLeadLinks)
        .where(eq(userLeadLinks.leadId, callerLeadId))
        .limit(5);
      if (links.length > 0) {
        return "linked-to-other";
      }
      const [lead] = await db
        .select({ convertedUserId: leads.convertedUserId })
        .from(leads)
        .where(eq(leads.id, callerLeadId))
        .limit(1);
      if (!lead?.convertedUserId) {
        return "unlinked";
      }
      return lead.convertedUserId === fileUploadedBy
        ? "converted-to-owner"
        : "converted-to-other";
    } catch {
      return "lookup-failed";
    }
  }

  private static async describeFileLeadAccountState(
    fileLeadId: string | undefined,
    callerId: string,
  ): Promise<string | null> {
    if (!fileLeadId || !isThreadNamespaceCandidate(fileLeadId)) {
      return null;
    }
    // This diagnostic never grants access. A converted lead without a
    // matching link can explain why a restored incognito preview was refused.
    try {
      const [lead] = await db
        .select({ convertedUserId: leads.convertedUserId })
        .from(leads)
        .where(eq(leads.id, fileLeadId))
        .limit(1);
      if (!lead) {
        return "missing";
      }
      if (!lead.convertedUserId) {
        return "unconverted";
      }
      return lead.convertedUserId === callerId
        ? "converted-to-caller"
        : "converted-to-other";
    } catch {
      return "lookup-failed";
    }
  }

  /**
   * Read the stored metadata JSON for a file within a thread namespace
   * (filesystem storage only).
   */
  private static async readFileMetadata(
    threadId: string,
    filename: string,
    logger: EndpointLogger,
  ): Promise<FileMetadata | null> {
    const basePath = agentEnv.CHAT_STORAGE_PATH;
    if (
      !basePath ||
      typeof basePath !== "string" ||
      !isSinglePathSegment(threadId) ||
      !isSinglePathSegment(filename)
    ) {
      return null;
    }
    const fileId = filename.split(".")[0];
    if (!fileId || !isSinglePathSegment(fileId)) {
      return null;
    }
    const metadataPath = path.join(
      basePath,
      threadId,
      ".metadata",
      `${fileId}.json`,
    );
    // Security check: ensure the resolved path stays inside basePath (segment-aware)
    const relative = path.relative(basePath, metadataPath);
    if (
      relative === ".." ||
      relative.startsWith(`..${path.sep}`) ||
      path.isAbsolute(relative)
    ) {
      return null;
    }
    try {
      const metadataContent = await fs.readFile(metadataPath, "utf-8");
      return storedFileMetadataSchema.parse(JSON.parse(metadataContent));
    } catch (error) {
      if (error instanceof SyntaxError || error instanceof ZodError) {
        logChatStorageReadFailure(
          "local-parse-attachment-metadata",
          error instanceof SyntaxError ? "INVALID_JSON" : "INVALID_METADATA",
          logger,
        );
      } else {
        logChatFilesystemReadFailure(
          "local-read-attachment-metadata",
          error instanceof Error ? error : undefined,
          logger,
        );
      }
      return null;
    }
  }

  /**
   * Resolve a file's metadata regardless of the active storage backend.
   * Filesystem keeps the fast path-based read; S3/MinIO reads the
   * thread-scoped metadata object directly (never a bucket-wide search: the
   * old unpaginated listing only saw the first 1000 keys, so incognito files
   * in later threads 404'd as "Lead does not have permission"). Keeping this abstraction here is
   * what lets the serving route work when CHAT_STORAGE_TYPE=s3. Undefined
   * signals a logged storage failure, while null allows missing-sidecar fallback.
   */
  private static async resolveFileMetadata(
    threadId: string,
    filename: string,
    logger: EndpointLogger,
    authorizedThread: boolean,
  ): Promise<FileMetadata | null | undefined> {
    if (agentEnv.CHAT_STORAGE_TYPE === "filesystem") {
      return ChatFileRepository.readFileMetadata(threadId, filename, logger);
    }
    const fileId = filename.split(".")[0];
    if (!fileId) {
      return null;
    }
    try {
      return await getStorageAdapter().getFileMetadata(fileId, threadId, {
        strict: true,
      });
    } catch (error) {
      logger.error("Chat file metadata lookup failed", {
        storageType: agentEnv.CHAT_STORAGE_TYPE,
        authorizedThread,
        failure:
          error instanceof S3ServiceException
            ? "service"
            : error instanceof SyntaxError
              ? "invalid-json"
              : error instanceof ZodError
                ? "invalid-metadata"
                : "read",
        refusalDetail: {
          storageHttpStatus:
            error instanceof S3ServiceException
              ? (error.$metadata.httpStatusCode ?? null)
              : null,
          storageServiceCode:
            error instanceof S3ServiceException
              ? /^(?:NoSuchKey|NotFound|AccessDenied|SlowDown|ServiceUnavailable|InternalError|RequestTimeout|InvalidObjectState)$/.test(
                  error.name,
                )
                ? error.name
                : "other"
              : null,
          storageAttempts:
            error instanceof S3ServiceException
              ? (error.$metadata.attempts ?? null)
              : null,
          storageThrottled:
            error instanceof S3ServiceException
              ? (error.$retryable?.throttling ?? null)
              : null,
        },
      });
      return undefined;
    }
  }

  static async getFileSource(
    data: ChatFileUrlVariablesOutput,
    user: JwtPayloadType | undefined,
    logger: EndpointLogger,
    locale: CountryLanguage,
    request?: Request,
    refusalCaller?: string,
  ): Promise<StoredFileSource | null> {
    const lookup = await ChatFileRepository.lookupFileSource(
      data,
      user,
      logger,
      locale,
      request,
      undefined,
      false,
      refusalCaller,
    );
    return lookup.source;
  }

  static async getFileSourceWithReason(
    data: ChatFileUrlVariablesOutput,
    user: JwtPayloadType | undefined,
    logger: EndpointLogger,
    locale: CountryLanguage,
    request?: Request,
    refusalCaller?: string,
  ): Promise<
    | { source: StoredFileSource; byShareLink?: boolean }
    | { source: null; denialCode: string }
  > {
    await pendingUploadSettled(data.filename);
    const lookup = await ChatFileRepository.lookupFileSource(
      data,
      user,
      logger,
      locale,
      request,
      undefined,
      false,
      refusalCaller,
    );
    return lookup.source
      ? { source: lookup.source, byShareLink: lookup.byShareLink }
      : { source: null, denialCode: lookup.denialCode };
  }

  private static async lookupFileSource(
    data: ChatFileUrlVariablesOutput,
    user: JwtPayloadType | undefined,
    logger: EndpointLogger,
    locale: CountryLanguage,
    request?: Request,
    inProcessCaller?: string,
    suppressDenialLog = false,
    // Names the code path in the refusal receipt only. Unlike
    // `inProcessCaller` it never changes how a refusal is classified.
    refusalCaller?: string,
  ): Promise<
    | { source: StoredFileSource; byShareLink?: boolean }
    | {
        source: null;
        denialCode: string;
        refusal?: ErrorResponseType;
        ownFilePaths?: string[];
      }
  > {
    let fileMetadata: FileMetadata | null | undefined = null;
    let authorizedThread = false;
    let byShareLink = false;
    // Check thread access permissions
    try {
      // Get thread — skip the PostgreSQL uuid lookup for non-UUID namespaces
      // (incognito "thread-<uuid>", skill-avatars, etc.) so Postgres never
      // rejects them with 22P02 and the thread-less/incognito path runs cleanly
      // (prod 2026-12-14 qm2gX0pH6L9xcE_3 / OxvTLLZru5F4u7kT).
      const [thread] = isThreadNamespaceCandidate(data.threadId)
        ? await db
            .select()
            .from(chatThreads)
            .where(eq(chatThreads.id, data.threadId))
            .limit(1)
        : [undefined];

      // Check if user has permission to view the thread (and therefore its files)
      // Note: user can be a public user (isPublic=true) or authenticated user
      if (!user) {
        if (!suppressDenialLog) {
          logger.error("User object not provided for file access");
        }
        return { source: null, denialCode: "attachment-no-identity" };
      }

      if (!thread) {
        // A thread deleted on this instance: its files are gone or queued for
        // deletion. Refuse them even while an object remains (purge pending,
        // or a tool that was still running wrote one after the delete).
        const deletedNamespaces = await findDeletedThreadNamespaces(db, [
          data.threadId,
        ]);
        if (deletedNamespaces.size > 0) {
          logger.debug("Chat file refused: its thread was deleted", {
            threadId: data.threadId,
          });
          return { source: null, denialCode: "attachment-thread-deleted" };
        }
        // No server-side thread row: incognito threads and standalone tool
        // runs. Incognito/guest files carry the owning leadId (the same browser
        // keeps access whether logged in or not); a logged-in user's
        // standalone generations carry their user id.
        fileMetadata = await ChatFileRepository.resolveFileMetadata(
          data.threadId,
          data.filename,
          logger,
          false,
        );
        if (fileMetadata === undefined) {
          return {
            source: null,
            denialCode: "attachment-metadata-read-failed",
          };
        }
        if (!fileMetadata) {
          const ownFile = await ChatFileRepository.findOwnFileMeantByLink(
            data,
            user,
            logger,
          );
          if (ownFile === undefined) {
            return {
              source: null,
              denialCode: "attachment-metadata-read-failed",
            };
          }
          if (ownFile) {
            return { source: ownFile };
          }
          if (await wasFileDeleted(db, data)) {
            return { source: null, denialCode: "attachment-thread-deleted" };
          }
          // Not a permission question: nothing exists under this thread id
          // (deleted file, wrong link, probe). Served as 404 like a denial.
          // Same-origin user-activated document navigations are handled by
          // getFileResponse as MISSING_THREAD_ATTACHMENT_NAVIGATED + HTML 404.
          let ownNamespaceFiles: FileMetadata[] | null = null;
          const reportMissingFile = async (): Promise<void> => {
            const canonicalFileUrl = `https://in-process.invalid${buildStorageFilePath(data.threadId, data.filename)}`;
            // Callers like POST .../signed-urls forward their own request, whose
            // URL is not the file path; fall back to the canonical file path so
            // attachmentTargetTag still hashes `{threadId}/{filename}`.
            const targetUrl =
              request && parseStorageFileRef(request.url)
                ? request.url
                : canonicalFileUrl;
            const boundedCaller =
              (inProcessCaller ?? refusalCaller)
                ?.replace(/[^a-z0-9._:/ -]/gi, "")
                .trim()
                .slice(0, 64) || null;
            // Distinguish a stored link to the missing file from another
            // file in the same namespace. The source labels contain no URLs.
            const namespaceReferences = isThreadNamespaceCandidate(
              data.threadId,
            )
              ? await findStoredNamespaceReferences(
                  data.threadId,
                  data.filename,
                ).catch(() => null)
              : undefined;
            const referencedByStoredRecord =
              namespaceReferences?.namespaceReferenced ?? null;
            // Tells a mistyped filename in a real namespace (the caller's own
            // files sit there) from a namespace that holds nothing at all
            // (a mutated or foreign thread id). Prod 4gkKsh5b / eQntbCax:
            // describe_image asked for a .jpg under a thread id with no row,
            // no tombstone and no stored reference.
            const namespaceFiles = await getStorageAdapter()
              // An incomplete listing cannot establish that an incognito
              // file expired or that a caller guessed a filename.
              .listFilesByThread(data.threadId, { strict: true })
              .catch(() => null);
            ownNamespaceFiles = namespaceFiles;
            const namespaceEvidence = namespaceFiles && {
              fileCount: namespaceFiles.length,
              callerOwnsAFile: namespaceFiles.some(
                (file) =>
                  (!user.isPublic && file.uploadedBy === user.id) ||
                  (!!user.leadId && file.leadId === user.leadId),
              ),
              sameExtensionFiles: namespaceFiles.filter(
                (file) =>
                  path.extname(file.filename).toLowerCase() ===
                  path.extname(data.filename).toLowerCase(),
              ).length,
              // Characters between the requested file id and the closest
              // stored one of the same length: a small number is a link with
              // a mangled id, null a name unlike any stored file (prod
              // qb895GIF 2026-12-18: generate_image asked for a .png in a
              // namespace whose one caller-owned file had another id and
              // extension). Metadata is looked up by file id, so an exact id
              // match never reaches this branch.
              nearestFileIdDistance: nearestStemDistance(
                fileStem(data.filename),
                namespaceFiles.map((file) => fileStem(file.filename)),
              ),
              otherExtensions: [
                ...new Set(
                  namespaceFiles
                    .map((file) => knownMediaExtension(file.filename))
                    .filter(
                      (ext) =>
                        ext !== knownMediaExtension(data.filename) &&
                        ext !== null,
                    ),
                ),
              ].slice(0, 5),
            };
            const requestEvidence = describeAttachmentRequest(
              request,
              data.threadId,
            );
            const isExpiredIncognitoImageLoad =
              request !== undefined &&
              data.threadId !== SKILL_AVATAR_STORAGE_NAMESPACE &&
              requestEvidence.fetchSite === "same-origin" &&
              requestEvidence.destination === "image" &&
              requestEvidence.refererPage === "threads" &&
              requestEvidence.refererIsIncognito === true &&
              namespaceFiles !== null &&
              namespaceFiles.length === 0 &&
              referencedByStoredRecord === false;
            const isInProcessUnknownCallerFile =
              request === undefined &&
              inProcessCaller !== undefined &&
              data.threadId !== SKILL_AVATAR_STORAGE_NAMESPACE &&
              namespaceEvidence !== null &&
              referencedByStoredRecord === false;
            // Nobody asks for this file: the history builder tries whether a
            // link in a message's text can get a short name. No record names
            // it, so it stays text and nothing fails (prod nhHelGT7).
            const isUnstoredLinkInHistoryText =
              request === undefined &&
              refusalCaller?.startsWith("chat-history-media:text") === true &&
              namespaceEvidence !== null &&
              referencedByStoredRecord === false;
            if (isUnstoredLinkInHistoryText) {
              logger.info(OperationalOutcome.UNSTORED_FILE_LINK_IN_HISTORY, {
                storage: agentEnv.CHAT_STORAGE_TYPE,
              });
            } else if (isExpiredIncognitoImageLoad) {
              // Incognito threads live only in browser storage and leave no
              // server tombstone when their stored files expire or are purged.
              // A same-origin <img> load from /threads/incognito/ targeting an
              // empty namespace with no DB references is an expired incognito
              // image, not a server error (prod huZS_ggDR3kLCqKv).
              logger.info(
                OperationalOutcome.INCOGNITO_EXPIRED_IMAGE_LOAD_REFUSED,
                {
                  storageType: agentEnv.CHAT_STORAGE_TYPE,
                  isPublic: user.isPublic,
                  fileExtension: knownMediaExtension(data.filename),
                },
              );
            } else if (isInProcessUnknownCallerFile) {
              // An in-process tool (e.g. describe_image) asked for a filename
              // not stored in a healthy, unreferenced namespace where the
              // caller's own files are intact. We return ownFilePaths below so
              // the model can pick a real stored path (prod GNdc_euPJnoTvVat).
              logger.info(
                OperationalOutcome.IN_PROCESS_UNKNOWN_CHAT_FILE_REFUSED,
                {
                  storageType: agentEnv.CHAT_STORAGE_TYPE,
                  isPublic: user.isPublic,
                  namespaceListing: namespaceEvidence,
                  namespaceIsCallerLead:
                    !!user.leadId &&
                    data.threadId.toLowerCase() === user.leadId.toLowerCase(),
                  refusalDetail: {
                    ...requestEvidence,
                    attachmentTargetTag: await attachmentTargetTag(
                      targetUrl,
                      targetUrl,
                    ),
                    threadIdIsUuid: isThreadNamespaceCandidate(data.threadId),
                    namespaceReferenceLookup:
                      namespaceReferences === undefined
                        ? "not-applicable"
                        : namespaceReferences === null
                          ? "failed"
                          : "completed",
                    inProcessCaller: boundedCaller,
                    fileExtension: knownMediaExtension(data.filename),
                  },
                },
              );
            } else {
              logger.error(
                "Chat file not found: no thread row and no file metadata",
                {
                  storageType: agentEnv.CHAT_STORAGE_TYPE,
                  isPublic: user.isPublic,
                  isSkillAvatarNamespace:
                    data.threadId === SKILL_AVATAR_STORAGE_NAMESPACE,
                  referencedByStoredRecord,
                  namespaceListing: namespaceEvidence ?? "failed",
                  namespaceIsCallerLead:
                    !!user.leadId &&
                    data.threadId.toLowerCase() === user.leadId.toLowerCase(),
                  refusalDetail: {
                    ...requestEvidence,
                    exactFileReferenceSources:
                      namespaceReferences?.exactFileSources ?? null,
                    attachmentTargetTag: await attachmentTargetTag(
                      targetUrl,
                      targetUrl,
                    ),
                    threadIdIsUuid: isThreadNamespaceCandidate(data.threadId),
                    namespaceReferenceLookup:
                      namespaceReferences === undefined
                        ? "not-applicable"
                        : namespaceReferences === null
                          ? "failed"
                          : "completed",
                    // Without the family a request with no fetch metadata
                    // cannot be told from a script (prod huZS_ggDR3kLCqKv).
                    ...(request
                      ? {
                          userAgentFamily: userAgentFamily(
                            request.headers.get("user-agent"),
                          ),
                        }
                      : { inProcessCaller: boundedCaller }),
                    fileExtension: knownMediaExtension(data.filename),
                  },
                },
              );
            }
          };
          if (
            !suppressDenialLog &&
            (!request ||
              !isMissingAttachmentNavigation(
                "attachment-no-thread-or-metadata",
                request,
              ))
          ) {
            if (inProcessCaller !== undefined) {
              // This caller is answered with the files the listing finds.
              await reportMissingFile();
            } else {
              // Who else names the file is searched in every saved note and
              // result (0.7 s on prod): the row needs it, the person waiting
              // for a page or an answer does not.
              trackBackgroundWork(
                reportMissingFile().catch((error: Error) => {
                  logger.error("Missing chat file could not be explained", {
                    error: parseError(error).message,
                  });
                }),
              );
            }
          }
          // An in-process tool (the AI) gets the exact paths of the files the
          // caller owns in this namespace, newest first, so its next call
          // names a stored file instead of another guessed id (prod
          // nQggUZqhZt5Gu3kb 2026-12-18: crop_image named an id never stored
          // in the caller's own thread).
          return {
            source: null,
            denialCode: "attachment-no-thread-or-metadata",
            ...(inProcessCaller !== undefined && {
              ownFilePaths: ownStoredFilePaths(ownNamespaceFiles, user),
            }),
          };
        }
        // Imported character avatars are public-read (copies of images the
        // source platform shows publicly; public skills show them to everyone).
        const isSkillAvatarNamespace =
          data.threadId === SKILL_AVATAR_STORAGE_NAMESPACE;
        const isPublicSkillAvatar =
          isSkillAvatarNamespace &&
          fileMetadata.mimeType.startsWith("image/") &&
          !fileMetadata.mimeType.includes("svg");
        const directOwner =
          isPublicSkillAvatar || isStorageFileOwner(fileMetadata, user);
        // Whoever holds an incognito chat opens its files, also under a guest
        // id newer than the upload (storage/chat-pass).
        if (
          !directOwner &&
          !(await mayOpenGuestFile(
            { threadId: data.threadId, leadId: fileMetadata.leadId },
            user,
          ))
        ) {
          const linkedLeadMatchesFile =
            user.isPublic || !fileMetadata.leadId ? null : false;
          if (suppressDenialLog) {
            return { source: null, denialCode: "attachment-owner-mismatch" };
          }
          const requestEvidence = describeAttachmentRequest(
            request,
            data.threadId,
          );
          // A restored incognito preview can refer to an attachment from a
          // different thread, and some image requests omit both navigation
          // headers. Record the lead state for those signed-in denials too.
          // An in-process tool call (no request, so no referer to read) has
          // no other way to learn it: run it there whenever the lead itself
          // could explain the mismatch (prod rZxwaJfM4Zg27Wg1-adjacent report
          // 2027-01-02: a shared browser's open tab sent RunCode a file of
          // the account it held before somebody signed into another one).
          const fileLeadAccountState =
            !user.isPublic &&
            linkedLeadMatchesFile === false &&
            (requestEvidence.refererIsIncognito === true ||
              request === undefined ||
              (requestEvidence.refererPage === null &&
                requestEvidence.fetchSite === null))
              ? await ChatFileRepository.describeFileLeadAccountState(
                  fileMetadata.leadId,
                  user.id,
                )
              : null;
          // A browser tab open to an incognito chat kept its old React state
          // after the cookie jar signed into a different account elsewhere in
          // the same browser: the tab's next tool call still names the file
          // of the account the chat was continued under, with no request to
          // read a referer from. Correctly refused; not the tool's fault.
          if (
            request === undefined &&
            inProcessCaller !== undefined &&
            fileLeadAccountState === "converted-to-other"
          ) {
            logger.info(OperationalOutcome.ACCOUNT_SWITCHED_CHAT_FILE_REFUSED, {
              storage: agentEnv.CHAT_STORAGE_TYPE,
            });
            return { source: null, denialCode: "attachment-owner-mismatch" };
          }
          // Guest denials: which tool asked in-process and how the two leads
          // relate (prod kTfbC3Xuyu28M6Q6 2026-12-18: an in-process guest
          // read of another lead's image, with neither recorded).
          const guestFileLeadRelation = user.isPublic
            ? await ChatFileRepository.describeGuestFileLeadRelation(
                fileMetadata.leadId,
                user.leadId,
              )
            : null;
          const guestCallerAccountRelation =
            user.isPublic && !fileMetadata.leadId && fileMetadata.uploadedBy
              ? await ChatFileRepository.describeGuestCallerAccountRelation(
                  fileMetadata.uploadedBy,
                  user.leadId,
                )
              : null;
          // Signing out closes the account's files in this browser. A tab
          // that still showed one asks for it (prod zXmYOrh3uwB3sn3K
          // 2026-12-30: 16 s after the sign-out; N4BrfHEV: Studio pictures
          // asked for while the sign-out was still answering).
          if (
            guestFileLeadRelation === "signed-out" ||
            guestCallerAccountRelation === "signed-out"
          ) {
            logger.info(OperationalOutcome.SIGNED_OUT_ACCOUNT_FILE_REFUSED, {
              storage: agentEnv.CHAT_STORAGE_TYPE,
            });
            return { source: null, denialCode: "attachment-signed-out" };
          }
          // A "Run again" link of the Studio names the picture of the account
          // that made it. Opened without that account, the page asks whether
          // it may use the picture and says that it may not.
          if (
            guestCallerAccountRelation === "unlinked" &&
            requestEvidence.fetchSite === "same-origin" &&
            requestEvidence.refererPage === "media-studio"
          ) {
            logger.info(
              OperationalOutcome.STUDIO_REFERENCE_OF_ACCOUNT_REFUSED,
              { storage: agentEnv.CHAT_STORAGE_TYPE },
            );
            return { source: null, denialCode: "attachment-studio-reference" };
          }
          // Browsers send "none" without a referrer only for an address a
          // person or another app opened: not our page asking for a file of
          // its visitor (prod zXmYOrh3uwB3sn3K 2027-01-01).
          if (
            guestFileLeadRelation === "none" &&
            requestEvidence.fetchSite === "none" &&
            requestEvidence.destination === "document" &&
            requestEvidence.refererPage === null
          ) {
            logger.info(OperationalOutcome.FOREIGN_FILE_ADDRESS_OPENED, {
              storage: agentEnv.CHAT_STORAGE_TYPE,
            });
            return { source: null, denialCode: "attachment-owner-mismatch" };
          }
          // Nobody asks for this file: the history builder only tries whether
          // a link in a message's text can get a short name. Refused, it stays
          // text, and asking for it again each turn fails nothing (prod
          // lRXBkP4N, 55 rows since 2026-12-14).
          if (refusalCaller === "chat-history-media:text:other-chat") {
            logger.info(OperationalOutcome.FOREIGN_FILE_LINK_IN_HISTORY, {
              storage: agentEnv.CHAT_STORAGE_TYPE,
            });
            return { source: null, denialCode: "attachment-owner-mismatch" };
          }
          logger.error("Chat file owner mismatch without a server thread", {
            isPublic: user.isPublic,
            hasFileLeadId: !!fileMetadata.leadId,
            hasFileUploadedBy: !!fileMetadata.uploadedBy,
            hasCallerLeadId: Boolean(user.leadId),
            ownershipRule: user.isPublic ? "lead-only" : "account-or-lead",
            isSkillAvatarNamespace,
            fileMimeType: fileMetadata.mimeType,
            storageType: agentEnv.CHAT_STORAGE_TYPE,
            refusalDetail: {
              ...requestEvidence,
              attachmentTargetTag: request
                ? await attachmentTargetTag(
                    parseStorageFileRef(request.url)
                      ? request.url
                      : `https://in-process.invalid${buildStorageFilePath(data.threadId, data.filename)}`,
                    parseStorageFileRef(request.url)
                      ? request.url
                      : `https://in-process.invalid${buildStorageFilePath(data.threadId, data.filename)}`,
                  )
                : null,
              leadMatchesFile: fileMetadata.leadId
                ? user.leadId === fileMetadata.leadId
                : null,
              linkedLeadMatchesFile,
              ...(fileLeadAccountState ? { fileLeadAccountState } : {}),
              ...(guestFileLeadRelation ? { guestFileLeadRelation } : {}),
              ...(guestCallerAccountRelation
                ? { guestCallerAccountRelation }
                : {}),
              ...(request
                ? {}
                : {
                    inProcessCaller:
                      (inProcessCaller ?? refusalCaller)
                        ?.replace(/[^a-z0-9._:/ -]/gi, "")
                        .trim()
                        .slice(0, 64) || null,
                  }),
              accountMatchesFile:
                user.isPublic || !fileMetadata.uploadedBy
                  ? null
                  : user.id === fileMetadata.uploadedBy,
            },
          });
          return { source: null, denialCode: "attachment-owner-mismatch" };
        }
        // Account-owned files under a thread id without a thread row: a
        // standalone tool run, or a chat deleted before deletes tombstoned
        // their namespace (2026-12-04). Serve what a Studio generation or a
        // /v1 job still points to (the orphan sweep keeps those too) and
        // standalone results written after tombstones went live; refuse the
        // rest (prod report 2026-12-05).
        if (
          !isSkillAvatarNamespace &&
          !fileMetadata.leadId &&
          isThreadNamespaceCandidate(data.threadId) &&
          !isPostTombstoneFile(fileMetadata.uploadedAt)
        ) {
          const referenced = await findReferencedNamespaces([data.threadId]);
          if (!referenced.has(data.threadId.toLowerCase())) {
            logger.debug(
              "Chat file refused: account file of a thread that no longer exists",
              { threadId: data.threadId },
            );
            return {
              source: null,
              denialCode: "attachment-thread-gone-unreferenced",
            };
          }
        }
      } else {
        const access = await ChatFileRepository.readerAccess(
          thread,
          data.filename,
          user,
          logger,
          locale,
        );
        if (access.refusal) {
          return {
            source: null,
            denialCode: "attachment-public-consent",
            refusal: access.refusal,
          };
        }

        if (!access.allowed) {
          if (suppressDenialLog) {
            return {
              source: null,
              denialCode: "attachment-thread-access-denied",
            };
          }
          const accessDeniedMeta = {
            userId: user.id || "public",
            isPublic: user.isPublic,
            threadId: data.threadId,
            threadUserId: thread.userId,
            threadRootFolderId: thread.rootFolderId,
            filename: data.filename,
            refusalDetail: {
              ...describeAttachmentRequest(request, data.threadId),
              moderationStatus: thread.moderationStatus,
              hasParentFolder: thread.folderId !== null,
              leadMatchesThread:
                thread.leadId === null ? null : user.leadId === thread.leadId,
            },
          };
          if (isOtherAccountsPrivateThread(user, thread)) {
            // Same policy as thread/message reads (permissions.ts): an
            // account's private thread read without its owner's session
            // (different account + different lead, or signed-out guest) is an
            // expected policy refusal, not a server error (prod F8y0hn2vxmg4oUTh).
            logger.info(
              OperationalOutcome.PRIVATE_THREAD_OTHER_ACCOUNT_REFUSED,
              {
                operation: "read-file",
                ...accessDeniedMeta,
              },
            );
          } else {
            // A signed-out caller whose lead does not own the thread asked for a
            // private file it cannot hold: the normal answer to a stale or foreign
            // link (prod bWeeovlaMGO8z1HE: thread of a deleted account). Signed-in
            // callers on the creator's own lead, moderation-hidden threads, and
            // folder-permission denials stay errors.
            const logAccessDenied = isForeignAnonymousCaller(
              user,
              thread.leadId,
            )
              ? logger.info.bind(logger)
              : logger.error.bind(logger);
            logAccessDenied(
              "User does not have permission to access file",
              accessDeniedMeta,
            );
          }
          return {
            source: null,
            denialCode: "attachment-thread-access-denied",
          };
        }
        authorizedThread = true;
        byShareLink = access.byLink === true;
      }

      logger.debug("File access granted", {
        userId: user.id || "public",
        threadId: data.threadId,
        filename: data.filename,
      });
    } catch (error) {
      logger.error("Error checking thread permissions", {
        error: error instanceof Error ? error.message : String(error),
        threadId: data.threadId,
      });
      return { source: null, denialCode: "attachment-thread-check-failed" };
    }

    const lookup = await ChatFileRepository.sourceAfterAccess(
      data,
      fileMetadata,
      authorizedThread,
      logger,
    );
    if (
      !lookup.source &&
      lookup.denialCode === "attachment-thread-has-no-matching-file"
    ) {
      const ownFile = await ChatFileRepository.findOwnFileMeantByLink(
        data,
        user,
        logger,
      );
      if (ownFile === undefined) {
        return { source: null, denialCode: "attachment-metadata-read-failed" };
      }
      if (ownFile) {
        return { source: ownFile };
      }
    }
    return lookup.source && byShareLink ? { ...lookup, byShareLink } : lookup;
  }

  /**
   * Whether `user` may open the files of a chat. A helper's chat belongs to the
   * chat that started it: whoever reads the answer there opens its files too.
   */
  private static async readerAccess(
    thread: ChatThread,
    filename: string,
    user: JwtPayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<{
    allowed: boolean;
    byLink?: boolean;
    refusal?: ErrorResponseType;
  }> {
    const publicAccess = await requirePublicFolderConsent(
      thread.rootFolderId,
      user,
      logger,
      locale,
      thread.userId,
    );
    if (!publicAccess.success) {
      return { allowed: false, refusal: publicAccess };
    }
    const access = await threadReadAccess(thread, user, logger, locale);
    if (access) {
      return { allowed: true, byLink: access === "link" };
    }
    if (
      thread.rootFolderId !== DefaultFolderId.BACKGROUND ||
      !thread.parentThreadId
    ) {
      return { allowed: false };
    }
    const [starter] = await db
      .select()
      .from(chatThreads)
      .where(eq(chatThreads.id, thread.parentThreadId))
      .limit(1);
    if (!starter) {
      return { allowed: false };
    }
    const atStarter = await ChatFileRepository.readerAccess(
      starter,
      filename,
      user,
      logger,
      locale,
    );
    // A share link shows one chat: of a helper's files only those it names.
    return atStarter.byLink &&
      !(await chatNamesFile(
        starter.id,
        buildStorageFilePath(thread.id, filename),
      ))
      ? { allowed: false }
      : atStarter;
  }

  /**
   * The caller's own file that a link names otherwise than it is stored.
   * Models write a link with the name a file was saved under, before they have
   * read its address (prod FmNYDfKwbsv3JtKE 2027-01-02: run_code's PDF was
   * linked by its name in the same step that made it). They also join the file
   * name of one stored file with the thread id of another (prod
   * DijfGa0IbWgI1xun 2026-12-24), or put the short name they read for a file
   * into a link. Only a file the caller owns is served, never one of another
   * person.
   */
  private static async findOwnFileMeantByLink(
    data: ChatFileUrlVariablesOutput,
    user: JwtPayloadType,
    logger: EndpointLogger,
  ): Promise<StoredFileSource | null | undefined> {
    try {
      // The index across chats knows stored names only, and no local files.
      const owned =
        (await ChatFileRepository.findOwnFileSavedAs(data, user)) ??
        (agentEnv.CHAT_STORAGE_TYPE === "filesystem"
          ? null
          : await findOwnedStoredFile(data.filename, {
              userId: user.isPublic ? null : user.id,
              leadId: user.leadId ?? null,
            }));
      if (
        !owned ||
        (owned.threadId === data.threadId && owned.filename === data.filename)
      ) {
        return null;
      }
      const deleted = await findDeletedThreadNamespaces(db, [owned.threadId]);
      if (deleted.size > 0) {
        return null;
      }
      const metadata = await ChatFileRepository.resolveFileMetadata(
        owned.threadId,
        owned.filename,
        logger,
        false,
      );
      if (metadata === undefined) {
        return undefined;
      }
      if (
        !metadata ||
        !isStorageFileOwner(metadata, user) ||
        (await isFileQueuedForDeletion(db, owned))
      ) {
        return null;
      }
      return {
        threadId: owned.threadId,
        filename: metadata.filename,
        contentType: metadata.mimeType || "application/octet-stream",
        originalFilename: metadata.originalFilename,
      };
    } catch (error) {
      logger.error("Own chat file lookup failed", parseError(error));
      return undefined;
    }
  }

  /**
   * The newest file of this chat that the caller owns and that was saved under
   * the requested name. A storage id is never such a name.
   */
  private static async findOwnFileSavedAs(
    data: ChatFileUrlVariablesOutput,
    user: JwtPayloadType,
  ): Promise<FileMetadata | null> {
    if (
      !isThreadNamespaceCandidate(data.threadId) ||
      isStorageThreadUuid(fileStem(data.filename))
    ) {
      return null;
    }
    // Not strict: another file's unreadable metadata must not fail this answer.
    const files = await getStorageAdapter().listFilesByThread(data.threadId);
    const name = data.filename.toLowerCase();
    return (
      ownStoredFiles(files, user).find(
        (file) =>
          savedFileName(file.originalFilename, file.filename)?.toLowerCase() ===
          name,
      ) ?? null
    );
  }

  /**
   * The download of the caller's own Cortex file whose id a link names as if it
   * were a chat file. Models build such a link from the `cortex:<id>` a read
   * returns (prod DijfGa0IbWgI1xun 2027-01-01: one sketch, clicked again and
   * again). The extension has to be the file's own.
   */
  private static async ownCortexDownload(
    filename: string,
    userId: string,
    locale: CountryLanguage,
    logger: EndpointLogger,
  ): Promise<string | null> {
    const [id, ...rest] = filename.split(".");
    const extension = rest.join(".").toLowerCase();
    try {
      const filePath = await linkedFilePath(userId, `cortex:${id}`);
      return extension &&
        filePath.startsWith("/") &&
        filePath.toLowerCase().endsWith(`.${extension}`)
        ? cortexDownloadUrl("", locale, filePath)
        : null;
    } catch (error) {
      logger.error("Own Cortex file lookup failed", parseError(error));
      return null;
    }
  }

  /**
   * The stored file for a caller whose access is settled: resolve its
   * metadata (unless the access check already read it) and name the bytes to
   * serve. `authorizedThread` lets thread-scoped fallbacks (inline images,
   * sidecar-less files) answer.
   */
  private static async sourceAfterAccess(
    data: ChatFileUrlVariablesOutput,
    knownMetadata: FileMetadata | null | undefined,
    authorizedThread: boolean,
    logger: EndpointLogger,
  ): Promise<
    { source: StoredFileSource } | { source: null; denialCode: string }
  > {
    // Deleted, only its bytes still wait for the purge: answers like a file of
    // a deleted chat, also to a signed link issued before.
    if (await isFileQueuedForDeletion(db, data)) {
      return { source: null, denialCode: "attachment-thread-deleted" };
    }
    const fileMetadata =
      knownMetadata ??
      (await ChatFileRepository.resolveFileMetadata(
        data.threadId,
        data.filename,
        logger,
        authorizedThread,
      ));
    if (!fileMetadata && authorizedThread) {
      const inline = await readInlineThreadImage(data.threadId, data.filename);
      if (inline) {
        return { source: inline };
      }
    }
    if (agentEnv.CHAT_STORAGE_TYPE === "filesystem") {
      // Older files may not have a metadata sidecar. Check for their bytes
      // before returning a source, so signing cannot issue a dead file link.
      const legacyFile = fileMetadata
        ? null
        : await getStorageAdapter().getFileStat(data.threadId, data.filename);
      if (fileMetadata || legacyFile) {
        return {
          source: {
            threadId: data.threadId,
            filename: data.filename,
            contentType: fileMetadata?.mimeType ?? "application/octet-stream",
            originalFilename: fileMetadata?.originalFilename,
          },
        };
      }
    }
    if (fileMetadata === undefined) {
      return { source: null, denialCode: "attachment-metadata-read-failed" };
    }
    if (!fileMetadata) {
      return {
        source: null,
        denialCode: (await wasFileDeleted(db, data))
          ? "attachment-thread-deleted"
          : "attachment-thread-has-no-matching-file",
      };
    }
    return {
      source: {
        threadId: data.threadId,
        filename: fileMetadata.filename,
        contentType: fileMetadata.mimeType || "application/octet-stream",
        originalFilename: fileMetadata.originalFilename,
      },
    };
  }

  /**
   * A signed link (threads/files/signed-urls) opens exactly the file it was
   * issued for, without cookies, until it expires. The viewer passed the
   * normal access check when the link was made. Expired, foreign or altered
   * links answer 403; the evidence names why, never the signature.
   */
  private static async lookupSignedFileSource(
    data: ChatFileUrlVariablesOutput,
    query: URLSearchParams,
    requestUrl: string,
    logger: EndpointLogger,
    t: ChatFileT,
  ): Promise<
    | { source: StoredFileSource }
    | { source: null; denialCode: string; refusal?: ErrorResponseType }
  > {
    const check = verifyChatFileSignature(data.threadId, data.filename, query);
    if (!check.ok) {
      const denialCode = `attachment-signed-link-${check.reason}`;
      const refusal = withRouteFailureSource(
        fail({
          message: t("get.errors.forbidden.title"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        }),
        "handler-result",
        denialCode,
        {
          signedLinkFailure: check.reason,
          signedLinkOffsetSeconds: check.offsetSeconds,
          attachmentTargetTag: await attachmentTargetTag(
            buildStorageFilePath(data.threadId, data.filename),
            requestUrl,
          ),
        },
      );
      return { source: null, denialCode, refusal };
    }
    return ChatFileRepository.sourceAfterAccess(data, null, true, logger);
  }

  static async getFile(
    data: ChatFileUrlVariablesOutput,
    user: JwtPayloadType | undefined,
    logger: EndpointLogger,
    locale: CountryLanguage,
    inProcessCaller?: string,
  ): Promise<{
    buffer: Buffer;
    contentType: string;
    failure?: string;
    refusal?: ErrorResponseType;
    /** The caller's own stored files in that namespace (missing-file refusals). */
    ownFilePaths?: string[];
  }> {
    await pendingUploadSettled(data.filename);
    const lookup = await ChatFileRepository.lookupFileSource(
      data,
      user,
      logger,
      locale,
      undefined,
      inProcessCaller,
    );
    const { source } = lookup;
    if (source === null) {
      // A file id that was never stored in a chat the caller may read: hand
      // an in-process tool (the AI) the caller's real files there. Prod
      // 2026-12-19 to 12-26: models invented file ids in 28 calls, and every
      // answer only said "not found", so they guessed again.
      const ownFilePaths =
        lookup.ownFilePaths ??
        (inProcessCaller !== undefined &&
        user &&
        lookup.denialCode === "attachment-thread-has-no-matching-file"
          ? await ChatFileRepository.ownFilePathsIn(data.threadId, user, logger)
          : undefined);
      return {
        buffer: Buffer.alloc(0),
        contentType: "text/plain",
        failure: lookup.denialCode,
        refusal: lookup.refusal,
        ...(ownFilePaths !== undefined && { ownFilePaths }),
      };
    }
    let failure = "attachment-content-missing";
    try {
      if (source?.inlineBytes) {
        return {
          buffer: Buffer.from(source.inlineBytes),
          contentType: source.contentType,
        };
      }
      const file = await getStorageAdapter().readFileContent(
        source.threadId,
        source.filename,
      );
      if (file) {
        const buffer = await bufferStoredFile(file, logger);
        if (buffer) {
          return { buffer, contentType: source.contentType };
        }
        failure = "attachment-content-read-failed";
      }
      // The file is listed but its bytes are gone: same answer.
      if (inProcessCaller !== undefined && user) {
        return {
          buffer: Buffer.alloc(0),
          contentType: "text/plain",
          failure,
          ownFilePaths: await ChatFileRepository.ownFilePathsIn(
            source.threadId,
            user,
            logger,
          ),
        };
      }
    } catch (error) {
      failure = "attachment-content-read-failed";
      logger.error("File not found", {
        operation: "read-content",
        storageType: agentEnv.CHAT_STORAGE_TYPE,
        errorType: error instanceof Error ? error.name : null,
        errorMessage: error instanceof Error ? error.message : String(error),
        threadId: data.threadId,
        filename: data.filename,
      });
    }
    return { buffer: Buffer.alloc(0), contentType: "text/plain", failure };
  }

  /**
   * The caller's own files stored under one chat with name and type, newest
   * first: what a tool call that left out or misnamed a file can mean.
   */
  static async ownFilesIn(
    threadId: string,
    user: JwtPayloadType,
    logger: EndpointLogger,
  ): Promise<{ path: string; name: string; mimeType: string }[]> {
    try {
      return ownStoredFiles(
        await getStorageAdapter().listFilesByThread(threadId),
        user,
      ).map((file) => ({
        path: buildStorageFilePath(file.threadId, file.filename),
        name: file.originalFilename,
        mimeType: file.mimeType,
      }));
    } catch (error) {
      logger.error("Own chat files could not be listed", parseError(error));
      return [];
    }
  }

  /** Paths of the caller's own files stored under one chat, newest first. */
  private static async ownFilePathsIn(
    threadId: string,
    user: JwtPayloadType,
    logger: EndpointLogger,
  ): Promise<string[]> {
    try {
      return ownStoredFilePaths(
        await getStorageAdapter().listFilesByThread(threadId),
        user,
      );
    } catch (error) {
      logger.error("Own chat files could not be listed", parseError(error));
      return [];
    }
  }

  /** The link carries a valid signature, so it needs no account. */
  static isSignedLink(url: string): boolean {
    const { pathname, searchParams } = new URL(url);
    const file = parseStorageFileRef(pathname);
    return (
      file !== null &&
      verifyChatFileSignature(file.threadId, file.filename, searchParams).ok
    );
  }

  static async getFileResponse(
    urlPathParams: ChatFileUrlVariablesOutput,
    user: JwtPayloadType | undefined,
    logger: EndpointLogger,
    t: ChatFileT,
    locale: CountryLanguage,
    request?: Request,
  ): Promise<HandlerResponse<ChatFileResponseOutput>> {
    const headers = {
      "Cache-Control": "private, no-cache",
      "X-Robots-Tag": "noindex",
    };
    const notFound = (): ErrorResponseType =>
      fail({
        message: t("get.errors.notFound.title"),
        errorType: ErrorResponseTypes.NOT_FOUND,
      });
    if (request) {
      const requestStartedAt = Date.now();
      const recordMediaRefusal = (denialCode: string): void => {
        const destination = request.headers.get("sec-fetch-dest");
        if (destination !== "image" && destination !== "video") {
          return;
        }
        const id = readEdgeRequestId(
          request.headers.get("x-vibe-edge-request-id") ?? undefined,
        );
        if (id) {
          void recordRequestReceipt(
            id,
            {
              outcome: "attachment-lookup-refused",
              attachmentLookupDenial: denialCode,
              receivedBytes: null,
              contentLength: null,
              elapsedMs: Date.now() - requestStartedAt,
              at: Date.now(),
            },
            undefined,
            "attachment-lookup",
          );
        }
      };
      const requestQuery = new URL(request.url).searchParams;
      let lookup:
        | { source: StoredFileSource }
        | { source: null; denialCode: string; refusal?: ErrorResponseType };
      if (hasSignedFileParams(requestQuery)) {
        lookup = await ChatFileRepository.lookupSignedFileSource(
          urlPathParams,
          requestQuery,
          request.url,
          logger,
          t,
        );
        // Signed links let cookieless fetchers read a file for 6 h; cookie
        // access still stands (signed-file-url.ts). When a genuinely signed
        // link has only expired (prod tpWXuW0OebEvVB1r: a signed-in Safari
        // mobile user reloading an opened image tab an hour after expiry),
        // fall back to the caller's session/lead identity before answering 403.
        if (
          lookup.source === null &&
          lookup.denialCode === "attachment-signed-link-expired" &&
          user !== undefined
        ) {
          const identityLookup = await ChatFileRepository.lookupFileSource(
            urlPathParams,
            user,
            logger,
            locale,
            request,
            undefined,
            true,
          );
          if (identityLookup.source !== null) {
            lookup = identityLookup;
          }
        }
      } else {
        lookup = await ChatFileRepository.lookupFileSource(
          urlPathParams,
          user,
          logger,
          locale,
          request,
        );
      }
      if (lookup.source === null) {
        if (
          lookup.denialCode === "attachment-thread-has-no-matching-file" &&
          user &&
          !user.isPublic
        ) {
          const location = await ChatFileRepository.ownCortexDownload(
            urlPathParams.filename,
            user.id,
            locale,
            logger,
          );
          if (location) {
            return createStreamingResponse(
              new Response(null, {
                status: 302,
                headers: {
                  Location: location,
                  "Cache-Control": "private, no-store",
                },
              }),
            );
          }
        }
        recordMediaRefusal(lookup.denialCode);
        if (isExpiredAttachmentLinkNavigation(lookup.denialCode, request)) {
          logger.info(OperationalOutcome.EXPIRED_ATTACHMENT_LINK_OPENED, {
            storage: agentEnv.CHAT_STORAGE_TYPE,
          });
          return createStreamingResponse(
            buildExpiredAttachmentLinkResponse(locale, t),
          );
        }
        if (lookup.refusal) {
          return lookup.refusal;
        }
        if (isExternalMissingAttachmentNavigation(lookup.denialCode, request)) {
          logger.warn("External attachment link opened a missing file", {
            storage: agentEnv.CHAT_STORAGE_TYPE,
            attachmentTargetTag: await attachmentTargetTag(
              request.url,
              request.url,
            ),
          });
          return createStreamingResponse(
            buildDeletedAttachmentNotFoundResponse(locale, t),
          );
        }
        const missingNavigation = isMissingAttachmentNavigation(
          lookup.denialCode,
          request,
        );
        if (
          missingNavigation ||
          isStaleDeletedAttachmentNavigation(lookup.denialCode, request)
        ) {
          logger.info(
            missingNavigation
              ? OperationalOutcome.MISSING_THREAD_ATTACHMENT_NAVIGATED
              : OperationalOutcome.DELETED_THREAD_ATTACHMENT_NAVIGATED,
            { storage: agentEnv.CHAT_STORAGE_TYPE },
          );
          return createStreamingResponse(
            buildDeletedAttachmentNotFoundResponse(locale, t),
          );
        }
        if (isDeletedThreadMediaLoad(lookup.denialCode, request)) {
          logger.info(OperationalOutcome.DELETED_THREAD_MEDIA_LOAD_REFUSED, {
            storage: agentEnv.CHAT_STORAGE_TYPE,
          });
          const refusal = notFound();
          markHttpRefusalReported(refusal);
          return refusal;
        }
        const refusal = withRouteFailureSource(
          notFound(),
          "handler-result",
          lookup.denialCode,
          {
            ...describeAttachmentRequest(request),
            attachmentTargetTag: await attachmentTargetTag(
              request.url,
              request.url,
            ),
            storage: agentEnv.CHAT_STORAGE_TYPE,
          },
        );
        // These denial paths already logged their primary logger.error row
        // with full attachment evidence on the same requestId: avoid emitting
        // a second generic HTTP 404 warning row for the same request.
        if (
          lookup.denialCode === "attachment-no-thread-or-metadata" ||
          lookup.denialCode === "attachment-owner-mismatch" ||
          lookup.denialCode === "attachment-signed-out" ||
          lookup.denialCode === "attachment-thread-access-denied" ||
          lookup.denialCode === "attachment-no-identity" ||
          lookup.denialCode === "attachment-metadata-read-failed"
        ) {
          markHttpRefusalReported(refusal);
        }
        return refusal;
      }
      const source = lookup.source;
      // ?download=<name>: the Media Studio download button asks for a
      // readable name; without it browsers keep `<uuid>.mp4` or a temp name.
      const query = new URL(request.url).searchParams;
      const downloadName = query.has(DOWNLOAD_NAME_PARAM)
        ? requestedDownloadName(
            query,
            source.filename,
            savedFileName(source.originalFilename, source.filename),
          )
        : null;
      const pcmPreview =
        !query.has(DOWNLOAD_NAME_PARAM) &&
        source.contentType === "audio/pcm" &&
        source.filename.toLowerCase().endsWith(".pcm") &&
        query.get(PCM_PLAYBACK_PARAM) === PCM_PLAYBACK_FORMAT;
      const response = await serveStoredFile(
        source,
        request,
        {
          ...headers,
          ...(downloadName && {
            "Content-Disposition": fileDisposition("attachment", downloadName),
          }),
        },
        pcmPreview,
      );
      if (!response) {
        const denialCode = pcmPreview
          ? "attachment-pcm-preview-failed"
          : "attachment-content-unavailable";
        recordMediaRefusal(denialCode);
        logger.error(
          pcmPreview
            ? "PCM speech preview could not be served"
            : "File not found in object storage",
          {
            storageType: agentEnv.CHAT_STORAGE_TYPE,
            operation: "serve-content",
            hasRange: request.headers.has("range"),
            method: request.method,
            fileMimeType: source.contentType,
          },
        );
        if (isExternalMissingAttachmentNavigation(denialCode, request)) {
          return createStreamingResponse(
            buildDeletedAttachmentNotFoundResponse(locale, t),
          );
        }
        return withRouteFailureSource(
          notFound(),
          "handler-result",
          denialCode,
          {
            attachmentTargetTag: await attachmentTargetTag(
              request.url,
              request.url,
            ),
          },
        );
      }
      return createStreamingResponse(response);
    }
    // No request object: the route runs in-process for a tool, whose own
    // failure row reports a missing file. Name the caller so the refusal is
    // classified like every other in-process read.
    const result = await ChatFileRepository.getFile(
      urlPathParams,
      user,
      logger,
      locale,
      "file-route-in-process",
    );

    if (result.buffer.length === 0) {
      return result.refusal ?? notFound();
    }

    return createFileResponse(result.buffer, result.contentType, {
      ...headers,
      "Content-Length": String(result.buffer.length),
      "Accept-Ranges": "bytes",
    });
  }
}
