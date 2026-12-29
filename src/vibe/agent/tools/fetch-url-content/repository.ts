/**
 * Fetch URL Content Repository
 * Production-ready implementation with Scrappey API integration and HTML to Markdown conversion.
 * Includes:
 *   - 5-minute cache with a bounded in-process tier and shared file storage
 *   - Middle-anchored truncation at MAX_CHARS with hint to re-query
 *   - Regex-based query filtering to extract matching paragraphs
 */

import "server-only";

import { createHash } from "node:crypto";

import { coreEnv } from "next-vibe/core/env";
import {
  DefaultFolderId,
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
import { combineAbortSignals } from "next-vibe/core/utils/combine-abort-signals";
import {
  checkPublicHttpUrl,
  UNKNOWN_HOST_REFUSAL,
} from "next-vibe/core/utils/ssrf-guard";
import { TOOL_HELP_ALIAS } from "next-vibe/help-tool/constants";
import { isAgentAccessSuspended } from "next-vibe/identity/auth/account-access";
import { scopedTranslation as authTranslation } from "next-vibe/identity/auth/i18n";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { foreignScriptRejectionOutcome } from "next-vibe/logger/http-refusal";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import {
  httpCallerForLogger,
  markHttpRefusalReported,
  withRouteFailureSource,
} from "next-vibe/logger/security-event";
import type { EndpointLogger } from "next-vibe/logger/types";
import { CLI_BYPASS_USER_ID } from "next-vibe/platforms/cli/auth/cli-bypass-user";

import {
  createSharedExpiryStore,
  realtimeRedisKv,
  type SharedExpiryStore,
} from "../../../realtime/shared-expiry-store";
import { toolCallLogTag } from "../../ai-stream/repository/tools/tool-failure-log";
import { createFixtureFetch } from "../../ai-stream/testing/fetch-cache";
import { getStorageAdapter } from "../../chat/storage/index";
import { isStorageUrl } from "../../chat/storage/storage-url";
import { THREAD_MESSAGES_ALIAS } from "../../chat/threads/[threadId]/messages/constants";
import { cortexReadUrlPath } from "../../cortex/_shared/document-download";
import { CORTEX_READ_ALIAS } from "../../cortex/constants";
import { agentEnv } from "../../env";
import { RUN_CODE_ALIAS } from "../run-code/constants";
import { addressOrigin, countDeadAddress } from "./address-origin";
import { selectFetchUrlContent } from "./content-preview";
import type { FetchUrlContentGetResponseOutput } from "./definition";
import { directPageHasContent } from "./direct-early";
import {
  decodeBody,
  DIRECT_FETCH_MAX_BYTES,
  DIRECT_FILE_MAX_BYTES,
  type DirectLaneEvidence,
  type DirectLaneResult,
  fetchDirect,
  hostedRenderRedirectBlocked,
  isRobotsPolicyReset,
  isTlsCertificateFailure,
  looksLikeText,
  readableContentKind,
  readPdfPage,
  skipsHtmlConversion,
  targetRefusedByPolicy,
} from "./direct-fetch";
import {
  type BotChallengeMarker,
  botChallengeMarker,
  DIRECT_FIRST_DEADLINE_MS,
  DIRECT_FIRST_LEARNED_KEY_PREFIX,
  DIRECT_FIRST_LEARNED_MS,
  DIRECT_FIRST_SEED_HOSTS,
  type DirectFirstEvidence,
  isDirectBlock,
  isHostWideDirectBlock,
} from "./direct-first";
import type { FetchWorkerEvidence } from "./fetch-worker";
import { hostedFetchBlock, isHostedFetch } from "./hosted-policy";
import { convertHtmlInWorker } from "./html-conversion";
import type { FetchUrlContentT } from "./i18n";
import { stripInlineImageData } from "./inline-image-data";
import {
  isOwnInstanceUrl,
  isOwnPublicPage,
  ownInstancePathCategory,
} from "./own-instance-url";
import type { OwnStorageFile } from "./own-storage-file";
import {
  recordScrappeySessionReceipt,
  SCRAPPEY_API_URL,
  scrappeySessionAvailability,
  withFetchProviderReceipts,
} from "./provider-receipts";
import { proxyCountryForHost } from "./proxy-country";
import {
  fetchUrlRejection,
  isLocalStorageUrl,
  PUBLIC_FETCH_URL_HINT,
} from "./public-url";
import type { FetchUrlSaveParams } from "./save-file";
import { fetchFromScrapingBee } from "./scrapingbee";
import {
  describeSupplierAccessRefusal,
  describeSupplierError,
  type TargetNetworkFailure,
  targetNetworkFailure,
} from "./scrappey-envelope";
import { decodeScrappeyBody } from "./scrappey-response";
import { fetchSelfHostGuidance } from "./self-host-guidance";
import {
  type FetchUrlTurnTiming,
  recordFetchLaneTiming,
  recordFetchLocalFileTiming,
} from "./turn-timing-evidence";

interface FetchUrlResult {
  url: string;
  content: string;
  statusCode: number;
  timeElapsed: number;
  timestamp: number;
}
interface ScrappeyResponse {
  solution: { response: string; currentUrl: string; statusCode: number };
  timeElapsed: number;
  /**
   * False when Scrappey verified the page but reported no target status: the
   * content is kept, `statusCode` 200 is assumed, and it is never cached.
   */
  targetStatusReported: boolean;
}

/** Scrappey render mode: a full browser (default) or a plain HTTP request. */
type ScrapeMode = "browser" | "request";

/**
 * Verified target HTTP statuses that a headless browser cannot bypass:
 * permanent resource absences (404, 410, 451) and Cloudflare origin
 * infrastructure/TLS/DNS failures (521, 523, 525, 526, 530; prod
 * `yM6fG744NllD3z5M`: verified 526 on request lane while browser sat until 50s).
 * Anti-bot and transient statuses (401, 403, 429, 500, 502, 503, 504, 520,
 * 522, 524) intentionally stay excluded so the browser lane can still win.
 */
const TERMINAL_VERIFIED_TARGET_STATUSES: ReadonlySet<number> = new Set([
  404, 410, 451, 521, 523, 525, 526, 530,
]);

const SCRAPPEY_REQUEST_COMMAND = "request.get";

interface ScrapeResponseEvidence {
  /** Which challenge marker a lane's "page" matched (verified or not), so a
   * recovered row tells a real interstitial from a page our detector
   * misread (prod iyXlKILosKDb3MJC 2026-12-19 12:35: browser lane verified
   * 200, request lane read the same URL). */
  challengeMarker?: BotChallengeMarker;
  headersMs?: number;
  bodyMs?: number;
  bodyChars?: number;
  decodeMs?: number;
  decodeMode?: "inline" | "worker";
  decodeWorkerEvidence?: FetchWorkerEvidence;
  proxyBodyRead?:
    | "complete"
    | "deadline"
    | "stream-error"
    | "invalid-json"
    | "decode-worker-failed";
  proxyBodyDeclaredBytes?: number;
  proxyBodyEncoding?: "identity" | "gzip" | "br" | "deflate" | "zstd" | "other";
  proxyPageIssues?: string[];
  invalidTargetStatusShape?:
    | "missing"
    | "numeric-string"
    | "other-string"
    | "number-outside-schema"
    | "other-type";
  invalidTargetStatusValue?: number;
  solutionVerified?: boolean;
  proxyErrorCode?: string;
  supplierError?: ReturnType<typeof describeSupplierError>;
  supplierAccessRefusal?: ReturnType<typeof describeSupplierAccessRefusal>;
  supplierRedirected?: boolean;
  supplierRequestId?: string;
  supplierEdgeRay?: string;
  supplierSession?: ReturnType<typeof scrappeySessionAvailability>;
  proxyReportedElapsedMs?: number;
  /** Anti-bot vendor the supplier detected in front of the target. */
  supplierAntibotProvider?: string;
  proxyBodyStatus?: string;
  transportCode?: string;
  transportErrorName?:
    | "AbortError"
    | "TimeoutError"
    | "TypeError"
    | "Error"
    | "other";
  transportSyscall?: "getaddrinfo" | "connect" | "read" | "write";
  failureStage?:
    | "direct-fetch"
    | "proxy-headers"
    | "proxy-body"
    | "proxy-status"
    | "proxy-result"
    | "target-network"
    | "target-no-content"
    | "target-status";
  upstreamStatus?: number;
  targetStatusCode?: number;
  targetNetworkFailure?: TargetNetworkFailure;
  targetUrlEvidence?: ReturnType<typeof describeTargetUrl>;
}

function robotsPolicyTimedOut(
  evidence: DirectLaneEvidence | undefined,
): boolean {
  return (
    evidence?.outcome === "deadline" &&
    (evidence.phase === "robots-request" || evidence.phase === "robots-body")
  );
}

/**
 * The site's retrieved robots.txt disallows this path: the site's own answer
 * to the request, the same one the direct-first lane returns.
 */
function isRetrievedRobotsDisallow(
  evidence: DirectLaneEvidence | undefined,
): boolean {
  return (
    evidence?.outcome === "robots-disallowed" &&
    (evidence.robotsPolicy?.decision === "disallow-all" ||
      evidence.robotsPolicy?.decision === "disallow-pattern")
  );
}

/**
 * The site's robots.txt forbids every lane from reading the page: a
 * retrieved disallow, or a 5xx from the site's own server for robots.txt
 * (RFC 9309: a server error makes robots.txt a full disallow). Either one is
 * the site's final answer, so a scraper lane still running cannot change the
 * outcome and the caller is answered at once. A reset also stops further
 * attempts because no policy was established. Used by the stand-in racing
 * the browser lane and by the secondary-provider gate, like the direct-first
 * lane's robots check (prod yM6fG744NllD3z5M 2026-12-19 10:07: robots.txt
 * 522, origin down, read by our lane while the browser lane still ran).
 */
function robotsForbidsRead(evidence: DirectLaneEvidence | undefined): boolean {
  return (
    isRetrievedRobotsDisallow(evidence) ||
    isRobotsPolicyReset(evidence) ||
    (evidence?.outcome === "robots-unavailable" &&
      evidence.robotsUnavailableReason === "server-error")
  );
}

/**
 * Every scraper attempt failed the way a down site makes it fail: no
 * response before its deadline, cancelled by the other lane, or a network
 * failure reaching the target. A supplier error, a proxy status or any
 * target answer is not explained by an outage. True for no attempts.
 */
function scraperFailuresExplainedBySiteOutage(
  attempts: readonly ScrapeAttempt[],
): boolean {
  return attempts.every(
    (attempt) =>
      !attempt.ok &&
      (attempt.cancelledByHedge === true ||
        attempt.failureStage === "target-network" ||
        (attempt.deadlineFired && attempt.failureStage === "proxy-headers")),
  );
}

function scraperFailureKind(
  evidence: ScrapeResponseEvidence,
  timedOut: boolean,
): string {
  if (evidence.failureStage === "target-status") {
    return `http-${evidence.targetStatusCode ?? "unknown"}`;
  }
  if (
    evidence.failureStage === "target-network" &&
    evidence.targetNetworkFailure
  ) {
    return evidence.targetNetworkFailure;
  }
  if (evidence.targetStatusCode === 407) {
    return "proxy-authentication";
  }
  if (evidence.failureStage === "proxy-status") {
    const status = `http-${evidence.upstreamStatus ?? "unknown"}`;
    return evidence.proxyErrorCode
      ? `${status}-${evidence.proxyErrorCode}`
      : status;
  }
  if (
    evidence.failureStage === "proxy-body" &&
    evidence.invalidTargetStatusShape
  ) {
    return `invalid-target-status-${evidence.invalidTargetStatusShape}`;
  }
  return timedOut
    ? "deadline"
    : (evidence.proxyErrorCode ?? evidence.proxyBodyRead ?? "unclassified");
}

/**
 * A failed first lane that still carried the site's own answer, while the
 * other lane then verified the site's status. That verified status is the
 * whole outcome; the site refusal row keeps both phases.
 * - A verified page without a target status, held aside (prod KJUjRJn0:
 *   statusless browser page, request verified 404).
 * - CODE-0021: the supplier wrapped the status the site answered in an error
 *   envelope (prod cdwnc1 04:11: "Target HTTP 307", request verified 403).
 * - A verified 407 behind the anti-bot vendor the supplier named, when the
 *   other lane verified the site's bot refusal 403/429 (prod FFGHtYod:
 *   recaptcha 407, request verified 403). A 407 without both can be the
 *   supplier's own proxy (the vendor field also names plain CDNs) and keeps
 *   its error.
 */
function firstLaneCarriedSiteAnswer(
  attempt: ScrapeAttempt,
  verifiedStatus: number,
): boolean {
  if (
    attempt.failureStage === "proxy-body" &&
    attempt.invalidTargetStatusShape === "missing" &&
    attempt.solutionVerified === true &&
    attempt.proxyBodyStatus === "success"
  ) {
    return true;
  }
  if (
    attempt.failureStage === "proxy-status" &&
    attempt.proxyErrorCode === "CODE-0021" &&
    attempt.targetStatusCode !== undefined
  ) {
    return true;
  }
  return (
    attempt.failureStage === "proxy-result" &&
    attempt.targetStatusCode === 407 &&
    attempt.solutionVerified === true &&
    attempt.supplierAntibotProvider !== undefined &&
    (verifiedStatus === 403 || verifiedStatus === 429)
  );
}

/** A scraper lane answered a bot challenge instead of the page. */
const SCRAPER_BROWSER_CHALLENGE_ERROR =
  "Render provider returned a browser challenge";

const scrapeCompletionOrder = Symbol("scrapeCompletionOrder");
let completedScrapeAttempts = 0;

/** One scraper call inside a fetch, kept for the log row of its outcome. */
export interface ScrapeAttempt extends ScrapeResponseEvidence {
  [scrapeCompletionOrder]?: number;
  mode: ScrapeMode;
  ok: boolean;
  startedAt: string;
  elapsedMs: number;
  deadlineMs: number;
  deadlineFired: boolean;
  deadlineAbortMs?: number;
  /** Stopped because the other lane of a quiet-browser hedge answered. */
  cancelledByHedge?: boolean;
  /** This attempt was the request lane started beside a quiet browser. */
  hedgeStartedAtMs?: number;
  otherAttemptsAtStart?: number;
  otherAttemptsAtFinish?: number;
  providerStepEvidence?: {
    peerHeadersDuringAttempt?: Record<ScrapeMode, number>;
    supplierError?: ReturnType<typeof describeSupplierError>;
    supplierAccessRefusal?: ReturnType<typeof describeSupplierAccessRefusal>;
    command: typeof SCRAPPEY_REQUEST_COMMAND;
    requestTypeField: "request" | "omitted";
    /** Scrappey exit country the request lane asked for (ccTLD host). */
    proxyCountry?: string;
    /** The attempt asked for Scrappey's premium proxy pool. */
    premiumProxy?: true;
    supplierRedirected?: boolean;
    supplierRequestId?: string;
    supplierEdgeRay?: string;
    supplierSession?: ReturnType<typeof scrappeySessionAvailability>;
  };
  error?: string;
}

/**
 * Which remembered lane decision shaped this fetch's lane order:
 * - "request-url": this exact URL answered in request mode before
 * - "quiet-browser-host": the host's browser went quiet, both lanes start at once
 * - "browser-host": the host refused request mode with an unsolved challenge
 * - "browser-only-url": this URL refused request mode with 401/403
 * - "raw-github": raw GitHub files always start in request mode
 */
export type FetchLaneMemory =
  | "none"
  | "request-url"
  | "quiet-browser-host"
  | "browser-host"
  | "browser-only-url"
  | "raw-github";

type FetchResult<T> =
  | {
      ok: true;
      data: T;
      blockedByPolicy?: never;
      scraperAttempts?: ScrapeAttempt[];
      laneMemory?: FetchLaneMemory;
      scrapingBeeMs?: number;
      /**
       * No lane succeeded; the page is the verified statusless page this
       * lane sent (keepStatuslessPage). Not a recovery by the other lane.
       */
      statuslessPageMode?: ScrapeMode;
    }
  | (ScrapeResponseEvidence & {
      ok: false;
      /** Every scraper call this fetch made, in order. */
      scraperAttempts?: ScrapeAttempt[];
      laneMemory?: FetchLaneMemory;
      error: string;
      isTimeout?: boolean;
      proxyElapsedMs?: number;
      deadlineFired?: boolean;
      /** The caller's input was unfetchable (bad URL, scraper answered 4xx). */
      isCallerError?: boolean;
      urlRejection?: NonNullable<ReturnType<typeof fetchUrlRejection>>;
      blockedByPolicy?: true;
      /**
       * Our own fetch, started when the hedged request lane failed at the
       * supplier while the browser lane was still running.
       */
      directStandIn?: DirectLaneResult;
      htmlConversionDetail?: {
        status: "parser-failed" | "worker-failed" | "deadline";
        elapsedMs: number;
        inputChars: number;
        workerEvidence?: FetchWorkerEvidence;
      };
    });

type ScrappeyAttemptResult = FetchResult<ScrappeyResponse> &
  ScrapeResponseEvidence & {
    /**
     * Failed for lack of a target status, but Scrappey verified the run and
     * sent the page HTML. Held aside (never logged), used only when the other
     * lane cannot establish the target's real status.
     */
    statuslessPage?: ScrappeyResponse;
  };

/** The statusless page of one fetch's attempts, see `statuslessPage`. */
interface KeptStatuslessPage {
  page?: ScrappeyResponse;
  /** The lane that sent the kept page. */
  mode?: ScrapeMode;
}

/**
 * A fetch that failed without a verified target status (other lane timed
 * out, scraper error) answers with the verified statusless page if one lane
 * kept it. A verified status from the other lane (e.g. 404) stands.
 */
function keepStatuslessPage(
  result: FetchResult<ScrappeyResponse>,
  kept: KeptStatuslessPage,
): FetchResult<ScrappeyResponse> {
  if (
    result.ok ||
    result.blockedByPolicy ||
    robotsForbidsRead(result.directStandIn?.evidence) ||
    !kept.page ||
    (result.solutionVerified === true && result.targetStatusCode !== undefined)
  ) {
    return result;
  }
  return {
    ok: true,
    data: kept.page,
    scraperAttempts: result.scraperAttempts,
    laneMemory: result.laneMemory,
    statuslessPageMode: kept.mode,
  };
}

interface CacheLookupEvidence {
  elapsedMs: number;
  outcome: "hit" | "miss" | "deadline" | "read-failed";
  source: "memory" | "storage";
  phase?: "prefix-list" | "content";
}

type RequestModePreferenceEvidence = {
  prior: "absent" | "active" | "expired";
  saved: boolean;
  remainingMsAtStart: number | null;
  trackedUrlsAtStart: number;
  retiredBy: "expired" | "preferred-request-failed" | null;
  evictionCount: number;
  /** Set when the host was tried direct-first before any scraper lane. */
  directFirst: DirectFirstEvidence | null;
};

type FetchUrlOutcome = FetchResult<FetchUrlResult> & {
  directOnlyReason?:
    | "instance-mode"
    | "no-render-provider"
    | "robots-policy"
    | "unsupported-content-type";
  /** The direct lane, run only after both scraper lanes failed. */
  directLane?: DirectLaneEvidence;
  cacheLookup?: CacheLookupEvidence;
  htmlConversionMs?: number;
  requestModePreference?: RequestModePreferenceEvidence;
  /** Active supplier account-refusal probe hold (skips Scrappey during window). */
  scrappeyAccountHold?: { status: number; remainingMs: number };
};

// ─── Constants ───────────────────────────────────────────────────────────────

/** Cache TTL in milliseconds (5 minutes) */
const CACHE_TTL_MS = 5 * 60 * 1000;

/** Keep an optional cache lookup from delaying the fetch lanes. */
const CACHE_LOOKUP_DEADLINE_MS = 2_000;

const HOT_CACHE_MAX_BYTES = 4 * 1024 * 1024;
const HOT_CACHE_MAX_ENTRIES = 128;

/** Virtual threadId namespace for URL cache - never a real chat thread */
const CACHE_THREAD_ID = "url-fetch-cache";
const CACHE_READ_FAILED = Symbol("URL cache read failed");

// ─── Cache helpers ────────────────────────────────────────────────────────────

/** Shared expiry keys of the scraper lane memory (hashed URLs, hostnames). */
const FETCH_LANE_MEMORY_KEY_PREFIX = "fetch-url:lane:";

function laneMemoryStore(kind: string): SharedExpiryStore {
  return createSharedExpiryStore(
    `${FETCH_LANE_MEMORY_KEY_PREFIX}${kind}:`,
    realtimeRedisKv,
  );
}

function cacheKey(url: string): string {
  return createHash("sha256").update(url).digest("hex").slice(0, 16);
}

function cacheFilename(url: string): string {
  return `${cacheKey(url)}.md`;
}

function cacheFileIdPrefix(url: string): string {
  const key = cacheKey(url);
  return `${key.slice(0, 8)}-${key.slice(8, 12)}-`;
}

async function readFromCache(
  url: string,
  signal: AbortSignal,
  setPhase: (phase: NonNullable<CacheLookupEvidence["phase"]>) => void,
): Promise<string | null | typeof CACHE_READ_FAILED> {
  try {
    const adapter = getStorageAdapter();
    const filename = cacheFilename(url);
    const now = Date.now();
    const files = await adapter.listFilesByThread(CACHE_THREAD_ID, {
      signal,
      strict: true,
      uploadedAfter: new Date(now - CACHE_TTL_MS),
      fileIdPrefix: cacheFileIdPrefix(url),
    });
    const metadata = files
      .filter((file) => file.originalFilename === filename)
      .toSorted((a, b) => b.uploadedAt.getTime() - a.uploadedAt.getTime())[0];
    if (signal.aborted || !metadata) {
      return null;
    }

    setPhase("content");
    const stored = await adapter.readFileBytes(metadata.id, CACHE_THREAD_ID);
    if (!stored?.bytes.byteLength) {
      return CACHE_READ_FAILED;
    }

    return stored.bytes.toString("utf-8");
  } catch {
    return CACHE_READ_FAILED;
  }
}

/** Undefined means the cache deadline expired and the scrape can start. */
async function readFromCacheWithinBudget(url: string): Promise<{
  cached: string | null | typeof CACHE_READ_FAILED | undefined;
  phase: NonNullable<CacheLookupEvidence["phase"]>;
}> {
  const controller = new AbortController();
  let phase: NonNullable<CacheLookupEvidence["phase"]> = "prefix-list";
  let timer: ReturnType<typeof setTimeout> | undefined;
  const deadline = new Promise<undefined>((resolve) => {
    timer = setTimeout(() => {
      resolve(undefined);
      controller.abort();
    }, CACHE_LOOKUP_DEADLINE_MS);
  });
  try {
    const cached = await Promise.race([
      readFromCache(url, controller.signal, (nextPhase) => {
        phase = nextPhase;
      }),
      deadline,
    ]);
    return { cached, phase };
  } finally {
    clearTimeout(timer);
  }
}

async function writeToCache(url: string, content: string): Promise<void> {
  try {
    const adapter = getStorageAdapter();
    const buffer = Buffer.from(content, "utf-8");
    await adapter.uploadFile(buffer, {
      filename: cacheFilename(url),
      mimeType: "text/markdown",
      threadId: CACHE_THREAD_ID,
      fileIdPrefix: cacheFileIdPrefix(url),
    });
  } catch {
    // Cache write failures are non-fatal
  }
}

// ─── FetchUrlService ──────────────────────────────────────────────────────────

/** Whether trying the other Scrappey mode could recover this failure. */
export function shouldRetryScrapeMode(failure: {
  blockedByPolicy?: true;
  failureStage?: ScrapeResponseEvidence["failureStage"];
  isCallerError?: boolean;
  solutionVerified?: boolean;
  upstreamStatus?: number;
  targetStatusCode?: number;
}): boolean {
  if (
    failure.blockedByPolicy ||
    failure.isCallerError ||
    failure.failureStage === "target-no-content"
  ) {
    return false;
  }
  const target = failure.targetStatusCode;
  // Keep reporting known target refusals immediately. A proxy authentication
  // or explicitly unverified status can recover in plain-request mode.
  if (
    failure.solutionVerified !== false &&
    target !== undefined &&
    target >= 400 &&
    target < 500 &&
    target !== 407
  ) {
    return false;
  }
  const status = failure.upstreamStatus;
  // No headers / dropped body / empty 2xx solution, or a scraper 5xx.
  return status === undefined || status < 300 || status >= 500;
}

function describeScraperTransportError(
  error: Error,
): Pick<
  ScrapeResponseEvidence,
  "transportErrorName" | "transportCode" | "transportSyscall"
> {
  const { name } = error;
  let transportCode: string | undefined;
  let transportSyscall: ScrapeResponseEvidence["transportSyscall"];
  for (const source of [error.cause, error]) {
    if (!source || typeof source !== "object") {
      continue;
    }
    if (
      transportCode === undefined &&
      "code" in source &&
      typeof source.code === "string" &&
      /^(?:E[A-Z0-9_]{2,32}|UND_ERR_[A-Z_]{1,32}|CERT_HAS_EXPIRED|CERT_NOT_YET_VALID|DEPTH_ZERO_SELF_SIGNED_CERT|SELF_SIGNED_CERT_IN_CHAIN|UNABLE_TO_VERIFY_LEAF_SIGNATURE|UNABLE_TO_GET_ISSUER_CERT_LOCALLY)$/.test(
        source.code,
      )
    ) {
      transportCode = source.code;
    }
    if (transportSyscall === undefined && "syscall" in source) {
      const { syscall } = source;
      if (
        syscall === "getaddrinfo" ||
        syscall === "connect" ||
        syscall === "read" ||
        syscall === "write"
      ) {
        transportSyscall = syscall;
      }
    }
  }
  return {
    transportCode,
    transportSyscall,
    transportErrorName:
      name === "AbortError" ||
      name === "TimeoutError" ||
      name === "TypeError" ||
      name === "Error"
        ? name
        : "other",
  };
}

type TargetUrlEvidence = Readonly<{
  reportedRelation:
    | "unreported"
    | "different-origin"
    | "different-path"
    | "different-query"
    | "same-url";
  requestedPathDepth: number;
  requestedPathTag: string;
  requestedHasQuery: boolean;
}>;

/** Compare the target addresses without retaining their paths or query values. */
function describeTargetUrl(
  requestUrl: string,
  reportedUrl: string | undefined,
): TargetUrlEvidence | undefined {
  const requested = URL.parse(requestUrl);
  if (!requested) {
    return undefined;
  }
  const reported = reportedUrl ? URL.parse(reportedUrl) : null;
  let reportedRelation: TargetUrlEvidence["reportedRelation"] = "unreported";
  if (reported?.protocol === "http:" || reported?.protocol === "https:") {
    if (reported.origin !== requested.origin) {
      reportedRelation = "different-origin";
    } else if (reported.pathname !== requested.pathname) {
      reportedRelation = "different-path";
    } else if (reported.search !== requested.search) {
      reportedRelation = "different-query";
    } else {
      reportedRelation = "same-url";
    }
  }
  return {
    reportedRelation,
    requestedPathDepth: Math.min(
      requested.pathname.split("/").filter(Boolean).length,
      16,
    ),
    requestedPathTag: cacheKey(requested.origin + requested.pathname),
    requestedHasQuery: requested.search.length > 0,
  };
}

/**
 * Our direct lane got the site's verified 403/429 and every scraper lane
 * failed against its wall: a request lane reported an unsolved challenge
 * and no lane got past it (the others hit their deadline or also reported
 * the challenge). A supplier outage without a challenge never counts.
 */
export function challengeWallBeatScrapers(
  directLane: DirectLaneEvidence | undefined,
  phases: readonly ScrapeAttempt[],
): boolean {
  if (
    directLane?.outcome !== "http-status" ||
    (directLane.status !== 403 && directLane.status !== 429) ||
    phases.length === 0
  ) {
    return false;
  }
  const unsolved = (phase: ScrapeAttempt): boolean =>
    phase.providerStepEvidence?.supplierError?.reportsUnsolvedChallenge ===
    true;
  return (
    phases.some(unsolved) &&
    phases.every(
      (phase) =>
        !phase.ok &&
        phase.cancelledByHedge !== true &&
        (unsolved(phase) || phase.deadlineFired),
    )
  );
}

/** The value, or undefined when it takes longer than `ms`. */
async function settledWithin<T>(
  value: Promise<T>,
  ms: number,
): Promise<T | undefined> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<undefined>((resolve) => {
    timer = setTimeout(() => resolve(undefined), ms);
  });
  try {
    return await Promise.race([value, late]);
  } finally {
    clearTimeout(timer);
  }
}

/** A lane that never wins the race: it ends with the race, nothing waits on it. */
function neverSettles<T>(): Promise<T> {
  return new Promise<T>((): void => {
    // Intentionally never resolves.
  });
}

class FetchUrlService {
  /**
   * Scrappey solves anti-bot pages in a real browser; ordinary pages (Google
   * Books, Open Library, fandom wikis, AliExpress) regularly passed 30 s, and
   * every such run came back as a timeout (prod error log, Aug-Nov 2026).
   * Browser and plain-request headers have separate limits. Each can then
   * use its body-read grace period after headers arrive.
   */
  readonly BROWSER_DEADLINE_MS = 50_000;
  /** Plain-request fallback: no rendering, so a page answers in seconds. */
  readonly REQUEST_MODE_DEADLINE_MS = 25_000;
  /**
   * Once Scrappey has already sent response headers (e.g. an HTTP 200 body
   * arriving right before the headers deadline), guarantee enough room to
   * finish reading and decoding the response body instead of aborting mid-read.
   */
  readonly BODY_READ_GRACE_MS = 10_000;
  /** Budget used to calculate the time left for alternate fetch lanes. */
  readonly TIMEOUT = this.BROWSER_DEADLINE_MS + this.REQUEST_MODE_DEADLINE_MS;
  /**
   * A browser run with no answer after this long is quiet: request mode then
   * starts beside it and the first verified answer wins (orchestrator
   * 2026-12-06). Prod 2026-12-05/06: browser successes answered in
   * 9.5-27.8 s (median ~13 s), while quiet browser runs on first-visit hosts
   * sat until the 50 s deadline and request mode then returned the page in
   * 2.8-4 s (kHcXkgXx1GUp5HH9 slow turns). Nothing is aborted on this mark;
   * it only starts the second lane. A verified denial in request mode can
   * skip the hedge on the same URL while the browser route still works.
   */
  readonly BROWSER_QUIET_HEDGE_MS = 12_000;
  /**
   * Start our own plain fetch with the first scraper lane (see
   * hedgedScrappeyAttempts). Lane-sequencing tests switch it off so their
   * scripted fetch answers reach the lane under test.
   */
  readonly EARLY_DIRECT_PROBE = true;
  /** How long a second vendor waits for our own running fetch's verdict. */
  readonly OWN_FETCH_VERDICT_MS = 3_000;
  /**
   * Hosts where the request lane just beat a quiet browser. Their other pages
   * start both lanes at once: prod 2026-12-07 (kHcXkg) one turn fetched four
   * pages of one site and each waited the full quiet mark again before the
   * request lane answered (16.9-23 s per page, 4-9 s of real fetching).
   * The browser lane still runs, so a page that needs rendering still wins.
   */
  private quietBrowserHosts = laneMemoryStore("quiet-browser-host");
  /**
   * Hosts whose anti-bot challenge the request lane cannot pass while the
   * browser lane solves it. prod 2026-12-07 (kHcXkg): a publisher answered
   * the browser after 20.4 s of supplier time while every hedged request
   * lane failed with "Cloudflare was not solved on requestType request".
   * Their pages go straight to the browser lane: no extra request call at
   * the quiet mark. If the browser fails, the request fallback uses the
   * premium pool because the default pool already failed the challenge.
   */
  private browserHosts = laneMemoryStore("browser-host");
  /** Exact URLs where request mode was refused while the browser answered. */
  private browserOnlyUrls = laneMemoryStore("browser-only-url");
  /** Exact URLs where a verified challenge made the direct lane worth trying first. */
  private challengeWallUrls = laneMemoryStore("challenge-wall-url");
  private readonly CHALLENGE_WALL_MEMORY_MS = 6 * 60 * 60 * 1000;
  /**
   * Hosts that answered a verified 403 or 429 in the last
   * HOST_REFUSAL_MEMORY_MS. prod 2026-12-07 21:01 (yM6fG744NllD3z5M): a model
   * fetched seven guessed pages of one Vercel site in parallel; the site
   * answered 404 five times, then 403, and the next fetch got no headers on
   * either lane (50 s browser, 25 s request through a Polish exit) while
   * other fetches of this process received scraper headers. The site was
   * holding our exits after refusing them, not the supplier failing.
   */
  private readonly hostRefusals = new Map<
    string,
    { statusCode: number; at: number }
  >();
  private readonly HOST_REFUSAL_MEMORY_MS = 2 * 60 * 1000;
  /**
   * Short probe hold after Scrappey refuses our proxy account (401/402/403 at
   * proxy-status with no target status, prod NFPgzcwOJ1 2026-12-13/14: 112+
   * consecutive 403s across unrelated hosts). During the hold, fetches skip
   * hammering Scrappey and go straight to `fetchDirect(url)`. When the hold
   * expires, the next fetch probes Scrappey once so recovery is automatic and
   * an ongoing outage still surfaces a fresh error per probe window.
   */
  private readonly SCRAPPEY_ACCOUNT_HOLD_MS = 5 * 60 * 1000;
  private scrappeyAccountHold: {
    until: number;
    upstreamStatus: number;
  } | null = null;
  private readonly REQUEST_MODE_PREFERENCE_MS = 30 * 60 * 1000;
  /**
   * A site whose anti-bot challenge the supplier reported unsolved in request
   * mode keeps that protection for hours, not minutes. prod 01WZYSiY_a6BbeGc
   * 2026-12-20..27: 8-22 such recoveries a day, each paying the browser's
   * 12 s quiet mark, a request call and a premium call (two error rows)
   * before the browser answered at 23-32 s. The newest evidence still
   * replaces this memory.
   */
  private readonly BROWSER_HOST_MEMORY_MS = 6 * 60 * 60 * 1000;
  private readonly MAX_REQUEST_MODE_PREFERENCES = 256;
  /**
   * Lane memory (request-mode URLs, quiet-browser and browser hosts,
   * browser-only URLs) is shared across nodes and deploys like the
   * direct-first hosts: in process memory every deploy forgot it.
   */
  private requestModeUrls = laneMemoryStore("request-url");
  /**
   * Hosts learned direct-first from outcomes, shared across nodes and
   * deploys (prod mW-EEw416SCSk-3U: docs.stripe.com was learned 12-18 21:19
   * in one process's memory, every deploy forgot it, and the paid scraper
   * failed on it again).
   */
  private readonly directFirstLearned: SharedExpiryStore =
    createSharedExpiryStore(DIRECT_FIRST_LEARNED_KEY_PREFIX, realtimeRedisKv);
  private activeScrappeyAttempts = 0;
  private readonly scraperHeadersReceived: Record<ScrapeMode, number> = {
    browser: 0,
    request: 0,
  };
  private readonly hotCache = new Map<
    string,
    { content: string; byteLength: number; expiresAt: number }
  >();
  private hotCacheBytes = 0;

  /** Forget this process's lane memory (tests; Redis keys keep their TTL). */
  clearLaneMemoryForTest(): void {
    this.quietBrowserHosts = laneMemoryStore("quiet-browser-host");
    this.browserHosts = laneMemoryStore("browser-host");
    this.browserOnlyUrls = laneMemoryStore("browser-only-url");
    this.requestModeUrls = laneMemoryStore("request-url");
    this.challengeWallUrls = laneMemoryStore("challenge-wall-url");
  }

  /** Clear any active Scrappey account hold (tests and explicit resets). */
  clearScrappeyAccountHold(): void {
    this.scrappeyAccountHold = null;
  }

  private activeScrappeyAccountHold(): {
    until: number;
    upstreamStatus: number;
  } | null {
    if (!this.scrappeyAccountHold) {
      return null;
    }
    if (this.scrappeyAccountHold.until <= Date.now()) {
      this.scrappeyAccountHold = null;
      return null;
    }
    return this.scrappeyAccountHold;
  }

  private isSupplierAccountRefusal(
    result: Extract<FetchResult<ScrappeyResponse>, { ok: false }>,
  ): { upstreamStatus: number } | null {
    const attempts = result.scraperAttempts ?? [];
    if (
      result.isCallerError ||
      result.urlRejection !== undefined ||
      attempts.length === 0
    ) {
      return null;
    }
    const allAccountRefusal = attempts.every(
      (attempt) =>
        !attempt.ok &&
        attempt.failureStage === "proxy-status" &&
        (attempt.upstreamStatus === 401 ||
          attempt.upstreamStatus === 402 ||
          attempt.upstreamStatus === 403) &&
        attempt.targetStatusCode === undefined &&
        attempt.providerStepEvidence?.supplierAccessRefusal?.reportedReason !==
          "domain-blocked",
    );
    const status = attempts[0]?.upstreamStatus;
    return allAccountRefusal && status !== undefined
      ? { upstreamStatus: status }
      : null;
  }

  private forgetHotCacheEntry(urlKey: string): void {
    const entry = this.hotCache.get(urlKey);
    if (entry) {
      this.hotCache.delete(urlKey);
      this.hotCacheBytes -= entry.byteLength;
    }
  }

  private rememberHotCacheEntry(urlKey: string, content: string): void {
    const byteLength = Buffer.byteLength(content);
    if (byteLength > HOT_CACHE_MAX_BYTES) {
      return;
    }
    this.forgetHotCacheEntry(urlKey);
    this.hotCache.set(urlKey, {
      content,
      byteLength,
      expiresAt: Date.now() + CACHE_TTL_MS,
    });
    this.hotCacheBytes += byteLength;
    for (const key of this.hotCache.keys()) {
      if (
        this.hotCacheBytes <= HOT_CACHE_MAX_BYTES &&
        this.hotCache.size <= HOT_CACHE_MAX_ENTRIES
      ) {
        break;
      }
      this.forgetHotCacheEntry(key);
    }
  }

  private cachedResult(
    url: string,
    content: string,
    cacheLookup: CacheLookupEvidence,
  ): FetchResult<FetchUrlResult> & { cacheLookup: CacheLookupEvidence } {
    return {
      ok: true,
      cacheLookup,
      data: {
        url,
        // Entries cached before inline images were stripped.
        content: stripInlineImageData(content),
        statusCode: 200,
        timeElapsed: 0,
        timestamp: Date.now(),
      },
    };
  }

  private isReusableRequestOutcome(
    attempt: ScrapeAttempt | undefined,
    notFoundRedirect: "none" | "same-origin" | "root-origin" = "none",
  ): boolean {
    const url = attempt?.targetUrlEvidence;
    return (
      attempt?.mode === "request" &&
      attempt.providerStepEvidence?.premiumProxy !== true &&
      (attempt.failureStage === "target-no-content" ||
        (attempt.failureStage === "target-status" &&
          (attempt.targetStatusCode === 401 ||
            attempt.targetStatusCode === 403 ||
            attempt.targetStatusCode === 404 ||
            attempt.targetStatusCode === 429))) &&
      attempt.solutionVerified === true &&
      (url?.reportedRelation === "same-url" ||
        (notFoundRedirect !== "none" &&
          attempt.targetStatusCode === 404 &&
          url !== undefined &&
          !url.requestedHasQuery &&
          (url.reportedRelation === "different-path" ||
            (notFoundRedirect === "root-origin" &&
              url.reportedRelation === "different-origin" &&
              url.requestedPathDepth === 0))))
    );
  }

  private isBrowserTransportDeadline(
    attempt: ScrapeAttempt | undefined,
  ): boolean {
    return (
      attempt?.mode === "browser" &&
      attempt.deadlineFired &&
      (attempt.failureStage === "proxy-headers" ||
        (attempt.failureStage === "proxy-body" &&
          attempt.proxyBodyRead === "deadline"))
    );
  }

  private isBrowserProxyAuthenticationFailure(
    attempt: ScrapeAttempt | undefined,
  ): boolean {
    return (
      attempt?.mode === "browser" &&
      attempt.targetStatusCode === 407 &&
      (attempt.failureStage === "proxy-result" ||
        (attempt.failureStage === "proxy-status" &&
          attempt.upstreamStatus === 500 &&
          (attempt.proxyErrorCode === "CODE-0048" ||
            attempt.proxyErrorCode === "CODE-0050" ||
            attempt.proxyErrorCode === "CODE-0053" ||
            attempt.proxyErrorCode === "CODE-0059")))
    );
  }

  private isBrowserCode0021Failure(
    attempt: ScrapeAttempt | undefined,
  ): boolean {
    return (
      attempt?.mode === "browser" &&
      attempt.failureStage === "proxy-status" &&
      attempt.upstreamStatus === 500 &&
      attempt.proxyErrorCode === "CODE-0021" &&
      attempt.solutionVerified === false
    );
  }

  private isBrowserMissingTargetStatusFailure(
    attempt: ScrapeAttempt | undefined,
  ): boolean {
    return (
      attempt?.mode === "browser" &&
      attempt.failureStage === "proxy-body" &&
      attempt.invalidTargetStatusShape === "missing" &&
      attempt.solutionVerified === true
    );
  }

  private async isQuietBrowserHost(url: string): Promise<boolean> {
    const host = URL.parse(url)?.hostname;
    return (
      host !== undefined &&
      (await this.quietBrowserHosts.until(host, Date.now())) !== undefined
    );
  }

  private async rememberQuietBrowserHost(url: string): Promise<void> {
    const host = URL.parse(url)?.hostname;
    if (host === undefined) {
      return;
    }
    // One lane decision per host: the newest evidence wins.
    await this.browserHosts.forget(host);
    const now = Date.now();
    await this.quietBrowserHosts.record(
      host,
      now + this.REQUEST_MODE_PREFERENCE_MS,
      now,
    );
  }

  private static hostOf(url: string): string | undefined {
    return URL.parse(url)?.hostname;
  }

  private async directFirstSource(
    url: string,
  ): Promise<DirectFirstEvidence["source"] | undefined> {
    const host = FetchUrlService.hostOf(url);
    if (host === undefined) {
      return undefined;
    }
    if (
      (await this.challengeWallUrls.until(cacheKey(url), Date.now())) !==
      undefined
    ) {
      return "challenge-wall";
    }
    if (
      DIRECT_FIRST_SEED_HOSTS.has(host) ||
      isOwnPublicPage(url, coreEnv.NEXT_PUBLIC_APP_URL)
    ) {
      return "seed";
    }
    return (await this.directFirstLearned.until(host, Date.now())) === undefined
      ? undefined
      : "learned";
  }

  private async learnDirectFirstHost(url: string): Promise<void> {
    const host = FetchUrlService.hostOf(url);
    if (host === undefined) {
      return;
    }
    const now = Date.now();
    await this.directFirstLearned.record(
      host,
      now + DIRECT_FIRST_LEARNED_MS,
      now,
    );
  }

  /** A blocked host leaves the learned list; seeds are retried after it. */
  private async forgetDirectFirstHost(url: string): Promise<void> {
    const host = FetchUrlService.hostOf(url);
    if (host !== undefined) {
      await this.directFirstLearned.forget(host);
    }
  }

  private async isBrowserHost(url: string): Promise<boolean> {
    const host = FetchUrlService.hostOf(url);
    return (
      host !== undefined &&
      (await this.browserHosts.until(host, Date.now())) !== undefined
    );
  }

  rememberHostRefusal(url: string, statusCode: number): void {
    const host = FetchUrlService.hostOf(url);
    if (host === undefined) {
      return;
    }
    this.hostRefusals.delete(host);
    this.hostRefusals.set(host, { statusCode, at: Date.now() });
    if (this.hostRefusals.size > this.MAX_REQUEST_MODE_PREFERENCES) {
      const oldest = this.hostRefusals.keys().next().value;
      if (oldest !== undefined) {
        this.hostRefusals.delete(oldest);
      }
    }
  }

  recentHostRefusal(
    url: string,
  ): { statusCode: number; msSinceRefusal: number } | undefined {
    const host = FetchUrlService.hostOf(url);
    const refusal =
      host === undefined ? undefined : this.hostRefusals.get(host);
    if (host === undefined || refusal === undefined) {
      return undefined;
    }
    const msSinceRefusal = Date.now() - refusal.at;
    if (msSinceRefusal > this.HOST_REFUSAL_MEMORY_MS) {
      this.hostRefusals.delete(host);
      return undefined;
    }
    return { statusCode: refusal.statusCode, msSinceRefusal };
  }

  async rememberChallengeWall(url: string): Promise<void> {
    const now = Date.now();
    await this.challengeWallUrls.record(
      cacheKey(url),
      now + this.CHALLENGE_WALL_MEMORY_MS,
      now,
    );
  }

  private async rememberBrowserHost(url: string): Promise<void> {
    const host = FetchUrlService.hostOf(url);
    if (host === undefined) {
      return;
    }
    // One lane decision per host: the newest evidence wins.
    await this.quietBrowserHosts.forget(host);
    const now = Date.now();
    await this.browserHosts.record(
      host,
      now + this.BROWSER_HOST_MEMORY_MS,
      now,
    );
  }

  private async rememberRequestMode(urlKey: string): Promise<void> {
    const now = Date.now();
    await this.requestModeUrls.record(
      urlKey,
      now + this.REQUEST_MODE_PREFERENCE_MS,
      now,
    );
  }

  async fetchUrl(
    url: string,
    fetchImpl: typeof globalThis.fetch,
    checkHostedRedirects = false,
  ): Promise<FetchUrlOutcome> {
    const validateResult = this.validateUrl(url);
    if (!validateResult.ok) {
      return validateResult;
    }
    if (hostedFetchBlock(url)) {
      return this.policyBlocked();
    }

    // Reuse a freshly scraped page while its shared storage write finishes,
    // even if enumerating the shared cache is currently slow.
    const urlKey = cacheKey(url);
    const cacheStartedAt = performance.now();
    const hot = this.hotCache.get(urlKey);
    if (hot && hot.expiresAt > Date.now()) {
      return this.cachedResult(url, hot.content, {
        elapsedMs: Math.round(performance.now() - cacheStartedAt),
        outcome: "hit",
        source: "memory",
      });
    }
    this.forgetHotCacheEntry(urlKey);

    const { cached, phase } = await readFromCacheWithinBudget(url);
    const cacheLookup: CacheLookupEvidence = {
      elapsedMs: Math.round(performance.now() - cacheStartedAt),
      source: "storage",
      phase,
      outcome:
        cached === undefined
          ? "deadline"
          : cached === CACHE_READ_FAILED
            ? "read-failed"
            : cached === null
              ? "miss"
              : "hit",
    };
    if (typeof cached === "string") {
      return this.cachedResult(url, cached, cacheLookup);
    }

    const preference = await this.requestModeUrls.until(urlKey, Date.now());
    const remaining = preference === undefined ? null : preference - Date.now();
    const preferRequest = remaining !== null && remaining > 0;
    const requestModePreference: RequestModePreferenceEvidence = {
      prior:
        preference === undefined
          ? "absent"
          : preferRequest
            ? "active"
            : "expired",
      saved: false,
      remainingMsAtStart: remaining,
      // Shared across nodes now (requestModeUrls): no local count to report.
      trackedUrlsAtStart: 0,
      retiredBy: null,
      evictionCount: 0,
      directFirst: null,
    };
    const hosted = isHostedFetch();
    const useScrappey = hosted && Boolean(agentEnv.SCRAPPEY_API_KEY);
    const useScrapingBee = hosted && Boolean(agentEnv.SCRAPINGBEE_API_KEY);
    const directOnly = !useScrappey && !useScrapingBee;
    const activeHold = useScrappey ? this.activeScrappeyAccountHold() : null;
    let scrappeyResponse: ScrappeyResponse;
    let directLane: DirectLaneEvidence | undefined;
    let holdEvidence: { status: number; remainingMs: number } | undefined;
    let scrappeyResult: FetchResult<ScrappeyResponse>;
    let firstAttempt: ScrapeAttempt | undefined;
    let secondAttempt: ScrapeAttempt | undefined;

    const accountHoldDirect =
      activeHold !== null && this.recentHostRefusal(url) === undefined;
    let directFirstResult: DirectLaneResult | undefined;
    const directFirstSource =
      accountHoldDirect || directOnly
        ? undefined
        : await this.directFirstSource(url);
    if (directFirstSource !== undefined) {
      directFirstResult = await fetchDirect(
        url,
        fetchImpl,
        DIRECT_FIRST_DEADLINE_MS,
      );
      if (directFirstResult.ok) {
        if (directFirstSource === "challenge-wall") {
          await this.challengeWallUrls.forget(urlKey);
        } else {
          await this.learnDirectFirstHost(url);
        }
      } else {
        if (targetRefusedByPolicy(directFirstResult.evidence)) {
          return this.policyBlocked();
        }
        const blocked = isDirectBlock(directFirstResult.evidence);
        if (isHostWideDirectBlock(directFirstResult.evidence)) {
          await this.forgetDirectFirstHost(url);
        }
        requestModePreference.directFirst = {
          source: directFirstSource,
          outcome: directFirstResult.evidence.outcome,
          status: directFirstResult.evidence.status ?? null,
          blocked,
        };
        const robotsPolicyFailed =
          directFirstResult.evidence.outcome === "robots-disallowed" ||
          directFirstResult.evidence.outcome === "robots-unavailable" ||
          robotsPolicyTimedOut(directFirstResult.evidence) ||
          isRobotsPolicyReset(directFirstResult.evidence);
        const unsupportedFile =
          directFirstResult.evidence.outcome === "unsupported-content-type";
        if (robotsPolicyFailed || unsupportedFile) {
          // A direct 2xx already identified a file the page reader cannot
          // open. Hand the caller the download guidance without rendering it.
          return {
            ok: false,
            error: "Direct fetch could not read the page",
            failureStage: "direct-fetch",
            isCallerError: false,
            isTimeout: robotsPolicyTimedOut(directFirstResult.evidence),
            cacheLookup,
            requestModePreference,
            directLane: directFirstResult.evidence,
            directOnlyReason: unsupportedFile
              ? "unsupported-content-type"
              : "robots-policy",
          };
        }
        if (
          directFirstSource === "seed" &&
          directFirstResult.evidence.outcome === "http-status" &&
          (directFirstResult.evidence.status === 404 ||
            directFirstResult.evidence.status === 410)
        ) {
          // A static file host without bot protection says the file does not
          // exist. No scraper can find it (prod yM6fG744 2026-12-26: a 404
          // from raw.githubusercontent.com went through two scraper lanes and
          // answered the same 404 after 32 s).
          return {
            ok: false,
            error: `Target HTTP ${directFirstResult.evidence.status}.`,
            failureStage: "target-status",
            targetStatusCode: directFirstResult.evidence.status,
            solutionVerified: true,
            isCallerError: false,
            isTimeout: false,
            cacheLookup,
            requestModePreference,
            directLane: directFirstResult.evidence,
          };
        }
      }
    }

    if (activeHold && accountHoldDirect) {
      holdEvidence = {
        status: activeHold.upstreamStatus,
        remainingMs: Math.max(0, activeHold.until - Date.now()),
      };
    }
    if (directOnly || (holdEvidence && !useScrapingBee)) {
      const direct: DirectLaneResult = await fetchDirect(
        url,
        fetchImpl,
        this.REQUEST_MODE_DEADLINE_MS,
      );
      if (!direct.ok) {
        if (direct.evidence.outcome === "policy-blocked") {
          return this.policyBlocked();
        }
        return {
          ok: false,
          error: "Direct fetch could not read the page",
          failureStage: holdEvidence
            ? "proxy-status"
            : direct.evidence.outcome === "http-status"
              ? "target-status"
              : "direct-fetch",
          upstreamStatus: holdEvidence?.status,
          targetStatusCode: direct.evidence.status,
          solutionVerified: holdEvidence
            ? undefined
            : direct.evidence.outcome === "http-status",
          isCallerError: false,
          isTimeout: direct.evidence.outcome === "deadline",
          cacheLookup,
          requestModePreference,
          directLane: direct.evidence,
          directOnlyReason: directOnly
            ? hosted
              ? "no-render-provider"
              : "instance-mode"
            : undefined,
          scrappeyAccountHold: holdEvidence,
        };
      }
      directLane = direct.evidence;
      scrappeyResult = {
        ok: true,
        data: {
          solution: {
            response: direct.html,
            currentUrl: direct.currentUrl,
            statusCode: direct.statusCode,
          },
          timeElapsed: direct.evidence.elapsedMs,
          targetStatusReported: true,
        },
      };
      scrappeyResponse = scrappeyResult.data;
    } else if (directFirstResult?.ok && directFirstSource !== undefined) {
      requestModePreference.directFirst = {
        source: directFirstSource,
        outcome: "recovered",
        status: directFirstResult.evidence.status ?? null,
        blocked: false,
      };
      directLane = directFirstResult.evidence;
      scrappeyResult = {
        ok: true,
        data: {
          solution: {
            response: directFirstResult.html,
            currentUrl: directFirstResult.currentUrl,
            statusCode: directFirstResult.statusCode,
          },
          timeElapsed: directFirstResult.evidence.elapsedMs,
          targetStatusReported: true,
        },
      };
      scrappeyResponse = scrappeyResult.data;
    } else {
      const scraperStartedAt = performance.now();
      if (
        checkHostedRedirects &&
        (await hostedRenderRedirectBlocked(url, fetchImpl))
      ) {
        return this.policyBlocked();
      }
      const tryScrappey = useScrappey && !accountHoldDirect;
      // A host our resolver answers NXDOMAIN for does not exist (a retired
      // or invented domain): no scraper can load it, so no paid lane starts
      // (prod mW-EEw416SCSk-3U 2026-12-18 crdprocc.com: browser lane 407 and
      // request lane 500 at Scrappey while our own lookup said not found).
      if (tryScrappey) {
        const dnsStartedAt = performance.now();
        if ((await checkPublicHttpUrl(url)) === UNKNOWN_HOST_REFUSAL) {
          return {
            ok: false,
            error: "Target host does not exist",
            failureStage: "direct-fetch",
            isCallerError: false,
            isTimeout: false,
            cacheLookup,
            requestModePreference,
            directLane: {
              outcome: "ssrf-refused",
              refusal: UNKNOWN_HOST_REFUSAL,
              deadlineMs: this.REQUEST_MODE_DEADLINE_MS,
              elapsedMs: Math.round(performance.now() - dnsStartedAt),
            },
          };
        }
      }
      // Same budget as the direct lane after both scraper lanes failed.
      // One plain fetch per call: the early probe beside the browser lane,
      // the hedge stand-in and the fallback after both lanes failed all
      // read the same answer instead of fetching the page again.
      let directStandInRun: Promise<DirectLaneResult> | undefined;
      // The lanes run side by side, so a refusal has to end all of them. When
      // our own fetch finds that the page leads somewhere restricted, the
      // running scraper calls are aborted, none starts after it and no second
      // vendor gets the address. When a scraper lane settles the call, our
      // own fetch stops asking the site.
      const ownFetchCancel = new AbortController();
      const refused = new AbortController();
      const targetRefused =
        Promise.withResolvers<ReturnType<FetchUrlService["policyBlocked"]>>();
      const vendorFetch: typeof globalThis.fetch = Object.assign(
        (input: string | URL | Request, init?: RequestInit) =>
          refused.signal.aborted
            ? Promise.reject(
                new DOMException("Target refused by policy", "AbortError"),
              )
            : fetchImpl(input, {
                ...init,
                signal: init?.signal
                  ? combineAbortSignals([init.signal, refused.signal])
                  : refused.signal,
              }),
        { preconnect: fetchImpl.preconnect },
      );
      const directStandIn = (): Promise<DirectLaneResult> => {
        directStandInRun ??= (async (): Promise<DirectLaneResult> => {
          const budgetMs = Math.min(
            this.REQUEST_MODE_DEADLINE_MS,
            Math.round(this.TIMEOUT - (performance.now() - scraperStartedAt)),
          );
          return budgetMs > 0
            ? fetchDirect(url, fetchImpl, budgetMs, ownFetchCancel.signal)
            : {
                ok: false,
                evidence: {
                  outcome: "no-budget",
                  deadlineMs: budgetMs,
                  elapsedMs: 0,
                },
              };
        })().then((own) => {
          if (targetRefusedByPolicy(own.evidence)) {
            refused.abort();
            targetRefused.resolve(this.policyBlocked());
          }
          return own;
        });
        return directStandInRun;
      };
      scrappeyResult = tryScrappey
        ? await Promise.race([
            targetRefused.promise,
            this.fetchFromScrappey(
              url,
              vendorFetch,
              false,
              preferRequest,
              directStandIn,
            ),
          ])
        : {
            ok: false,
            error: "Primary render provider unavailable",
            failureStage: "proxy-status",
            upstreamStatus: holdEvidence?.status,
          };
      // Any other answer may still need our own fetch below as its fallback.
      if (scrappeyResult.ok || scrappeyResult.blockedByPolicy) {
        ownFetchCancel.abort();
      }
      if (!scrappeyResult.ok && scrappeyResult.blockedByPolicy) {
        return { ...scrappeyResult, cacheLookup, requestModePreference };
      }
      [firstAttempt, secondAttempt] = scrappeyResult.scraperAttempts ?? [];
      if (
        preference !== undefined &&
        (!preferRequest ||
          (!firstAttempt?.ok &&
            !firstAttempt?.cancelledByHedge &&
            !this.isReusableRequestOutcome(firstAttempt, "root-origin"))) &&
        (await this.requestModeUrls.until(urlKey, Date.now())) === preference
      ) {
        await this.requestModeUrls.forget(urlKey);
        requestModePreference.retiredBy = preferRequest
          ? "preferred-request-failed"
          : "expired";
      }

      if (!scrappeyResult.ok) {
        const accountRefusal = this.isSupplierAccountRefusal(scrappeyResult);
        if (accountRefusal) {
          this.scrappeyAccountHold = {
            until: Date.now() + this.SCRAPPEY_ACCOUNT_HOLD_MS,
            upstreamStatus: accountRefusal.upstreamStatus,
          };
        }
        // Reuse the lane that answered for this exact input. A verified 404
        // after a redirect can qualify after a browser timeout or missing
        // status. Cross-origin redirects qualify only from a queryless root.
        // The next request still follows redirects live from the original URL.
        const requestStatus = secondAttempt?.targetStatusCode;
        const browserDeadline = this.isBrowserTransportDeadline(firstAttempt);
        const browserMissingStatus =
          this.isBrowserMissingTargetStatusFailure(firstAttempt);
        if (
          this.isReusableRequestOutcome(
            secondAttempt,
            browserMissingStatus
              ? "root-origin"
              : browserDeadline
                ? "same-origin"
                : "none",
          ) &&
          (browserDeadline ||
            (requestStatus === 204 &&
              this.isBrowserCode0021Failure(firstAttempt) &&
              firstAttempt?.targetStatusCode === 204) ||
            ((requestStatus === 401 ||
              requestStatus === 403 ||
              requestStatus === 404) &&
              (this.isBrowserProxyAuthenticationFailure(firstAttempt) ||
                browserMissingStatus ||
                (this.isBrowserCode0021Failure(firstAttempt) &&
                  firstAttempt?.targetStatusCode === undefined))))
        ) {
          await this.rememberRequestMode(urlKey);
          requestModePreference.saved = true;
        }
        // Our own fetch already runs: let it say what the page is before the
        // address goes to a second vendor. It answers an ordinary page itself.
        if (
          useScrapingBee &&
          scrappeyResult.directStandIn === undefined &&
          directStandInRun !== undefined &&
          this.secondaryProviderEligible(scrappeyResult)
        ) {
          const own = await settledWithin(
            directStandInRun,
            this.OWN_FETCH_VERDICT_MS,
          );
          if (targetRefusedByPolicy(own?.evidence)) {
            return this.policyBlocked();
          }
          if (own && (own.ok || robotsForbidsRead(own.evidence))) {
            scrappeyResult = { ...scrappeyResult, directStandIn: own };
          }
        }
        if (
          !scrappeyResult.ok &&
          useScrapingBee &&
          scrappeyResult.directStandIn?.ok !== true &&
          !robotsForbidsRead(scrappeyResult.directStandIn?.evidence) &&
          this.secondaryProviderEligible(scrappeyResult)
        ) {
          const alternate = await Promise.race([
            targetRefused.promise,
            this.fetchAlternatePage(
              url,
              vendorFetch,
              Math.round(this.TIMEOUT - (performance.now() - scraperStartedAt)),
            ),
          ]);
          if (alternate && !alternate.ok) {
            return alternate;
          }
          if (alternate?.ok) {
            const { scraperAttempts, laneMemory } = scrappeyResult;
            scrappeyResult = { ...alternate, scraperAttempts, laneMemory };
          }
        }
      } else {
        this.scrappeyAccountHold = null;
      }

      if (scrappeyResult.ok) {
        if (directFirstSource === "challenge-wall") {
          await this.challengeWallUrls.forget(urlKey);
        }
        scrappeyResponse = scrappeyResult.data;
      } else {
        const { directStandIn: standIn, ...scraped } = scrappeyResult;
        if (targetRefusedByPolicy(standIn?.evidence)) {
          return this.policyBlocked();
        }
        const standInAnswered =
          standIn !== undefined &&
          (standIn.ok ||
            standIn.evidence.outcome === "unsupported-content-type" ||
            robotsForbidsRead(standIn.evidence));
        if (
          scraped.blockedByPolicy ||
          (tryScrappey &&
            !standInAnswered &&
            !this.directLaneEligible(url, scraped))
        ) {
          ownFetchCancel.abort();
          return { ...scraped, cacheLookup, requestModePreference };
        }
        // The direct lane gets what is left of the scraper budget, capped
        // like the request lane, so the tool still answers in time. A
        // stand-in that already ran during the hedge is that lane's answer.
        const direct: DirectLaneResult = standIn ?? (await directStandIn());
        if (targetRefusedByPolicy(direct.evidence)) {
          return this.policyBlocked();
        }
        if (!direct.ok) {
          return {
            ...scraped,
            cacheLookup,
            requestModePreference,
            directLane: direct.evidence,
            // Same download guidance as the direct-first lane.
            ...(direct.evidence.outcome === "unsupported-content-type" && {
              directOnlyReason: "unsupported-content-type" as const,
            }),
          };
        }
        directLane = direct.evidence;
        await this.learnDirectFirstHost(url);
        scrappeyResponse = {
          solution: {
            response: direct.html,
            currentUrl: direct.currentUrl,
            statusCode: direct.statusCode,
          },
          timeElapsed: direct.evidence.elapsedMs,
          targetStatusReported: true,
        };
      }
    }

    const conversionStartedAt = performance.now();
    // Plain text, Markdown, JSON, and CSS are already text. HTML conversion
    // strips markup-like literals, escapes Markdown syntax, and can time out on
    // large source files.
    const markdownResult = skipsHtmlConversion(directLane?.contentType)
      ? null
      : await convertHtmlInWorker(
          scrappeyResponse.solution.response,
          scrappeyResponse.solution.currentUrl,
        );
    const htmlConversionMs = Math.round(
      performance.now() - conversionStartedAt,
    );
    if (markdownResult && !markdownResult.ok) {
      return {
        ok: false,
        error: markdownResult.error,
        cacheLookup,
        requestModePreference,
        scraperAttempts: scrappeyResult.scraperAttempts,
        laneMemory: scrappeyResult.laneMemory,
        directLane,
        htmlConversionDetail: {
          status: markdownResult.conversionStatus,
          elapsedMs: htmlConversionMs,
          inputChars: scrappeyResponse.solution.response.length,
          workerEvidence: markdownResult.workerEvidence,
        },
      };
    }

    const content = markdownResult?.data ?? scrappeyResponse.solution.response;

    const browserAttempt = firstAttempt;
    const requestAttempt = secondAttempt;
    // Reuse a verified exact-URL page when the request lane beat a quiet
    // browser or recovered a failed browser run.
    if (
      browserAttempt?.mode === "browser" &&
      (browserAttempt.cancelledByHedge === true ||
        this.isBrowserTransportDeadline(browserAttempt) ||
        this.isBrowserMissingTargetStatusFailure(browserAttempt) ||
        this.isBrowserProxyAuthenticationFailure(browserAttempt) ||
        (browserAttempt.failureStage === "proxy-result" &&
          browserAttempt.upstreamStatus === 200 &&
          browserAttempt.proxyErrorCode === "CODE-0002" &&
          browserAttempt.solutionVerified === false &&
          browserAttempt.invalidTargetStatusShape === "missing") ||
        (browserAttempt.failureStage === "proxy-status" &&
          browserAttempt.upstreamStatus === 500 &&
          browserAttempt.proxyErrorCode === "CODE-0019") ||
        this.isBrowserCode0021Failure(browserAttempt)) &&
      requestAttempt?.mode === "request" &&
      // This preference launches the default pool, which did not prove a page
      // when only the premium pool succeeded.
      requestAttempt.providerStepEvidence?.premiumProxy !== true &&
      requestAttempt.solutionVerified === true &&
      // Any verified 2xx page: prod 2026-12-07 a publisher answered 203
      // (Non-Authoritative Information) and the host was never remembered.
      scrappeyResponse.solution.statusCode >= 200 &&
      scrappeyResponse.solution.statusCode < 300 &&
      requestAttempt.targetUrlEvidence?.reportedRelation === "same-url" &&
      content.trim().length > 0
    ) {
      await this.rememberRequestMode(urlKey);
      requestModePreference.saved = true;
      // The browser lane cannot report this host's status (a JSON or text
      // endpoint) or stayed quiet: its other URLs start both lanes at once.
      // Prod 12-19 11:00Z (27 request-mode recoveries vs a 5.5/h mean): one
      // run polled ntfy.envs.net with a new ?since= each time, so the
      // per-URL preference never matched and every poll waited for the
      // browser lane to fail first. A browser-first host can hit the same
      // deadline before starting its sequential request fallback
      // (prod f3lwIC6ILHzhInFS).
      if (
        browserAttempt.cancelledByHedge === true ||
        requestAttempt.hedgeStartedAtMs !== undefined ||
        this.isBrowserTransportDeadline(browserAttempt) ||
        this.isBrowserMissingTargetStatusFailure(browserAttempt)
      ) {
        await this.rememberQuietBrowserHost(url);
      }
    }

    if (
      scrappeyResponse.solution.statusCode === 200 &&
      scrappeyResponse.targetStatusReported
    ) {
      this.rememberHotCacheEntry(urlKey, content);
      // Cache entries represent successful content and replay as HTTP 200.
      void writeToCache(url, content);
    }

    return {
      ok: true,
      cacheLookup,
      ...(markdownResult && { htmlConversionMs }),
      requestModePreference,
      scraperAttempts: scrappeyResult.scraperAttempts,
      laneMemory: scrappeyResult.laneMemory,
      statuslessPageMode: scrappeyResult.ok
        ? scrappeyResult.statuslessPageMode
        : undefined,
      directLane,
      ...(holdEvidence && { scrappeyAccountHold: holdEvidence }),
      scrapingBeeMs: scrappeyResult.ok
        ? scrappeyResult.scrapingBeeMs
        : undefined,
      data: {
        url: scrappeyResponse.solution.currentUrl,
        content,
        statusCode: scrappeyResponse.solution.statusCode,
        timeElapsed: scrappeyResponse.timeElapsed,
        timestamp: Date.now(),
      },
    };
  }

  /**
   * Fetch a page's raw HTML through Scrappey (no cache, no Markdown). For
   * callers that parse page data themselves (embedded JSON on anti-bot sites).
   */
  async fetchRawHtml(
    url: string,
    fetchImpl: typeof globalThis.fetch,
    checkHostedRedirects = false,
  ): Promise<
    FetchResult<{ html: string; statusCode: number; currentUrl: string }>
  > {
    const validateResult = this.validateUrl(url);
    if (!validateResult.ok) {
      return validateResult;
    }
    if (hostedFetchBlock(url)) {
      return this.policyBlocked();
    }
    if (
      checkHostedRedirects &&
      isHostedFetch() &&
      (await hostedRenderRedirectBlocked(url, fetchImpl))
    ) {
      return this.policyBlocked();
    }
    const result: FetchResult<ScrappeyResponse> =
      isHostedFetch() &&
      agentEnv.SCRAPPEY_API_KEY &&
      !this.activeScrappeyAccountHold()
        ? await this.fetchFromScrappey(url, fetchImpl, true)
        : { ok: false, error: "Primary render provider unavailable" };
    const accountRefusal = !result.ok && this.isSupplierAccountRefusal(result);
    if (accountRefusal) {
      this.scrappeyAccountHold = {
        until: Date.now() + this.SCRAPPEY_ACCOUNT_HOLD_MS,
        upstreamStatus: accountRefusal.upstreamStatus,
      };
    }
    const alternate =
      isHostedFetch() && !result.ok && this.secondaryProviderEligible(result)
        ? await this.fetchAlternatePage(url, fetchImpl)
        : undefined;
    const selected = alternate
      ? {
          ...alternate,
          scraperAttempts: result.scraperAttempts,
          laneMemory: result.laneMemory,
        }
      : result;
    if (!selected.ok) {
      return selected;
    }
    return {
      ok: true,
      scraperAttempts: selected.scraperAttempts,
      laneMemory: selected.laneMemory,
      statuslessPageMode: selected.statuslessPageMode,
      scrapingBeeMs: selected.scrapingBeeMs,
      data: {
        html: selected.data.solution.response,
        statusCode: selected.data.solution.statusCode,
        currentUrl: selected.data.solution.currentUrl,
      },
    };
  }

  private policyBlocked(): Extract<FetchResult<never>, { ok: false }> {
    return {
      ok: false,
      error: "Target refused by hosted fetch policy",
      blockedByPolicy: true,
    };
  }

  private secondaryProviderEligible(
    result: Extract<FetchResult<ScrappeyResponse>, { ok: false }>,
  ): boolean {
    return (
      !result.blockedByPolicy &&
      !result.isCallerError &&
      result.failureStage !== "target-no-content" &&
      !result.scraperAttempts?.some(
        (attempt) =>
          attempt.providerStepEvidence?.supplierAccessRefusal
            ?.reportedReason === "domain-blocked" ||
          (attempt.solutionVerified === true &&
            attempt.targetStatusCode !== undefined &&
            (TERMINAL_VERIFIED_TARGET_STATUSES.has(attempt.targetStatusCode) ||
              attempt.targetStatusCode === 401 ||
              attempt.targetStatusCode === 403 ||
              attempt.targetStatusCode === 429)),
      )
    );
  }

  private async fetchAlternatePage(
    url: string,
    fetchImpl: typeof globalThis.fetch,
    budgetMs?: number,
  ): Promise<FetchResult<ScrappeyResponse> | undefined> {
    const alternate = await fetchFromScrapingBee(url, fetchImpl, budgetMs);
    if (alternate.outcome === "blocked") {
      return this.policyBlocked();
    }
    if (alternate.outcome !== "page") {
      return undefined;
    }
    return {
      ok: true,
      scrapingBeeMs: alternate.elapsedMs,
      data: {
        solution: {
          response: alternate.html,
          currentUrl: alternate.currentUrl,
          statusCode: alternate.statusCode,
        },
        timeElapsed: alternate.elapsedMs,
        targetStatusReported: true,
      },
    };
  }

  /** Try the other mode once when the first mode could not verify the page. */
  private async fetchFromScrappey(
    url: string,
    fetchImpl: typeof globalThis.fetch,
    allowTargetErrorHtml: boolean,
    preferRequest = false,
    directStandIn?: () => Promise<DirectLaneResult>,
  ): Promise<FetchResult<ScrappeyResponse>> {
    // GitHub serves raw repository files from its download origin. The
    // browser lane took 50 s to time out on a saved production sample that
    // plain request mode fetched in 4 s. Keep the browser fallback.
    const rawGithub = URL.parse(url)?.hostname === "raw.githubusercontent.com";
    const requestFirst = preferRequest || rawGithub;
    const attempts: ScrapeAttempt[] = [];
    const kept: KeptStatuslessPage = {};
    const urlKey = cacheKey(url);
    const browserOnlyUrl =
      !requestFirst && (await this.isBrowserOnlyUrl(urlKey));
    const browserHost =
      !requestFirst && !browserOnlyUrl && (await this.isBrowserHost(url));
    const quietBrowserHost =
      !requestFirst &&
      !browserOnlyUrl &&
      !browserHost &&
      (await this.isQuietBrowserHost(url));
    const laneMemory: FetchLaneMemory = preferRequest
      ? "request-url"
      : rawGithub
        ? "raw-github"
        : browserOnlyUrl
          ? "browser-only-url"
          : browserHost
            ? "browser-host"
            : quietBrowserHost
              ? "quiet-browser-host"
              : "none";
    if (!requestFirst && !browserOnlyUrl && !browserHost) {
      return keepStatuslessPage(
        {
          ...(await this.hedgedScrappeyAttempts(
            url,
            urlKey,
            fetchImpl,
            allowTargetErrorHtml,
            quietBrowserHost,
            kept,
            directStandIn,
          )),
          laneMemory,
        },
        kept,
      );
    }
    const firstRace = await this.attemptBesideStandIn(
      url,
      requestFirst ? "request" : "browser",
      fetchImpl,
      allowTargetErrorHtml,
      attempts,
      kept,
      directStandIn,
      () => this.recentHostRefusal(url) === undefined,
    );
    const first = firstRace.result;
    if (firstRace.standIn && !first.ok) {
      return keepStatuslessPage(
        {
          ...first,
          scraperAttempts: attempts,
          laneMemory,
          directStandIn: firstRace.standIn,
        },
        kept,
      );
    }
    if (first.ok || !shouldRetryScrapeMode(first)) {
      return keepStatuslessPage(
        { ...first, scraperAttempts: attempts, laneMemory },
        kept,
      );
    }
    const secondRace = await this.attemptBesideStandIn(
      url,
      requestFirst ? "browser" : "request",
      fetchImpl,
      allowTargetErrorHtml,
      attempts,
      kept,
      directStandIn,
      () => this.directStandInEligible(url, first),
      browserHost,
    );
    return keepStatuslessPage(
      {
        ...secondRace.result,
        scraperAttempts: attempts,
        laneMemory,
        ...(secondRace.standIn &&
          !secondRace.result.ok && { directStandIn: secondRace.standIn }),
      },
      kept,
    );
  }

  /**
   * One scraper attempt with our own fetch racing it. When the scraper lane
   * stays quiet past BROWSER_QUIET_HEDGE_MS the direct lane starts beside it;
   * if that answers (page, unsupported file, robots.txt disallow, policy
   * block) the scraper lane is cancelled as a hedge loser, not a failure
   * (prod yM6fG744NllD3z5M 2026-12-24: request lane silent to its 25 s
   * deadline, our own fetch had the page in 667 ms but only ran after it).
   * A direct lane that does not answer leaves the scraper lane running.
   */
  private async attemptBesideStandIn(
    url: string,
    mode: ScrapeMode,
    fetchImpl: typeof globalThis.fetch,
    allowTargetErrorHtml: boolean,
    attempts: ScrapeAttempt[],
    kept: KeptStatuslessPage,
    directStandIn: (() => Promise<DirectLaneResult>) | undefined,
    standInAllowed: () => boolean,
    premiumProxy = false,
  ): Promise<{
    result: FetchResult<ScrappeyResponse>;
    standIn?: DirectLaneResult;
  }> {
    if (directStandIn === undefined) {
      return {
        result: await this.timedScrappeyAttempt(
          url,
          mode,
          fetchImpl,
          allowTargetErrorHtml,
          attempts,
          kept,
          undefined,
          undefined,
          premiumProxy,
        ),
      };
    }
    const cancel = new AbortController();
    const run = this.timedScrappeyAttempt(
      url,
      mode,
      fetchImpl,
      allowTargetErrorHtml,
      attempts,
      kept,
      cancel.signal,
      undefined,
      premiumProxy,
    );
    let quietTimer: ReturnType<typeof setTimeout> | undefined;
    const quiet = new Promise<"quiet">((resolve) => {
      quietTimer = setTimeout(
        () => resolve("quiet"),
        this.BROWSER_QUIET_HEDGE_MS,
      );
    });
    const early = await Promise.race([run, quiet]);
    clearTimeout(quietTimer);
    if (early !== "quiet") {
      return { result: early };
    }
    if (!standInAllowed()) {
      return { result: await run };
    }
    const direct = directStandIn();
    const next = await Promise.race([
      run.then(() => "scraper" as const),
      direct.then(() => "direct" as const),
    ]);
    if (next === "direct") {
      const standIn = await direct;
      if (
        standIn.ok ||
        targetRefusedByPolicy(standIn.evidence) ||
        standIn.evidence.outcome === "unsupported-content-type" ||
        robotsForbidsRead(standIn.evidence)
      ) {
        cancel.abort();
        return { result: await run, standIn };
      }
    }
    return { result: await run };
  }

  /**
   * The direct lane runs when Scrappey failed at the supplier without a
   * verified site status or site-side network failure — either after both
   * scraper lanes failed, or immediately after a supplier access/account
   * refusal (401/402/403/429 at proxy-status, where retrying the second
   * Scrappey lane cannot help) — provided the caller's input was fine and the
   * host did not just refuse us (that answer stays the site's refusal).
   */
  private directLaneEligible(
    url: string,
    result: Extract<FetchResult<ScrappeyResponse>, { ok: false }>,
  ): boolean {
    const attempts = result.scraperAttempts ?? [];
    const modes = new Set(attempts.map((attempt) => attempt.mode));
    const supplierAccessRefusal =
      attempts.length > 0 &&
      attempts.every(
        (attempt) =>
          attempt.failureStage === "proxy-status" &&
          (attempt.upstreamStatus === 401 ||
            attempt.upstreamStatus === 402 ||
            attempt.upstreamStatus === 403 ||
            attempt.upstreamStatus === 429) &&
          attempt.targetStatusCode === undefined,
      );
    return (
      !result.isCallerError &&
      result.urlRejection === undefined &&
      ((modes.has("browser") && modes.has("request")) ||
        supplierAccessRefusal) &&
      attempts.every(
        (attempt) =>
          !attempt.ok &&
          attempt.failureStage?.startsWith("proxy-") === true &&
          !(
            attempt.solutionVerified === true &&
            attempt.targetStatusCode !== undefined &&
            attempt.targetStatusCode !== 407 &&
            // A challenge page answers the scraper's exit IP, not the
            // request: our own egress may still get the page (prod
            // iyXlKILosKDb3MJC 2026-12-19: ncbi.nlm.nih.gov gave the request
            // lane a reCAPTCHA with status 200 while the browser lane timed
            // out, and no direct attempt ran).
            attempt.error !== SCRAPER_BROWSER_CHALLENGE_ERROR
          ),
      ) &&
      this.recentHostRefusal(url) === undefined
    );
  }

  private async isBrowserOnlyUrl(urlKey: string): Promise<boolean> {
    return (await this.browserOnlyUrls.until(urlKey, Date.now())) !== undefined;
  }

  private async rememberBrowserOnlyUrl(urlKey: string): Promise<void> {
    const now = Date.now();
    await this.browserOnlyUrls.record(
      urlKey,
      now + this.REQUEST_MODE_PREFERENCE_MS,
      now,
    );
  }

  /**
   * Browser first; when it stays quiet past BROWSER_QUIET_HEDGE_MS, request
   * mode starts beside it and the first successful lane wins (the other is
   * cancelled). Without a hedge this is the plain browser-then-request
   * fallback. Attempts are reported browser first, request second.
   */
  private async hedgedScrappeyAttempts(
    url: string,
    urlKey: string,
    fetchImpl: typeof globalThis.fetch,
    allowTargetErrorHtml: boolean,
    quietBrowserHost: boolean,
    kept: KeptStatuslessPage,
    directStandIn?: () => Promise<DirectLaneResult>,
  ): Promise<FetchResult<ScrappeyResponse>> {
    const browserAttempts: ScrapeAttempt[] = [];
    const requestAttempts: ScrapeAttempt[] = [];
    const ordered = (): ScrapeAttempt[] => [
      ...browserAttempts,
      ...requestAttempts,
    ];
    const browserCancel = new AbortController();
    const requestCancel = new AbortController();
    const premiumCancel = new AbortController();
    const startedAt = performance.now();
    const browserRun = this.timedScrappeyAttempt(
      url,
      "browser",
      fetchImpl,
      allowTargetErrorHtml,
      browserAttempts,
      kept,
      browserCancel.signal,
    );
    let quietTimer: ReturnType<typeof setTimeout> | undefined;
    const quiet = new Promise<"quiet">((resolve) => {
      quietTimer = setTimeout(
        () => resolve("quiet"),
        quietBrowserHost ? 0 : this.BROWSER_QUIET_HEDGE_MS,
      );
    });
    // Our own plain fetch starts with the browser. Ordinary pages answer it in
    // well under a second, while the browser lane needs 10 to 30 s on a first
    // visit (prod 01WZYSiY_a6BbeGc / aBqiM7oj: every ordinary page of a host
    // not yet learned direct-first waited for the scraper). Only a page with
    // real text counts; a refusal, a challenge or an empty script shell leaves
    // the scraper lanes in charge exactly as before.
    const earlyDirect =
      directStandIn !== undefined &&
      this.EARLY_DIRECT_PROBE &&
      this.recentHostRefusal(url) === undefined
        ? directStandIn()
        : undefined;
    const challengeSeen = { current: false };
    void earlyDirect?.then((standIn) => {
      challengeSeen.current =
        !standIn.ok && standIn.evidence.challengeMarker !== undefined;
      return standIn;
    });
    const directWin: Promise<{ lane: "direct"; standIn: DirectLaneResult }> =
      earlyDirect === undefined
        ? neverSettles()
        : earlyDirect.then((standIn) =>
            standIn.ok && directPageHasContent(standIn)
              ? { lane: "direct" as const, standIn }
              : neverSettles(),
          );
    // A verified robots refusal can arrive before either vendor answers or
    // while a fallback is running. It settles the target policy for all lanes.
    const robotsWin: Promise<{ lane: "robots"; standIn: DirectLaneResult }> =
      earlyDirect === undefined
        ? neverSettles()
        : earlyDirect.then((standIn) =>
            robotsForbidsRead(standIn.evidence)
              ? { lane: "robots" as const, standIn }
              : neverSettles(),
          );
    const robotsWon = (
      standIn: DirectLaneResult,
      priorFailure?: Extract<FetchResult<ScrappeyResponse>, { ok: false }>,
    ): FetchResult<ScrappeyResponse> => {
      browserCancel.abort();
      requestCancel.abort();
      premiumCancel.abort();
      return {
        ...(priorFailure ?? {
          ok: false,
          error: "Direct fetch could not read the page",
          failureStage: "direct-fetch",
        }),
        scraperAttempts: ordered(),
        directStandIn: standIn,
      };
    };
    const directWon = async (
      standIn: DirectLaneResult,
    ): Promise<FetchResult<ScrappeyResponse>> => {
      browserCancel.abort();
      const browser = await browserRun;
      return browser.ok
        ? { ...browser, scraperAttempts: ordered() }
        : { ...browser, scraperAttempts: ordered(), directStandIn: standIn };
    };
    const early = await Promise.race([browserRun, quiet, directWin, robotsWin]);
    clearTimeout(quietTimer);
    if (typeof early === "object" && "lane" in early) {
      return early.lane === "robots"
        ? robotsWon(early.standIn)
        : directWon(early.standIn);
    }
    if (early !== "quiet") {
      if (early.ok || !shouldRetryScrapeMode(early)) {
        return { ...early, scraperAttempts: ordered() };
      }
      const fallback = await Promise.race([
        this.timedScrappeyAttempt(
          url,
          "request",
          fetchImpl,
          allowTargetErrorHtml,
          requestAttempts,
          kept,
          requestCancel.signal,
        ),
        robotsWin,
      ]);
      return "lane" in fallback
        ? robotsWon(fallback.standIn, early)
        : { ...fallback, scraperAttempts: ordered() };
    }

    // Our own fetch already met the site's anti-bot challenge: the default
    // request pool cannot pass one, so the hedge starts with the premium pool
    // at once instead of after that certain refusal (prod 01WZYSiY_a6BbeGc
    // 2026-12-27: 7.7 s and a second failed call before each recovery).
    const challenged = challengeSeen.current;
    const hedgeStartedAtMs = Math.round(performance.now() - startedAt);
    const requestRun = this.timedScrappeyAttempt(
      url,
      "request",
      fetchImpl,
      allowTargetErrorHtml,
      requestAttempts,
      kept,
      requestCancel.signal,
      hedgeStartedAtMs,
      challenged,
    );
    const first = await Promise.race([
      browserRun.then((result) => ({ lane: "browser" as const, result })),
      requestRun.then((result) => ({ lane: "request" as const, result })),
      directWin,
      robotsWin,
    ]);
    if (first.lane === "robots") {
      return robotsWon(first.standIn);
    }
    if (first.lane === "direct") {
      requestCancel.abort();
      return directWon(first.standIn);
    }
    if (
      first.result.ok ||
      first.result.blockedByPolicy ||
      (!first.result.ok &&
        first.result.solutionVerified === true &&
        first.result.failureStage === "target-status" &&
        first.result.targetStatusCode !== undefined &&
        TERMINAL_VERIFIED_TARGET_STATUSES.has(first.result.targetStatusCode))
    ) {
      (first.lane === "browser" ? requestCancel : browserCancel).abort();
      if (challenged && first.lane === "browser" && first.result.ok) {
        await this.rememberBrowserHost(url);
      }
      return { ...first.result, scraperAttempts: ordered() };
    }
    // The supplier says the default pool could not pass the site's anti-bot
    // challenge in request mode. Its premium pool can, in about 2 s (prod
    // 01WZYSiY_a6BbeGc 2026-12-19 09:38 www.patreon.com: request lane
    // CODE-0004, browser lane silent to its 50 s deadline, our own fetch got
    // a 403; the same request with premiumProxy answered the verified page).
    // It races the browser lane; whichever answers first wins. Cost: a
    // request-mode call bills 0.1 Scrappey balance with or without the
    // premium pool (balance delta of 4 live calls 2026-12-19: 0.4), a
    // browser call 1.0, failed calls nothing; the fixed fetch price
    // (FEATURE_COSTS.FETCH_URL_CONTENT) is set from the browser price.
    const premiumRun =
      !challenged &&
      first.lane === "request" &&
      this.isUnsolvedRequestChallenge(first.result)
        ? this.timedScrappeyAttempt(
            url,
            "request",
            fetchImpl,
            allowTargetErrorHtml,
            requestAttempts,
            kept,
            premiumCancel.signal,
            Math.round(performance.now() - startedAt),
            true,
          )
        : undefined;
    if (premiumRun) {
      const next = await Promise.race([
        browserRun.then(() => "browser" as const),
        premiumRun.then(() => "premium" as const),
        robotsWin,
      ]);
      if (typeof next === "object") {
        return robotsWon(next.standIn, first.result);
      }
      const premium = next === "premium" ? await premiumRun : undefined;
      if (premium && this.premiumAnswered(premium)) {
        browserCancel.abort();
        return { ...premium, scraperAttempts: ordered() };
      }
      if (next === "browser") {
        const browser = await browserRun;
        if (browser.ok || browser.blockedByPolicy) {
          premiumCancel.abort();
          // Same lane memory as the plain hedge below: without it every
          // later page of this host paid the request and premium calls
          // again (and logged both refusals) before the browser answered.
          if (browser.ok) {
            await this.rememberBrowserWin(url, urlKey, first.result);
          }
          return { ...browser, scraperAttempts: ordered() };
        }
        const late = await Promise.race([premiumRun, robotsWin]);
        if ("lane" in late) {
          return robotsWon(late.standIn, first.result);
        }
        if (this.premiumAnswered(late)) {
          return { ...late, scraperAttempts: ordered() };
        }
      }
    }
    // The request lane failed at the supplier while the browser still runs.
    // Our own plain fetch reads the same unrendered page the request lane
    // would have, so it stands in for it now instead of after the browser
    // deadline (prod cWfOefSy / yM6fG744 2026-12-18 12:45: request lane
    // CODE-0004 at 10 s, browser quiet until its 50 s deadline, then our own
    // fetch answered 200 in 577 ms). A challenge page or refusal from the
    // site fails the stand-in and the browser keeps its chance.
    const directRun =
      first.lane === "request" &&
      directStandIn !== undefined &&
      this.directStandInEligible(url, first.result)
        ? directStandIn()
        : undefined;
    if (directRun) {
      const next = await Promise.race([
        browserRun.then(() => "browser" as const),
        directRun.then(() => "direct" as const),
      ]);
      if (next === "direct") {
        const standIn = await directRun;
        // A file the page reader cannot open is the site's answer too
        // (prod b-eDW_6IS9ASqxXX 14:17: browser quiet to 50 s, our fetch
        // saw the binary file in 958 ms).
        // A retrieved robots.txt disallow settles it as well: our lane will
        // not read the page, so the caller gets the failure now (prod
        // yM6fG744NllD3z5M 2026-12-18 20:43: request lane deadline at 37 s,
        // our lane read the disallow in 502 ms, the browser lane then held
        // the caller to its 50 s deadline).
        if (
          standIn.ok ||
          targetRefusedByPolicy(standIn.evidence) ||
          standIn.evidence.outcome === "unsupported-content-type" ||
          robotsForbidsRead(standIn.evidence)
        ) {
          browserCancel.abort();
          return {
            ...first.result,
            scraperAttempts: ordered(),
            directStandIn: standIn,
          };
        }
      }
    }
    const other = await Promise.race([
      first.lane === "browser" ? requestRun : browserRun,
      robotsWin,
    ]);
    if ("lane" in other) {
      return robotsWon(other.standIn, first.result);
    }
    const [browser, request] =
      first.lane === "browser" ? [first.result, other] : [other, first.result];
    if (browser.blockedByPolicy || request.blockedByPolicy) {
      return this.policyBlocked();
    }
    if (browser.ok) {
      await this.rememberBrowserWin(url, urlKey, request);
      return { ...browser, scraperAttempts: ordered() };
    }
    if (request.ok) {
      return { ...request, scraperAttempts: ordered() };
    }
    // Same final result as the sequential fallback: a browser failure that
    // the other mode cannot recover stays the reported one.
    const final = shouldRetryScrapeMode(browser) ? request : browser;
    return {
      ...final,
      scraperAttempts: ordered(),
      ...(directRun && { directStandIn: await directRun }),
    };
  }

  /** What a browser win over a failed request lane teaches for later
   * fetches. Every hedge path that ends on the browser lane records it. */
  private async rememberBrowserWin(
    url: string,
    urlKey: string,
    request: FetchResult<ScrappeyResponse>,
  ): Promise<void> {
    if (request.ok) {
      return;
    }
    // Only a denial from this URL establishes a reason to prefer the
    // browser. A scraper-side error can recover on the next request.
    if (
      request.solutionVerified === true &&
      request.failureStage === "target-status" &&
      request.targetUrlEvidence?.reportedRelation === "same-url" &&
      (request.targetStatusCode === 401 || request.targetStatusCode === 403)
    ) {
      await this.rememberBrowserOnlyUrl(urlKey);
    }
    // The supplier says request mode cannot pass this site's anti-bot
    // challenge: the host's other pages skip the request call.
    if (
      request.solutionVerified !== true &&
      request.supplierError?.reportsUnsolvedChallenge === true
    ) {
      await this.rememberBrowserHost(url);
    }
  }

  /** The premium attempt got the page, a policy block, or the site's own
   * verified status (past the challenge, that status is the site's answer). */
  private premiumAnswered(result: FetchResult<ScrappeyResponse>): boolean {
    return (
      result.ok ||
      result.blockedByPolicy === true ||
      (result.solutionVerified === true &&
        result.failureStage === "target-status" &&
        result.targetStatusCode !== undefined)
    );
  }

  /** A request-lane failure where the supplier could not pass the site's
   * anti-bot challenge (CODE-0004) and verified no site status. */
  private isUnsolvedRequestChallenge(
    result: FetchResult<ScrappeyResponse>,
  ): boolean {
    return (
      !result.ok &&
      result.blockedByPolicy !== true &&
      result.solutionVerified !== true &&
      result.supplierError?.reportsUnsolvedChallenge === true
    );
  }

  /**
   * A hedged request-lane failure the direct lane may stand in for: the
   * supplier failed without verifying a site status (same rule as the
   * fallback direct lane), and the host did not just refuse us.
   */
  private directStandInEligible(
    url: string,
    result: FetchResult<ScrappeyResponse>,
  ): boolean {
    return (
      !result.ok &&
      result.blockedByPolicy !== true &&
      result.isCallerError !== true &&
      result.urlRejection === undefined &&
      result.failureStage?.startsWith("proxy-") === true &&
      !(
        result.solutionVerified === true &&
        result.targetStatusCode !== undefined &&
        result.targetStatusCode !== 407
      ) &&
      this.recentHostRefusal(url) === undefined
    );
  }

  private async timedScrappeyAttempt(
    url: string,
    mode: ScrapeMode,
    fetchImpl: typeof globalThis.fetch,
    allowTargetErrorHtml: boolean,
    attempts: ScrapeAttempt[],
    kept: KeptStatuslessPage,
    cancel?: AbortSignal,
    hedgeStartedAtMs?: number,
    premiumProxy = false,
  ): Promise<FetchResult<ScrappeyResponse>> {
    const deadlineMs =
      mode === "browser"
        ? this.BROWSER_DEADLINE_MS
        : this.REQUEST_MODE_DEADLINE_MS;
    const startedAt = performance.now();
    const startedAtUtc = new Date().toISOString();
    const headersDeadline = AbortSignal.timeout(deadlineMs);
    const attemptDeadline = new AbortController();
    const deadline = attemptDeadline.signal;
    const signal = cancel ? combineAbortSignals([deadline, cancel]) : deadline;
    const headersAtStart = { ...this.scraperHeadersReceived };
    // Measure callback delivery separately from when the fetch settles.
    let deadlineAbortMs: number | undefined;
    const abortAttempt = (reason: DOMException | Error): void => {
      if (deadline.aborted) {
        return;
      }
      deadlineAbortMs = Math.round(performance.now() - startedAt);
      attemptDeadline.abort(reason);
    };
    const onHeadersDeadlineAbort = (): void => {
      abortAttempt(
        headersDeadline.reason instanceof Error
          ? headersDeadline.reason
          : new DOMException("The operation timed out.", "TimeoutError"),
      );
    };
    if (headersDeadline.aborted) {
      onHeadersDeadlineAbort();
    } else {
      headersDeadline.addEventListener("abort", onHeadersDeadlineAbort, {
        once: true,
      });
    }
    let bodyDeadline: AbortSignal | undefined;
    const onBodyDeadlineAbort = (): void => {
      abortAttempt(
        bodyDeadline?.reason instanceof Error
          ? bodyDeadline.reason
          : new DOMException("The operation timed out.", "TimeoutError"),
      );
    };
    const extendForBodyRead = (): void => {
      if (deadline.aborted || cancel?.aborted || this.BODY_READ_GRACE_MS <= 0) {
        return;
      }
      const remainingMs = deadlineMs - (performance.now() - startedAt);
      if (remainingMs >= this.BODY_READ_GRACE_MS) {
        return;
      }
      headersDeadline.removeEventListener("abort", onHeadersDeadlineAbort);
      bodyDeadline = AbortSignal.timeout(this.BODY_READ_GRACE_MS);
      if (bodyDeadline.aborted) {
        onBodyDeadlineAbort();
      } else {
        bodyDeadline.addEventListener("abort", onBodyDeadlineAbort, {
          once: true,
        });
      }
    };
    const otherAttemptsAtStart = this.activeScrappeyAttempts++;
    // Capture the cancellation synchronously so the winner can return while
    // the losing transport finishes. Each hedged lane owns its attempt list.
    const attemptIndex = attempts.length;
    const recordHedgeCancel = (): void => {
      attempts[attemptIndex] = {
        [scrapeCompletionOrder]: ++completedScrapeAttempts,
        mode,
        ok: false,
        startedAt: startedAtUtc,
        elapsedMs: Math.round(performance.now() - startedAt),
        deadlineMs,
        deadlineFired: deadline.aborted,
        deadlineAbortMs,
        cancelledByHedge: !deadline.aborted,
        hedgeStartedAtMs,
        otherAttemptsAtStart,
      };
    };
    cancel?.addEventListener("abort", recordHedgeCancel, { once: true });
    let result: ScrappeyAttemptResult;
    try {
      result = await this.requestScrappey(
        url,
        signal,
        fetchImpl,
        mode,
        allowTargetErrorHtml,
        extendForBodyRead,
        deadline,
        premiumProxy,
      );
    } finally {
      this.activeScrappeyAttempts--;
      headersDeadline.removeEventListener("abort", onHeadersDeadlineAbort);
      bodyDeadline?.removeEventListener("abort", onBodyDeadlineAbort);
      cancel?.removeEventListener("abort", recordHedgeCancel);
    }
    const cancelledByHedge = cancel?.aborted === true && !deadline.aborted;
    // Other responses show whether this process received scraper headers
    // during the gap. A response here cannot establish this attempt's phase.
    const peerHeadersDuringAttempt =
      result.failureStage === "proxy-headers"
        ? {
            browser:
              this.scraperHeadersReceived.browser - headersAtStart.browser,
            request:
              this.scraperHeadersReceived.request - headersAtStart.request,
          }
        : undefined;
    attempts[attemptIndex] = {
      [scrapeCompletionOrder]:
        attempts[attemptIndex]?.[scrapeCompletionOrder] ??
        ++completedScrapeAttempts,
      mode,
      ok: result.ok,
      startedAt: startedAtUtc,
      elapsedMs: Math.round(performance.now() - startedAt),
      deadlineMs,
      deadlineFired:
        !cancelledByHedge &&
        ((!result.ok && result.deadlineFired === true) || deadline.aborted),
      deadlineAbortMs,
      ...(cancelledByHedge ? { cancelledByHedge } : {}),
      ...(hedgeStartedAtMs === undefined ? {} : { hedgeStartedAtMs }),
      otherAttemptsAtStart,
      otherAttemptsAtFinish: this.activeScrappeyAttempts,
      providerStepEvidence: result.ok && !premiumProxy
        ? undefined
        : {
            peerHeadersDuringAttempt,
            supplierError: result.supplierError,
            supplierAccessRefusal: result.supplierAccessRefusal,
            command: SCRAPPEY_REQUEST_COMMAND,
            requestTypeField: mode === "request" ? "request" : "omitted",
            proxyCountry: this.requestLaneProxyCountry(url, mode),
            ...(premiumProxy && { premiumProxy }),
            supplierRedirected: result.supplierRedirected,
            ...(result.supplierRequestId && {
              supplierRequestId: result.supplierRequestId,
            }),
            ...(result.supplierEdgeRay && {
              supplierEdgeRay: result.supplierEdgeRay,
            }),
            ...(result.supplierSession && {
              supplierSession: result.supplierSession,
            }),
          },
      failureStage: result.failureStage,
      headersMs: result.headersMs,
      bodyMs: result.bodyMs,
      bodyChars: result.bodyChars,
      decodeMs: result.decodeMs,
      decodeMode: result.decodeMode,
      decodeWorkerEvidence: result.decodeWorkerEvidence,
      transportCode: result.transportCode,
      transportErrorName: result.transportErrorName,
      transportSyscall: result.transportSyscall,
      proxyBodyRead: result.proxyBodyRead,
      proxyBodyDeclaredBytes: result.proxyBodyDeclaredBytes,
      proxyBodyEncoding: result.proxyBodyEncoding,
      proxyPageIssues: result.proxyPageIssues,
      invalidTargetStatusShape: result.invalidTargetStatusShape,
      proxyBodyStatus: result.proxyBodyStatus,
      proxyErrorCode: result.proxyErrorCode,
      proxyReportedElapsedMs: result.proxyReportedElapsedMs,
      supplierAntibotProvider: result.supplierAntibotProvider,
      supplierRequestId: result.supplierRequestId,
      supplierEdgeRay: result.supplierEdgeRay,
      ...(!result.ok &&
        result.challengeMarker && { challengeMarker: result.challengeMarker }),
      solutionVerified: result.solutionVerified,
      upstreamStatus: result.upstreamStatus,
      targetStatusCode: result.targetStatusCode,
      targetNetworkFailure: result.targetNetworkFailure,
      targetUrlEvidence: result.targetUrlEvidence,
      error: result.ok ? undefined : result.error,
    };
    if (!result.ok && result.statuslessPage) {
      // The page stays out of the result, which reaches the logs.
      const { statuslessPage, ...failure } = result;
      kept.page = statuslessPage;
      kept.mode = mode;
      return failure;
    }
    return result;
  }

  /**
   * The request lane exits in the host's country (see proxy-country.ts): a
   * geofenced national site never answers the default pool. The browser lane
   * keeps the default pool, so sites reachable worldwide are unaffected.
   */
  private requestLaneProxyCountry(
    url: string,
    mode: ScrapeMode,
  ): string | undefined {
    if (mode !== "request") {
      return undefined;
    }
    try {
      return proxyCountryForHost(new URL(url).hostname);
    } catch {
      return undefined;
    }
  }

  private async requestScrappey(
    url: string,
    signal: AbortSignal,
    fetchImpl: typeof globalThis.fetch,
    mode: ScrapeMode,
    allowTargetErrorHtml: boolean,
    onHeadersReceived?: () => void,
    /**
     * Ends the answer's read after headers. A hedge cancel then no longer
     * cuts it: the losing lane was already charged, and its session id (the
     * billing receipt) is in the body. Prod 2026-12-19 07:42 dGSfBngSWzxanUwe:
     * the browser lane won while the request lane read its 200 answer, the
     * read was cut and the charge kept no receipt.
     */
    bodySignal: AbortSignal = signal,
    /** Scrappey's premium proxy pool: passes anti-bot challenges the default
     * pool cannot (see hedgedScrappeyAttempts). */
    premiumProxy = false,
  ): Promise<ScrappeyAttemptResult> {
    const apiUrl = new URL(SCRAPPEY_API_URL);
    apiUrl.searchParams.set("key", agentEnv.SCRAPPEY_API_KEY ?? "");
    const proxyCountry = this.requestLaneProxyCountry(url, mode);
    const proxyStartedAt = performance.now();
    const evidence: ScrapeResponseEvidence = {};
    const transport = new AbortController();
    let headersIn = false;
    const onAbort = (): void => {
      if (!headersIn || bodySignal.aborted) {
        transport.abort(bodySignal.aborted ? bodySignal.reason : signal.reason);
      }
    };
    if (signal.aborted) {
      onAbort();
    } else {
      signal.addEventListener("abort", onAbort);
      // After a hedge cancel `signal` is spent and never reports the deadline.
      bodySignal.addEventListener("abort", onAbort);
    }

    try {
      const response = await fetchImpl(apiUrl.toString(), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          cmd: SCRAPPEY_REQUEST_COMMAND,
          url: url,
          // "browser" is Scrappey's default; only the fallback names a mode.
          ...(mode === "request" ? { requestType: "request" } : {}),
          ...(proxyCountry ? { proxyCountry } : {}),
          ...(premiumProxy ? { premiumProxy: true } : {}),
        }),
        signal: transport.signal,
        redirect: "error",
      });
      headersIn = true;
      onHeadersReceived?.();
      this.scraperHeadersReceived[mode]++;
      const headersAt = performance.now();
      evidence.headersMs = Math.round(headersAt - proxyStartedAt);
      evidence.upstreamStatus = response.status;
      evidence.supplierRedirected = response.redirected;
      const receiptToken = /^[a-z0-9_.:-]{1,128}$/i;
      evidence.supplierRequestId = response.headers
        .get("x-request-id")
        ?.match(receiptToken)?.[0];
      evidence.supplierEdgeRay = response.headers
        .get("cf-ray")
        ?.match(receiptToken)?.[0];

      // Error bodies can contain target content, cookies and proxy details.
      // Keep only documented correlation and outcome fields.
      const contentLength = response.headers.get("content-length");
      if (contentLength && /^\d{1,15}$/.test(contentLength)) {
        evidence.proxyBodyDeclaredBytes = Number(contentLength);
      }
      const encoding =
        response.headers.get("content-encoding")?.toLowerCase() || "identity";
      evidence.proxyBodyEncoding =
        encoding === "identity" ||
        encoding === "gzip" ||
        encoding === "br" ||
        encoding === "deflate" ||
        encoding === "zstd"
          ? encoding
          : "other";
      let raw: string | undefined;
      try {
        raw = await response.text();
        evidence.proxyBodyRead = "complete";
      } catch (error) {
        evidence.proxyBodyRead = bodySignal.aborted
          ? "deadline"
          : "stream-error";
        if (error instanceof Error) {
          Object.assign(evidence, describeScraperTransportError(error));
        }
      }
      evidence.bodyMs = Math.round(performance.now() - headersAt);

      evidence.bodyChars = raw?.length;
      const decoded =
        raw === undefined
          ? undefined
          : await decodeScrappeyBody(raw, response.ok, bodySignal);
      const envelope = decoded?.envelope;
      const page = envelope?.page;
      evidence.supplierSession = scrappeySessionAvailability(
        envelope?.status?.session,
      );
      await recordScrappeySessionReceipt(response, envelope?.status?.session, {
        bodyRead: evidence.proxyBodyRead ?? "stream-error",
        bodyChars: raw?.length ?? null,
        decode: decoded?.mode ?? "skipped",
        envelope: envelope?.outcome ?? "none",
        bodyStatus: envelope?.status?.data ?? envelope?.status?.status ?? null,
        hasStatusObject: envelope?.status !== undefined,
        hasPage:
          envelope?.page !== undefined ||
          envelope?.statuslessPage !== undefined,
      });
      const reportedUrl =
        page?.solution.currentUrl ??
        envelope?.statuslessPage?.solution.currentUrl ??
        envelope?.status?.solution?.currentUrl;
      if (
        reportedUrl &&
        (hostedFetchBlock(reportedUrl) || fetchUrlRejection(reportedUrl))
      ) {
        return {
          ...this.policyBlocked(),
          proxyElapsedMs: Math.round(performance.now() - proxyStartedAt),
          deadlineFired: signal.aborted,
        };
      }
      if (decoded) {
        evidence.decodeMs = decoded.elapsedMs;
        evidence.decodeMode = decoded.mode;
        evidence.decodeWorkerEvidence = decoded.workerEvidence;
        evidence.proxyBodyRead =
          envelope?.outcome === "decoded"
            ? "complete"
            : envelope?.outcome === "invalid-json"
              ? "invalid-json"
              : signal.aborted
                ? "deadline"
                : "decode-worker-failed";
        const status = envelope?.status;
        evidence.proxyBodyStatus = status?.data ?? status?.status;
        evidence.proxyReportedElapsedMs = status?.timeElapsed;
        evidence.supplierAntibotProvider =
          status?.solution?.detectedAntibotProviders?.primaryProvider;
        evidence.proxyErrorCode = status?.error?.match(/\bCODE-\d{4}\b/)?.[0];
        evidence.supplierError = status?.error
          ? describeSupplierError(status.error)
          : undefined;
        evidence.targetStatusCode = status?.solution?.statusCode;
        evidence.solutionVerified = status?.solution?.verified;
        evidence.targetNetworkFailure = targetNetworkFailure(status?.error);
        evidence.invalidTargetStatusShape = envelope?.invalidTargetStatusShape;
        evidence.invalidTargetStatusValue = envelope?.invalidTargetStatusValue;
        if (
          response.ok &&
          evidence.solutionVerified === true &&
          evidence.targetStatusCode !== undefined
        ) {
          evidence.targetUrlEvidence = describeTargetUrl(
            url,
            status?.solution?.currentUrl,
          );
        }
      }

      const failure = {
        ...evidence,
        proxyElapsedMs: Math.round(performance.now() - proxyStartedAt),
        deadlineFired: signal.aborted,
      };

      if (!response.ok) {
        const supplierAccessRefusal =
          response.status === 401 ||
          response.status === 402 ||
          response.status === 403
            ? describeSupplierAccessRefusal(
                raw,
                envelope?.status?.error,
                response.headers,
              )
            : undefined;
        const target = evidence.targetStatusCode
          ? `Target HTTP ${evidence.targetStatusCode}.`
          : "No target HTTP status reported.";
        const verification =
          evidence.solutionVerified === false
            ? " Scraper solution unverified."
            : "";
        return {
          ...failure,
          supplierAccessRefusal,
          ok: false,
          // eslint-disable-next-line i18next/no-literal-string
          error: `Scrappey HTTP ${response.status}. ${target}${verification}`,
          failureStage: "proxy-status",
          // Scrappey's status is about OUR API call, not the target page (a
          // page 404 comes back as 200 + solution.statusCode). Only a rejected
          // URL (400/422) is the caller's; 401/402/403/429 mean our key,
          // balance or quota broke - those must stay errors.
          isCallerError: response.status === 400 || response.status === 422,
        };
      }

      const targetStatusCode = evidence.targetStatusCode;
      if (
        !allowTargetErrorHtml &&
        targetStatusCode === 204 &&
        evidence.solutionVerified === true &&
        evidence.proxyBodyStatus === "success"
      ) {
        return {
          ...failure,
          ok: false,
          // eslint-disable-next-line i18next/no-literal-string
          error: "Target HTTP 204.",
          failureStage: "target-no-content",
        };
      }
      // A verified 2xx whose body is empty is the site's answer, as on our
      // direct lane ("empty"). Prod QcokMklCh9bXmSHW 12-19: ntfy.sh poll of
      // an empty topic, 200 with 0 bytes; request mode logged "no content
      // received" as a supplier error while the browser wrapped the same
      // nothing in an HTML shell 35 s later.
      if (
        !allowTargetErrorHtml &&
        envelope?.emptyTargetBody === true &&
        targetStatusCode !== undefined &&
        targetStatusCode >= 200 &&
        targetStatusCode < 300 &&
        evidence.solutionVerified === true &&
        evidence.proxyBodyStatus === "success"
      ) {
        return {
          ...failure,
          ok: false,
          // eslint-disable-next-line i18next/no-literal-string
          error: `Target HTTP ${targetStatusCode} with an empty body.`,
          failureStage: "target-no-content",
        };
      }

      const targetRejected =
        targetStatusCode !== undefined && targetStatusCode >= 400;
      const rawTargetPage =
        targetRejected &&
        targetStatusCode !== 407 &&
        allowTargetErrorHtml &&
        page !== undefined;
      if (
        targetRejected &&
        targetStatusCode !== 407 &&
        !rawTargetPage &&
        evidence.solutionVerified !== false
      ) {
        return {
          ...failure,
          ok: false,
          // eslint-disable-next-line i18next/no-literal-string
          error: `Target HTTP ${targetStatusCode}.`,
          failureStage: "target-status",
        };
      }

      const reportedFailure =
        evidence.proxyBodyStatus !== undefined &&
        evidence.proxyBodyStatus !== "success";
      if (targetStatusCode === 407) {
        return {
          ...failure,
          ok: false,
          error: "Scrappey proxy authentication required",
          failureStage: "proxy-result",
        };
      }
      if (
        evidence.targetNetworkFailure &&
        (reportedFailure || evidence.solutionVerified === false)
      ) {
        return {
          ...failure,
          ok: false,
          error: "Scrappey reported a target connection failure",
          failureStage: "target-network",
        };
      }
      if (
        !rawTargetPage &&
        (reportedFailure || evidence.solutionVerified === false)
      ) {
        return {
          ...failure,
          ok: false,
          error: reportedFailure
            ? "Scrappey reported a failed request"
            : "Scrappey could not verify the page",
          failureStage: "proxy-result",
        };
      }

      // Verified, successful run with the page HTML but no target status
      // (prod KJUjRJn0, yM6fG744): the page may be the site's error page, so
      // the other lane still runs; this page is the answer only when that
      // lane cannot report a verified status either.
      const statuslessPage =
        !page &&
        evidence.solutionVerified === true &&
        evidence.proxyBodyStatus === "success" &&
        evidence.invalidTargetStatusShape === "missing" &&
        envelope?.statuslessPage
          ? {
              solution: {
                response: envelope.statuslessPage.solution.response,
                currentUrl: envelope.statuslessPage.solution.currentUrl ?? url,
                statusCode: 200,
              },
              timeElapsed:
                evidence.proxyReportedElapsedMs ?? failure.proxyElapsedMs,
              targetStatusReported: false,
            }
          : undefined;

      if (!page) {
        return {
          ...failure,
          proxyPageIssues: envelope?.pageIssues,
          statuslessPage,
          ok: false,
          // eslint-disable-next-line i18next/no-literal-string
          error: "No content received from Scrappey API",
          isTimeout: evidence.proxyBodyRead === "deadline",
          failureStage: "proxy-body",
        };
      }

      const challengeMarker = botChallengeMarker(page.solution.response);
      if (challengeMarker) {
        return {
          ...failure,
          challengeMarker,
          bodyChars: page.solution.response.length,
          ok: false,
          error: SCRAPER_BROWSER_CHALLENGE_ERROR,
          failureStage: "proxy-result",
        };
      }

      return {
        ...evidence,
        ok: true,
        data: {
          solution: {
            ...page.solution,
            currentUrl: page.solution.currentUrl ?? url,
          },
          timeElapsed:
            evidence.proxyReportedElapsedMs ?? failure.proxyElapsedMs,
          targetStatusReported: true,
        },
      };
    } catch (error) {
      // Transport messages may echo the authenticated scraper URL.
      const isTimeout =
        signal.aborted ||
        (error instanceof Error &&
          (error.name === "AbortError" || error.name === "TimeoutError"));
      return {
        ...evidence,
        ...(error instanceof Error ? describeScraperTransportError(error) : {}),
        ok: false,
        error: isTimeout
          ? "Scrappey request timed out"
          : "Scrappey request failed",
        proxyElapsedMs: Math.round(performance.now() - proxyStartedAt),
        deadlineFired: signal.aborted,
        isTimeout,
        failureStage:
          evidence.upstreamStatus === undefined
            ? "proxy-headers"
            : "proxy-body",
      };
    } finally {
      signal.removeEventListener("abort", onAbort);
      bodySignal.removeEventListener("abort", onAbort);
    }
  }

  private validateUrl(url: string): FetchResult<void> {
    const refusal = fetchUrlRejection(url);
    return refusal
      ? {
          ok: false,
          error: PUBLIC_FETCH_URL_HINT,
          isCallerError: true,
          urlRejection: refusal,
        }
      : { ok: true, data: undefined };
  }
}

// ─── Repository ───────────────────────────────────────────────────────────────

export class FetchUrlContentRepository {
  private static fetchUrlInstance: FetchUrlService | null = null;

  static getFetchUrlService(): FetchUrlService {
    if (!FetchUrlContentRepository.fetchUrlInstance) {
      FetchUrlContentRepository.fetchUrlInstance = new FetchUrlService();
    }
    return FetchUrlContentRepository.fetchUrlInstance;
  }

  /**
   * `saveTo` mode: store the raw response as a Cortex file instead of
   * reading it as a page (see save-file.ts). Loaded lazily: save-file uses
   * this repository's scraper as its fallback lane.
   */
  static async saveToFile(
    params: FetchUrlSaveParams,
  ): Promise<ResponseType<FetchUrlContentGetResponseOutput>> {
    const ownFileStartedAt = Date.now();
    const { readOwnCortexFileBytes } = await import("./own-storage-file");
    const ownFile =
      (await this.loadOwnStorageFile(
        params.url,
        params.user,
        params.locale,
        params.logger,
      )) ??
      (await readOwnCortexFileBytes({
        path: cortexReadUrlPath(params.url, coreEnv.NEXT_PUBLIC_APP_URL),
        user: params.user,
        locale: params.locale,
        logger: params.logger,
      }));
    if (ownFile === "unreadable") {
      return this.ownStorageFileUnreadable(params.t);
    }
    if (ownFile) {
      const lookupMs = Date.now() - ownFileStartedAt;
      const { FetchUrlSaveRepository } = await import("./save-file");
      const saved = await FetchUrlSaveRepository.saveToFile({
        ...params,
        ownFile,
      });
      recordFetchLocalFileTiming(
        params.toolExecutionContext.callerToolCallId,
        ownFileStartedAt,
        { operation: "storage-copy", lookupMs },
      );
      return saved;
    }
    const refusal = await this.refusePrivateFileUrl(params.url, params.t, {
      user: params.user,
      toolExecutionContext: params.toolExecutionContext,
      logger: params.logger,
    });
    if (refusal) {
      return refusal;
    }
    const ownRouteRefusal = this.refuseOwnAppRoute(params.url, params.t);
    if (ownRouteRefusal) {
      return ownRouteRefusal;
    }
    const { FetchUrlSaveRepository } = await import("./save-file");
    return FetchUrlSaveRepository.saveToFile(params);
  }

  private static refuseOwnAppRoute(
    url: string,
    t: FetchUrlContentT,
  ): ErrorResponseType | null {
    const target = URL.parse(url, coreEnv.NEXT_PUBLIC_APP_URL);
    if (!isOwnInstanceUrl(url, coreEnv.NEXT_PUBLIC_APP_URL)) {
      return null;
    }
    if (
      target &&
      /^\/(?:[a-z-]+\/)?threads\/private(?:\/|$)/i.test(target.pathname)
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
            : t("get.errors.ownInstanceUrl"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      }),
      "handler-result",
      "fetch-target-own-instance-url",
      {
        pathCategory,
        hasQuery: Boolean(target?.search),
        pathDepth: target?.pathname.split("/").filter(Boolean).length,
      },
    );
  }

  private static async refusePrivateFileUrl(
    url: string,
    t: FetchUrlContentT,
    caller?: {
      user: JwtPayloadType;
      toolExecutionContext: ToolExecutionContext;
      logger: EndpointLogger;
    },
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
      // Name only tools this caller can run: guests were sent to run_code, a
      // customer tool, and got 403 (prod 2026-12-19 sBcS8kYM).
      const callable = async (toolName: string): Promise<boolean> => {
        if (!caller) {
          return true;
        }
        const { ExecuteToolGuards } =
          await import("next-vibe/execute-tool/repository/guards");
        return ExecuteToolGuards.isToolCallable({ toolName, ...caller });
      };
      const [canRead, canProcess] = await Promise.all([
        callable(CORTEX_READ_ALIAS),
        callable(RUN_CODE_ALIAS),
      ]);
      return withRouteFailureSource(
        fail({
          message:
            canRead && canProcess
              ? t("get.errors.privateStorageFile", {
                  reader: CORTEX_READ_ALIAS,
                  processor: RUN_CODE_ALIAS,
                })
              : canRead
                ? t("get.errors.privateStorageFileNoProcessor", {
                    reader: CORTEX_READ_ALIAS,
                  })
                : t("get.errors.privateStorageFileNoTools"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        }),
        "handler-result",
        "fetch-target-private-storage-file",
      );
    }
    return null;
  }

  /**
   * An own Cortex download link read in-process as the calling user (their
   * own files only, normal permissions). Never goes to the external scraper.
   */
  private static async readOwnCortexFile(
    url: string,
    user: JwtPayloadType | undefined,
    locale: CountryLanguage | undefined,
    logger: EndpointLogger,
  ): Promise<ResponseType<FetchUrlContentGetResponseOutput> | null> {
    const path = cortexReadUrlPath(url, coreEnv.NEXT_PUBLIC_APP_URL);
    if (!path || !user || user.isPublic || !locale) {
      return null;
    }
    const { CortexReadRepository } =
      await import("../../cortex/read/repository");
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
  private static async loadOwnStorageFile(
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

  private static ownStorageFileUnreadable(
    t: FetchUrlContentT,
  ): ResponseType<FetchUrlContentGetResponseOutput> {
    return fail({
      message: t("get.errors.ownStorageFileUnreadable"),
      errorType: ErrorResponseTypes.INTERNAL_ERROR,
    });
  }

  /**
   * An own storage file answered exactly as a public URL of its type: text
   * types go through the same page conversion and query selection, files the
   * page reader cannot extract get the same saveTo guidance.
   */
  private static async ownStorageFileAsPage(
    file: OwnStorageFile,
    url: string,
    query: string | undefined,
    t: FetchUrlContentT,
    startedAt: number,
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
    const kind = readableContentKind(file.mimeType || undefined);
    const body =
      file.bytes.byteLength > DIRECT_FETCH_MAX_BYTES
        ? null
        : kind === "pdf"
          ? await readPdfPage(file.bytes)
          : kind === "text" || (kind === "sniff" && looksLikeText(file.bytes))
            ? decodeBody(file.bytes, null)
            : null;
    if (body === null) {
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
      return this.conversionFailure(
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

  private static conversionFailure(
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

  static async fetchUrl(
    url: string,
    query: string | undefined,
    logger: EndpointLogger,
    t: FetchUrlContentT,
    toolExecutionContext: ToolExecutionContext,
    user?: JwtPayloadType,
    locale?: CountryLanguage,
  ): Promise<ResponseType<FetchUrlContentGetResponseOutput>> {
    const localReadStartedAt = Date.now();
    const ownFile = await this.readOwnCortexFile(url, user, locale, logger);
    if (ownFile) {
      recordFetchLocalFileTiming(
        toolExecutionContext.callerToolCallId,
        localReadStartedAt,
        { operation: "cortex-read", lookupMs: Date.now() - localReadStartedAt },
      );
      return ownFile;
    }
    const ownStorageStartedAt = Date.now();
    const ownStorageFile = await this.loadOwnStorageFile(
      url,
      user,
      locale,
      logger,
    );
    if (ownStorageFile === "unreadable") {
      return this.ownStorageFileUnreadable(t);
    }
    if (ownStorageFile) {
      const lookupMs = Date.now() - ownStorageStartedAt;
      const page = await this.ownStorageFileAsPage(
        ownStorageFile,
        url,
        query,
        t,
        ownStorageStartedAt,
      );
      recordFetchLocalFileTiming(
        toolExecutionContext.callerToolCallId,
        localReadStartedAt,
        { operation: "storage-read", lookupMs },
      );
      return page;
    }
    const refusal = await this.refusePrivateFileUrl(
      url,
      t,
      user ? { user, toolExecutionContext, logger } : undefined,
    );
    if (refusal) {
      return refusal;
    }
    if (
      user &&
      locale &&
      user.id !== CLI_BYPASS_USER_ID &&
      (await isAgentAccessSuspended(user))
    ) {
      const { t: authT } = authTranslation.scopedT(locale);
      return fail({
        message: authT("errors.invalid_session"),
        errorType: ErrorResponseTypes.UNAUTHORIZED,
      });
    }
    const ownRouteRefusal = this.refuseOwnAppRoute(url, t);
    if (ownRouteRefusal) {
      return ownRouteRefusal;
    }

    if (!url || typeof url !== "string" || url.trim() === "") {
      return fail({
        message: t("get.errors.validation.title"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }

    const target = URL.parse(url);
    const fetchService = FetchUrlContentRepository.getFetchUrlService();
    const startedAt = Date.now();
    const blockedMessage = (): ResponseType<FetchUrlContentGetResponseOutput> =>
      fetchSelfHostGuidance({
        url,
        startedAt,
        blocked: true,
        statusCode: 403,
        locale,
        t,
      });
    if (hostedFetchBlock(url)) {
      return blockedMessage();
    }
    const result = await fetchService.fetchUrl(
      url,
      withFetchProviderReceipts(
        createFixtureFetch(toolExecutionContext, logger),
        user,
        logger,
        toolExecutionContext.rootFolderId === DefaultFolderId.INCOGNITO,
      ),
      user !== undefined,
    );
    if (result.blockedByPolicy) {
      return blockedMessage();
    }
    const targetHost = target?.hostname ?? null;
    // Available even when the scraper never sends response headers.
    const requestedPathTag =
      target && (target.protocol === "https:" || target.protocol === "http:")
        ? cacheKey(target.origin + target.pathname)
        : undefined;
    const requestedUrlTag =
      requestedPathTag && (result.ok || !result.urlRejection)
        ? cacheKey(url)
        : undefined;
    const phases =
      result.scraperAttempts?.map((attempt) => ({ ...attempt })) ?? [];
    const toolCallTag = toolExecutionContext.callerToolCallId
      ? toolCallLogTag(toolExecutionContext.callerToolCallId)
      : undefined;
    const scrapeCallerContext = {
      hasAssistantTurn: !!toolExecutionContext.aiMessageId,
      hasToolMessage: !!toolExecutionContext.currentToolMessageId,
      assistantTurnTag: toolExecutionContext.aiMessageId
        ? cacheKey(toolExecutionContext.aiMessageId)
        : null,
      toolMessageTag: toolExecutionContext.currentToolMessageId
        ? cacheKey(toolExecutionContext.currentToolMessageId)
        : null,
      headless: toolExecutionContext.headless === true,
      relayReceiver: toolExecutionContext.relayReceiver === true,
      subAgent: toolExecutionContext.subAgentDepth > 0,
    };
    const directFirst = result.requestModePreference?.directFirst;
    if (directFirst) {
      // Lane used and, when the direct fetch did not deliver, why the scraper
      // lanes ran: blocked hosts leave the direct-first list.
      logger.info("Fetch URL direct-first lane", {
        targetHost,
        requestedPathTag,
        lane: directFirst.outcome === "recovered" ? "direct" : "scraper",
        directFirst: { ...directFirst },
      });
    }
    // Split supplier and local time. Our server's own fetch of the site runs
    // after scraper lanes failed or during a supplier account hold (phases
    // empty): the site's time, not our processing (prod ppUNMVzo 2026-12-14
    // 08:11: 25 s direct deadline during Scrappey 403 hold blamed
    // [AI Stream] Slow turn phase).
    const recordLaneTiming = (
      lane: ScrapeAttempt | undefined,
      winningLane: FetchUrlTurnTiming["winningLane"],
      siteRefusalStatus?: number,
      scrappeyDeadlineRecorded?: boolean,
    ): void => {
      recordFetchLaneTiming({
        toolCallId: toolExecutionContext.callerToolCallId,
        startedAt,
        phases,
        lane,
        winningLane,
        laneMemory: result.laneMemory,
        cacheLookupMs: result.cacheLookup?.elapsedMs ?? 0,
        directLane: result.directLane,
        scrapingBeeMs: result.ok ? result.scrapingBeeMs : undefined,
        siteRefusalStatus,
        scrappeyDeadlineRecorded,
      });
    };
    const lastCompletedLane = phases.reduce<ScrapeAttempt | undefined>(
      (last, lane) => {
        if (!last) {
          return lane;
        }
        // The logged wall clock and duration are rounded independently.
        // Hedged lanes can finish in either order within the same millisecond.
        const order = lane[scrapeCompletionOrder];
        const lastOrder = last[scrapeCompletionOrder];
        if (order !== undefined && lastOrder !== undefined) {
          return order > lastOrder ? lane : last;
        }
        const endedAt = Date.parse(lane.startedAt) + lane.elapsedMs;
        if (endedAt > Date.parse(last.startedAt) + last.elapsedMs) {
          return lane;
        }
        return last;
      },
      undefined,
    );
    // Baseline for every exit. A robots.txt refusal still includes the
    // scraper wait that preceded it (prod ppUNMVzo 12-20 12:19Z).
    recordLaneTiming(lastCompletedLane, undefined);

    if (!result.ok) {
      logger.info(OperationalOutcome.FETCH_PAGE_NONE, { requestedUrlTag });
      const origin = addressOrigin(url, toolExecutionContext);
      const firstAttempt = phases[0];
      const firstStatus = firstAttempt?.targetStatusCode;
      const targetNoContent = result.failureStage === "target-no-content";
      // The fallback may fail at the proxy after the preferred mode received
      // a verified site response. Keep that status for the caller.
      // A failure of our scraper key or quota still takes precedence.
      const proxyFallbackFailed =
        phases.length > 1 &&
        result.failureStage?.startsWith("proxy-") &&
        (result.upstreamStatus === undefined ||
          (result.upstreamStatus >= 200 && result.upstreamStatus < 300) ||
          result.upstreamStatus >= 500);
      const priorVerifiedStatus =
        proxyFallbackFailed &&
        firstStatus !== undefined &&
        firstStatus >= 500 &&
        firstAttempt?.failureStage === "target-status" &&
        firstAttempt.solutionVerified === true
          ? firstStatus
          : undefined;
      // The site's own answer when the last lane to end failed at the
      // supplier: a status another lane verified (prod 1b013be3 12-11 17:48:
      // request lane verified 422, browser lane timed out, the caller was
      // told the service failed), else the status our direct fetch received
      // (prod 832da6df 17:32: both scraper lanes failed, the site answered
      // our own fetch 429).
      // A failure of our scraper key or quota (supplier 4xx) still takes
      // precedence, as for priorVerifiedStatus.
      const supplierKeyOrQuotaFailure =
        result.upstreamStatus !== undefined &&
        result.upstreamStatus >= 400 &&
        result.upstreamStatus < 500;
      const otherLaneSiteStatus =
        result.failureStage === "target-status" || supplierKeyOrQuotaFailure
          ? undefined
          : (phases.find(
              (phase) =>
                !phase.ok &&
                phase.failureStage === "target-status" &&
                phase.solutionVerified === true &&
                phase.targetStatusCode !== undefined &&
                phase.targetStatusCode !== 407,
            )?.targetStatusCode ??
            (result.directLane?.outcome === "http-status"
              ? result.directLane.status
              : undefined));
      const targetStatusCode =
        (targetNoContent || result.failureStage === "target-status") &&
        result.solutionVerified === true
          ? result.targetStatusCode
          : (priorVerifiedStatus ?? otherLaneSiteStatus);
      // Our own fetch met the site's broken certificate (expired, self-signed,
      // wrong host): the site is the cause, and the scraper lanes that failed
      // beside it could not load it either (prod 2026-12-15 rtsss.frsc.gov.ng,
      // CERT_HAS_EXPIRED on the direct lane, scraper HTTP 500/timeout).
      const directProvedTls = isTlsCertificateFailure(result.directLane);
      const directProvedUnknownHost =
        result.directLane?.outcome === "ssrf-refused" &&
        result.directLane.refusal === UNKNOWN_HOST_REFUSAL;
      const networkFailure =
        result.failureStage === "target-network"
          ? result.targetNetworkFailure
          : proxyFallbackFailed &&
              firstAttempt?.failureStage === "target-network"
            ? firstAttempt.targetNetworkFailure
            : directProvedTls
              ? "tls"
              : directProvedUnknownHost
                ? "dns"
                : undefined;
      // Every lane hit its deadline before scraper headers while this process
      // received headers for other fetches, right after the same host
      // answered a verified 403/429: the site is holding our exits.
      const blockedAfterRefusal =
        targetStatusCode === undefined &&
        networkFailure === undefined &&
        result.isTimeout === true &&
        phases.length > 0 &&
        phases.every(
          (phase) =>
            !phase.ok &&
            phase.deadlineFired &&
            phase.failureStage === "proxy-headers",
        ) &&
        phases.some((phase) => {
          const peers = phase.providerStepEvidence?.peerHeadersDuringAttempt;
          return peers !== undefined && peers.browser + peers.request > 0;
        })
          ? fetchService.recentHostRefusal(url)
          : undefined;
      const presentedStatusCode =
        targetStatusCode ?? blockedAfterRefusal?.statusCode;
      if (
        presentedStatusCode === 404 ||
        presentedStatusCode === 410 ||
        networkFailure === "dns"
      ) {
        countDeadAddress(
          origin,
          { targetHost, statusCode: presentedStatusCode },
          logger,
        );
      }
      const targetMessage = networkFailure
        ? t(`get.errors.target.network.${networkFailure}`)
        : targetNoContent && presentedStatusCode !== 204
          ? t("get.errors.target.emptyBody")
          : this.targetRefusalMessage(presentedStatusCode, url, t);
      const failureStage = result.htmlConversionDetail
        ? "html-conversion"
        : result.failureStage;
      const requestEvidence = {
        // Only our own lane ran when no scraper phase exists beside it.
        provider:
          result.directOnlyReason ||
          (phases.length === 0 && result.directLane !== undefined)
            ? "direct"
            : "scrappey",
        ...origin,
        attemptCount: phases.length,
        phases,
        laneMemory: result.laneMemory,
        ...(result.directOnlyReason && {
          directOnlyReason: result.directOnlyReason,
        }),
        cacheLookup: result.cacheLookup && { ...result.cacheLookup },
        requestModePreference: result.requestModePreference,
        ...(result.directLane && { directLane: { ...result.directLane } }),
        ...(result.scrappeyAccountHold && {
          scrappeyAccountHold: { ...result.scrappeyAccountHold },
        }),
        scrapeCallerContext,
        timeoutMs: fetchService.TIMEOUT,
        elapsedMs: Date.now() - startedAt,
        targetHost: result.urlRejection ? undefined : targetHost,
        requestedPathTag: result.urlRejection ? undefined : requestedPathTag,
        requestedUrlTag,
        refusalDetail: {
          firstAttemptMode: firstAttempt?.mode ?? null,
          finalAttemptMode: phases.at(-1)?.mode ?? null,
          verifiedTargetStatus: targetStatusCode ?? null,
          targetNetworkFailure: networkFailure ?? null,
          targetRefusalPresented: Boolean(targetMessage) && !targetNoContent,
        },
        // The latest sample keeps full lane timings. Keep the deciding signals
        // and any supplier receipts per occurrence, even when a group recurs.
        occurrenceEvidence: {
          ...origin,
          toolCallTag,
          failureStage,
          conversionStatus: result.htmlConversionDetail?.status,
          conversionInputChars: result.htmlConversionDetail?.inputChars,
          targetHost: result.urlRejection ? undefined : targetHost,
          firstMode: firstAttempt?.mode,
          firstProxyCode: firstAttempt?.proxyErrorCode,
          firstSupplierRequestId:
            firstAttempt?.providerStepEvidence?.supplierRequestId,
          finalMode: lastCompletedLane?.mode,
          finalProxyCode: lastCompletedLane?.proxyErrorCode,
          finalSupplierRequestId:
            lastCompletedLane?.providerStepEvidence?.supplierRequestId,
          laneMemory: result.laneMemory,
          requestPreferenceSaved: result.requestModePreference?.saved,
          directOutcome: result.directLane?.outcome,
          directPhase: result.directLane?.phase,
          directRobotsStatus: result.directLane?.robotsStatus,
          verifiedTargetStatus: targetStatusCode ?? null,
          targetRefusalPresented: Boolean(targetMessage) && !targetNoContent,
        },
      };
      const evidence = {
        ...requestEvidence,
        urlRejection: result.urlRejection,
        scraperMode: phases.at(-1)?.mode ?? null,
        error: result.error,
        isTimeout: result.isTimeout ?? false,
        isCallerError: result.isCallerError ?? false,
        proxyElapsedMs: result.proxyElapsedMs,
        proxyBodyStatus: result.proxyBodyStatus,
        proxyBodyRead: result.proxyBodyRead,
        proxyBodyDeclaredBytes: result.proxyBodyDeclaredBytes,
        proxyBodyEncoding: result.proxyBodyEncoding,
        bodyChars: result.bodyChars,
        decodeMs: result.decodeMs,
        decodeMode: result.decodeMode,
        decodeWorkerEvidence: result.decodeWorkerEvidence,
        htmlConversionDetail: result.htmlConversionDetail,
        proxyPageIssues: result.proxyPageIssues,
        invalidTargetStatusShape: result.invalidTargetStatusShape,
        ...(result.challengeMarker && {
          challengeMarker: result.challengeMarker,
        }),
        targetStatusCode: result.targetStatusCode,
        solutionVerified: result.solutionVerified,
        deadlineFired: result.deadlineFired,
        upstreamStatus: result.upstreamStatus,
        failureStage,
        failureKind:
          result.htmlConversionDetail?.status ??
          (failureStage === "direct-fetch"
            ? result.directLane?.outcome
            : undefined) ??
          scraperFailureKind(result, result.isTimeout === true),
      };

      const scrappeyHeadersDeadline =
        requestEvidence.provider === "scrappey" &&
        phases.some(
          (attempt) =>
            !attempt.ok &&
            !attempt.cancelledByHedge &&
            attempt.failureStage === "proxy-headers" &&
            attempt.deadlineFired,
        );

      if (isRetrievedRobotsDisallow(result.directLane)) {
        // A retrieved policy is conclusive even when scraper lanes already
        // returned errors. Keep their evidence and present the site's policy.
        const robotsEvidence = {
          ...evidence,
          refusalDetail: {
            ...evidence.refusalDetail,
            targetRefusalPresented: true,
          },
        };
        if (
          phases.some((attempt) => !attempt.ok && !attempt.cancelledByHedge)
        ) {
          logger.error("Fetch URL error", robotsEvidence);
        }
        logger.info(OperationalOutcome.FETCH_ROBOTS_DISALLOWED, robotsEvidence);
        // The supplier error above includes the timed-out lane even when
        // another scraper produced the final failure.
        recordLaneTiming(
          lastCompletedLane,
          undefined,
          undefined,
          scrappeyHeadersDeadline,
        );
        return success(
          {
            message: t("get.errors.robotsDisallowed"),
            content: "",
            fetchedUrl: url,
            timeElapsed: Date.now() - startedAt,
          },
          { isErrorResponse: true },
        );
      }

      if (isRobotsPolicyReset(result.directLane)) {
        logger.error("Fetch URL error", {
          ...evidence,
          failureStage: "direct-fetch",
          failureKind: "robots-connection-reset",
        });
        recordLaneTiming(
          lastCompletedLane,
          undefined,
          undefined,
          scrappeyHeadersDeadline,
        );
        return success(
          {
            message: t("get.errors.target.network.reset"),
            content: "",
            fetchedUrl: url,
            timeElapsed: Date.now() - startedAt,
          },
          { isErrorResponse: true },
        );
      }

      const direct = result.directLane;
      const directCorroboratedChallenge =
        direct?.outcome === "bot-challenge" &&
        direct.challengeMarker !== undefined &&
        phases.some(
          (attempt) =>
            attempt.solutionVerified &&
            attempt.challengeMarker === direct.challengeMarker,
        );
      const verifiedChallenge =
        directCorroboratedChallenge ||
        (phases.length > 0 &&
          phases.every(
            (attempt) => attempt.solutionVerified && attempt.challengeMarker,
          ));
      const targetBodyDeadline =
        direct?.outcome === "deadline" &&
        direct.phase === "target-body" &&
        (direct.targetHeadersReceived ?? 0) > 0 &&
        scraperFailuresExplainedBySiteOutage(phases);
      if (verifiedChallenge || targetBodyDeadline) {
        // A successful scraper envelope can contain a verification page.
        // A direct response with headers can still stall while sending bytes.
        // Preserve the failed lanes and tell the caller where the fetch stopped.
        logger.error("Fetch URL error", {
          ...evidence,
          failureStage: verifiedChallenge
            ? "target-verification"
            : "target-network",
          failureKind: verifiedChallenge
            ? "browser-verification"
            : "body-deadline",
        });
        recordLaneTiming(
          lastCompletedLane,
          undefined,
          undefined,
          verifiedChallenge && scrappeyHeadersDeadline,
        );
        return success(
          {
            message: verifiedChallenge
              ? t("get.errors.target.browserVerification")
              : t("get.errors.target.network.timeout"),
            content: "",
            fetchedUrl: url,
            timeElapsed: Date.now() - startedAt,
          },
          { isErrorResponse: true },
        );
      }

      if (targetMessage) {
        let scrappeyDeadlineRecorded = false;
        const siteRefusal = {
          statusCode: presentedStatusCode,
          networkFailure,
          ...(blockedAfterRefusal && { blockedAfterRefusal }),
        };
        if (targetStatusCode === 403 || targetStatusCode === 429) {
          fetchService.rememberHostRefusal(url, targetStatusCode);
        }
        if (
          !targetNoContent &&
          !blockedAfterRefusal &&
          result.failureStage !== "target-status" &&
          result.failureStage !== "target-network" &&
          !directProvedTls &&
          // The direct lane's resolver answered NXDOMAIN for the host: the
          // name does not exist, the caller gets "host not found" and no lane
          // failed (prod 2026-12-17 W1munL: a retired domain, 6 error rows).
          !directProvedUnknownHost
        ) {
          logger.error("Fetch URL error", { ...evidence, siteRefusal });
          // The full failure already includes the Scrappey headers deadline
          // when a direct HTTP status supplies the message shown to the caller.
          scrappeyDeadlineRecorded = scrappeyHeadersDeadline;
          if (challengeWallBeatScrapers(result.directLane, phases)) {
            await fetchService.rememberChallengeWall(url);
          }
        } else if (
          !blockedAfterRefusal &&
          !directProvedTls &&
          phases.length > 1 &&
          firstAttempt?.failureStage?.startsWith("proxy-") &&
          !firstAttempt.cancelledByHedge &&
          // The first lane already reported the status the other lane then
          // verified (prod cdwnc1: browser HTTP 500 CODE-0021 "Target HTTP
          // 204", request verified 204). The supplier wrapped the site's own
          // answer in an error envelope; no fault changed what the caller
          // got. The outcome log below keeps both phases.
          (targetStatusCode === undefined ||
            (firstAttempt.targetStatusCode !== targetStatusCode &&
              !firstLaneCarriedSiteAnswer(firstAttempt, targetStatusCode)))
        ) {
          const timedOut =
            firstAttempt.deadlineFired ||
            firstAttempt.transportErrorName === "TimeoutError";
          logger.error("Fetch URL error", {
            ...firstAttempt,
            ...requestEvidence,
            siteRefusal,
            scraperMode: firstAttempt.mode,
            isTimeout: timedOut,
            failureKind: scraperFailureKind(firstAttempt, timedOut),
          });
          // A verified site status can come from the fallback before the
          // browser lane's deadline. Keep the primary supplier error, and
          // tell turn timing that this fetch already recorded that wait.
          scrappeyDeadlineRecorded =
            requestEvidence.provider === "scrappey" &&
            firstAttempt.failureStage === "proxy-headers" &&
            timedOut;
        }
        if (targetNoContent) {
          logger.info(OperationalOutcome.FETCH_NO_CONTENT, requestEvidence);
        } else {
          logger.info("[Fetch URL] Site returned a refusal", {
            ...evidence,
            failureStage: networkFailure ? "target-network" : "target-status",
            failureKind: blockedAfterRefusal
              ? "blocked-after-refusal"
              : (networkFailure ?? `http-${targetStatusCode ?? "unknown"}`),
            targetStatusCode,
            ...(blockedAfterRefusal && { blockedAfterRefusal }),
          });
        }
        // The site's refusal is the answer the caller gets; the time to it
        // was spent at the supplier and the site (prod ppUNMVzo 12-11 16:41:
        // two 50 s fetches answered 504 and 403 were reported as our own slow
        // tool execution because only page answers carried lane timing).
        const answeringLane = phases.findLast(
          (attempt) =>
            targetStatusCode !== undefined &&
            attempt.targetStatusCode === targetStatusCode &&
            attempt.solutionVerified === true,
        );
        const timingLane = answeringLane ?? lastCompletedLane;
        if (timingLane || result.directLane) {
          recordLaneTiming(
            timingLane,
            answeringLane?.mode ??
              (result.directLane?.outcome === "http-status"
                ? "direct"
                : undefined),
            presentedStatusCode,
            scrappeyDeadlineRecorded,
          );
        }
        if (
          isHostedFetch() &&
          (presentedStatusCode === 401 ||
            presentedStatusCode === 403 ||
            presentedStatusCode === 429 ||
            presentedStatusCode === 503)
        ) {
          return fetchSelfHostGuidance({
            url,
            startedAt,
            statusCode: presentedStatusCode,
            locale,
            t,
            detail: targetMessage,
          });
        }
        return success(
          {
            message: targetMessage,
            content: "",
            fetchedUrl: url,
            statusCode: presentedStatusCode,
            timeElapsed: Date.now() - startedAt,
          },
          { isErrorResponse: true },
        );
      }

      if (
        result.directLane?.outcome === "robots-unavailable" &&
        result.directLane.robotsUnavailableReason === "server-error" &&
        scraperFailuresExplainedBySiteOutage(phases)
      ) {
        // The site's own server answered robots.txt with a 5xx and no cached
        // policy grants stale-if-error. RFC 9309 makes that a full disallow
        // for every crawler and every provider, so no lane of ours could
        // have read the page; the caller gets "robots.txt unavailable"
        // (prod 2026-12-17 -2psmz: crt.sh robots.txt 502, 5 error rows).
        // Scraper lanes that ran first count as the same outage only when
        // they never got an answer either (deadline without a response,
        // cancelled, or a target network failure): prod yM6fG744NllD3z5M
        // 12-19, robots.txt 522 (origin down) while both scraper lanes ran
        // to their deadlines. A supplier error (CODE-xxxx, auth, proxy
        // status) is ours and keeps the error row.
        // Oversized, challenge and timed-out robots reads keep the error.
        logger.info("[Fetch URL] Site returned a refusal", {
          ...evidence,
          failureKind: "robots-server-error",
        });
        return success(
          {
            message: t("get.errors.robotsUnavailable"),
            content: "",
            fetchedUrl: url,
            timeElapsed: Date.now() - startedAt,
          },
          { isErrorResponse: true },
        );
      }

      const robotsSilent =
        result.directLane?.outcome === "deadline" &&
        result.directLane?.phase === "robots-request" &&
        result.directLane.robotsHeadersReceived === 0 &&
        result.directLane.robotsUrlChecks?.lastDnsOutcome === "resolved";
      if (
        robotsSilent &&
        ((phases.length === 0 &&
          failureStage === "direct-fetch" &&
          (result.directLane?.peerDirectHeadersDuringRobots ?? 0) > 0) ||
          (phases.some((attempt) => attempt.cancelledByHedge !== true) &&
            scraperFailuresExplainedBySiteOutage(phases)))
      ) {
        // The site's server sent nothing for robots.txt until the deadline,
        // while other sites answered this process in the same window: our
        // network worked, the site did not answer (prod SEaaXprUZFxMoU8p: a
        // host silent for 25 s, also from outside). RFC 9309 treats an
        // unreachable robots.txt as a full disallow, so no lane could have
        // read the page. The other comparison is Scrappey's network: every
        // scraper lane also got no answer before its deadline (or a target
        // network failure), so two separate networks reached nothing (prod
        // yM6fG744NllD3z5M 2026-12-19 12:36: libgen.is, DNS resolved, robots
        // silent 25 s, browser lane silent 50 s, request lane 25 s; a curl
        // from outside timed out connecting too). A silent robots.txt with no
        // other traffic to compare, or next to a supplier error, keeps the
        // error.
        logger.info("[Fetch URL] Site returned a refusal", {
          ...evidence,
          failureStage: "target-network",
          failureKind: "robots-no-response",
        });
        return success(
          {
            message: t("get.errors.target.network.timeout"),
            content: "",
            fetchedUrl: url,
            timeElapsed: Date.now() - startedAt,
          },
          { isErrorResponse: true },
        );
      }

      const isWarn = result.isCallerError;
      // A caller error from a script that is provably not our client (prod
      // KNanWBxhB-EYYNPO: curl probing localtest.me through the scraper) got
      // its 400; it is counted. Our clients' caller errors keep the warning.
      const scriptedOutcome = isWarn
        ? foreignScriptRejectionOutcome(httpCallerForLogger(logger))
        : null;
      const logMessage = result.urlRejection
        ? "[Fetch URL] Target rejected"
        : "Fetch URL error";
      if (scriptedOutcome !== null) {
        logger.info(scriptedOutcome, evidence);
      } else if (isWarn) {
        logger.warn(logMessage, evidence);
      } else {
        logger.error(logMessage, evidence);
      }

      if (result.isCallerError) {
        return withRouteFailureSource(
          fail({
            message: t("get.errors.internal.detail", { message: result.error }),
            errorType: ErrorResponseTypes.BAD_REQUEST,
          }),
          "handler-result",
          result.urlRejection
            ? `fetch-target-${result.urlRejection}`
            : "fetch-caller-error",
        );
      }

      // The "Fetch URL error" row above is this failure's record, with every
      // phase. The HTTP layer's "API Error" companion only repeated it under
      // the same requestId (prod zJjeV3HL 08:23: a script's GET of a page
      // whose request lane hit its deadline).
      const supplierFailed =
        result.isTimeout === true ||
        (result.failureStage !== undefined &&
          result.failureStage !== "target-status");
      if (lastCompletedLane || result.directLane) {
        recordLaneTiming(
          lastCompletedLane,
          undefined,
          undefined,
          // The failure includes every lane. A request-mode error can name
          // the final result while the browser lane accounts for the wait.
          logMessage === "Fetch URL error" && scrappeyHeadersDeadline,
        );
      }
      const directOutcome = result.directOnlyReason
        ? result.directLane?.outcome
        : undefined;
      const emptyDirectStatus =
        directOutcome === "empty" ? result.directLane?.status : undefined;
      let directMessage: string | undefined;
      switch (directOutcome) {
        case "empty":
          directMessage =
            emptyDirectStatus === 204
              ? t("get.errors.target.noContent")
              : t("get.errors.target.emptyBody");
          break;
        case "robots-disallowed":
          directMessage = t("get.errors.robotsDisallowed");
          break;
        case "robots-unavailable":
          directMessage = t("get.errors.robotsUnavailable");
          break;
        case "deadline":
          if (robotsPolicyTimedOut(result.directLane)) {
            directMessage = t("get.errors.robotsUnavailable");
          }
          break;
        case "bot-challenge":
          directMessage = t("get.errors.target.browserVerification");
          break;
        case "unsupported-content-type":
          directMessage =
            (result.directLane?.bodyDeclaredBytes ?? 0) > DIRECT_FILE_MAX_BYTES
              ? t("get.errors.saveTo.tooLarge", {
                  limit: DIRECT_FILE_MAX_BYTES / (1024 * 1024),
                })
              : t("get.errors.directUnsupportedContent");
          break;
      }
      if (directMessage) {
        return success(
          {
            message: directMessage,
            content: "",
            fetchedUrl: url,
            statusCode: emptyDirectStatus,
            timeElapsed: Date.now() - startedAt,
          },
          { isErrorResponse: true },
        );
      }
      if (result.htmlConversionDetail) {
        const failure = this.conversionFailure(
          result.error,
          result.htmlConversionDetail.status,
          result.htmlConversionDetail.inputChars,
          t,
        );
        markHttpRefusalReported(failure);
        return failure;
      }
      if (isHostedFetch() && supplierFailed) {
        return fetchSelfHostGuidance({
          url,
          startedAt,
          statusCode: 502,
          locale,
          t,
          detail: t("get.errors.scraperUnavailable"),
        });
      }
      const failure = supplierFailed
        ? fail({
            message: t("get.errors.scraperUnavailable"),
            errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
          })
        : fail({
            message: t("get.errors.internal.detail", { message: result.error }),
            errorType: ErrorResponseTypes.INTERNAL_ERROR,
          });
      markHttpRefusalReported(failure);
      return failure;
    }

    const {
      content: rawContent,
      url: fetchedUrl,
      statusCode,
      timeElapsed,
    } = result.data;
    const selectionStartedAt = performance.now();
    const processed = selectFetchUrlContent(rawContent, query);
    const selectionMs = Math.round(performance.now() - selectionStartedAt);
    const winner = phases.find(
      (attempt) => attempt.ok || attempt.mode === result.statuslessPageMode,
    );
    const directSuccess =
      result.directLane?.outcome === "recovered"
        ? result.directLane
        : undefined;
    if (winner) {
      recordLaneTiming(winner, winner.mode);
    } else if (directSuccess) {
      recordLaneTiming(lastCompletedLane, "direct");
    } else if (result.scrapingBeeMs !== undefined) {
      recordLaneTiming(lastCompletedLane, "scrapingbee");
    }

    const recoveredBy =
      (result.scrapingBeeMs !== undefined ? "scrapingbee" : winner?.mode) ??
      (directSuccess ? "direct" : undefined);
    // Cached pages have no lane and count for none.
    const pageOutcome =
      recoveredBy === "direct"
        ? phases.length > 0
          ? OperationalOutcome.FETCH_PAGE_DIRECT_BESIDE_SCRAPER
          : OperationalOutcome.FETCH_PAGE_DIRECT
        : recoveredBy === "browser"
          ? OperationalOutcome.FETCH_PAGE_BROWSER
          : recoveredBy === "request"
            ? OperationalOutcome.FETCH_PAGE_REQUEST
            : recoveredBy === "scrapingbee"
              ? OperationalOutcome.FETCH_PAGE_SCRAPINGBEE
              : undefined;
    if (pageOutcome) {
      logger.info(pageOutcome, { requestedUrlTag });
    }
    // The hedge intentionally cancels a lane after another lane supplies
    // a verified answer. That cancellation does not prove a fetch failed.
    // The Scrappey recovery counters require a failed lane and its actual
    // Scrappey winner; direct and secondary suppliers have different outcomes.
    const scraperWinner =
      winner?.ok && recoveredBy === winner.mode ? winner : undefined;
    const recoveredFrom = scraperWinner
      ? phases.find(
          (attempt) =>
            attempt.mode !== scraperWinner.mode &&
            !attempt.ok &&
            !attempt.cancelledByHedge,
        )
      : undefined;
    const cancelledHedge = scraperWinner
      ? phases.find(
          (attempt) =>
            attempt.mode !== scraperWinner.mode && attempt.cancelledByHedge,
        )
      : undefined;
    // Keep the lane decision with the supplier failure. The success counter
    // is a separate log and cannot explain the next repeat of this fingerprint.
    const recoveryLane = scraperWinner && {
      mode: scraperWinner.mode,
      startedAt: scraperWinner.startedAt,
      elapsedMs: scraperWinner.elapsedMs,
      hedgeStartedAtMs: scraperWinner.hedgeStartedAtMs,
      solutionVerified: scraperWinner.solutionVerified,
      targetStatusCode: statusCode,
      targetUrlRelation: scraperWinner.targetUrlEvidence?.reportedRelation,
      supplierRequestId: scraperWinner.supplierRequestId,
      supplierEdgeRay: scraperWinner.supplierEdgeRay,
    };
    // One delivered page is one row, however many supplier calls failed before
    // it (the request lane tries the normal and then the premium pool). The
    // first failure names the row, failedAttempts holds every one in full.
    const failedAttempts = phases.filter(
      (attempt) =>
        !attempt.ok &&
        !attempt.cancelledByHedge &&
        attempt.failureStage?.startsWith("proxy-") === true &&
        !firstLaneCarriedSiteAnswer(attempt, statusCode),
    );
    const firstFailure = failedAttempts[0];
    if (firstFailure) {
      const isTimeout =
        firstFailure.deadlineFired ||
        firstFailure.transportErrorName === "TimeoutError";
      logger.error("Fetch URL error", {
        provider: "scrappey",
        recovered: true,
        recoveredBy,
        failedAttemptCount: failedAttempts.length,
        failedAttempts,
        recoveryLane,
        laneMemory: result.laneMemory,
        requestModePreference: result.requestModePreference,
        occurrenceEvidence: {
          failedMode: firstFailure.mode,
          failedAttempts: failedAttempts.map((failed) => ({
            mode: failed.mode,
            pool:
              failed.providerStepEvidence?.premiumProxy === true
                ? "premium"
                : "normal",
            code:
              failed.proxyErrorCode ??
              scraperFailureKind(
                failed,
                failed.deadlineFired ||
                  failed.transportErrorName === "TimeoutError",
              ),
          })),
          failedProxyCode: firstFailure.proxyErrorCode,
          failedSupplierRequestId: firstFailure.supplierRequestId,
          recoveredBy,
          recoveredSupplierRequestId: recoveryLane?.supplierRequestId,
          verifiedTargetStatus: recoveryLane?.solutionVerified
            ? statusCode
            : null,
          laneMemory: result.laneMemory,
          requestPreferenceSaved: result.requestModePreference?.saved,
        },
        scraperMode: firstFailure.mode,
        startedAt: firstFailure.startedAt,
        deadlineMs: firstFailure.deadlineMs,
        deadlineFired: firstFailure.deadlineFired,
        ...(firstFailure.deadlineAbortMs !== undefined && {
          deadlineAbortMs: firstFailure.deadlineAbortMs,
        }),
        failureStage: firstFailure.failureStage,
        failureKind: scraperFailureKind(firstFailure, isTimeout),
        upstreamStatus: firstFailure.upstreamStatus,
        targetStatusCode: firstFailure.targetStatusCode,
        solutionVerified: firstFailure.solutionVerified,
        proxyErrorCode: firstFailure.proxyErrorCode,
        ...(firstFailure.challengeMarker && {
          challengeMarker: firstFailure.challengeMarker,
        }),
        proxyBodyStatus: firstFailure.proxyBodyStatus,
        proxyBodyRead: firstFailure.proxyBodyRead,
        proxyReportedElapsedMs: firstFailure.proxyReportedElapsedMs,
        transportCode: firstFailure.transportCode,
        transportErrorName: firstFailure.transportErrorName,
        transportSyscall: firstFailure.transportSyscall,
        otherAttemptsAtStart: firstFailure.otherAttemptsAtStart,
        otherAttemptsAtFinish: firstFailure.otherAttemptsAtFinish,
        providerStepEvidence: firstFailure.providerStepEvidence,
        ...(result.directLane && { directLane: { ...result.directLane } }),
        elapsedMs: firstFailure.elapsedMs,
        isTimeout,
        targetHost,
        requestedPathTag,
        requestedUrlTag,
        scrapeCallerContext,
      });
    }

    if (directSuccess?.targetResetBeforeRetry) {
      logger.error("Fetch URL direct request reset before headers", {
        recovered: true,
        transportCode: "ECONNRESET",
        targetHost,
        requestedUrlTag,
        directLane: { ...directSuccess },
      });
    }
    // The direct lane reports "recovered" for every successful page, even
    // when it was the planned first or only lane. The recovery counter tracks
    // pages that needed it after a failed scraper attempt or account hold.
    if (
      directSuccess &&
      (result.scrappeyAccountHold ||
        phases.some((attempt) => !attempt.ok && !attempt.cancelledByHedge))
    ) {
      logger.info(OperationalOutcome.FETCH_DIRECT, {
        provider: "scrappey",
        targetHost,
        requestedPathTag,
        requestedUrlTag,
        directLane: { ...directSuccess },
        ...(result.scrappeyAccountHold && {
          scrappeyAccountHold: { ...result.scrappeyAccountHold },
        }),
        phases,
        cacheLookup: result.cacheLookup && { ...result.cacheLookup },
        scrapeCallerContext,
        htmlConversionMs: result.htmlConversionMs,
        selectionMs,
        elapsedMs: Date.now() - startedAt,
      });
    } else if (result.statuslessPageMode) {
      // No lane succeeded: the page is the verified one a lane sent without
      // the site's status. Counted on its own; before, it was counted as a
      // request-mode recovery whenever the browser attempt came first (alert
      // 2026-12-11 17:13: 20 "recovered via request mode" in hour 16 right
      // after r1211h restored the statusless-page keep).
      logger.info(OperationalOutcome.FETCH_STATUSLESS_PAGE, {
        provider: "scrappey",
        targetHost,
        requestedPathTag,
        requestedUrlTag,
        pageLane: result.statuslessPageMode,
        phases,
        scrapeCallerContext,
        elapsedMs: Date.now() - startedAt,
      });
    } else if (recoveredFrom) {
      // Keep the failed attempt visible even when the fallback delivered the page.
      const browserFailed = recoveredFrom.mode === "browser";
      logger.info(
        browserFailed
          ? OperationalOutcome.FETCH_REQUEST
          : OperationalOutcome.FETCH_BROWSER,
        {
          provider: "scrappey",
          targetHost,
          requestedPathTag,
          requestedUrlTag,
          failureKind: scraperFailureKind(
            recoveredFrom,
            recoveredFrom.deadlineFired ||
              recoveredFrom.transportErrorName === "TimeoutError",
          ),
          ...(browserFailed
            ? {
                browserFailureStage: recoveredFrom.failureStage ?? null,
                browserUpstreamStatus: recoveredFrom.upstreamStatus ?? null,
                browserTargetStatus: recoveredFrom.targetStatusCode ?? null,
              }
            : {
                requestFailureStage: recoveredFrom.failureStage ?? null,
                requestUpstreamStatus: recoveredFrom.upstreamStatus ?? null,
                requestTargetStatus: recoveredFrom.targetStatusCode ?? null,
              }),
          phases,
          cacheLookup: result.cacheLookup && { ...result.cacheLookup },
          requestModePreference: result.requestModePreference,
          scrapeCallerContext,
          htmlConversionMs: result.htmlConversionMs,
          selectionMs,
          elapsedMs: Date.now() - startedAt,
        },
      );
    } else if (cancelledHedge && scraperWinner) {
      logger.info(OperationalOutcome.FETCH_HEDGE_WON, {
        provider: "scrappey",
        targetHost,
        requestedPathTag,
        requestedUrlTag,
        winningMode: scraperWinner.mode,
        cancelledMode: cancelledHedge.mode,
        phases,
        requestModePreference: result.requestModePreference,
        scrapeCallerContext,
        elapsedMs: Date.now() - startedAt,
      });
    } else if (statusCode === 200 && scrapeCallerContext.hasAssistantTurn) {
      // The AI warning knows the total tool time. Record the source phases
      // for successful scrapes as well, including ephemeral turns.
      logger.info("[Fetch URL] AI tool returned page content", {
        requestedUrlTag,
        scrapeCallerContext,
        elapsedMs: Date.now() - startedAt,
        cacheLookup: result.cacheLookup && { ...result.cacheLookup },
        htmlConversionMs: result.htmlConversionMs,
        selectionMs,
        scraperAttempts: phases.map((attempt) => ({
          mode: attempt.mode,
          elapsedMs: attempt.elapsedMs,
          headersMs: attempt.headersMs,
          bodyMs: attempt.bodyMs,
          decodeMs: attempt.decodeMs,
          supplierElapsedMs: attempt.proxyReportedElapsedMs,
          supplierAntibotProvider: attempt.supplierAntibotProvider,
        })),
        laneMemory: result.laneMemory,
        returnedContentChars: processed.content.length,
      });
    }

    return success({
      success: true,
      message: t("get.success.detail", { url: fetchedUrl }),
      content: processed.content,
      fetchedUrl,
      statusCode,
      timeElapsed,
      truncated: processed.truncated,
      truncatedNote: processed.truncatedNote,
    });
  }

  private static targetRefusalMessage(
    statusCode: number | undefined,
    url: string,
    t: FetchUrlContentT,
  ): string | undefined {
    switch (statusCode) {
      case 204:
        return t("get.errors.target.noContent");
      case 400:
        return t("get.errors.target.badRequest");
      case 401:
        return t("get.errors.target.authenticationRequired");
      case 403:
        return t("get.errors.target.accessDenied");
      case 404:
        return t("get.errors.target.notFound");
      case 405:
        return t("get.errors.target.methodNotAllowed");
      case 522:
        return t("get.errors.timeout.detail", { url });
      default:
        // Any other verified answer (451, 410, 429, 502, 504, 565 ...) is
        // still the site's answer, not a fault of ours: same unbilled retry
        // message, without naming a status the locale texts do not cover.
        return statusCode !== undefined && statusCode >= 400 && statusCode < 600
          ? t("get.errors.target.httpStatus", { status: String(statusCode) })
          : undefined;
    }
  }
}
