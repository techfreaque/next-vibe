/** Links to this instance: own files are read as the caller, private ones refused. */

import "server-only";

import { coreEnv } from "next-vibe/core/env";
import {
  isReadInPublic,
  type ToolExecutionContext,
} from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { TOOL_HELP_ALIAS } from "next-vibe/help-tool/constants";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { withRouteFailureSource } from "next-vibe/logger/security-event";
import type { EndpointLogger } from "next-vibe/logger/types";

import {
  isStorageUrl,
  parseStorageFileRef,
} from "../../chat/storage/storage-url";
import { THREAD_MESSAGES_ALIAS } from "../../chat/threads/[threadId]/messages/constants";
import { cortexReadUrlPath } from "../../cortex/_shared/document-download";
import { CORTEX_READ_ALIAS } from "../../cortex/constants";
import { selectFetchUrlContent } from "./content-preview";
import type { FetchUrlContentGetResponseOutput } from "./definition";
import {
  decodeBody,
  DIRECT_FETCH_MAX_BYTES,
  DIRECT_FILE_MAX_BYTES,
  readableContentKind,
  readPdfPage,
  skipsHtmlConversion,
  sniffBody,
} from "./direct-fetch";
import { convertHtmlInWorker } from "./html-conversion";
import type { FetchUrlContentT } from "./i18n";
import {
  callerCanRun,
  type FetchCaller,
  mediaAddressAnswer,
} from "./media-address";
import {
  isOwnInstanceUrl,
  isOwnPublicPage,
  ownInstancePathCategory,
} from "./own-instance-url";
import type { OwnStorageFile } from "./own-storage-file";
import { isLocalStorageUrl } from "./public-url";

export function refuseOwnAppRoute(
  url: string,
  t: FetchUrlContentT,
): ErrorResponseType | null {
  const target = URL.parse(url, coreEnv.NEXT_PUBLIC_APP_URL);
  if (!isOwnInstanceUrl(url, coreEnv.NEXT_PUBLIC_APP_URL)) {
    return null;
  }
  // A chat of any folder: the chat tool knows who may read it.
  if (
    target &&
    /^\/(?:[a-z-]+\/)?threads\/[a-z]+(?:\/|$)/i.test(target.pathname)
  ) {
    return withRouteFailureSource(
      fail({
        message: t("get.errors.privateThread", {
          tool: THREAD_MESSAGES_ALIAS,
        }),
        errorType: ErrorResponseTypes.FORBIDDEN,
      }),
      "handler-result",
      "fetch-target-private-thread",
    );
  }
  if (isOwnPublicPage(url, coreEnv.NEXT_PUBLIC_APP_URL)) {
    return null;
  }

  const pathCategory = ownInstancePathCategory(
    url,
    coreEnv.NEXT_PUBLIC_APP_URL,
  );
  return withRouteFailureSource(
    fail({
      message:
        pathCategory === "api"
          ? t("get.errors.ownApiUrl", { tool: TOOL_HELP_ALIAS })
          : t("get.errors.ownInstanceUrl", { tool: TOOL_HELP_ALIAS }),
      errorType: ErrorResponseTypes.FORBIDDEN,
    }),
    "handler-result",
    "fetch-target-own-instance-url",
    {
      pathCategory,
      // The endpoint it named, ids and file names masked: "pathDepth 8" alone
      // did not say which tool the model was missing (prod sg472tdA).
      route: (target?.pathname ?? "")
        .split("/")
        .map((part) =>
          /^[a-z]{0,20}(-[a-zA-Z]{2,10}){0,2}$/.test(part) ? part : ":x",
        )
        .join("/")
        .slice(0, 120),
      // A stored file whose link was damaged needs another answer than an API.
      storedFilePath: /\/threads\/files(?:\/|$)/i.test(target?.pathname ?? ""),
      hasQuery: Boolean(target?.search),
      pathDepth: target?.pathname.split("/").filter(Boolean).length,
    },
  );
}

export async function refusePrivateFileUrl(
  url: string,
  t: FetchUrlContentT,
  locale: CountryLanguage | undefined,
  caller?: FetchCaller,
): Promise<ErrorResponseType | null> {
  const path = cortexReadUrlPath(url, coreEnv.NEXT_PUBLIC_APP_URL);
  if (path) {
    return withRouteFailureSource(
      fail({
        message: t("get.errors.privateCortexFile", {
          tool: CORTEX_READ_ALIAS,
          path,
        }),
        errorType: ErrorResponseTypes.FORBIDDEN,
      }),
      "handler-result",
      "fetch-target-private-cortex-file",
    );
  }
  if (isLocalStorageUrl(url, coreEnv.NEXT_PUBLIC_APP_URL)) {
    // Own files were read before this, so the link names none of the caller's.
    const message = (await callerCanRun(CORTEX_READ_ALIAS, caller))
      ? t("get.errors.privateStorageFile", { reader: CORTEX_READ_ALIAS })
      : t("get.errors.privateStorageFileNoTools");
    // Like the media tools: the chat's own files, to copy a real link from
    // (prod 2026-12-31 5M-EMn5j, three wrong links in one chat).
    const { isStoredFileName } =
      await import("../../chat/storage/owner-index/index-store");
    const { ownFilePathsOfCurrentChat, withStoredFilesHint } =
      await import("../../media/shared/media-generation");
    const ownPaths = caller
      ? await ownFilePathsOfCurrentChat(undefined, caller.user, caller.logger)
      : undefined;
    return withRouteFailureSource(
      fail({
        message: locale
          ? withStoredFilesHint(message, ownPaths, locale)
          : message,
        errorType: ErrorResponseTypes.FORBIDDEN,
      }),
      "handler-result",
      "fetch-target-private-storage-file",
      {
        storedFilesShown: ownPaths?.length ?? 0,
        // Tells an invented link from a file another account owns.
        storedForAnyone: await isStoredFileName(
          parseStorageFileRef(url)?.filename ?? "",
        ),
      },
    );
  }
  return null;
}

/** The Cortex file a link names, unless others read what the chat answers. */
export function ownCortexPath(
  url: string,
  chat: ToolExecutionContext,
): string | null {
  return isReadInPublic(chat)
    ? null
    : cortexReadUrlPath(url, coreEnv.NEXT_PUBLIC_APP_URL);
}

/**
 * An own Cortex download link read in-process as the calling user (their
 * own files only, normal permissions). Never goes to the external scraper.
 */
export async function readOwnCortexFile(
  url: string,
  user: JwtPayloadType | undefined,
  locale: CountryLanguage | undefined,
  logger: EndpointLogger,
  chat: ToolExecutionContext,
): Promise<ResponseType<FetchUrlContentGetResponseOutput> | null> {
  const path = ownCortexPath(url, chat);
  if (!path || !user || user.isPublic || !locale) {
    return null;
  }
  const { CortexReadRepository } = await import("../../cortex/read/repository");
  const { scopedTranslation: cortexReadTranslation } =
    await import("../../cortex/read/i18n");
  const read = await CortexReadRepository.readFile({
    userId: user.id,
    user,
    locale,
    path,
    logger,
    t: cortexReadTranslation.scopedT(locale).t,
  });
  if (!read.success) {
    return read;
  }
  return success({
    success: true,
    message: read.data.responsePath,
    content: read.data.content,
    fetchedUrl: url,
    truncated: read.data.truncated,
  });
}

/**
 * The caller's own chat storage file behind a link of this instance, read
 * as the caller (own-storage-file.ts). null = not a storage link the caller
 * owns: the private-file refusal answers.
 */
export async function loadOwnStorageFile(
  url: string,
  user: JwtPayloadType | undefined,
  locale: CountryLanguage | undefined,
  logger: EndpointLogger,
): Promise<OwnStorageFile | "unreadable" | null> {
  // Any host: the storage route's thread and file ids name the file, and the
  // ownership check decides. Stored links are root-relative, and a model
  // put an invented subdomain in front of one (prod 2026-12-25 qTlIwd6k,
  // ten calls), which the media tools already accept.
  if (!user || !locale || !isStorageUrl(url)) {
    return null;
  }
  const { readOwnStorageFile } = await import("./own-storage-file");
  return readOwnStorageFile({ url, user, locale, logger });
}

export function ownStorageFileUnreadable(
  t: FetchUrlContentT,
): ResponseType<FetchUrlContentGetResponseOutput> {
  return fail({
    message: t("get.errors.ownStorageFileUnreadable"),
    errorType: ErrorResponseTypes.INTERNAL_ERROR,
  });
}

export function conversionFailure(
  message: string,
  status: string,
  inputChars: number,
  t: FetchUrlContentT,
): ErrorResponseType {
  return withRouteFailureSource(
    fail({
      message: t("get.errors.internal.detail", { message }),
      errorType: ErrorResponseTypes.INTERNAL_ERROR,
    }),
    "handler-result",
    "fetch-html-conversion-failed",
    { status, inputChars },
  );
}

/**
 * An own storage file answered exactly as a public URL of its type: text
 * types go through the same page conversion and query selection, media files
 * name the tool that opens them, other files get the same saveTo guidance.
 */
export async function ownStorageFileAsPage(
  file: OwnStorageFile,
  url: string,
  query: string | undefined,
  t: FetchUrlContentT,
  startedAt: number,
  caller: FetchCaller | undefined,
): Promise<ResponseType<FetchUrlContentGetResponseOutput>> {
  const notice = (
    message: string,
  ): ResponseType<FetchUrlContentGetResponseOutput> =>
    success(
      {
        message,
        content: "",
        fetchedUrl: url,
        timeElapsed: Date.now() - startedAt,
      },
      { isErrorResponse: true },
    );
  if (file.bytes.byteLength === 0) {
    return notice(t("get.errors.target.emptyBody"));
  }
  const named = readableContentKind(file.mimeType || undefined);
  const sniffed = named === "sniff" ? sniffBody(file.bytes) : null;
  const kind = sniffed ? sniffed.read : named;
  const body =
    file.bytes.byteLength > DIRECT_FETCH_MAX_BYTES
      ? null
      : kind === "pdf"
        ? await readPdfPage(file.bytes)
        : kind === "text"
          ? decodeBody(file.bytes, null)
          : null;
  if (body === null) {
    const media = await mediaAddressAnswer({
      url,
      mimeType: (sniffed?.read === null && sniffed.mime) || file.mimeType,
      bytes: file.bytes.byteLength,
      startedAt,
      t,
      caller,
    });
    if (media) {
      return media;
    }
    return notice(
      file.bytes.byteLength > DIRECT_FILE_MAX_BYTES
        ? t("get.errors.saveTo.tooLarge", {
            limit: DIRECT_FILE_MAX_BYTES / (1024 * 1024),
          })
        : t("get.errors.directUnsupportedContent"),
    );
  }
  if (body.trim() === "") {
    return notice(t("get.errors.target.emptyBody"));
  }
  // Plain text, Markdown, JSON, and CSS stay as they are, like on the direct lane.
  const converted = skipsHtmlConversion(file.mimeType)
    ? null
    : await convertHtmlInWorker(body, url);
  if (converted && !converted.ok) {
    return conversionFailure(
      converted.error,
      converted.conversionStatus,
      body.length,
      t,
    );
  }
  const processed = selectFetchUrlContent(converted?.data ?? body, query);
  return success({
    success: true,
    message: t("get.success.detail", { url }),
    content: processed.content,
    fetchedUrl: url,
    statusCode: 200,
    timeElapsed: Date.now() - startedAt,
    truncated: processed.truncated,
    truncatedNote: processed.truncatedNote,
  });
}
