import "server-only";

/**
 * fetch-url-content save-as-file: download a URL's raw response (CSV, ZIP,
 * JSON, GeoJSON, XLSX, PDF...) into the caller's Cortex instead of turning
 * it into Markdown, so run_code can process it (the sandbox has no network).
 *
 * Lanes: our own server first (binary-safe, SSRF-guarded, robots.txt
 * respected, honest user agent, DIRECT_FILE_MAX_BYTES), then Scrappey for
 * text files our server could not get (403 to datacenter IPs, timeouts):
 * the scraper returns text only, so a binary file needs the direct lane.
 *
 * Saves to Cortex (/documents/...). A chat without Cortex (chatHasCortex)
 * gets a file of the chat and its link.
 */
import {
  DefaultFolderId,
  type ToolExecutionContext,
} from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { decodeSegment } from "next-vibe/core/utils/decode-segment";
import {
  PRIVATE_ADDRESS_REFUSAL,
  UNKNOWN_HOST_REFUSAL,
} from "next-vibe/core/utils/ssrf-guard";
import { toolCancelledResult } from "next-vibe/execute-tool/tool-cancel";
import { isAgentAccessSuspended } from "next-vibe/identity/auth/account-access";
import { scopedTranslation as authTranslation } from "next-vibe/identity/auth/i18n";
import type {
  JwtPayloadType,
  JwtPrivatePayloadType,
} from "next-vibe/identity/auth/types";
import { withRouteFailureSource } from "next-vibe/logger/security-event";
import type { EndpointLogger } from "next-vibe/logger/types";
import { CLI_BYPASS_USER_ID } from "next-vibe/platforms/cli/auth/cli-bypass-user";
import type { Platform } from "next-vibe/platforms/platforms";

import { createFixtureFetch } from "../../ai-stream/testing/fetch-cache";
import { chatHasCortex } from "../../chat/config";
import { resolveMediaSrc } from "../../chat/storage/media-src";
import { DOCUMENTS_PREFIX, VIRTUAL_MOUNTS } from "../../cortex/_shared/roots";
import { saveWorkspaceFile } from "../../cortex/_shared/workspace-files";
import {
  getCanonicalWritablePrefix,
  getPathValidationError,
  normalizePath,
  normalizeToCanonicalPath,
} from "../../cortex/repository";
import { AUDIO_TRIM_ALIAS } from "../../media/audio-trim/constants";
import { storeOwnToolMedia } from "../../media/shared/own-media-file";
import { VIDEO_FRAME_ALIAS } from "../../media/video-frame/constants";
import {
  VIDEO_TRIM_ALIAS,
  VIDEO_TRIM_MAX_BYTES,
} from "../../media/video-trim/constants";
import { RUN_CODE_ALIAS } from "../run-code/constants";
import {
  decodeUtf8,
  extensionForMimeType,
  fileExtension,
  mimeTypeForPath,
} from "../run-code/file-types";
import { addressOrigin, countDeadAddress } from "./address-origin";
import { callerStopSignal, stoppableFetch } from "./caller-stop";
import type { FetchUrlContentGetResponseOutput } from "./definition";
import {
  DIRECT_FILE_DEADLINE_MS,
  DIRECT_FILE_MAX_BYTES,
  type DirectLaneOutcome,
  fetchDirectFile,
  isRobotsPolicyReset,
} from "./direct-fetch";
import { hostedFetchBlock, isHostedFetch } from "./hosted-policy";
import type { FetchUrlContentT } from "./i18n";
import type { OwnStorageFile } from "./own-storage-file";
import { withFetchProviderReceipts } from "./provider-receipts";
import type { FetchLaneMemory, ScrapeAttempt } from "./scraper/types";
import { fetchSelfHostGuidance } from "./self-host-guidance";
import {
  type FetchUrlTurnTiming,
  recordFetchLaneTiming,
} from "./turn-timing-evidence";

const LOG_TAG = "[FetchSaveFile]";

/** Scraper fallback only for outcomes another network path can fix. */
const SCRAPER_RETRY_OUTCOMES: ReadonlySet<DirectLaneOutcome> = new Set([
  "http-status",
  "bot-challenge",
  "transport-error",
  "deadline",
  "robots-unavailable",
]);

/** What a chat holds as files: a download can be meant for them, not saved there. */
const READ_ONLY_FILE_MOUNTS = [
  "/uploads",
  "/gens",
] as const satisfies readonly (typeof VIRTUAL_MOUNTS)[number][];

const GENERIC_TYPES = new Set([
  "application/octet-stream",
  "binary/octet-stream",
  "application/download",
  "application/force-download",
  "application/x-download",
]);

/** Content type from the bytes, when the server's header says nothing. */
export function sniffMimeType(bytes: Uint8Array, name: string): string {
  const startsWith = (...signature: number[]): boolean =>
    signature.every((byte, index) => bytes[index] === byte);
  const byName = mimeTypeForPath(name);
  if (startsWith(0x50, 0x4b, 0x03, 0x04)) {
    // xlsx, docx, pptx, odt, ods are ZIP containers: trust the extension.
    return byName.includes("officedocument") ||
      byName.includes("opendocument") ||
      byName === "application/vnd.ms-excel"
      ? byName
      : "application/zip";
  }
  if (startsWith(0x25, 0x50, 0x44, 0x46)) {
    return "application/pdf";
  }
  if (startsWith(0x89, 0x50, 0x4e, 0x47)) {
    return "image/png";
  }
  if (startsWith(0xff, 0xd8, 0xff)) {
    return "image/jpeg";
  }
  if (startsWith(0x47, 0x49, 0x46, 0x38)) {
    return "image/gif";
  }
  if (startsWith(0x1f, 0x8b)) {
    return "application/gzip";
  }
  const text = decodeUtf8(
    bytes.subarray(0, Math.min(bytes.byteLength, 65_536)),
  );
  if (text === null) {
    return byName;
  }
  if (byName !== "application/octet-stream") {
    return byName;
  }
  const head = text.trimStart();
  if (head.startsWith("{") || head.startsWith("[")) {
    return "application/json";
  }
  if (/^<!doctype html|^<html/i.test(head)) {
    return "text/html";
  }
  return "text/plain";
}

/** Final content type: a specific header wins, else the bytes decide. */
export function detectMimeType(
  bytes: Uint8Array,
  headerType: string | null,
  name: string,
): string {
  const header = headerType?.split(";")[0]?.trim().toLowerCase();
  if (
    header &&
    !GENERIC_TYPES.has(header) &&
    // Servers label CSV and data files text/plain; the extension is better.
    !(
      header === "text/plain" &&
      mimeTypeForPath(name) !== "application/octet-stream"
    )
  ) {
    return header;
  }
  return sniffMimeType(bytes, name);
}

function urlFileName(url: string): string | null {
  const parsed = URL.parse(url);
  const last = parsed?.pathname.split("/").findLast((part) => part !== "");
  if (!last) {
    return null;
  }
  return decodeSegment(last);
}

function safeName(name: string): string {
  return (
    // eslint-disable-next-line no-control-regex -- file names from remote headers: drop control characters
    name.replaceAll(/[/\\%\u0000-\u001f]/g, "-").slice(0, 120) || "download"
  );
}

/**
 * A file name or a folder that does not exist here ("shops.csv",
 * "data/shops.csv", "/data/shops.csv") goes into /documents/, the one place a
 * download can be meant for; the answer names where the file is. The read-only
 * folders of files ("/uploads/x", "/gens/x") mean the same. A path into another
 * part of Cortex ("/threads/x") or of a computer ("~/x", "C:/x") stays and is
 * refused.
 */
export function underDocuments(
  saveTo: string,
  locale: CountryLanguage,
): string {
  const target = saveTo.trim();
  const path = normalizeToCanonicalPath(normalizePath(target), locale);
  const root = `/${path.split("/")[1] ?? ""}`;
  const fileMount = READ_ONLY_FILE_MOUNTS.find((mount) => mount === root);
  const place = fileMount ? path.slice(fileMount.length) || "/" : path;
  return !getCanonicalWritablePrefix(path, locale) &&
    path !== "/" &&
    !target.includes("..") &&
    !target.includes(":") &&
    !/^[~\\]/.test(target) &&
    (fileMount || !VIRTUAL_MOUNTS.some((mount) => mount === root))
    ? `${DOCUMENTS_PREFIX}${place}${target.endsWith("/") && place !== "/" ? "/" : ""}`
    : saveTo;
}

/**
 * Cortex path to save to. A `saveTo` ending in "/" (or without an
 * extension) is a folder: the file keeps its own name there.
 */
export function resolveSavePath(params: {
  saveTo: string;
  url: string;
  dispositionName: string | null;
  mimeType: string;
}): string {
  const target = normalizePath(params.saveTo.trim());
  const isFolder =
    params.saveTo.trim().endsWith("/") || fileExtension(target) === undefined;
  if (!isFolder) {
    return target;
  }
  let name = safeName(
    params.dispositionName ?? urlFileName(params.url) ?? "download",
  );
  if (!fileExtension(name)) {
    const extension = extensionForMimeType(params.mimeType);
    if (extension) {
      name = `${name}.${extension}`;
    }
  }
  return `${target === "/" ? "" : target}/${name}`;
}

function unescapeHtml(text: string): string {
  return text
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replaceAll("&#39;", "'")
    .replaceAll("&amp;", "&");
}

/**
 * The scraper renders a text file in a browser: the bytes come back inside
 * `<pre>`. A real web page (login wall, error page) is not the file.
 */
export function textFromScraperBody(
  body: string,
  wantsHtml: boolean,
): string | null {
  if (wantsHtml) {
    return body;
  }
  const head = body.trimStart().slice(0, 200);
  if (!/^<!doctype html|^<html/i.test(head)) {
    return body;
  }
  const pre =
    /<body[^>]*>\s*<pre[^>]*>([\s\S]*?)<\/pre>\s*(?:<div[\s\S]*)?<\/body>/i.exec(
      body,
    );
  return pre?.[1] !== undefined ? unescapeHtml(pre[1]) : null;
}

export interface FetchUrlSaveParams {
  url: string;
  saveTo: string;
  user: JwtPayloadType;
  locale: CountryLanguage;
  logger: EndpointLogger;
  t: FetchUrlContentT;
  toolExecutionContext: ToolExecutionContext;
  platform: Platform;
  /** Tests inject a fetch; default: fixture-aware global fetch. */
  fetchImpl?: typeof globalThis.fetch;
  /**
   * The caller's own storage file behind `url`, already read through the
   * ownership check (own-storage-file.ts): saved as is, nothing downloaded.
   */
  ownFile?: OwnStorageFile;
}

/** What was downloaded (or read from the caller's own storage), to store. */
interface SaveDownload {
  bytes: Uint8Array;
  headerType: string | null;
  dispositionName: string | null;
  statusCode: number | undefined;
  lane: "direct" | "scraper" | "own-storage";
  /** Records the download lanes for the slow-turn warning. */
  recordLanes: () => void;
}

export class FetchUrlSaveRepository {
  static async saveToFile({
    url,
    saveTo: askedSaveTo,
    user,
    locale,
    logger,
    t,
    toolExecutionContext,
    platform,
    fetchImpl,
    ownFile,
  }: FetchUrlSaveParams): Promise<
    ResponseType<FetchUrlContentGetResponseOutput>
  > {
    const startedAt = Date.now();
    if (
      user.id !== CLI_BYPASS_USER_ID &&
      (await isAgentAccessSuspended(user))
    ) {
      const { t: authT } = authTranslation.scopedT(locale);
      return fail({
        message: authT("errors.invalid_session"),
        errorType: ErrorResponseTypes.UNAUTHORIZED,
      });
    }
    const policyRefusal = (): ResponseType<FetchUrlContentGetResponseOutput> =>
      fetchSelfHostGuidance({
        url,
        startedAt,
        blocked: true,
        statusCode: 403,
        locale,
        t,
      });
    // The caller's own file is read in-process, not fetched from a host.
    if (!ownFile && hostedFetchBlock(url)) {
      return policyRefusal();
    }
    // Files (like run_code) are for signed-in accounts: tell a guest why.
    if (user.isPublic) {
      return withRouteFailureSource(
        fail({
          message: t("get.errors.saveTo.needsAccount"),
          errorType: ErrorResponseTypes.UNAUTHORIZED,
        }),
        "handler-result",
        "fetch-save-needs-account",
      );
    }
    const withoutCortex = !chatHasCortex(toolExecutionContext);

    // Validate the destination before downloading anything.
    const saveTo = withoutCortex
      ? askedSaveTo
      : underDocuments(askedSaveTo, locale);
    if (!withoutCortex) {
      const canonical = normalizeToCanonicalPath(
        normalizePath(saveTo.trim()),
        locale,
      );
      if (
        getPathValidationError(canonical) !== null ||
        !getCanonicalWritablePrefix(canonical, locale)
      ) {
        return withRouteFailureSource(
          fail({
            message: t("get.errors.saveTo.notWritable"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          }),
          "handler-result",
          "fetch-save-destination-not-writable",
          {
            // Our own root names only, never a path the caller wrote.
            root:
              VIRTUAL_MOUNTS.find((mount) => canonical.startsWith(mount)) ??
              "other",
            absolute: saveTo.trim().startsWith("/"),
          },
        );
      }
    }

    const saveParams = {
      url,
      saveTo,
      user,
      locale,
      logger,
      t,
      toolExecutionContext,
      platform,
      withoutCortex,
      startedAt,
    };
    if (ownFile) {
      return FetchUrlSaveRepository.storeDownload(saveParams, {
        bytes: ownFile.bytes,
        headerType: ownFile.mimeType || null,
        dispositionName: ownFile.filename,
        statusCode: undefined,
        lane: "own-storage",
        // No download lane ran: the time is our own storage read.
        recordLanes: () => undefined,
      });
    }

    const stop = callerStopSignal(toolExecutionContext.abortSignal);
    const fetcher = stoppableFetch(
      withFetchProviderReceipts(
        fetchImpl ?? createFixtureFetch(toolExecutionContext, logger),
        user,
        logger,
        toolExecutionContext.rootFolderId === DefaultFolderId.INCOGNITO,
      ),
      stop,
    );
    let bytes: Uint8Array | null = null;
    let headerType: string | null = null;
    let dispositionName: string | null = null;
    let statusCode: number | undefined;
    let lane: "direct" | "scraper" = "direct";

    const direct = await fetchDirectFile(
      url,
      fetcher,
      DIRECT_FILE_DEADLINE_MS,
      DIRECT_FILE_MAX_BYTES,
    );
    // Whose time the download was (site via our direct lane, scraper
    // supplier, or our own storage), for the turn's slow-phase warning:
    // a 73 s incognito video download read as our own slow tool execution
    // (prod yNvMBgKb 2026-12-15).
    let scraperPhases: ScrapeAttempt[] = [];
    let scraperLane: ScrapeAttempt | undefined;
    let laneMemory: FetchLaneMemory | undefined;
    let scrapingBeeMs: number | undefined;
    let winningLane: FetchUrlTurnTiming["winningLane"] = direct.ok
      ? "direct"
      : undefined;
    const recordLanes = (siteRefusalStatus?: number): void => {
      recordFetchLaneTiming({
        call: toolExecutionContext,
        startedAt,
        phases: scraperPhases,
        lane: scraperLane,
        winningLane,
        laneMemory,
        cacheLookupMs: 0,
        directLane: direct.evidence,
        scrapingBeeMs,
        siteRefusalStatus,
      });
    };
    if (direct.ok) {
      if (direct.evidence.targetResetBeforeRetry) {
        logger.error("Fetch URL direct request reset before headers", {
          recovered: true,
          transportCode: "ECONNRESET",
          targetHost: URL.parse(url)?.hostname,
          directLane: { ...direct.evidence },
        });
      }
      bytes = direct.bytes;
      headerType = direct.contentType;
      dispositionName = direct.dispositionName;
      statusCode = direct.statusCode;
    } else if (isRobotsPolicyReset(direct.evidence)) {
      recordLanes();
      return withRouteFailureSource(
        fail({
          message: t("get.errors.robotsConnectionReset"),
          errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
        }),
        "handler-result",
        "fetch-robots-connection-reset",
        { phase: direct.evidence.phase ?? null },
      );
    } else if (direct.evidence.outcome === "policy-blocked") {
      return policyRefusal();
    } else if (direct.evidence.outcome === "too-large") {
      recordLanes();
      // Its own cause in the log: the arguments were fine (prod qTlIwd6k).
      const limit = Math.round(DIRECT_FILE_MAX_BYTES / (1024 * 1024));
      const mimeType = direct.evidence.contentType ?? null;
      return withRouteFailureSource(
        fail({
          // The media tools open a public link themselves, far past this cap.
          message: /^(audio|video)\//.test(mimeType ?? "")
            ? t("get.errors.saveTo.tooLargeMedia", {
                limit,
                mediaLimit: Math.round(VIDEO_TRIM_MAX_BYTES / (1024 * 1024)),
                tools: [
                  VIDEO_TRIM_ALIAS,
                  VIDEO_FRAME_ALIAS,
                  AUDIO_TRIM_ALIAS,
                ].join(", "),
              })
            : t("get.errors.saveTo.tooLarge", { limit }),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        }),
        "handler-result",
        "fetch-file-too-large",
        { bytes: direct.evidence.bodyBytes ?? null, mimeType },
      );
    } else if (direct.evidence.outcome === "ssrf-refused") {
      recordLanes();
      const { phase, refusal, robotsUrlChecks, targetUrlChecks } =
        direct.evidence;
      const unknownHost = refusal === UNKNOWN_HOST_REFUSAL;
      return withRouteFailureSource(
        fail({
          message: unknownHost
            ? t("get.errors.target.network.dns")
            : t("get.errors.saveTo.notPublic"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        }),
        "handler-result",
        unknownHost
          ? "fetch-save-host-not-found"
          : refusal === PRIVATE_ADDRESS_REFUSAL
            ? "fetch-save-private-target"
            : "fetch-save-address-refused",
        {
          phase: phase ?? null,
          dnsOutcome:
            (phase === "robots-request" ? robotsUrlChecks : targetUrlChecks)
              ?.lastDnsOutcome ?? null,
        },
      );
    } else if (
      isHostedFetch() &&
      SCRAPER_RETRY_OUTCOMES.has(direct.evidence.outcome)
    ) {
      const { FetchUrlContentRepository } = await import("./repository");
      const scraped =
        await FetchUrlContentRepository.getFetchUrlService().fetchRawHtml(
          url,
          fetcher,
          true,
        );
      if (scraped.blockedByPolicy) {
        return policyRefusal();
      }
      scraperPhases = scraped.scraperAttempts ?? [];
      laneMemory = scraped.laneMemory;
      const delivered = scraperPhases.find(
        (attempt) =>
          attempt.ok ||
          (scraped.ok && attempt.mode === scraped.statuslessPageMode),
      );
      // The lane that answered, else the last one to finish.
      scraperLane =
        delivered ??
        scraperPhases.reduce<ScrapeAttempt | undefined>(
          (last, attempt) =>
            !last ||
            Date.parse(attempt.startedAt) + attempt.elapsedMs >
              Date.parse(last.startedAt) + last.elapsedMs
              ? attempt
              : last,
          undefined,
        );
      const wantsHtml = /\.html?$/i.test(saveTo.trim());
      const text = scraped.ok
        ? textFromScraperBody(scraped.data.html, wantsHtml)
        : null;
      if (scraped.ok && text !== null && scraped.data.statusCode < 400) {
        bytes = new TextEncoder().encode(text);
        statusCode = scraped.data.statusCode;
        lane = "scraper";
        scrapingBeeMs = scraped.scrapingBeeMs;
        winningLane =
          scrapingBeeMs === undefined ? delivered?.mode : "scrapingbee";
      }
    }

    // A download we cut on Stop is no failure of the site or the supplier.
    if (!bytes && stop.aborted) {
      return toolCancelledResult(locale);
    }

    if (!bytes) {
      const { outcome, status, bodyBytes } = direct.evidence;
      if (outcome === "http-status" && (status === 404 || status === 410)) {
        countDeadAddress(
          addressOrigin(url, toolExecutionContext),
          { targetHost: URL.parse(url)?.hostname, statusCode: status },
          logger,
        );
      }
      logger.info(`${LOG_TAG} Download failed`, {
        outcome,
        status,
        elapsedMs: direct.evidence.elapsedMs,
      });
      recordLanes(
        direct.evidence.status !== undefined && direct.evidence.status >= 400
          ? direct.evidence.status
          : undefined,
      );
      if (
        isHostedFetch() &&
        SCRAPER_RETRY_OUTCOMES.has(direct.evidence.outcome)
      ) {
        return fetchSelfHostGuidance({
          url,
          startedAt,
          statusCode:
            direct.evidence.status && direct.evidence.status >= 400
              ? direct.evidence.status
              : 502,
          locale,
          t,
          detail: t("get.errors.saveTo.failed"),
        });
      }
      return withRouteFailureSource(
        fail({
          message:
            direct.evidence.outcome === "robots-disallowed"
              ? t("get.errors.saveTo.robots")
              : outcome === "empty"
                ? t("get.errors.saveTo.empty")
                : outcome === "http-status" && status !== undefined
                  ? t("get.errors.saveTo.httpStatus", { status })
                  : t("get.errors.saveTo.failed"),
          errorType: ErrorResponseTypes.BAD_REQUEST,
        }),
        "handler-result",
        `fetch-save-${outcome}`,
        { status: status ?? null, bodyBytes: bodyBytes ?? null },
      );
    }

    return FetchUrlSaveRepository.storeDownload(saveParams, {
      bytes,
      headerType,
      dispositionName,
      statusCode,
      lane,
      recordLanes: () => recordLanes(),
    });
  }

  /** Store a downloaded file in Cortex, or as a file of a chat without it. */
  private static async storeDownload(
    params: {
      url: string;
      saveTo: string;
      /** Signed in: saving files needs an account. */
      user: JwtPrivatePayloadType;
      locale: CountryLanguage;
      logger: EndpointLogger;
      t: FetchUrlContentT;
      toolExecutionContext: ToolExecutionContext;
      platform: Platform;
      withoutCortex: boolean;
      startedAt: number;
    },
    download: SaveDownload,
  ): Promise<ResponseType<FetchUrlContentGetResponseOutput>> {
    const {
      url,
      saveTo,
      user,
      locale,
      logger,
      t,
      toolExecutionContext,
      platform,
      withoutCortex,
      startedAt,
    } = params;
    const {
      bytes,
      headerType,
      dispositionName,
      statusCode,
      lane,
      recordLanes,
    } = download;
    const provisionalName =
      dispositionName ?? urlFileName(url) ?? saveTo.trim();
    const mimeType = detectMimeType(bytes, headerType, provisionalName);
    const path = resolveSavePath({ saveTo, url, dispositionName, mimeType });
    // The saved name decides how text files are stored and shown.
    const finalMime =
      mimeTypeForPath(path) !== "application/octet-stream" &&
      (GENERIC_TYPES.has(mimeType) || mimeType === "text/plain")
        ? mimeTypeForPath(path)
        : mimeType;

    let savedPath: string | null = null;
    let downloadUrl: string;
    if (withoutCortex) {
      const stored = await storeOwnToolMedia({
        bytes: Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength),
        filename: path.split("/").at(-1) ?? "download",
        mimeType: finalMime,
        user,
        toolExecutionContext,
        logger,
        logTag: LOG_TAG,
      });
      if (!stored) {
        recordLanes();
        return fail({
          message: t("get.errors.saveTo.storeFailed"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
      }
      downloadUrl = resolveMediaSrc(stored, { absolute: true });
    } else {
      const saved = await saveWorkspaceFile({
        user,
        locale,
        path,
        bytes,
        mimeType: finalMime,
        savedFrom: url,
        toolExecutionContext,
        platform,
        logger,
      });
      if (!saved.success) {
        recordLanes();
        return saved;
      }
      savedPath = saved.data.path;
      downloadUrl = saved.data.downloadUrl;
    }

    logger.info(`${LOG_TAG} File saved`, {
      lane,
      bytes: bytes.byteLength,
      mimeType: finalMime,
      withoutCortex,
      elapsedMs: Date.now() - startedAt,
    });
    // Name run_code only to a caller who may run it: a guest was told to
    // process the saved file with run_code, a customer tool, and got 403
    // (prod 2026-12-19 sBcS8kYM, after 93344f5e07 fixed the refusal text).
    const { ExecuteToolGuards } =
      await import("next-vibe/execute-tool/repository/guards");
    const canProcess = await ExecuteToolGuards.isToolCallable({
      toolName: RUN_CODE_ALIAS,
      toolExecutionContext,
      user,
      logger,
    });
    const withHint = (summary: string, hint: string): string =>
      canProcess ? `${summary} ${hint}` : summary;
    // `content` renders as Markdown: code-format the path so underscores in
    // file names stay literal.
    const summarize = (shownPath: string): string =>
      withHint(
        t("get.saveTo.saved", {
          path: shownPath,
          size: bytes.byteLength,
          mimeType: finalMime,
        }),
        t("get.saveTo.processHint", { processor: RUN_CODE_ALIAS }),
      );
    recordLanes();
    const chatFileSummary = withHint(
      t("get.saveTo.savedToChat", {
        url: downloadUrl,
        size: bytes.byteLength,
        mimeType: finalMime,
      }),
      t("get.saveTo.processUrlHint", { processor: RUN_CODE_ALIAS }),
    );
    return success({
      message: savedPath ? summarize(savedPath) : chatFileSummary,
      fetchedUrl: url,
      content: savedPath ? summarize(`\`${savedPath}\``) : chatFileSummary,
      statusCode,
      timeElapsed: Date.now() - startedAt,
      savedPath: savedPath ?? undefined,
      downloadUrl,
      savedBytes: bytes.byteLength,
      savedMimeType: finalMime,
    });
  }
}
