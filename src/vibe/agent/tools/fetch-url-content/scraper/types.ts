/** What one page fetch knows: its lanes, their attempts and the result. */

import "server-only";

import type { DirectLaneEvidence, DirectLaneResult } from "../direct-fetch";
import type { BotChallengeMarker, DirectFirstEvidence } from "../direct-first";
import type { FetchWorkerEvidence } from "../fetch-worker";
import type { scrappeySessionAvailability } from "../provider-receipts";
import type { fetchUrlRejection } from "../public-url";
import type {
  describeSupplierAccessRefusal,
  describeSupplierError,
  TargetNetworkFailure,
} from "../scrappey-envelope";

export interface FetchUrlResult {
  url: string;
  content: string;
  statusCode: number;
  timeElapsed: number;
  timestamp: number;
}

export interface ScrappeyResponse {
  solution: { response: string; currentUrl: string; statusCode: number };
  timeElapsed: number;
  /**
   * False when Scrappey verified the page but reported no target status: the
   * content is kept, `statusCode` 200 is assumed, and it is never cached.
   */
  targetStatusReported: boolean;
}

/** Scrappey render mode: a full browser (default) or a plain HTTP request. */
export type ScrapeMode = "browser" | "request";

/**
 * Verified target HTTP statuses that a headless browser cannot bypass:
 * permanent resource absences (404, 410, 451) and Cloudflare origin
 * infrastructure/TLS/DNS failures (521, 523, 525, 526, 530; prod
 * `yM6fG744NllD3z5M`: verified 526 on request lane while browser sat until 50s).
 * Anti-bot and transient statuses (401, 403, 429, 500, 502, 503, 504, 520,
 * 522, 524) intentionally stay excluded so the browser lane can still win.
 */
export const TERMINAL_VERIFIED_TARGET_STATUSES: ReadonlySet<number> = new Set([
  404, 410, 451, 521, 523, 525, 526, 530,
]);

export const SCRAPPEY_REQUEST_COMMAND = "request.get";

/** A scraper lane answered a bot challenge instead of the page. */
export const SCRAPER_BROWSER_CHALLENGE_ERROR =
  "Render provider returned a browser challenge";

export type TargetUrlEvidence = Readonly<{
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

export interface ScrapeResponseEvidence {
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
  /** Scrappey's session of a failed call: they look it up by this value. */
  supplierSessionId?: string;
  /** Scrappey's own words about a failed call, without page and addresses. */
  supplierErrorBody?: string;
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
  targetUrlEvidence?: TargetUrlEvidence;
}

export const scrapeCompletionOrder = Symbol("scrapeCompletionOrder");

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

export type FetchResult<T> =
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

export type ScrappeyAttemptResult = FetchResult<ScrappeyResponse> &
  ScrapeResponseEvidence & {
    /**
     * Failed for lack of a target status, but Scrappey verified the run and
     * sent the page HTML. Held aside (never logged), used only when the other
     * lane cannot establish the target's real status.
     */
    statuslessPage?: ScrappeyResponse;
  };

/** The statusless page of one fetch's attempts, see `statuslessPage`. */
export interface KeptStatuslessPage {
  /** When the page's scraper time ends (performance.now); every call ends with it. */
  endsAtMs?: number;
  page?: ScrappeyResponse;
  /** The lane that sent the kept page. */
  mode?: ScrapeMode;
}

export interface CacheLookupEvidence {
  elapsedMs: number;
  outcome: "hit" | "miss" | "deadline" | "read-failed";
  source: "memory" | "storage";
  phase?: "prefix-list" | "content";
}

export type RequestModePreferenceEvidence = {
  prior: "absent" | "active" | "expired";
  saved: boolean;
  remainingMsAtStart: number | null;
  trackedUrlsAtStart: number;
  retiredBy: "expired" | "preferred-request-failed" | null;
  evictionCount: number;
  /** Set when the host was tried direct-first before any scraper lane. */
  directFirst: DirectFirstEvidence | null;
};

export type FetchUrlOutcome = FetchResult<FetchUrlResult> & {
  directOnlyReason?:
    | "instance-mode"
    | "no-render-provider"
    | "robots-policy"
    | "unsupported-content-type"
    | "file-over-read-cap";
  /** The direct lane, run only after both scraper lanes failed. */
  directLane?: DirectLaneEvidence;
  cacheLookup?: CacheLookupEvidence;
  htmlConversionMs?: number;
  requestModePreference?: RequestModePreferenceEvidence;
  /** Active supplier account-refusal probe hold (skips Scrappey during window). */
  scrappeyAccountHold?: { status: number; remainingMs: number };
};
