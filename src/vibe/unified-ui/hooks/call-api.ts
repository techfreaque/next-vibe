"use client";

import { DefaultFolderId } from "next-vibe/core/execution-context";
import { combineAbortSignals } from "next-vibe/core/utils/combine-abort-signals";
import { CREDIT_USAGE_NATIVE_HEADER } from "next-vibe/platforms/platforms";
import { toast } from "next-vibe/ui/hooks/use-toast";
import { getCookie } from "next-vibe/ui/lib/cookies";
import {
  getCurrentOrigin,
  getCurrentPathname,
  reloadPage,
} from "next-vibe/ui/lib/location";
import { getNetworkConnection, getUserAgent } from "next-vibe/ui/lib/media";
import { getSessionItem, setSessionItem } from "next-vibe/ui/lib/storage";
import { z } from "zod";

import {
  BEARER_LEAD_ID_SEPARATOR,
  CSRF_COOKIE_READABLE_HEADER_NAME,
  CSRF_REJECTED_HEADER_NAME,
  CSRF_RETRY_HEADER_NAME,
  CSRF_TOKEN_COOKIE_NAME,
  CSRF_TOKEN_HEADER_NAME,
  REQUEST_ID_HEADER_NAME,
} from "@/env/constants";

import { validateData } from "../../core/core-utils/validation";
import { type CreateApiEndpointAny } from "../../core/definition/endpoint-base";
import { Methods } from "../../core/definition/enums";
import { endpointHttpPath } from "../../core/definition/http-address";
import {
  noteReadInBodySupport,
  READ_IN_BODY_CONTENT_TYPE,
  READ_IN_BODY_HEADER,
  readsInBody,
  serverTakesReadInBody,
} from "../../core/definition/private-read";
import { coreClientEnv as envClient, platform } from "../../core/env-client";
import type { CountryLanguage } from "../../core/i18n/core/config";
import { scopedTranslation as sharedTranslation } from "../../core/i18n/shared";
import type { CsrfReason } from "../../core/route/csrf";
import { errorResponseSchema } from "../../core/route/error-response.schema";
import { usesIdempotencyKey } from "../../core/route/idempotency/constants";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
  failInline,
  type ResponseType,
  success,
} from "../../core/route/response.schema";
import { getUploadTooLargeMessage } from "../../core/route/upload-too-large-message";
import type { WidgetData } from "../../core/utils/json";
import {
  isBrowserNetworkLossMessage,
  parseError,
} from "../../core/utils/parse-error";
import { parseUrl } from "../../core/utils/parse-url";
import { scopedTranslation as authScopedTranslation } from "../../identity/auth/i18n";
import {
  explainLostIdentity,
  firstCookiesBlockedNotice,
  isLostIdentityResponse,
  renewGuestIdentity,
} from "../../identity/auth/lost-identity";
import { AuthClientRepository } from "../../identity/auth/repository-client";
import { notifyGuestLeadRecovered } from "../../identity/auth/tab-sync";
import type { JwtPayloadType } from "../../identity/auth/types";
import { EngagementTypesDB } from "../../identity/lead/enum";
import { SESSION_IDLE_HEADER } from "../../identity/session/idle";
import {
  browserHttpPathSince,
  browserTransportComparison,
  nearbyBrowserTransportFailure,
  otherConnectionSince,
  recordBrowserEdgeResponse,
  recordBrowserHttpSettled,
  recordBrowserHttpStart,
  recordBrowserRequestAbort,
  recordBrowserRequestFailure,
  recordBrowserTransportFailure,
} from "../../logger/browser-transport-evidence";
import { currentBuildId } from "../../logger/chunk-reload";
import {
  CHAT_SETTINGS_IDENTITY_MISSING_METRIC,
  DOCUMENT_LEAD_HEADER,
  GUEST_DOCUMENT_PROOF_HEADER,
  GUEST_LEAD_RECOVERED_TIMING_METRIC,
  IDENTITY_RENEWED_HEADER,
  isEngagementEndpointPath,
  isFunnelBeaconPath,
  LOST_IDENTITY_HEADER,
  type LostIdentityReason,
} from "../../logger/document-lead-timing";
import { CLIENT_LOG_PATH } from "../../logger/error-monitor/client-log/constants";
import { KNOWN_BROWSER_EXTENSIONS } from "../../logger/error-source";
import {
  LINE_TALLY_HEADER,
  type LineMoment,
  type LineSend,
} from "../../logger/line-names";
import { countLineLoss, lineMoment, lineReport } from "../../logger/line-tally";
import { OperationalOutcome } from "../../logger/operational-outcomes";
import {
  PAGE_BUILD_HEADER_NAME,
  readPageBuildId,
  SERVER_BUILD_HEADER_NAME,
} from "../../logger/page-build-header";
import { markPageBusy } from "../../logger/page-busy";
import {
  type LifecycleCause,
  NAVIGATION_LEAD_MS,
  pageLifecycle,
  REFUSED_IN_BROWSER_MS,
} from "../../logger/page-lifecycle";
import {
  documentLeadTimingEvidence,
  guestDocumentProof,
  navigationTimingEvidence,
  resourceTiming,
} from "../../logger/resource-diagnostics";
import { noteServerBuild } from "../../logger/stale-build";
import type { EndpointLogger, LoggerMetadata } from "../../logger/types";
import { showUpdateNotice } from "../../logger/update-notice";
import { mintRequestId, withLogContext } from "../../logger/with-log-context";
import { Platform } from "../../platforms/platforms";
import { isFramePath } from "../../platforms/vibe-frame/frame-identity";
import { isPublicDocumentPath } from "../../platforms/web/middleware/public-document";
import {
  DOCUMENT_EDGE_REQUEST_HEADER,
  readEdgeRequestId,
  readEdgeRequestTimingHeader,
  readEdgeTimingHeader,
  readLeadDatabasePhaseHeader,
  readLeadFailureTimingHeader,
  readProxyTimingHeader,
} from "../../realtime/core/proxy-timing";
import {
  containsFile,
  objectToFormData,
  oversizedFileBytes,
} from "./api-utils-shared";
import { browserRoutesOf } from "./browser-routes";
import {
  callApiReportsFailure,
  extensionFetchWrapperFailure,
  isForeignProxyRateLimitResponse,
  isForeignProxyUnreachableResponse,
  isForeignProxyUnreachableWebVitalsResponse,
  isHiddenTelemetryUnloadedWithoutReturn,
  isReadTornDownByPageUnload,
  isThirdPartyHtmlPortalResponse,
  isUnattributedEmptyJsonResponse,
} from "./call-api-report-policy";
import {
  endpointPathParamName,
  endpointPathParamText,
  findMissingEndpointPathParam,
  readEndpointPathParam,
} from "./endpoint-path-params";
import { fetchAgainWhenUnseen } from "./fetch-again-unseen";
import { scopedTranslation as hooksTranslation } from "./i18n";
import {
  holdLostReadReport,
  lostReadKey,
  noteLostReadCancelled,
  noteLostReadStarted,
  settleLostRead,
} from "./lost-read-report";
import { holdLostWriteReport } from "./lost-write-report";
import {
  classifyRequestTrigger,
  describeNetworkEvents,
  type NetworkEventClock,
} from "./network-events";
import { markNetworkReachable } from "./network-reachable";
import {
  browserCanRetryRead,
  browserOnline,
  concurrentDropRetryDelaysMs,
  currentVisibility,
  type RetryBackoffResult,
  waitForRequestRetry,
  waitForRetryBackoff,
} from "./request-retry";
import {
  IDEMPOTENCY_KEY_HEADER_NAME,
  type UnsentWriteRetry,
} from "./unsent-write-retry";

/**
 * Resends of a keyed write whose idempotency claim the server could not
 * record (idempotentRetry): it did not run, and the same key keeps any
 * resend to one run.
 */
const IDEMPOTENT_CLAIM_RETRY_DELAYS_MS = [1_000, 3_000] as const;

async function getCsrfToken(logger: EndpointLogger): Promise<string | null> {
  return (await getCookie(CSRF_TOKEN_COOKIE_NAME, logger)) ?? null;
}

function readCsrfRejection(response: Response): CsrfReason | null {
  const reason = response.headers.get(CSRF_REJECTED_HEADER_NAME);
  return reason === "csrf_header_missing" ||
    reason === "csrf_token_mismatch" ||
    reason === "csrf_cross_site"
    ? reason
    : null;
}

function isJsonObject(value: WidgetData): value is Record<string, WidgetData> {
  return (
    value !== null &&
    value !== undefined &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    !(value instanceof File) &&
    !(value instanceof Blob) &&
    !(value instanceof Date)
  );
}

const jsonWidgetDataSchema = z.custom<WidgetData>(() => true);

interface ClientRouteHandlerObject<TEndpoint extends CreateApiEndpointAny> {
  handler?: (params: {
    data: TEndpoint["types"]["RequestOutput"];
    urlPathParams: TEndpoint["types"]["UrlVariablesOutput"];
    locale: CountryLanguage;
    logger: EndpointLogger;
    user: JwtPayloadType;
  }) => Promise<ResponseType<TEndpoint["types"]["ResponseOutput"]>>;
}

function resolveClientRouteHandler<TEndpoint extends CreateApiEndpointAny>(
  raw: ClientRouteHandlerObject<TEndpoint> | null,
): ClientRouteHandlerObject<TEndpoint>["handler"] | undefined {
  if (raw && typeof raw === "object" && typeof raw.handler === "function") {
    return raw.handler;
  }
  return undefined;
}

function extractTrackingEngagementType(
  requestData: WidgetData,
): (typeof EngagementTypesDB)[number] | undefined {
  if (!isJsonObject(requestData)) {
    return undefined;
  }
  const engagementType = requestData["engagementType"];
  return EngagementTypesDB.find((value) => value === engagementType);
}

function queryScalar(value: WidgetData): string {
  if (value instanceof Date) {
    // An invalid date stays "Invalid Date" so request validation names the
    // field (JSON.stringify would send "null", which reads as empty).
    return Number.isFinite(value.getTime())
      ? value.toISOString()
      : String(value);
  }
  if (typeof value === "string") {
    return value;
  }
  if (
    typeof value === "number" ||
    typeof value === "boolean" ||
    value === null ||
    value === undefined
  ) {
    return String(value);
  }
  if (Array.isArray(value)) {
    return value.map(queryScalar).join(",");
  }
  return JSON.stringify(value);
}

export function serializeGetQuery(requestData: WidgetData): string {
  const searchParams = new URLSearchParams();

  function flattenObject(obj: Record<string, WidgetData>, prefix = ""): void {
    for (const [key, value] of Object.entries(obj)) {
      const fullKey = prefix ? `${prefix}.${key}` : key;
      if (value === undefined || value === null) {
        continue;
      } else if (Array.isArray(value)) {
        if (value.length === 0) {
          continue;
        }
        value.forEach((item, index) => {
          if (isJsonObject(item)) {
            flattenObject(item, `${fullKey}[${index}]`);
          } else {
            searchParams.append(`${fullKey}[${index}]`, queryScalar(item));
          }
        });
      } else if (isJsonObject(value)) {
        const hasNonNullValues = Object.values(value).some(
          (v) => v !== undefined && v !== null,
        );
        if (hasNonNullValues) {
          flattenObject(value, fullKey);
        }
      } else {
        searchParams.append(fullKey, queryScalar(value));
      }
    }
  }

  if (isJsonObject(requestData)) {
    flattenObject(requestData);
  }
  return searchParams.toString();
}

function isOwnServer(url: string): boolean {
  return (
    platform.isBrowser &&
    (url.startsWith("/") || url.startsWith(`${getCurrentOrigin()}/`))
  );
}

function buildUrl<TEndpoint extends CreateApiEndpointAny>(
  endpoint: TEndpoint,
  locale: CountryLanguage,
  requestData: TEndpoint["types"]["RequestOutput"],
  pathParams: TEndpoint["types"]["UrlVariablesOutput"],
): { url: string; readBody?: string } {
  let url =
    envClient.NEXT_PUBLIC_APP_URL +
    endpointHttpPath(endpoint, locale, (segment) => {
      const name = endpointPathParamName(segment);
      return name === undefined
        ? segment
        : encodeURIComponent(
            endpointPathParamText(readEndpointPathParam(pathParams, name)) ??
              "",
          );
    });

  if (endpoint.method === Methods.GET) {
    const queryString = serializeGetQuery(requestData);
    // The server that delivered this page also takes its private reads. Any
    // other one may run an older version: it gets a GET until it says so.
    if (
      (isOwnServer(url) || serverTakesReadInBody()) &&
      readsInBody(endpoint.requestSchema, new URLSearchParams(queryString))
    ) {
      return { url, readBody: queryString };
    }
    if (queryString) {
      url += `?${queryString}`;
    }
  }

  return { url };
}

function buildBody<TEndpoint extends CreateApiEndpointAny>(
  endpoint: TEndpoint,
  requestData: TEndpoint["types"]["RequestOutput"],
): string | FormData | undefined {
  if (endpoint.method === Methods.GET || requestData === undefined) {
    return undefined;
  }
  if (containsFile(requestData) && isJsonObject(requestData)) {
    return objectToFormData(requestData);
  }
  return JSON.stringify(requestData);
}

const NON_JSON_SAMPLE_BYTES = 20_000;
const NETFREE_BLOCK_PREFIX =
  /^\s*\{\s*"blockByNetFree"\s*:\s*true\s*,\s*"blockUrl"\s*:\s*"/;

/** Sample the start of an unexpected body without storing its text or URL. */
async function readNonJsonBodyEvidence(response: Response): Promise<{
  networkFilter?: "netfree";
  readEvidence: Record<string, LoggerMetadata>;
}> {
  const body = response.body;
  const bodyBeforeRead = {
    responseBodyPresent: body !== null,
    responseBodyUsedBeforeRead: response.bodyUsed,
    responseBodyLockedBeforeRead: body?.locked ?? false,
  };
  if (!body) {
    return { readEvidence: { ...bodyBeforeRead, outcome: "empty" } };
  }
  let reader: ReadableStreamDefaultReader<Uint8Array> | undefined;
  let reachedEnd = false;
  let sampledBytes = 0;
  try {
    reader = body.getReader();
    const decoder = new TextDecoder();
    let sample = "";
    const checkNetFree = response.status === 418;
    while (sampledBytes < NON_JSON_SAMPLE_BYTES) {
      const { done, value } = await reader.read();
      if (done) {
        reachedEnd = true;
        sample += decoder.decode();
        break;
      }
      if (value.byteLength === 0) {
        continue;
      }
      const bytes = value.subarray(0, NON_JSON_SAMPLE_BYTES - sampledBytes);
      sampledBytes += bytes.byteLength;
      sample += decoder.decode(bytes, { stream: true });
      // Generic errors only need the first chunk. A NetFree marker can span
      // chunks and is the only body content that changes the user message.
      if (!checkNetFree || NETFREE_BLOCK_PREFIX.test(sample)) {
        break;
      }
    }
    const containsTitle = /<title[\s>]/i.test(sample);
    const visibleText = sample
      .replace(/<(script|style)\b[\s\S]*?(?:<\/\1>|$)/gi, " ")
      .replace(/<[^>]*>/g, " ")
      .trim();
    return {
      networkFilter:
        checkNetFree && NETFREE_BLOCK_PREFIX.test(sample)
          ? "netfree"
          : undefined,
      readEvidence: {
        ...bodyBeforeRead,
        outcome: visibleText
          ? "preview"
          : sampledBytes
            ? "no-visible-text"
            : "empty",
        containsTitle,
        containsScript: /<script[\s>]/i.test(sample),
        sampledBytes,
        reachedEnd,
      },
    };
  } catch (error) {
    const name = error instanceof Error ? error.name : null;
    return {
      readEvidence: {
        ...bodyBeforeRead,
        outcome: "unreadable",
        errorName:
          name === "AbortError" || name === "TypeError" ? name : "other",
        sampledBytes,
      },
    };
  } finally {
    if (reader) {
      if (!reachedEnd) {
        // A shared stream can defer cancellation until its other reader
        // finishes. The user's HTTP error is ready to return independently.
        void reader.cancel().catch(() => undefined);
      }
      reader.releaseLock();
    }
  }
}

type ResponseUrlKind =
  | "missing"
  | "requested-path"
  | "different-path"
  | "different-origin"
  | "invalid";

function describeResponseUrl(
  requestedUrl: string,
  responseUrl: string,
): ResponseUrlKind {
  if (!responseUrl) {
    return "missing";
  }
  const requested = parseUrl(requestedUrl);
  const received = parseUrl(responseUrl);
  if (!requested || !received) {
    return "invalid";
  }
  if (requested.origin !== received.origin) {
    return "different-origin";
  }
  return requested.pathname === received.pathname
    ? "requested-path"
    : "different-path";
}

function recordMalformedJsonResponse(
  diag: CallDiagnostics,
  response: Response,
  json: WidgetData,
  url: string,
): void {
  // An unexpected JSON reply can come from the API, middleware, or an intermediary.
  // Keep bounded contract and transport evidence without the body or URLs.
  const body = isJsonObject(json) ? json : null;
  const timing = fetchResourceTiming(diag);
  const declaredLength = response.headers.get("content-length");
  diag.malformedResponseShape = {
    bodyKind:
      json === null ? "null" : Array.isArray(json) ? "array" : typeof json,
    bodyFieldCount: body ? Math.min(Object.keys(body).length, 16) : null,
    successField:
      body?.["success"] === true
        ? "true"
        : body?.["success"] === false
          ? "false"
          : body && Object.hasOwn(body, "success")
            ? "non-boolean"
            : "missing",
    hasData: body ? Object.hasOwn(body, "data") : false,
    hasError: body ? Object.hasOwn(body, "error") : false,
    hasErrorType: body ? Object.hasOwn(body, "errorType") : false,
    hasMessage: body ? Object.hasOwn(body, "message") : false,
    hasAppCors: response.headers.has("access-control-allow-credentials"),
    hasHaUpstream: response.headers.has("x-ha-upstream"),
    responseHeaderCount: [...response.headers.keys()].length,
    declaredLengthBytes:
      declaredLength && /^\d{1,15}$/.test(declaredLength)
        ? Number(declaredLength)
        : null,
    responseType: response.type,
    responseUrl: describeResponseUrl(url, response.url),
    timingPhase: timing.resourceTimingPhase,
    timingStatus: timing.responseStatus,
    timingSource: timing.responseSource,
    workerStartObserved: timing.workerStartObserved,
  };
}

/**
 * What happened on the wire, filled in by callApiInner so the central failure
 * report can say more than the ErrorResponseType carries.
 */
function lineSend(method: Methods): LineSend {
  return method === Methods.GET ? "read" : "write";
}

interface CallDiagnostics {
  startedAt: number;
  /**
   * Writes only: how a network loss of this write may be resent. "idempotent"
   * after any loss, "unsent-only" only with ResourceTiming proof that it never
   * left the browser, "none" never.
   */
  resendPolicy?: "idempotent" | "unsent-only" | "none";
  /** Sent as x-idempotency-key: the same on every attempt of one action. */
  idempotencyKey?: string;
  phase?: "prepare" | "fetch" | "response-body";
  /** Own origin only: when in the page's life this request went out. */
  lineMoment?: LineMoment;
  status?: number;
  transport?: "http" | "client-route";
  redirected?: boolean;
  thrown?: Error;
  /** The failure was already logged with full detail at its origin. */
  alreadyLogged?: boolean;
  /** Non-JSON response held until its retry settles. */
  deferredNonJsonDetails?: Record<string, LoggerMetadata>;
  unattributedWebVitalsRefusal?: boolean;
  /**
   * The non-JSON answer came from a foreign proxy that could not reach our
   * edge: for a read that is no HTTP response from us.
   */
  foreignProxyUnreachable?: boolean;
  unexpectedHttpError?: boolean;
  /** Sent as x-request-id; the server stamps it on its rows for this call. */
  requestId: string;
  reportedPageBuildId?: string;
  /** Sent with fetch keepalive (small body started while the tab was hidden). */
  keepalive?: boolean;
  retryTrackingWithoutKeepalive?: boolean;
  retryOf?: string;
  /** Kept in memory solely to find the browser timing for a failed fetch. */
  fetchUrl?: string;
  fetchStartedAt?: number;
  fetchStartedAtMonotonic?: number;
  /** The first copy hung this long and never reached us; a second one went out. */
  unseenCopyAfterMs?: number;
  failureObservedAtMonotonic?: number;
  /** Wall time the failure was observed (the lifecycle cause is read for it). */
  failedAt?: number;
  /** The browser aborted the read body itself (not our signal). */
  cancelledByBrowser?: boolean;
  fetchDispatchEvidence?: BrowserFetchDispatchEvidence;
  serviceWorkerAtDispatch?: ReturnType<typeof serviceWorkerControl>;
  serviceWorkerAtFailure?: ReturnType<typeof serviceWorkerControl>;
  headersReceivedAt?: number;
  recordDeadlineState?: "active" | "expired";
  bodyReadEvidence?: Record<string, LoggerMetadata>;
  initiatingPage?: string;
  /**
   * What the client actually put on the wire (JSON chars / multipart parts),
   * so a server that saw an empty body is provably a transit loss.
   */
  requestBody?: {
    kind: "json" | "form-data";
    size: number;
    multipart?: {
      fileParts: number;
      fileBytes: number;
      largestFileBytes: number;
      /** MIME type of the largest file: says whether it could be sent smaller. */
      largestFileType: string;
      textParts: number;
      textChars: number;
    };
  } | null;
  /** Validated enum only. Tracking payloads can include private URLs and metadata. */
  trackingEngagementType?: (typeof EngagementTypesDB)[number];
  /** Edge `via` header of the response (Caddy) - which proxy chain answered. */
  via?: string | null;
  responseRequestId?: string | null;
  responseServerTiming?: string | null;
  leadDatabasePhase?: string;
  malformedResponseShape?: {
    bodyKind: string;
    bodyFieldCount: number | null;
    successField: "true" | "false" | "missing" | "non-boolean";
    hasData: boolean;
    hasError: boolean;
    hasErrorType: boolean;
    hasMessage: boolean;
    hasAppCors: boolean;
    hasHaUpstream: boolean;
    responseHeaderCount: number;
    declaredLengthBytes: number | null;
    responseType: Response["type"];
    responseUrl: ResponseUrlKind;
    timingPhase: ReturnType<typeof resourceTiming>["resourceTimingPhase"];
    timingStatus: number | null;
    timingSource: ReturnType<typeof resourceTiming>["responseSource"];
    workerStartObserved: boolean | null;
  };
  admissionRejections?: Array<{ edgeRequestId: string | null }>;
  leadLookupRetryAfterMs?: number;
  /** Page visibility when the call started (network-failure diagnosis). */
  visibilityAtStart?: string | null;
  /**
   * Mutating call: whether the page populated the CSRF header for the most
   * recent attempt before handing it to fetch.
   */
  csrfHeaderSent?: boolean | null;
  csrfRejection?: {
    reason: CsrfReason;
    initialHeaderSent: boolean;
    responseRequestId: string | null;
    edgeRequestId: string | null;
    cookieRecheck: "unreadable" | "unchanged" | "changed" | null;
  };
  /** Failure-time context captured before a retry can change the page state. */
  deferredFailureContext?: Record<string, LoggerMetadata>;
  transportAttempt?: Record<string, LoggerMetadata>;
  transportTiming?: ReturnType<typeof resourceTiming>;
  /** Includes successful retries that do not produce a report themselves. */
  retryOutcome?: {
    requestId: string;
    outcome: "succeeded" | "failed" | "pending" | "caller-aborted";
    status: number | null;
    serverTiming: string | null;
    resourceTiming?: ReturnType<typeof resourceTiming> &
      ReturnType<typeof fetchDispatchContext>;
    pendingProgress?: Record<string, LoggerMetadata>;
    failureProgress?: Record<string, LoggerMetadata>;
    transportAttempt?: Record<string, LoggerMetadata>;
    /** When the retry was lost before any answer (undefined: it was not). */
    lost?: { startedAt: number; failedAt: number };
  };
  /** Resends that failed and were sent again; the report keeps only the last. */
  replacedResends?: Record<string, LoggerMetadata>[];
  hiddenRecovery?: {
    recovered: boolean | null;
    recoveryRequestId: string | null;
    waitedForVisibleMs: number;
  };
  /** When sibling connections of this page dropped near this loss. */
  siblingDrops?: readonly number[];
  /** An online idempotent read aborted strictly during page unload teardown. */
  unloadedReadTeardown?: boolean;
  /**
   * A lost read whose retry was still waiting for the network when the page,
   * hidden again, unloaded: nobody saw it fail.
   */
  unloadedHiddenPendingRead?: boolean;
  /** Hidden keepalive telemetry whose tab unloaded without returning visible. */
  unloadedHiddenTelemetry?: boolean;
  /** The caller explicitly aborted this request via its AbortSignal. */
  callerAborted?: boolean;
  /** A write whose response was lost, and the caller proved the server stored it. */
  lostResponseAdmitted?: boolean;
  lostWriteConfirmation?: {
    outcome: LostWriteConfirmationOutcome;
    durationMs: number;
  };
}

type LostWriteConfirmationOutcome =
  | "confirmed"
  | "unconfirmed"
  | "check-rejected";

let devFullReloadAt = 0;
if (typeof window !== "undefined" && import.meta.hot) {
  import.meta.hot.on("vite:beforeFullReload", () => {
    devFullReloadAt = Date.now();
  });
}

/** Stays well under the browsers' shared 64 KB keepalive budget. */
const KEEPALIVE_MAX_BODY_CHARS = 16_000;
/** All keepalive bodies in flight together; a character takes up to 3 bytes. */
const KEEPALIVE_PENDING_MAX_CHARS = 20_000;

const ADMISSION_RETRY_DELAYS_MS = [1_000, 2_000];
/**
 * Max gap between an HTTP read failure and a WebSocket transport failure to
 * treat them as the same multi-stream H2/TCP drop (prod `_YWar9kTzQ1n649w`:
 * WS drop at `-232 ms`, immediate GET retry failed in `208 ms`).
 */
const CONCURRENT_TRANSPORT_DROP_WINDOW_MS = 2_000;
/**
 * Minimum unanswered fetch duration when ResourceTiming is unavailable
 * (WebKit/iOS Safari emits no entry on "Load failed") to back off before
 * retrying instead of slamming immediately into the same broken socket
 * (prod a_YdKZQAtIFQSIjI + ilLmuyKrav3XCDU0 12-20 17:45Z: 14.4 s iOS POST
 * "Load failed", immediate retry failed in 9 ms while connectivity returned
 * 1.9 s later).
 */
const UNANSWERED_SLOW_FETCH_BACKOFF_MS = 1_000;
function concurrentTransportDrops(
  at: number,
  ownRequestIds: ReadonlySet<string>,
  includeSiblingHttp: boolean,
): number[] {
  const drops: number[] = [];
  const nearbyWs = nearbyBrowserTransportFailure("websocket", at);
  if (
    nearbyWs !== undefined &&
    Math.abs(nearbyWs.offsetMs) <= CONCURRENT_TRANSPORT_DROP_WINDOW_MS
  ) {
    drops.push(at + nearbyWs.offsetMs);
  }
  if (!includeSiblingHttp) {
    return drops;
  }
  // A sibling HTTP request failing within 2 s on the same origin indicates a
  // shared H2/TCP connection reset even on pages without a WebSocket drop
  // (prod `uaFJD3Dx_KpOGALA`: `e70079d0` failed 4 ms on H2 right after
  // sibling `a1ba9176` dropped).
  const nearbyHttp = nearbyBrowserTransportFailure("http", at, ownRequestIds);
  if (
    nearbyHttp !== undefined &&
    Math.abs(nearbyHttp.offsetMs) <= CONCURRENT_TRANSPORT_DROP_WINDOW_MS
  ) {
    drops.push(at + nearbyHttp.offsetMs);
  }
  return drops;
}

/**
 * A sibling connection that dropped on its own, not with this page's unload.
 * A navigation aborts the realtime socket and every fetch together: prod
 * oJ0W725R, GE0uyTcf, nR1PgFvS, alnFnL96 (2026-12-24/26) lost the socket
 * 4-22 ms before the read and pagehide followed the read by 3-13 ms. Such a
 * sibling proves the teardown. Only one that fell outside the lifecycle's
 * teardown window is evidence of a network fault before the page left.
 */
function droppedBeforeTeardown(
  siblingDrops: readonly number[],
  readStartedAt: number,
  cancelledByBrowser = false,
): boolean {
  return siblingDrops.some(
    (at) =>
      pageLifecycle().lifecycleCause({
        startedAt: at,
        failedAt: at,
        cancelledByBrowser,
        navigationInterruptibleSince: readStartedAt,
      })?.reason !== "teardown",
  );
}

/**
 * The answer was arriving when the browser cut it, and then it refused the
 * retry without sending it: a navigation had started and waits for the next
 * document (prod YwB-86gPSe9f09dh, qlZzd4DTKy_hU3gl: two answers cut in the
 * same millisecond, both retries refused after 4 and 5 ms, page gone 2 s later).
 */
function navigationCutRead(diag: CallDiagnostics): boolean {
  const retry = diag.retryOutcome;
  return (
    diag.phase === "response-body" &&
    retry?.outcome === "failed" &&
    retry.lost !== undefined &&
    retry.lost.failedAt - retry.lost.startedAt < REFUSED_IN_BROWSER_MS
  );
}

/**
 * The browser refused the read at once although our realtime socket or our edge
 * had answered shortly before: the line was there, a navigation was not yet
 * visible to the page. What that navigation cut before, like a message on
 * its way, is no lost line either (prod 42EF_zBN5UD9H2LQ 2027-01-01: reload
 * during a send, the read 9 ms later refused in 2 ms, page gone 1.2 s later). "Shortly" is the
 * longest a navigation takes to close the page.
 */
function isRefusedOnWorkingLine(read: CallDiagnostics): boolean {
  if (
    read.phase !== "fetch" ||
    read.failedAt === undefined ||
    read.failedAt - read.startedAt >= REFUSED_IN_BROWSER_MS
  ) {
    return false;
  }
  const line = otherConnectionSince(read.failedAt - NAVIGATION_LEAD_MS);
  return line.socketHeardAfterMs !== null || line.edgeAnsweredAfterMs !== null;
}

/**
 * Neither attempt left the browser, which refused the retry at once, and the
 * page unloaded: the navigation had already started (prod GE0uyTcfWZPsgp-Z,
 * nR1PgFvSiUGqA7LB: a read and a tracking event refused in 3 and 5 ms while
 * our edge had just answered another request, page gone under 1 s later).
 * WebKit keeps no timing of a request it cancels. There another answer of our
 * edge during the request proves the line (prod uaFJD3Dx_KpOGALA 12-31: edge
 * answered at 488 ms, read cut at 750 ms, retry refused in 0 ms, page gone
 * 0.1 s later).
 */
function isRefusedByNavigation(
  first: CallDiagnostics,
  retry: { startedAt: number; failedAt: number },
): boolean {
  const timing = first.transportTiming;
  const neverSent =
    timing?.responseStatus === 0 &&
    timing.resourceTimingPhase === "no-request-start";
  const edgeAnsweredAfterMs = browserHttpPathSince(
    first.startedAt,
  ).firstEdgeAnswerAfterMs;
  const cutOnWorkingLine =
    timing?.resourceTimingCandidateCount === 0 &&
    first.failedAt !== undefined &&
    edgeAnsweredAfterMs !== null &&
    edgeAnsweredAfterMs <= first.failedAt - first.startedAt;
  return (
    first.phase === "fetch" &&
    (neverSent || cutOnWorkingLine || isRefusedOnWorkingLine(first)) &&
    retry.failedAt - retry.startedAt < REFUSED_IN_BROWSER_MS &&
    browserOnline() &&
    pageLifecycle().lifecycleCause(retry)?.reason === "teardown"
  );
}

/**
 * Lost in a hidden tab, and the retry on the visitor's return was cut by the
 * page leaving: nobody saw this read fail (prod ripN_7Xp7DuiXG9M: back for
 * 3 s, our server logged that the client left before the answer).
 */
function retryCutByUnload(diag: CallDiagnostics): boolean {
  const lost = diag.retryOutcome?.lost;
  return (
    diag.hiddenRecovery !== undefined &&
    lost !== undefined &&
    pageLifecycle().lifecycleCause(lost)?.reason === "teardown"
  );
}

function getResponseReceipt(
  diag: CallDiagnostics,
): Parameters<typeof isUnattributedEmptyJsonResponse>[0] {
  const serverTiming = diag.responseServerTiming ?? null;
  const transferTiming = lateFetchTiming(diag) ?? diag.transportTiming;
  return {
    status: diag.status ?? null,
    phase: diag.phase ?? null,
    hasThrown: diag.thrown !== undefined,
    responseRequestId: diag.responseRequestId ?? null,
    edgeRequestId:
      readEdgeRequestTimingHeader(serverTiming) ??
      transferTiming?.edgeRequestId ??
      null,
    edgeTimingNode:
      readEdgeTimingHeader(serverTiming) ??
      transferTiming?.edgeTimingNode ??
      null,
    malformedResponseShape: diag.malformedResponseShape,
  };
}

/**
 * The device slept or froze the page after this request started and the
 * failure came on its wake. The wake must postdate the start, so a resend
 * that fails right after the same wake is a real failure, never a loop.
 */
function sleptOrFrozenDuring(
  startedAt: number,
  cause: LifecycleCause | null,
): boolean {
  const wokeAt = pageLifecycle().lastWakeAt();
  return (
    (cause?.reason === "device-sleep" || cause?.reason === "frozen") &&
    wokeAt !== null &&
    wokeAt > startedAt
  );
}

/**
 * What the page lifecycle says caused a failed read (null: nothing). A
 * document navigation that started while the read ran cuts it, however long
 * the next document takes (prod 42EF_zBN5UD9H2LQ: three reads cut 45 ms after
 * the navigation started, page gone 1.07 s later).
 */
function readFailureLifecycle(failure: {
  diag: CallDiagnostics;
  failedAt: number;
  abortedReadBody: boolean;
}): LifecycleCause | null {
  return pageLifecycle().lifecycleCause({
    startedAt: failure.diag.startedAt,
    failedAt: failure.failedAt,
    cancelledByBrowser: failure.abortedReadBody,
    navigationInterruptibleSince: failure.diag.startedAt,
  });
}

// Online/offline/visibility history of this page, read by failure reports.
// The page lifecycle module records it; this is the view the reports use.
function networkEventClock(): NetworkEventClock {
  const lifecycle = pageLifecycle();
  return {
    lastOnlineAt: lifecycle.lastEventAt("online"),
    lastOfflineAt: lifecycle.lastEventAt("offline"),
    lastVisibleAt: lifecycle.lastEventAt("visible"),
    lastHiddenAt: lifecycle.lastEventAt("hidden"),
    lastPageRestoreAt: lifecycle.lastPageRestoreAt(),
  };
}

/** Network Information API values (Chromium only; null elsewhere). */
function connectionEvidence(): Record<string, LoggerMetadata> {
  try {
    const connection = getNetworkConnection();
    return {
      connectionType: connection.type,
      connectionEffectiveType: connection.effectiveType,
      connectionRttMs: connection.rttMs,
      connectionDownlinkMbps: connection.downlinkMbps,
      connectionSaveData: connection.saveData,
    };
  } catch {
    return {};
  }
}

// Browser-local correlation for simultaneous failed requests on one page.
let previousTransportFailure:
  | { requestId: string; reportedAt: number; noRequestStart: boolean }
  | undefined;

// A zero requestStart does not say whether a worker received the fetch.
function serviceWorkerControl(): "controlled" | "uncontrolled" | "unavailable" {
  try {
    const workers = globalThis.navigator?.serviceWorker;
    return workers
      ? workers.controller
        ? "controlled"
        : "uncontrolled"
      : "unavailable";
  } catch {
    // Access can be denied on sandboxed origins.
    return "unavailable";
  }
}

type BrowserFetchDispatchEvidence = {
  overlappingSameResourceFetch: boolean;
  keepaliveBodyBytes?: number;
  otherPendingKeepaliveBodyBytes?: number;
};

// Resource Timing has no request ID or HTTP method. Track overlapping calls
// for the same URL so a timing candidate can be read with that limitation.
const pendingBrowserFetches = new Map<
  string,
  { pending: number; starts: number }
>();
let pendingKeepaliveBodyBytes = 0;

function trackBrowserFetch(
  url: string,
  keepaliveBodyBytes: number | undefined,
): () => BrowserFetchDispatchEvidence {
  const cohort = pendingBrowserFetches.get(url) ?? { pending: 0, starts: 0 };
  const hadPendingFetch = cohort.pending > 0;
  cohort.pending++;
  const start = ++cohort.starts;
  pendingBrowserFetches.set(url, cohort);
  const otherPendingKeepaliveBodyBytes = pendingKeepaliveBodyBytes;
  pendingKeepaliveBodyBytes += keepaliveBodyBytes ?? 0;

  return () => {
    pendingKeepaliveBodyBytes -= keepaliveBodyBytes ?? 0;
    if (--cohort.pending === 0) {
      pendingBrowserFetches.delete(url);
    }
    return {
      overlappingSameResourceFetch: hadPendingFetch || cohort.starts !== start,
      // Bytes from this API client only, for fetch promises awaiting headers.
      ...(keepaliveBodyBytes === undefined
        ? {}
        : { keepaliveBodyBytes, otherPendingKeepaliveBodyBytes }),
    };
  };
}

/** A resend that failed and is sent again, timed from the first failure. */
function noteReplacedResend(
  first: CallDiagnostics,
  resend: CallDiagnostics,
): void {
  const since = first.failedAt ?? first.startedAt;
  (first.replacedResends ??= []).push({
    requestId: resend.requestId,
    sentAfterMs: resend.startedAt - since,
    failedAfterMs:
      resend.failedAt === undefined ? null : resend.failedAt - since,
    phase: resend.phase ?? null,
    failureName: resend.thrown?.name ?? null,
    online: resend.transportAttempt?.["online"] ?? null,
    visibility: resend.transportAttempt?.["visibility"] ?? null,
  });
}

/** Distinguish navigation during a call from a failure on the initiating page.
 * Keep both paths in the browser and report only the comparison.
 */
function requestProgress(
  diag: CallDiagnostics,
): Record<string, LoggerMetadata> {
  const startedAt = diag.fetchStartedAt ?? diag.startedAt;
  const lastPagehide = pageLifecycle().lastPagehide();
  const pagehide =
    lastPagehide && lastPagehide.at >= startedAt ? lastPagehide : null;
  return {
    pageChangedSinceStart:
      diag.initiatingPage === undefined
        ? null
        : diag.initiatingPage !== getCurrentPathname(),
    fetchToHeadersMs:
      diag.headersReceivedAt !== undefined && diag.fetchStartedAt !== undefined
        ? Math.max(0, diag.headersReceivedAt - diag.fetchStartedAt)
        : null,
    headersToReportMs:
      diag.headersReceivedAt !== undefined
        ? Math.max(0, Date.now() - diag.headersReceivedAt)
        : null,
    ...(diag.recordDeadlineState
      ? { recordDeadlineState: diag.recordDeadlineState }
      : {}),
    ...(diag.bodyReadEvidence
      ? { bodyReadEvidence: diag.bodyReadEvidence }
      : {}),
    ...(pagehide
      ? {
          requestPagehide: {
            afterStartMs: pagehide.at - startedAt,
            persisted: pagehide.persisted,
          },
        }
      : {}),
    ...(diag.admissionRejections
      ? { admissionRejections: diag.admissionRejections }
      : {}),
  };
}

/** Only link failed fetches whose active intervals actually overlapped. */
export function describePreRequestFailure(
  noRequestStart: boolean,
  fetchStartedAt: number | undefined,
  previous: { reportedAt: number; noRequestStart: boolean } | undefined,
): "single-no-request-start" | "overlapping-no-request-start" | undefined {
  if (!noRequestStart) {
    return undefined;
  }
  return previous?.noRequestStart &&
    fetchStartedAt !== undefined &&
    fetchStartedAt < previous.reportedAt
    ? "overlapping-no-request-start"
    : "single-no-request-start";
}

function fetchResourceTiming(
  diag: CallDiagnostics,
  late = false,
): ReturnType<typeof resourceTiming> {
  return resourceTiming(
    diag.fetchUrl,
    diag.fetchStartedAtMonotonic,
    undefined,
    undefined,
    {
      edgeRequestId: diag.redirected
        ? null
        : readEdgeRequestTimingHeader(diag.responseServerTiming ?? null),
      overlapping:
        diag.fetchDispatchEvidence?.overlappingSameResourceFetch ?? false,
      ...(late ? { settledAtMonotonic: diag.failureObservedAtMonotonic } : {}),
    },
  );
}

function captureTransportAttempt(
  diag: CallDiagnostics,
  failedAt: number,
): Record<string, LoggerMetadata> {
  const timing = fetchResourceTiming(diag, true);
  diag.transportTiming = timing;
  if (diag.serviceWorkerAtDispatch !== undefined) {
    diag.serviceWorkerAtFailure = serviceWorkerControl();
  }
  return {
    phase: diag.phase ?? null,
    status: diag.status ?? null,
    visibility: currentVisibility(),
    online: browserOnline(),
    fetchElapsedMs: Math.max(0, failedAt - (diag.fetchStartedAt ?? failedAt)),
    ...describeNetworkEvents(
      networkEventClock(),
      diag.fetchStartedAt ?? diag.startedAt,
      failedAt,
    ),
    timingPhase: timing.resourceTimingPhase,
    timingCandidates: timing.resourceTimingCandidateCount,
    timingCorrelation: timing.fetchTimingCorrelation ?? null,
    timingStatus: timing.responseStatus,
  };
}

function fetchDispatchContext(diag: CallDiagnostics): {
  dispatch?: BrowserFetchDispatchEvidence;
  serviceWorkerAtDispatch?: ReturnType<typeof serviceWorkerControl>;
  serviceWorkerAtFailure?: ReturnType<typeof serviceWorkerControl>;
} {
  return {
    ...(diag.fetchDispatchEvidence
      ? { dispatch: { ...diag.fetchDispatchEvidence } }
      : {}),
    ...(diag.serviceWorkerAtDispatch === undefined
      ? {}
      : {
          serviceWorkerAtDispatch: diag.serviceWorkerAtDispatch,
          serviceWorkerAtFailure: diag.serviceWorkerAtFailure,
        }),
  };
}

/**
 * Browsers can publish Resource Timing after fetch rejects. A later report
 * can recover it, but a new fetch for that URL cannot be used as evidence.
 */
function lateFetchTiming(
  diag: CallDiagnostics,
): ReturnType<typeof fetchResourceTiming> | undefined {
  if (diag.transportAttempt?.["timingPhase"] !== "unavailable") {
    return undefined;
  }
  const timing = fetchResourceTiming(diag, true);
  return timing.resourceTimingPhase === "unavailable" ? undefined : timing;
}

/** Whether timing for this fetch reports no request start. */
function isNoRequestStartTiming(diag: CallDiagnostics): boolean {
  const timing = fetchResourceTiming(diag);
  return (
    timing.responseStatus === 0 &&
    timing.resourceTimingPhase === "no-request-start"
  );
}

/** Context for a fetch that threw (no HTTP response at all). */
function networkFailureContext(
  diag: CallDiagnostics,
  durationMs: number,
): Record<string, LoggerMetadata> {
  const reportedAt = Date.now();
  const previous = previousTransportFailure;
  const sincePrevious = previous ? reportedAt - previous.reportedAt : -1;
  const nearby =
    typeof document !== "undefined" &&
    sincePrevious >= 0 &&
    sincePrevious <= 2000
      ? previous
      : undefined;
  const timing = fetchResourceTiming(diag);
  const noRequestStart =
    timing.responseStatus === 0 &&
    timing.resourceTimingPhase === "no-request-start";
  const browser = typeof document !== "undefined";
  if (browser) {
    previousTransportFailure = {
      requestId: diag.requestId,
      reportedAt,
      noRequestStart,
    };
    recordBrowserTransportFailure("http", diag.requestId, reportedAt);
  }
  const visibilityAtFailure = currentVisibility();
  const online = browserOnline();
  const { documentEdgeRequestId, documentEdgeTimingNode } =
    navigationTimingEvidence();
  return {
    documentEdgeRequestId,
    requestDocumentEdgeTimingNode: documentEdgeTimingNode,
    requestStartedAtMs: diag.startedAt,
    previousTransportFailureRequestId: nearby?.requestId,
    browserTransportDetail: browser
      ? {
          ...browserTransportComparison(
            "websocket",
            reportedAt,
            diag.requestId,
          ),
          otherConnection: otherConnectionSince(
            diag.fetchStartedAt ?? diag.startedAt,
          ),
        }
      : undefined,
    preRequestFailure: describePreRequestFailure(
      noRequestStart,
      diag.fetchStartedAt,
      nearby,
    ),
    fetchTimingCandidate: {
      ...timing,
      ...fetchDispatchContext(diag),
    },
    visibilityAtStart: diag.visibilityAtStart ?? null,
    visibilityAtFailure,
    online,
    ...describeNetworkEvents(
      networkEventClock(),
      diag.fetchStartedAt ?? diag.startedAt,
      reportedAt,
    ),
    ...connectionEvidence(),
    ...(devFullReloadAt > 0 && devFullReloadAt >= diag.startedAt
      ? { devFullReloadDuringRequest: true }
      : {}),
    networkFailureKind: classifyNetworkFailure(
      durationMs,
      visibilityAtFailure,
      online,
    ),
    ...(diag.resendPolicy === undefined
      ? {}
      : {
          resendPolicy: diag.resendPolicy,
          unsentProof: describeUnsentProof(timing.resourceTimingPhase),
        }),
  };
}

/**
 * The browser may zero timing fields when the response is lost, including
 * after the server read the request. No visible start cannot prove a write
 * stayed in the browser.
 */
function describeUnsentProof(
  resourceTimingPhase: string,
): "request-started" | "unprovable" {
  return resourceTimingPhase === "unavailable" ||
    resourceTimingPhase === "no-request-start"
    ? "unprovable"
    : "request-started";
}

/** Record what the browser observed before fetch returned a response. */
function classifyNetworkFailure(
  durationMs: number,
  visibilityAtFailure: string | null,
  online: boolean,
): string {
  if (visibilityAtFailure === "hidden") {
    return "page-hidden";
  }
  if (!online) {
    return "offline";
  }
  if (durationMs < 100) {
    return "early-failure";
  }
  return "late-failure";
}

/** 2G-class Network Information API values (Chromium). */
const SLOW_LINK_EFFECTIVE_TYPES: ReadonlySet<LoggerMetadata> = new Set([
  "2g",
  "slow-2g",
]);

/**
 * A read the browser itself proved it could not send: it reported offline at
 * the failure, went offline during the request, or never started the request
 * on a 2G-class link. Our edge never saw it, so nothing on our side failed,
 * and the query hook reads it again on the next reconnect or mount
 * (`noHttpResponse` makes the cached failure stale). Prod _YWar9 / l7FXKK
 * (2026-12-07/08): slow-2g cellular at 3 s RTT, and an offline event during a
 * favorites read. A no-request-start on a faster link stays an error: it can
 * also be our edge refusing connections.
 */
export function isOfflineReadLoss(evidence: {
  online?: LoggerMetadata;
  offlineEventDuringRequest?: LoggerMetadata;
  preRequestFailure?: LoggerMetadata;
  connectionEffectiveType?: LoggerMetadata;
}): boolean {
  if (
    evidence.online === false ||
    evidence.offlineEventDuringRequest === true
  ) {
    return true;
  }
  return (
    typeof evidence.preRequestFailure === "string" &&
    evidence.connectionEffectiveType !== undefined &&
    SLOW_LINK_EFFECTIVE_TYPES.has(evidence.connectionEffectiveType)
  );
}

/** A 402 refusal whose headers arrived and whose body the browser lost. */
export function isUnreadCreditRefusal(diag: {
  phase?: string;
  status?: number;
}): boolean {
  return (
    diag.phase === "response-body" &&
    diag.status === ErrorResponseTypes.PAYMENT_REQUIRED.errorCode
  );
}

/**
 * The answering server runs another build than the page that sent the
 * request. Both ids are known only in production (page build from the
 * document, server build from the image revision header).
 */
export function isResponseBuildSkew(
  serverBuildId: string | null,
  pageBuildId: string | undefined,
): boolean {
  return (
    serverBuildId !== null &&
    pageBuildId !== undefined &&
    serverBuildId !== pageBuildId
  );
}

/**
 * A write lost on a device the browser proved offline that never left the
 * browser (no request start), and whose one retry, if it ran, got a 4xx
 * refusal: no attempt was stored by the server.
 */
export function isOfflineUnsentWrite(
  evidence: {
    online?: LoggerMetadata;
    offlineEventDuringRequest?: LoggerMetadata;
    preRequestFailure?: LoggerMetadata;
  },
  retry: { outcome: string; status?: number | null } | undefined,
): boolean {
  const offline =
    evidence.online === false || evidence.offlineEventDuringRequest === true;
  if (!offline || typeof evidence.preRequestFailure !== "string") {
    return false;
  }
  if (retry === undefined) {
    return true;
  }
  return (
    retry.outcome === "failed" &&
    typeof retry.status === "number" &&
    retry.status >= 400 &&
    retry.status < 500
  );
}

/** Size of a request body without reading files (multipart = sum of parts). */
function describeRequestBody(
  body: string | FormData | undefined,
): CallDiagnostics["requestBody"] {
  if (body === undefined) {
    return null;
  }
  if (typeof body === "string") {
    return { kind: "json", size: body.length };
  }
  let fileParts = 0;
  let fileBytes = 0;
  let largestFileBytes = 0;
  let largestFileType = "";
  let textParts = 0;
  let textChars = 0;
  try {
    body.forEach((value) => {
      if (typeof value === "string") {
        textParts += 1;
        textChars += value.length;
      } else {
        fileParts += 1;
        fileBytes += value.size;
        if (value.size > largestFileBytes) {
          largestFileBytes = value.size;
          largestFileType = value.type;
        }
      }
    });
  } catch {
    // React Native's FormData has no forEach: report the kind only
    return { kind: "form-data", size: -1 };
  }
  return {
    kind: "form-data",
    size: textChars + fileBytes,
    multipart: {
      fileParts,
      fileBytes,
      largestFileBytes,
      largestFileType,
      textParts,
      textChars,
    },
  };
}

function streamOperationOf(requestData: WidgetData): string | null {
  const operation = isJsonObject(requestData) ? requestData["operation"] : null;
  return typeof operation === "string" ? operation : null;
}

/** Count the text and history fields that can dominate a chat upload. */
function describeStreamContent(requestData: WidgetData): {
  contentChars: number;
  historyMessages: number;
  historyContentChars: number;
  historyInlineAttachmentChars: number;
} | null {
  if (!isJsonObject(requestData)) {
    return null;
  }
  const content = requestData["content"];
  const history = requestData["messageHistory"];
  const messages = Array.isArray(history) ? history : [];
  let historyContentChars = 0;
  let historyInlineAttachmentChars = 0;
  for (const message of messages) {
    if (!isJsonObject(message)) {
      continue;
    }
    const messageContent = message["content"];
    if (typeof messageContent === "string") {
      historyContentChars += messageContent.length;
    }
    const metadata = message["metadata"];
    const attachments = isJsonObject(metadata) ? metadata["attachments"] : null;
    if (Array.isArray(attachments)) {
      for (const attachment of attachments) {
        const data = isJsonObject(attachment) ? attachment["data"] : null;
        if (typeof data === "string") {
          historyInlineAttachmentChars += data.length;
        }
      }
    }
  }
  return {
    contentChars: typeof content === "string" ? content.length : 0,
    historyMessages: messages.length,
    historyContentChars,
    historyInlineAttachmentChars,
  };
}

/** The page stays unusable until the person acts: the notice stays too. */
const COOKIES_BLOCKED_NOTICE_MS = 10 * 60_000;
const CLIENT_LOG_ENDPOINT_PATH = CLIENT_LOG_PATH.join("/");
let clientLogRefusedWithoutReadableCsrf = false;
/** The page's own report about it is refused too, so its calls name it. */
let pageLostIdentity: LostIdentityReason | null = null;
const AUTH_REFRESH_KEY = "vibe-auth-refresh-at";
const AUTH_REFRESH_COOLDOWN_MS = 30_000;

function refreshBrowserIdentity(logger: EndpointLogger): void {
  // Several private queries can fail together. Keep the guard across the
  // reload too, in case a transient server failure leaves the page signed in.
  const lastRefresh = Number(getSessionItem(AUTH_REFRESH_KEY, logger));
  const now = Date.now();
  if (now - lastRefresh < AUTH_REFRESH_COOLDOWN_MS) {
    return;
  }
  setSessionItem(AUTH_REFRESH_KEY, String(now), logger);
  reloadPage();
}

/**
 * Central report for EVERY failed endpoint call made from a widget/hook
 * (useEndpoint, executeQuery, executeMutation all land here), so no caller
 * that just toasts or ignores `success === false` can hide a failure.
 * A retry that returned usable data is counted as a recovery.
 */
function reportApiFailure(
  endpoint: CreateApiEndpointAny,
  requestData: WidgetData,
  logger: EndpointLogger,
  user: JwtPayloadType,
  response: ErrorResponseType,
  diag: CallDiagnostics,
  durationMs: number,
  onTransportFailureReported: ((requestId: string) => void) | undefined,
  refetchesOnReconnect = false,
  readKey: string | null = null,
  callerSignal?: AbortSignal,
  asksAboutLostWrite = false,
  leftToNextPage?: () => boolean,
): void {
  const endpointPath = endpoint.path.join("/");
  if (diag.alreadyLogged) {
    onTransportFailureReported?.(diag.requestId);
    return;
  }
  if (endpointPath === CLIENT_LOG_ENDPOINT_PATH) {
    return;
  }
  // A browser-side route (incognito storage) answered an outcome it marked
  // expected, e.g. deleting a message its storage no longer holds: the
  // feature counts it (CHAT_DELETE_ALREADY_GONE). No wire, so `expected`
  // survives; a server's `expected` never reaches the client.
  if (
    diag.transport === "client-route" &&
    response.expected === true &&
    (response.errorType?.errorCode ?? 500) < 500
  ) {
    logger.debug("callApi: expected client-route outcome", {
      endpoint: `${endpointPath}/${endpoint.method}`,
      errorKey: response.errorType?.errorKey ?? null,
    });
    return;
  }
  if (diag.callerAborted) {
    logger.debug("callApi: request aborted by caller", {
      endpoint: `${endpointPath}/${endpoint.method}`,
      requestId: diag.requestId,
      ...(diag.admissionRejections && {
        status: diag.status ?? null,
        admissionRejections: diag.admissionRejections,
      }),
    });
    return;
  }
  // Wire responses aren't re-validated: a non-2xx body can be
  // {success:false, message} with no errorType at all.
  const errorType: ErrorResponseType["errorType"] | undefined =
    response.errorType;
  const errorKey = errorType?.errorKey ?? "errorTypes.unknown_error";
  const errorCode = errorType?.errorCode ?? diag.status ?? 500;
  if (!diag.csrfRejection && !callApiReportsFailure(errorKey, user.isPublic)) {
    logger.debug("callApi: expected sign-in step or public-user denial", {
      endpoint: endpointPath,
      errorKey,
    });
    return;
  }
  const status = diag.status ?? null;
  // A credit refusal the server answered itself (HTTP 402 carrying our own
  // error envelope): the server wrote the refusal with its numbers under this
  // requestId ("API Error: payment refused" plus the deciding layer's row).
  // Re-reporting it here made one refusal 6 rows (2026-11-27); the feature's
  // own client row (stream, TTS) keeps the UI side. Multipart uploads come
  // back without the echoed request id, so the envelope is the proof.
  if (
    status === ErrorResponseTypes.PAYMENT_REQUIRED.errorCode &&
    errorType?.errorCode === ErrorResponseTypes.PAYMENT_REQUIRED.errorCode &&
    diag.thrown === undefined
  ) {
    logger.debug("callApi: credit refusal logged by the server", {
      endpoint: `${endpointPath}/${endpoint.method}`,
      requestId: diag.requestId,
      errorKey,
    });
    return;
  }
  // Any other refusal our API answered for this exact request (4xx envelope,
  // our request id echoed back): the server logged it at warn with the page,
  // client and translated chain ("API Error: request refused [key / code]",
  // plus the deciding layer's row, same requestId). A marked CSRF refusal
  // needs the browser report because the server cannot see the cookie read.
  if (
    !diag.csrfRejection &&
    status !== null &&
    status >= 400 &&
    status < 500 &&
    errorType?.errorCode === status &&
    diag.thrown === undefined &&
    diag.responseRequestId !== undefined &&
    diag.responseRequestId === diag.requestId
  ) {
    logger.debug("callApi: refusal logged by the server", {
      endpoint: `${endpointPath}/${endpoint.method}`,
      requestId: diag.requestId,
      errorKey,
      status,
    });
    return;
  }
  // An upstream failure our API answered for this exact request: the server
  // logged it where the upstream call failed and once more with the answer
  // ("API Error: external service error"). This row was the third (prod
  // 8xyA9YMsI5v5D2zg: a send to a model its provider had paused).
  if (
    status !== null &&
    status >= 500 &&
    errorKey === ErrorResponseTypes.EXTERNAL_SERVICE_ERROR.errorKey &&
    diag.thrown === undefined &&
    diag.responseRequestId === diag.requestId
  ) {
    logger.debug("callApi: upstream failure logged by the server", {
      endpoint: `${endpointPath}/${endpoint.method}`,
      requestId: diag.requestId,
      errorKey,
      status,
    });
    onTransportFailureReported?.(diag.requestId);
    return;
  }
  const isAbort = diag.thrown?.name === "AbortError";
  const noHttpResponse = diag.phase === "fetch" && status === null;
  const isServerSide =
    !isAbort &&
    (diag.thrown !== undefined ||
      (status !== null && status >= 500) ||
      errorCode >= 500);
  const reportNetworkFailure =
    diag.thrown !== undefined &&
    !isAbort &&
    (noHttpResponse ||
      (diag.phase === "response-body" &&
        isBrowserNetworkLossMessage(diag.thrown.message)));
  const failureEvidence: Record<string, LoggerMetadata> =
    diag.deferredFailureContext ?? {
      ...requestProgress(diag),
      ...(reportNetworkFailure ? networkFailureContext(diag, durationMs) : {}),
    };
  const responseServerTiming = diag.responseServerTiming ?? null;
  const receiptEvidence = getResponseReceipt(diag);
  const unconfirmedTracking =
    isEngagementEndpointPath(endpointPath) &&
    endpoint.method === Methods.POST &&
    isUnattributedEmptyJsonResponse(receiptEvidence);
  const unconfirmedWebVitals =
    endpointPath === "analytics/web-vitals" &&
    endpoint.method === Methods.POST &&
    (diag.unattributedWebVitalsRefusal === true ||
      isUnattributedEmptyJsonResponse(receiptEvidence));
  // A browser can omit request-start timing for a send the edge received.
  const unconfirmedStreamDispatch =
    endpointPath === "vibe/agent/ai-stream/stream" &&
    endpoint.method === Methods.POST &&
    noHttpResponse &&
    reportNetworkFailure &&
    !diag.lostResponseAdmitted;
  const funnelMetric =
    endpointPath === "credits/public-cap/funnel" &&
    endpoint.method === Methods.POST &&
    isJsonObject(requestData)
      ? requestData["metric"]
      : undefined;
  const lateTiming = lateFetchTiming(diag);
  const failedTransferTiming = lateTiming ?? diag.transportTiming;
  const retryTransferTiming = diag.retryOutcome?.resourceTiming;
  const retryEvidence = diag.retryOutcome
    ? {
        retryRequestId: diag.retryOutcome.requestId,
        retryOutcome: diag.retryOutcome.outcome,
        retryStatus: diag.retryOutcome.status,
        retryEdgeTimingNode:
          readEdgeTimingHeader(diag.retryOutcome.serverTiming) ??
          retryTransferTiming?.edgeTimingNode ??
          null,
        retryEdgeRequestId:
          readEdgeRequestTimingHeader(diag.retryOutcome.serverTiming) ??
          retryTransferTiming?.edgeRequestId ??
          null,
        ...(retryTransferTiming
          ? { retryFetchTiming: retryTransferTiming }
          : {}),
        ...(diag.retryOutcome.pendingProgress
          ? { retryPendingProgress: diag.retryOutcome.pendingProgress }
          : {}),
        ...(diag.retryOutcome.failureProgress
          ? { retryFailureProgress: diag.retryOutcome.failureProgress }
          : {}),
        ...(diag.retryOutcome.transportAttempt
          ? { retryTransportAttempt: diag.retryOutcome.transportAttempt }
          : {}),
      }
    : {};
  const replacedResends: Record<string, LoggerMetadata> = diag.replacedResends
    ? { replacedResends: diag.replacedResends }
    : {};
  const retryReachedEdge = Object.entries(retryEvidence).some(
    ([key, value]) =>
      (key === "retryEdgeRequestId" || key === "retryEdgeTimingNode") &&
      value !== null,
  );
  const lifecycleEvidence = (): Record<string, LoggerMetadata> =>
    diag.failedAt === undefined
      ? {}
      : pageLifecycle().lifecycleEvidence({
          startedAt: diag.startedAt,
          failedAt: diag.failedAt,
          cancelledByBrowser: diag.cancelledByBrowser === true,
        });
  const context = {
    endpoint: `${endpointPath}/${endpoint.method}`,
    alias: endpoint.aliases?.[0] ?? null,
    method: endpoint.method,
    status,
    errorKey,
    errorCode: noHttpResponse ? null : errorCode,
    failurePhase: diag.phase ?? null,
    // Translated, display-ready text (field list for validation errors)
    errorMessage: response.message.slice(0, 500),
    causeKey: response.cause?.errorType?.errorKey ?? null,
    transport: diag.transport ?? "http",
    responseReceived: status !== null,
    responseTypeMissing: errorType === undefined,
    publicRoleDenial: response.publicRoleDenial === true,
    gone: response.gone === true,
    redirected: diag.redirected ?? null,
    durationMs,
    requestBodyKind: diag.requestBody?.kind ?? null,
    requestBodySize: diag.requestBody?.size ?? null,
    // Teardown, BFCache, offline, device sleep or a frozen page, named by
    // the one module that decides it for every transport (null: none).
    ...lifecycleEvidence(),
    ...(diag.trackingEngagementType === undefined
      ? {}
      : { trackingEngagementType: diag.trackingEngagementType }),
    // A hidden impression and a click that navigates away use the same
    // endpoint. Retain the metric without logging the request payload.
    ...(funnelMetric === "shown" ||
    funnelMetric === "clicked" ||
    funnelMetric === "dismissed" ||
    funnelMetric === "notify"
      ? { funnelMetric }
      : {}),
    via: diag.via ?? null,
    isPublicUser: user.isPublic,
    // Match against the server's error_logs rows for the same request
    requestId: diag.requestId,
    ...(diag.reportedPageBuildId
      ? { reportedPageBuildId: diag.reportedPageBuildId }
      : {}),
    responseRequestId: diag.responseRequestId ?? null,
    ...(diag.malformedResponseShape
      ? { malformedResponseShape: diag.malformedResponseShape }
      : {}),
    ...(unconfirmedTracking
      ? {
          trackingReceipt: "unattributed-empty-json",
          trackingBrowser: /\bHiBrowser\//i.test(getUserAgent())
            ? "HiBrowser"
            : null,
        }
      : {}),
    proxyTimingStage: readProxyTimingHeader(responseServerTiming),
    edgeTimingNode:
      receiptEvidence.edgeTimingNode ??
      failedTransferTiming?.edgeTimingNode ??
      null,
    edgeRequestId:
      receiptEvidence.edgeRequestId ??
      failedTransferTiming?.edgeRequestId ??
      null,
    ...(diag.leadDatabasePhase === undefined
      ? {}
      : { leadDatabasePhase: diag.leadDatabasePhase }),
    ...(diag.leadLookupRetryAfterMs === undefined
      ? {}
      : {
          leadFailurePhase: "lookup",
          retryAfterMs: diag.leadLookupRetryAfterMs,
          endpointDispatched: false,
        }),
    ...(unconfirmedStreamDispatch
      ? {
          streamRequestDispatch: "unconfirmed",
          // send, retry and edit are sent again; an AI answer is not. Without
          // it a "not-resendable" row cannot say which one was lost (prod
          // a_YdKZQAtIFQSIjI, kFmo4rJKgq-5Ab6F, 7mQjHuOLKyynwx73).
          operation: streamOperationOf(requestData),
          streamBrowserRequestStart:
            failureEvidence["preRequestFailure"] === undefined
              ? null
              : "unobserved",
          ...(diag.requestBody?.kind === "json" && {
            streamJsonBodyShape: describeStreamContent(requestData),
          }),
          ...(diag.requestBody?.multipart && {
            streamMultipartBodyShape: {
              ...diag.requestBody.multipart,
              ...describeStreamContent(requestData),
            },
          }),
        }
      : {}),
    retryOfRequestId: diag.retryOf ?? null,
    ...(diag.unseenCopyAfterMs !== undefined && {
      unseenCopyAfterMs: diag.unseenCopyAfterMs,
    }),
    ...retryEvidence,
    ...replacedResends,
    csrfHeaderSent: diag.csrfHeaderSent ?? null,
    ...(diag.csrfRejection
      ? {
          csrfRejectionReason: diag.csrfRejection.reason,
          csrfInitialHeaderSent: diag.csrfRejection.initialHeaderSent,
          csrfInitialResponseRequestId: diag.csrfRejection.responseRequestId,
          csrfInitialEdgeRequestId: diag.csrfRejection.edgeRequestId,
          csrfCookieRecheck: diag.csrfRejection.cookieRecheck,
        }
      : {}),
    keepalive: diag.keepalive ?? false,
    ...(diag.hiddenRecovery
      ? {
          hiddenTabRecovered: diag.hiddenRecovery.recovered,
          hiddenTabRecoveryRequestId: diag.hiddenRecovery.recoveryRequestId,
          waitedForVisibleMs: diag.hiddenRecovery.waitedForVisibleMs,
        }
      : {}),
    ...(diag.lostWriteConfirmation
      ? { lostWriteConfirmation: diag.lostWriteConfirmation }
      : {}),
    ...(diag.transportAttempt
      ? { transportAttempt: diag.transportAttempt }
      : {}),
    lateFetchTiming: lateTiming,
    ...failureEvidence,
  };
  // An unidentified tracking response keeps its original transfer receipt
  // alongside the successful retry. A funnel write carries a client event id
  // the server stores once, so its successful resend recorded the event
  // (prod bzCdcSsKfR9WukNL: Android tab hidden 0.8 s into the POST, no
  // connection, resend stored it); the row keeps funnelMetric for counting.
  // A refusal without our edge's mark came from something in front of it
  // (prod RCwcbI_pk47qH5Vm). A resend our edge answered stored the sample.
  const webVitalsStoredOnRetry =
    diag.unattributedWebVitalsRefusal === true && retryReachedEdge;
  if (
    diag.retryOutcome?.outcome === "succeeded" &&
    !unconfirmedTracking &&
    (!unconfirmedWebVitals || webVitalsStoredOnRetry)
  ) {
    logger.info(OperationalOutcome.HTTP_RETRY, {
      ...context,
      ...diag.deferredNonJsonDetails,
    });
    return;
  }
  if (diag.unloadedReadTeardown) {
    logger.info(OperationalOutcome.HTTP_READ_ABORTED_ON_PAGEHIDE, context);
    onTransportFailureReported?.(diag.requestId);
    return;
  }
  if (diag.unloadedHiddenPendingRead) {
    logger.info(OperationalOutcome.HTTP_READ_LEFT_UNSEEN, context);
    onTransportFailureReported?.(diag.requestId);
    return;
  }
  if (diag.unloadedHiddenTelemetry) {
    logger.info(
      OperationalOutcome.HTTP_TELEMETRY_DROPPED_ON_HIDDEN_UNLOAD,
      context,
    );
    onTransportFailureReported?.(diag.requestId);
    return;
  }
  if (diag.lostResponseAdmitted) {
    logger.info(OperationalOutcome.HTTP_WRITE_ADMITTED_RESPONSE_LOST, context);
    return;
  }
  if (diag.deferredNonJsonDetails !== undefined) {
    const nonJson = {
      ...diag.deferredNonJsonDetails,
      ...retryEvidence,
      ...replacedResends,
    };
    // A foreign proxy's gateway error (Opera data saver, Envoy) never
    // reached our edge (prod Lumuw-Wzw_Xn60KS: help-tool read, 30.4 s, retry
    // 504 again after 30.0 s): the read is read again like a lost one and
    // only reported if that does not recover it (lost-read-report.ts).
    // A retry our edge answered is our own failure: reported as before.
    if (
      readKey !== null &&
      endpoint.method === Methods.GET &&
      diag.foreignProxyUnreachable === true &&
      !retryReachedEdge &&
      holdLostReadReport(readKey, (settlement) => {
        const settled = {
          ...nonJson,
          ...lifecycleEvidence(),
          lostReadAttempts: settlement.lostAttempts,
          lostReadSettledBy: settlement.recovered
            ? "read-succeeded"
            : settlement.reason,
          lostReadSettlingRequestId: settlement.requestId,
          lostReadHiddenBeforeSettle: settlement.hiddenBeforeSettle,
          lostReadReadersOnReturn: settlement.readersOnReturn,
        };
        if (settlement.recovered) {
          logger.info(
            OperationalOutcome.HTTP_READ_RECOVERED_AFTER_LOSS,
            settled,
          );
          return;
        }
        if (settlement.reason === "left-unseen") {
          logger.info(OperationalOutcome.HTTP_READ_LEFT_UNSEEN, settled);
          onTransportFailureReported?.(diag.requestId);
          return;
        }
        logger.error("callApi: non-JSON response", settled);
        onTransportFailureReported?.(diag.requestId);
      })
    ) {
      return;
    }
    logger.error("callApi: non-JSON response", nonJson);
    onTransportFailureReported?.(diag.requestId);
    return;
  }
  // An unattributed HTTP response cannot identify the responder or prove
  // that telemetry reached the app. Preserve the failure even after a resend.
  if (unconfirmedTracking || unconfirmedWebVitals) {
    logger.error(
      `Endpoint call failed: ${endpointPath}/${endpoint.method}`,
      context,
    );
    onTransportFailureReported?.(diag.requestId);
    return;
  }
  // A VPN/proxy extension sent the request itself and its fetch failed
  // before any HTTP response: the visitor's extension, not our path.
  const wrapperFailure =
    noHttpResponse && diag.thrown !== undefined && !isAbort
      ? extensionFetchWrapperFailure(diag.thrown.message, diag.thrown.stack)
      : null;
  if (wrapperFailure) {
    logger.info(OperationalOutcome.EXTENSION_EXCEPTION, {
      source: "endpoint-transport",
      extensionFailureKind: "extension-fetch-wrapper-network-failure",
      extensionId: wrapperFailure.extensionId,
      extensionName:
        KNOWN_BROWSER_EXTENSIONS[wrapperFailure.extensionId] ?? null,
      endpoint: endpointPath,
      method: endpoint.method,
      retryOutcome: diag.retryOutcome?.outcome ?? null,
    });
    onTransportFailureReported?.(diag.requestId);
    return;
  }
  // A web vitals batch the network lost before any HTTP response (after
  // callApi's own retry): the reporter, its only caller, keeps the batch and
  // sends it again on its next flush (prod alnFnL96, nR1PgFvS, XnFkfDKb: Opera
  // with no request start, Firefox right after `online`). No visitor action
  // failed; the page's own reads and writes report their losses.
  if (
    endpointPath === "analytics/web-vitals" &&
    endpoint.method === Methods.POST &&
    noHttpResponse &&
    diag.thrown !== undefined &&
    !isAbort &&
    isBrowserNetworkLossMessage(diag.thrown.message)
  ) {
    logger.info(OperationalOutcome.WEB_VITALS_REQUEUED, context);
    return;
  }
  if (
    asksAboutLostWrite &&
    noHttpResponse &&
    diag.thrown !== undefined &&
    !isAbort &&
    isBrowserNetworkLossMessage(diag.thrown.message)
  ) {
    logger.info(OperationalOutcome.HTTP_LOST_WRITE_CHECK_UNANSWERED, context);
    return;
  }
  if (
    (readKey !== null ||
      (refetchesOnReconnect && endpoint.method === Methods.GET)) &&
    noHttpResponse &&
    diag.thrown !== undefined &&
    isBrowserNetworkLossMessage(diag.thrown.message) &&
    isOfflineReadLoss(failureEvidence)
  ) {
    logger.info(OperationalOutcome.HTTP_READ_LOST_OFFLINE, context);
    return;
  }
  // A query read lost before any HTTP response is read again by its hook
  // (reconnect, mount, next HTTP answer), and a caller's repeated read-only
  // poll by its next poll (prod eDqyNBxqhB46DNNZ / ewcoFKdhwNHS5FCe: signup
  // status PATCH lost right after a resume, the next poll 15 s later): report
  // it once that read settled (lost-read-report.ts). Recovered = counted;
  // failed or page hidden first = the error row below, with how it ended.
  // A 2xx read whose body the network cut is read again by the same hook
  // (isInterruptedRead in use-api-query.ts), so its report waits the same way
  // (prod M6plewqfU0IMk4s5: body lost on a hidden in-app WebView, pagehide
  // 236 ms later, reported at once as an error).
  const lostThrown = diag.thrown;
  const lostReadBody =
    diag.phase === "response-body" &&
    status !== null &&
    status >= 200 &&
    status < 300;
  if (
    readKey !== null &&
    callerSignal?.aborted === true &&
    (noHttpResponse || lostReadBody) &&
    lostThrown !== undefined &&
    isBrowserNetworkLossMessage(lostThrown.message)
  ) {
    // Lost, and its view closed before the retry was due: nobody waits for
    // this read or saw it fail (prod uaFJD3Dx_KpOGALA 12-28 04:33: three reads
    // lost 0.3 s after a return, never retried, reported when the page left).
    logger.info(OperationalOutcome.HTTP_READ_LOST_VIEW_CLOSED, context);
    return;
  }
  if (
    readKey !== null &&
    (noHttpResponse || lostReadBody) &&
    lostThrown !== undefined &&
    !isAbort &&
    isBrowserNetworkLossMessage(lostThrown.message) &&
    holdLostReadReport(readKey, (settlement) => {
      const settled = {
        ...context,
        // The page can leave while the report is held. Record when it left
        // relative to the original failure so the next receipt can show both.
        ...lifecycleEvidence(),
        lostReadAttempts: settlement.lostAttempts,
        lostReadSettledBy: settlement.recovered
          ? "read-succeeded"
          : settlement.reason,
        lostReadSettlingRequestId: settlement.requestId,
        lostReadSettlingStatus: settlement.recovered ? null : settlement.status,
        lostReadHiddenBeforeSettle: settlement.hiddenBeforeSettle,
        lostReadReadersOnReturn: settlement.readersOnReturn,
      };
      if (settlement.recovered) {
        logger.info(
          leftToNextPage === undefined
            ? OperationalOutcome.HTTP_READ_RECOVERED_AFTER_LOSS
            : OperationalOutcome.HTTP_WRITE_RECOVERED_AFTER_LOSS,
          settled,
        );
        return;
      }
      if (leftToNextPage?.() === true) {
        logger.info(OperationalOutcome.HTTP_WRITE_LEFT_TO_NEXT_PAGE, settled);
        onTransportFailureReported?.(diag.requestId);
        return;
      }
      if (settlement.reason === "left-unseen") {
        // Lost while the page was hidden, and the page unloaded without
        // being shown again: nobody saw this read fail.
        logger.info(OperationalOutcome.HTTP_READ_LEFT_UNSEEN, settled);
        onTransportFailureReported?.(diag.requestId);
        return;
      }
      // The browser cuts reads up to a second before pagehide, so the loss
      // could not be told from a dead line until the page really left (prod
      // uaFJD3Dx_KpOGALA 12-28 12:20: lost together with the next view's data).
      const lostRetry = diag.retryOutcome?.lost;
      const refusedByNavigation =
        lostRetry !== undefined && isRefusedByNavigation(diag, lostRetry);
      const navigationCut =
        navigationCutRead(diag) ||
        (refusedByNavigation && isRefusedOnWorkingLine(diag));
      if (
        settlement.reason === "page-left" &&
        (retryCutByUnload(diag) ||
          (!droppedBeforeTeardown(
            diag.siblingDrops ?? [],
            diag.startedAt,
            navigationCut,
          ) &&
            (refusedByNavigation ||
              isReadTornDownByPageUnload({
                isIdempotentRead: true,
                isBrowserNetworkLoss: true,
                abortedReadBody: false,
                cause: readFailureLifecycle({
                  diag,
                  failedAt: diag.failedAt ?? diag.startedAt,
                  abortedReadBody: navigationCut,
                }),
              }))))
      ) {
        logger.info(OperationalOutcome.HTTP_READ_ABORTED_ON_PAGEHIDE, settled);
        onTransportFailureReported?.(diag.requestId);
        return;
      }
      logger.error(
        `Endpoint transport failed: ${endpoint.method} request`,
        lostThrown,
        settled,
      );
      onTransportFailureReported?.(diag.requestId);
    })
  ) {
    return;
  }
  if (isServerSide) {
    // A request the network lost (before headers or mid-body, browser network
    // error) is one failure class whichever endpoint it was for: a reconnect
    // burst or broken H2 connection fails every in-flight call on the page at
    // once (2026-11-30 Firefox wake: 7 rows; 2026-12-06 S2 H2 drop: 6 mid-body
    // rows). The endpoint, alias, status and body-read evidence stay in the
    // sample; anything else thrown (invalid request, CSP block, malformed JSON)
    // keeps its per-endpoint row.
    const networkLoss =
      (noHttpResponse || diag.phase === "response-body") &&
      diag.thrown !== undefined &&
      isBrowserNetworkLossMessage(diag.thrown.message);
    // A write lost before any response whose caller sends it once more
    // (chat send, lost-write-report.ts): report it once that resend settled.
    // Recovered = counted; no resend, a failed resend or a cancel = this row.
    const lostWrite = diag.thrown;
    if (
      networkLoss &&
      noHttpResponse &&
      endpoint.method !== Methods.GET &&
      lostWrite !== undefined &&
      holdLostWriteReport(
        callerSignal,
        (settlement) => {
          const settled = {
            ...context,
            lostWriteAttempts: settlement.lostAttempts,
            lostWriteSettledBy: settlement.settledBy,
            // Firefox rejects in-flight fetches with "NetworkError" when the
            // document starts to unload, before pagehide fires (prod
            // a_YdKZQAtIFQSIjI 12-18: 742-byte send failed 1.3 s in, resend
            // never started on a visible, online page).
            lostWritePageUnloadedAfterStartMs:
              pageLifecycle().pageUnloadedSince(diag.startedAt),
            ...("evidence" in settlement && settlement.evidence),
          };
          if (settlement.settledBy === "given-back") {
            settlement.report({
              ...settled,
              error: lostWrite.message,
              errorName: lostWrite.name,
            });
            onTransportFailureReported?.(diag.requestId);
            return;
          }
          if (settlement.recovered) {
            logger.info(
              OperationalOutcome.HTTP_WRITE_RECOVERED_AFTER_LOSS,
              settled,
            );
            return;
          }
          if (settlement.settledBy === "attachment-file-gone") {
            // The browser could not read the user's picked file, so it could
            // not send it: the caller told the user to select it again.
            logger.info(OperationalOutcome.CHAT_ATTACHMENT_FILE_GONE, settled);
            onTransportFailureReported?.(diag.requestId);
            return;
          }
          if (settlement.settledBy === "left-to-next-page") {
            logger.info(
              OperationalOutcome.HTTP_WRITE_LEFT_TO_NEXT_PAGE,
              settled,
            );
            onTransportFailureReported?.(diag.requestId);
            return;
          }
          if (
            settlement.settledBy === "resend-failed" &&
            settlement.everyAttemptOfflineUnsent
          ) {
            // The send and its resend both stayed in the browser on a device
            // the browser proved offline: nothing was stored, and the user got
            // apiUtils.errors.connectionLost (prod kFmo4rJKgq-5Ab6F 12-19:
            // cellular, offline and online events during the resend).
            logger.info(OperationalOutcome.HTTP_WRITE_LOST_OFFLINE, settled);
            onTransportFailureReported?.(diag.requestId);
            return;
          }
          logger.error(
            `Endpoint transport failed: ${endpoint.method} request`,
            lostWrite,
            settled,
          );
          onTransportFailureReported?.(diag.requestId);
        },
        isOfflineUnsentWrite(failureEvidence, undefined),
      )
    ) {
      return;
    }
    // A credit refusal (402) whose body the browser lost: the caller got the
    // credit refusal from the status (isUnreadCreditRefusal) and shows the
    // same card it shows for a read body.
    if (
      networkLoss &&
      isUnreadCreditRefusal(diag) &&
      diag.thrown !== undefined &&
      !diag.callerAborted
    ) {
      logger.info(OperationalOutcome.HTTP_CREDIT_REFUSAL_BODY_LOST, context);
      onTransportFailureReported?.(diag.requestId);
      return;
    }
    // A write the browser never sent because the device was offline (offline
    // at the failure or an offline event during the request, and no request
    // start), whose one retry, if any, got a refusal: nothing was stored, and
    // the caller got apiUtils.errors.connectionLost asking to try again (prod
    // H--Lb9H34NFqWjdB 12-18: login on a phone that dropped its network; the
    // retry after `online` got the server's 403 but its 152-byte body was lost
    // again; the edge delivered it in 84 ms).
    if (
      networkLoss &&
      endpoint.method !== Methods.GET &&
      isOfflineUnsentWrite(failureEvidence, diag.retryOutcome)
    ) {
      logger.info(OperationalOutcome.HTTP_WRITE_LOST_OFFLINE, context);
      onTransportFailureReported?.(diag.requestId);
      return;
    }
    logger.error(
      networkLoss
        ? `Endpoint transport failed: ${endpoint.method} request`
        : `${noHttpResponse ? "Endpoint transport failed" : "Endpoint call failed"}: ${endpointPath}/${endpoint.method}`,
      diag.thrown ?? context,
      ...(diag.thrown ? [context] : []),
    );
    // Notify callers whenever callApi logged the canonical client error row
    // for this requestId (both network-loss transport failures and 5xx
    // server/edge rejections, prod FSXtwp72UB1zSOoB + 6uShU0rNTwGyIIMF).
    onTransportFailureReported?.(diag.requestId);
    return;
  }
  logger.warn(
    `Endpoint call rejected: ${endpointPath}/${endpoint.method}`,
    context,
    ...(diag.thrown ? [diag.thrown] : []),
  );
}

/**
 * Every endpoint call. While a write or an upload runs, the page counts as
 * busy (page-busy.ts): a stale tab never reloads under it. A read is asked
 * again by the next page, and error-log reports are background work.
 */
export async function callApi<TEndpoint extends CreateApiEndpointAny>(
  ...args: Parameters<typeof callApiTracked<TEndpoint>>
): Promise<ResponseType<TEndpoint["types"]["ResponseOutput"]>> {
  const release =
    args[0].method === Methods.GET ||
    args[0].path.join("/") === CLIENT_LOG_ENDPOINT_PATH
      ? null
      : markPageBusy("request");
  try {
    return await callApiTracked(...args);
  } finally {
    release?.();
  }
}

/**
 * A small write the person asked for right before leaving: sign out, stop a
 * reply, delete favorites, send another signup code. It goes out with
 * keepalive, so the page's unload does not explain its loss: the action did
 * not happen, and the failure stays an error (prod 3e4e9qnqGcdAcT_q
 * 2026-12-23: a delete that never left the browser, 8 ms before pagehide).
 */
function isUserActionWrite<TEndpoint extends CreateApiEndpointAny>(
  endpoint: TEndpoint,
  requestData: TEndpoint["types"]["RequestOutput"],
): boolean {
  const path = endpoint.path.join("/");
  return (
    (endpoint.method === Methods.POST &&
      (path === "user/private/logout" ||
        path === "vibe/agent/ai-stream/cancel" ||
        path === "vibe/agent/skills/favorites/delete-batch")) ||
    (endpoint.method === Methods.PATCH &&
      path === "user/public/signup" &&
      isJsonObject(requestData) &&
      requestData["resend"] === true)
  );
}

/**
 * A message is answered also when the page closes right after sending it. An
 * incognito chat lives only in the page: its message leaves with it.
 */
function isStoredChatSend<TEndpoint extends CreateApiEndpointAny>(
  endpoint: TEndpoint,
  requestData: TEndpoint["types"]["RequestOutput"],
): boolean {
  return (
    endpoint.method === Methods.POST &&
    endpoint.path.join("/") === "vibe/agent/ai-stream/stream" &&
    isJsonObject(requestData) &&
    requestData["rootFolderId"] !== DefaultFolderId.INCOGNITO
  );
}

async function callApiTracked<TEndpoint extends CreateApiEndpointAny>(
  endpoint: TEndpoint,
  logger: EndpointLogger,
  user: JwtPayloadType,
  locale: CountryLanguage,
  requestData: TEndpoint["types"]["RequestOutput"],
  pathParams: TEndpoint["types"]["UrlVariablesOutput"],
  onRequestId?: (requestId: string) => void,
  {
    retryIdempotentTransport: retryIdempotentOption = false,
    retryPreRequestTransport: unsentRetry = false,
    onTransportFailureReported,
    confirmLostWrite,
    refetchesOnReconnect = false,
    asksAboutLostWrite = false,
    nativeAuthToken,
    signal,
  }: {
    /**
     * Resending this write cannot change anything twice: it only reads (the
     * signup status poll PATCH) or the server applies it at most once (a chat
     * tool approval claims its pending call atomically). Treated like a GET:
     * a loss while hidden is resent once the page is visible again, a visible
     * loss is resent once.
     */
    retryIdempotentTransport?: boolean;
    /** Resend of a write lost on the network: see UnsentWriteRetry. */
    retryPreRequestTransport?: UnsentWriteRetry | false;
    onTransportFailureReported?: (requestId: string) => void;
    /**
     * The caller reads this GET again when the network returns (query hooks:
     * a `noHttpResponse` failure is stale, so reconnect and mount refetch it).
     * Lets a read the browser proved offline count as an outcome. With
     * retryIdempotentTransport it marks a read-only write the caller repeats
     * on its own (the signup status poll PATCH, every 15 s and on return).
     */
    refetchesOnReconnect?: boolean;
    /**
     * This read answers `confirmLostWrite`: did the write arrive? It takes the
     * line that just lost the write. When it is lost as well, the write's own
     * report says how it ended and that its check stayed without an answer.
     */
    asksAboutLostWrite?: boolean;
    /**
     * Asked once when a write lost its response to a browser network error.
     * Resolve true only when the server provably stored the write; the caller
     * then treats it as sent and the loss is counted instead of reported.
     */
    /** `accepted`: our app answered 2xx and only the body got lost. */
    confirmLostWrite?: (
      requestId: string,
      accepted: boolean,
    ) => Promise<boolean>;
    /**
     * React Native only: authenticate with this session token instead of the
     * stored one. A queued logout revoke sends the session it ends after the
     * app already dropped that token locally.
     */
    nativeAuthToken?: string;
    signal?: AbortSignal;
  } = {},
): Promise<ResponseType<TEndpoint["types"]["ResponseOutput"]>> {
  const retryPreRequestTransport = unsentRetry !== false;
  const leftToNextPage =
    unsentRetry === false ? undefined : unsentRetry.leftToNextPage;
  // Every keyed write (usesIdempotencyKey) gets one key for this user
  // action, sent on every attempt: the server runs the action once per key,
  // so any network loss is resent (prod a_YdKZQAtIFQSIjI: an iOS image
  // generation and an iOS favorite create lost before they reached us).
  const idempotencyKey = usesIdempotencyKey(endpoint)
    ? mintRequestId()
    : undefined;
  // A write its caller declared idempotent is resent after any network loss:
  // the unsent-only proof (ResourceTiming) never exists on WebKit.
  const retryIdempotentTransport =
    retryIdempotentOption ||
    idempotencyKey !== undefined ||
    (endpoint.resendSafe === true && endpoint.method !== Methods.GET) ||
    (unsentRetry !== false && unsentRetry.idempotent);
  const resendPolicy: CallDiagnostics["resendPolicy"] =
    endpoint.method === Methods.GET
      ? undefined
      : retryIdempotentTransport
        ? "idempotent"
        : retryPreRequestTransport
          ? "unsent-only"
          : "none";
  // Identity of this query read, to hold a lost read's report until the
  // hook's next read of it settles (lost-read-report.ts). A write the next
  // page finishes is repeated the same way, so its report waits the same way.
  const readKey =
    leftToNextPage !== undefined ||
    (refetchesOnReconnect &&
      (endpoint.method === Methods.GET || retryIdempotentTransport))
      ? lostReadKey(
          `${endpoint.path.join("/")}/${endpoint.method}`,
          requestData,
          pathParams,
        )
      : null;
  if (readKey !== null) {
    noteLostReadStarted(readKey);
  }
  const reportFailure = (
    result: ErrorResponseType,
    diag: CallDiagnostics,
    durationMs: number,
  ): boolean => {
    let reported = false;
    try {
      reportApiFailure(
        endpoint,
        requestData,
        logger,
        user,
        result,
        diag,
        durationMs,
        (reportedRequestId) => {
          reported = true;
          onTransportFailureReported?.(reportedRequestId);
        },
        refetchesOnReconnect,
        readKey,
        signal,
        asksAboutLostWrite,
        leftToNextPage,
      );
    } catch {
      // Reporting must never turn a handled failure into a thrown one.
    }
    return reported;
  };
  let retryOf: string | undefined;
  let retryCount = 0;
  let leadLookupRejectionId: string | undefined;
  let idempotentRetryCount = 0;
  let transportBackoffActive = false;
  let hiddenRecoveryCount = 0;
  const ownRequestIds = new Set<string>();
  let pendingRetry:
    | {
        result: ErrorResponseType;
        diag: CallDiagnostics;
        durationMs: number;
        waitedForVisibleMs?: number;
        teardownCandidate?: {
          isIdempotentRead: boolean;
          isBrowserNetworkLoss: boolean;
          abortedReadBody: boolean;
          siblingDrops: readonly number[];
          failedAt: number;
        };
      }
    | undefined;
  for (;;) {
    const requestId = mintRequestId();
    ownRequestIds.add(requestId);
    onRequestId?.(requestId);
    const diag: CallDiagnostics = {
      requestId,
      retryOf,
      resendPolicy,
      idempotencyKey,
      visibilityAtStart: currentVisibility(),
      initiatingPage: platform.isBrowser ? getCurrentPathname() : undefined,
      startedAt: Date.now(),
    };
    const previous = pendingRetry;
    pendingRetry = undefined;
    if (previous) {
      diag.retryTrackingWithoutKeepalive =
        previous.diag.retryTrackingWithoutKeepalive;
    }
    let pendingReported = false;
    let reportedOnPagehide = false;
    let removePageHide: (() => void) | undefined;
    const reportPrevious = (
      outcome: NonNullable<CallDiagnostics["retryOutcome"]>["outcome"],
      pagehidePersisted?: boolean,
    ): boolean => {
      if (!previous || pendingReported) {
        return false;
      }
      pendingReported = true;
      removePageHide?.();
      removePageHide = undefined;
      const timing = lateFetchTiming(diag) ?? diag.transportTiming;
      previous.diag.retryOutcome = {
        requestId,
        outcome,
        status: diag.status ?? null,
        serverTiming: diag.responseServerTiming ?? null,
        resourceTiming: timing && { ...timing, ...fetchDispatchContext(diag) },
        ...(outcome === "pending"
          ? {
              pendingProgress: {
                ...requestProgress(diag),
                phase: diag.phase ?? null,
                pagehidePersisted: pagehidePersisted ?? null,
                visibility: currentVisibility(),
                online: browserOnline(),
                elapsedMs: Math.max(0, Date.now() - diag.startedAt),
              },
            }
          : {}),
        // Pagehide can end the retry sequence during backoff after an attempt failed.
        ...((diag.failedAt !== undefined || outcome === "caller-aborted") && {
          failureProgress: {
            ...requestProgress(diag),
            phase: diag.phase ?? null,
            visibilityAtStart: diag.visibilityAtStart ?? null,
            callerAborted: diag.callerAborted === true,
            // Why the resend itself ended and what the page was doing then
            // (prod pVeMEQnNCDuLoj3E 12-19: an iOS resend's connection closed
            // 5 s into the server's wait with no client row saying why).
            failureName: diag.thrown?.name ?? null,
            failureMessage: diag.thrown?.message.slice(0, 200) ?? null,
            callerAbortReason:
              signal?.reason instanceof Error
                ? signal.reason.name
                : signal?.aborted
                  ? "aborted"
                  : null,
            visibilityAtFailure:
              diag.transportAttempt?.["visibility"] ?? currentVisibility(),
            onlineAtFailure:
              diag.transportAttempt?.["online"] ?? browserOnline(),
            ...(diag.malformedResponseShape && {
              malformedResponseShape: diag.malformedResponseShape,
            }),
            ...pageLifecycle().lifecycleEvidence({
              startedAt: diag.startedAt,
              failedAt: diag.failedAt ?? Date.now(),
            }),
          },
        }),
        transportAttempt: diag.transportAttempt,
        ...(diag.failedAt !== undefined &&
        diag.phase === "fetch" &&
        diag.thrown !== undefined &&
        isBrowserNetworkLossMessage(diag.thrown.message)
          ? {
              lost: {
                startedAt: diag.fetchStartedAt ?? diag.startedAt,
                failedAt: diag.failedAt,
              },
            }
          : {}),
      };
      if (previous.waitedForVisibleMs !== undefined) {
        previous.diag.hiddenRecovery = {
          recovered:
            outcome === "pending" || outcome === "caller-aborted"
              ? null
              : outcome === "succeeded",
          recoveryRequestId: requestId,
          waitedForVisibleMs: previous.waitedForVisibleMs,
        };
      }
      return reportFailure(previous.result, previous.diag, previous.durationMs);
    };
    if (previous && typeof window !== "undefined") {
      removePageHide = pageLifecycle().onPageLifecycle("pagehide", (event) => {
        // A cached document can resume this retry and observe its result.
        // Reporting it now would replace a later success with a pending error.
        if (event.persisted === true) {
          return;
        }
        // The browser aborts in-flight reads right as a navigation commits,
        // a few ms before pagehide reaches us (prod 8GDfHekqYlE2xL3m /
        // xDa2n4gAVhohJNMB: Safari aborted 200 response-body reads 5-7 ms
        // before pagehide and entered the immediate retry). Re-check the
        // shared teardown policy now that pagehide has arrived.
        const teardown = previous.teardownCandidate;
        if (
          teardown?.abortedReadBody &&
          !previous.diag.lostResponseAdmitted &&
          !droppedBeforeTeardown(
            teardown.siblingDrops,
            previous.diag.startedAt,
          ) &&
          isReadTornDownByPageUnload({
            isIdempotentRead: teardown.isIdempotentRead,
            isBrowserNetworkLoss: teardown.isBrowserNetworkLoss,
            abortedReadBody: teardown.abortedReadBody,
            cause: readFailureLifecycle({
              diag: previous.diag,
              failedAt: teardown.failedAt,
              // The second request has already started. Use the ordinary
              // pagehide correlation, without the wider browser abort lead
              // used to observe the teardown of a still-running request.
              abortedReadBody: false,
            }),
          })
        ) {
          previous.diag.unloadedReadTeardown = true;
        }
        if (
          teardown?.isIdempotentRead === true &&
          !droppedBeforeTeardown(
            teardown.siblingDrops,
            previous.diag.startedAt,
          ) &&
          diag.phase === "fetch" &&
          diag.failedAt !== undefined &&
          isRefusedByNavigation(previous.diag, {
            startedAt: diag.fetchStartedAt ?? diag.startedAt,
            failedAt: diag.failedAt,
          })
        ) {
          previous.diag.unloadedReadTeardown = true;
        }
        // Leaving ends observation of the retry sequence without a
        // cancellation receipt for the original failed attempt.
        reportedOnPagehide = true;
        // One of the two attempts was answered with a success, so the write is
        // done and only its answer was still arriving (prod eXKyDMbZgcowkIs_:
        // Android froze a hidden tab, the resend got its 200 before the page
        // left; X98nVR--M51nV_fH: Stop answered 200, its body cut, page left).
        if (isWriteAnsweredWithSuccess(endpoint.method, previous.diag)) {
          previous.diag.lostResponseAdmitted = true;
        }
        reportPrevious(
          resendPolicy === "idempotent" &&
            isWriteAnsweredWithSuccess(endpoint.method, diag)
            ? "succeeded"
            : "pending",
          false,
        );
      });
    }
    const result = await callApiInner(
      endpoint,
      withLogContext(logger, { requestId }),
      user,
      locale,
      requestData,
      pathParams,
      diag,
      signal,
      nativeAuthToken,
    );
    if (result.success) {
      reportPrevious("succeeded");
      if (readKey !== null) {
        settleLostRead(readKey, { recovered: true, requestId });
      }
      if (idempotentRetryCount > 0) {
        logger.info(OperationalOutcome.HTTP_RETRY, {
          endpoint: `${endpoint.path.join("/")}/${endpoint.method}`,
          requestId,
          idempotentClaimRetries: idempotentRetryCount,
        });
      }
      if (diag.unseenCopyAfterMs !== undefined) {
        logger.info(OperationalOutcome.HTTP_RETRY, {
          endpoint: `${endpoint.path.join("/")}/${endpoint.method}`,
          requestId,
          unseenCopyAfterMs: diag.unseenCopyAfterMs,
        });
      }
      if (leadLookupRejectionId) {
        logger.info(OperationalOutcome.HTTP_RETRY, {
          endpoint: `${endpoint.path.join("/")}/${endpoint.method}`,
          requestId,
          retryOfRequestId: leadLookupRejectionId,
          leadFailurePhase: "lookup",
          retryStatus: diag.status ?? null,
        });
      }
      if (diag.admissionRejections?.length) {
        logger.info(OperationalOutcome.HTTP_ADMISSION_RETRY, {
          endpoint: `${endpoint.path.join("/")}/${endpoint.method}`,
          requestId,
          admissionRejections: diag.admissionRejections,
        });
      }
      return result;
    }
    const failedAt = Date.now();
    diag.failedAt = failedAt;
    const durationMs = failedAt - diag.startedAt;
    if (
      diag.fetchStartedAt !== undefined &&
      diag.thrown &&
      (diag.phase === "fetch" || diag.phase === "response-body")
    ) {
      diag.failureObservedAtMonotonic = performance.now();
      diag.transportAttempt = captureTransportAttempt(diag, failedAt);
    }
    if (diag.callerAborted) {
      reportPrevious("caller-aborted");
      reportFailure(result, diag, durationMs);
      return result;
    }
    if (
      diag.leadLookupRetryAfterMs !== undefined &&
      result.errorType?.errorKey === ErrorResponseTypes.DATABASE_ERROR.errorKey
    ) {
      // The anonymous lookup failed before endpoint dispatch. Even a write
      // can be sent once after the server's delay. Keep the original error
      // even when the subsequent request completes successfully.
      reportPrevious("failed");
      reportFailure(result, diag, durationMs);
      if (leadLookupRejectionId !== undefined) {
        return result;
      }
      const backoff = await waitForRetryBackoff(
        diag.leadLookupRetryAfterMs,
        diag.startedAt,
        signal,
      );
      if (backoff.outcome === "page-unloaded" || signal?.aborted) {
        return result;
      }
      if (
        backoff.outcome !== "retry" &&
        (await waitForRequestRetry(diag.startedAt, signal)).outcome !== "retry"
      ) {
        return result;
      }
      leadLookupRejectionId = requestId;
      retryOf = requestId;
      continue;
    }
    if (
      result.idempotentRetry === true &&
      idempotencyKey !== undefined &&
      idempotentRetryCount < IDEMPOTENT_CLAIM_RETRY_DELAYS_MS.length
    ) {
      // The server could not record this write's claim and did not run it.
      // Resend with the same key: the action still runs once. The server
      // logged the claim failure; this failure is reported only if the
      // resends fail too (the last attempt reports it).
      const backoff = await waitForRetryBackoff(
        IDEMPOTENT_CLAIM_RETRY_DELAYS_MS[idempotentRetryCount] ?? 0,
        diag.startedAt,
        signal,
      );
      if (backoff.outcome === "retry" && !signal?.aborted) {
        idempotentRetryCount += 1;
        reportPrevious("failed");
        retryOf = requestId;
        continue;
      }
    }
    const onlineAtFailure = browserOnline();
    const hiddenAtFailure = currentVisibility() === "hidden";
    // Report hidden reads together with the outcome of the visible refetch.
    // A suspended tab may not run its timers until hours after the failure.
    // The same holds for a keepalive POST (final telemetry, vitals, tracking
    // or autosave flush sent from a hidden tab): Android Chrome still cut
    // them ("Failed to fetch" 17 ms to 60 s after hide, 2026-11-27). They
    // are small fire-and-forget writes, so resending once on return is safe.
    // A caller-marked idempotent write too. The signup status poll PATCH:
    // people switch to their mail app right after it starts, and the hidden
    // page lost it 309 ms in (2026-11-30); its visible retry only ran while
    // the page stayed visible. A chat tool approval: Android cut the stream
    // POST 8.3 s in when the page went hidden (2026-12-08), so the approved
    // call kept waiting until a reload showed it unapproved.
    const endpointPath = endpoint.path.join("/");
    const isWebVitalsPost =
      endpoint.method === Methods.POST &&
      endpointPath === "analytics/web-vitals";
    const isTrackingPost =
      endpoint.method === Methods.POST &&
      isEngagementEndpointPath(endpointPath);
    const isTelemetryBeacon =
      isWebVitalsPost ||
      isTrackingPost ||
      (endpoint.method === Methods.POST && isFunnelBeaconPath(endpointPath));
    const isIdempotentRead =
      endpoint.method === Methods.GET || retryIdempotentTransport;
    const bodyEvidence = diag.bodyReadEvidence;
    // WebKit hands over a cut body as if it were complete and has no timing for
    // it, so the bytes read count too (prod V1EiGigBxsVAKmFP 2026-12-30).
    const arrivedBodyBytes =
      bodyEvidence?.["timingCorrelation"] === "edge-request-id" &&
      typeof bodyEvidence["encodedBodySize"] === "number"
        ? bodyEvidence["encodedBodySize"]
        : bodyEvidence?.["hasContentEncoding"] === false
          ? bodyEvidence["receivedBytes"]
          : null;
    const shortJsonBody =
      diag.phase === "response-body" &&
      diag.thrown?.name === "SyntaxError" &&
      typeof bodyEvidence?.["declaredLengthBytes"] === "number" &&
      typeof arrivedBodyBytes === "number" &&
      arrivedBodyBytes < bodyEvidence["declaredLengthBytes"];
    // Our own limit ended a record read that got no answer: the browser never
    // reports such a dead connection, so it counts as the lost read it is
    // (prod GwZI4Ju29n8aHYPq: 15 s without a request on the wire).
    const recordReadUnanswered =
      diag.phase === "fetch" &&
      diag.recordDeadlineState === "expired" &&
      !signal?.aborted;
    const interruptedResponse =
      shortJsonBody ||
      recordReadUnanswered ||
      ((diag.phase === "fetch" || diag.phase === "response-body") &&
        diag.thrown !== undefined &&
        diag.thrown.name !== "AbortError" &&
        isBrowserNetworkLossMessage(diag.thrown.message));
    const truncatedKeepaliveTelemetryJson =
      isTelemetryBeacon &&
      diag.keepalive === true &&
      diag.thrown?.name === "SyntaxError" &&
      typeof diag.bodyReadEvidence?.["declaredLengthBytes"] === "number" &&
      diag.bodyReadEvidence["declaredLengthBytes"] > 0;
    // A telemetry beacon whose 2xx headers came back from our app (its own
    // request id echoed) was stored; only the body read broke (prod
    // nkHEF5Wk 2026-12-10: iOS delivered the 200 from S2 after an 18 s
    // suspension, then "Load failed" on the 38-byte body; prod
    // LX8qW_ATghWJ4lTK 2026-12-13: iOS Safari Brave delivered HTTP 200 with
    // echoed requestId and 38 declared bytes on a keepalive web-vitals POST,
    // then threw SyntaxError reading the truncated keepalive body).
    if (
      isTelemetryBeacon &&
      (interruptedResponse || truncatedKeepaliveTelemetryJson) &&
      diag.phase === "response-body" &&
      diag.status !== undefined &&
      diag.status >= 200 &&
      diag.status < 300 &&
      diag.responseRequestId === requestId
    ) {
      diag.lostResponseAdmitted = true;
    }
    // A write can be safe to resend and still have finished on the server.
    // Give the caller's receipt lookup the original request id before a
    // transport retry can replace it.
    if (
      confirmLostWrite &&
      endpoint.method !== Methods.GET &&
      interruptedResponse &&
      (diag.phase === "fetch" ||
        (diag.status !== undefined && diag.status >= 200 && diag.status < 300))
    ) {
      diag.deferredFailureContext ??= {
        ...requestProgress(diag),
        ...networkFailureContext(diag, durationMs),
      };
      const confirmationStartedAt = Date.now();
      const outcome = await confirmLostWriteSafely(
        confirmLostWrite,
        requestId,
        // Every failure of ours has a status of 400 or more.
        diag.phase === "response-body" && diag.responseRequestId === requestId,
      );
      diag.lostWriteConfirmation = {
        outcome,
        durationMs: Math.max(0, Date.now() - confirmationStartedAt),
      };
      diag.lostResponseAdmitted = outcome === "confirmed";
    }
    const unloadedBeforeFailure =
      pageLifecycle().pageUnloadedSince(diag.startedAt) !== null;
    // A cached document can still read again after its body transfer aborts
    // during pagehide. A discarded document or caller abort ends the read.
    const abortedReadBody =
      endpoint.method === Methods.GET &&
      diag.phase === "response-body" &&
      diag.thrown?.name === "AbortError" &&
      !signal?.aborted &&
      !unloadedBeforeFailure &&
      diag.bodyReadEvidence?.["appDeadline"] === null &&
      diag.bodyReadEvidence["responseBodyPresent"] === true;
    diag.cancelledByBrowser = abortedReadBody;
    const retryablePreRequestLoss =
      retryPreRequestTransport &&
      diag.phase === "fetch" &&
      interruptedResponse &&
      isNoRequestStartTiming(diag);
    // Keepalive lets an in-flight write finish after the page leaves. It
    // provides no evidence the server did not receive it and cannot override
    // the action's retry policy (a signup resend can send two emails).
    const retryableKeepaliveLoss =
      retryOf === undefined &&
      diag.keepalive === true &&
      diag.phase === "fetch" &&
      interruptedResponse &&
      (isIdempotentRead || isTelemetryBeacon || retryablePreRequestLoss);
    const endsWithPage =
      (isIdempotentRead || retryablePreRequestLoss) &&
      !isUserActionWrite(endpoint, requestData);
    // An idempotent read (or an automatic pre-request-aborted write whose
    // ResourceTiming proves zero bytes left the browser, e.g. a signup magic
    // link backgrounded before Android Chrome starts sending) interrupted
    // while the tab is hidden must wait for the next visible return rather
    // than reporting a foreground transport error while hidden.
    const hiddenReadLoss =
      ((isIdempotentRead || retryablePreRequestLoss) &&
        (interruptedResponse || abortedReadBody) &&
        (currentVisibility() === "hidden" ||
          (hiddenRecoveryCount === 0 &&
            (diag.visibilityAtStart === "hidden" ||
              // Phones cut the requests of a hidden tab, and the page only
              // learns it once it is visible again (prod eW8QIy93gxBz_2ga: a
              // tap's resend hidden for 46 s, lost 67 ms after the return).
              (pageLifecycle().lastEventAt("hidden") ?? 0) >
                diag.startedAt)))) ||
      // Safe reads and writes also wait for connectivity on visible pages.
      (hiddenRecoveryCount === 0 &&
        (retryablePreRequestLoss ||
          (isIdempotentRead && (interruptedResponse || abortedReadBody))) &&
        !onlineAtFailure) ||
      (hiddenRecoveryCount === 0 &&
        retryableKeepaliveLoss &&
        (diag.visibilityAtStart === "hidden" ||
          currentVisibility() === "hidden" ||
          !onlineAtFailure)) ||
      // The device slept (or froze the page) during the request and the loss
      // surfaced on wake, already visible. That is the same visibility loss,
      // not a visible transport failure, so it never spends the visible retry
      // budget (prod a_YdKZQAtIFQSIjI 12-19 20:33: an iOS image generation
      // locked 1.4 s in; the resend after wake was locked again 1.5 s in and
      // reported after the second wake while the first run had reached us).
      ((isIdempotentRead || retryablePreRequestLoss) &&
        interruptedResponse &&
        sleptOrFrozenDuring(
          diag.startedAt,
          readFailureLifecycle({ diag, failedAt, abortedReadBody }),
        ));
    if (hiddenReadLoss && !diag.lostResponseAdmitted) {
      hiddenRecoveryCount += 1;
      if (!previous) {
        diag.deferredFailureContext = {
          ...requestProgress(diag),
          ...networkFailureContext(diag, durationMs),
        };
      }
      // Wait for the document to become visible and online again (or unload on
      // non-persisted pagehide) without an arbitrary 10-minute timer: background
      // tabs regularly stay hidden longer before the user returns (prod
      // eXKyDMbZgcowkIs_: waitedForVisibleMs 600,791 while still hidden).
      const waitResult = await waitForRequestRetry(diag.startedAt, signal);
      const waitedForVisibleMs = Date.now() - failedAt;
      if (waitResult.outcome === "aborted") {
        reportPrevious("failed");
        if (!reportedOnPagehide) {
          reportFailure(result, diag, durationMs);
        }
        logger.debug("callApi: recovery wait aborted by caller", {
          endpoint: `${endpointPath}/${endpoint.method}`,
          requestId,
        });
        return result;
      }
      if (waitResult.outcome === "retry") {
        removePageHide?.();
        removePageHide = undefined;
        if (previous) {
          noteReplacedResend(previous.diag, diag);
          previous.waitedForVisibleMs =
            (previous.waitedForVisibleMs ?? 0) + waitedForVisibleMs;
          pendingRetry = previous;
        } else {
          pendingRetry = {
            result,
            diag,
            durationMs,
            waitedForVisibleMs,
            teardownCandidate: {
              isIdempotentRead: endsWithPage,
              isBrowserNetworkLoss: interruptedResponse,
              abortedReadBody,
              siblingDrops: [],
              failedAt,
            },
          };
        }
        retryOf = previous ? previous.diag.requestId : requestId;
        // Waiting for a hidden tab to become visible is a visibility recovery,
        // not a visible transport retry; keep the visible retry budget intact
        // so the first post-wake request can recover if it hits a stale socket.
        continue;
      }
      diag.hiddenRecovery = {
        recovered: null,
        recoveryRequestId: null,
        waitedForVisibleMs,
      };
      if (
        waitResult.outcome === "page-unloaded" &&
        isReadTornDownByPageUnload({
          isIdempotentRead: endsWithPage,
          isBrowserNetworkLoss: interruptedResponse,
          abortedReadBody,
          cause: readFailureLifecycle({ diag, failedAt, abortedReadBody }),
        })
      ) {
        diag.unloadedReadTeardown = true;
        if (previous) {
          previous.diag.unloadedReadTeardown = true;
          reportPrevious("pending");
        } else {
          reportFailure(result, diag, durationMs);
        }
        return result;
      }
      if (
        waitResult.outcome === "page-unloaded" &&
        !waitResult.sawVisibleBeforeUnload &&
        (diag.visibilityAtStart === "hidden" ||
          (endpoint.method === Methods.GET && hiddenAtFailure)) &&
        endsWithPage &&
        (interruptedResponse || abortedReadBody)
      ) {
        // A hidden read or proven-unsent write (e.g. background ws-ticket
        // POST, prod eXKyDMbZgcowkIs_ 12-20 11:29: 17 ms no-request-start on a
        // hidden Android tab that froze and unloaded 87.7 s later without ever
        // returning visible) waited for the user's return and was never seen.
        // So was a read that lost its connection after the tab hid: nothing
        // was shown between the loss and the unload (prod ripN_7Xp7DuiXG9M:
        // hidden 429 ms into an iOS WebView read, lost at 641 ms, unloaded
        // 22 s later). A write started while visible stays an error: it was
        // the user's action.
        diag.unloadedHiddenPendingRead = true;
        if (previous) {
          previous.diag.unloadedHiddenPendingRead = true;
          reportPrevious("pending");
        } else {
          reportFailure(result, diag, durationMs);
        }
        return result;
      }
      if (
        isHiddenTelemetryUnloadedWithoutReturn({
          isTelemetryBeacon,
          isKeepaliveFetchLoss: retryableKeepaliveLoss,
          onlineAtFailure,
          pageUnloaded: waitResult.outcome === "page-unloaded",
          sawVisibleBeforeUnload: waitResult.sawVisibleBeforeUnload,
        })
      ) {
        diag.unloadedHiddenTelemetry = true;
        reportPrevious("pending");
        reportFailure(result, diag, durationMs);
        return result;
      }
    }
    if (
      !diag.lostResponseAdmitted &&
      unloadedBeforeFailure &&
      isReadTornDownByPageUnload({
        isIdempotentRead: isIdempotentRead && endsWithPage,
        isBrowserNetworkLoss: interruptedResponse,
        abortedReadBody,
        cause: readFailureLifecycle({ diag, failedAt, abortedReadBody }),
      })
    ) {
      diag.unloadedReadTeardown = true;
      reportPrevious("pending");
      reportFailure(result, diag, durationMs);
      return result;
    }
    if (
      unloadedBeforeFailure &&
      isHiddenTelemetryUnloadedWithoutReturn({
        isTelemetryBeacon,
        isKeepaliveFetchLoss: retryableKeepaliveLoss,
        onlineAtFailure,
        pageUnloaded: true,
        sawVisibleBeforeUnload: false,
      })
    ) {
      diag.unloadedHiddenTelemetry = true;
      reportPrevious("pending");
      reportFailure(result, diag, durationMs);
      return result;
    }
    // Query hooks return typed errors as data, so React Query does not retry
    // them. Give interrupted reads and malformed framework errors one retry.
    // Also retry visible telemetry POSTs on transient fetch drops when safe:
    // analytics/web-vitals is an append-only field sample (prod alnFnL96Uy0GKg56:
    // 10s no-request-start stall on network change with 0 retries), and
    // Engagement writes retry only when ResourceTiming proves no-request-start
    // so engagements are never double-counted.
    // When a concurrent WebSocket transport drop indicates a multi-stream
    // H2/TCP reset (prod `_YWar9kTzQ1n649w`), back off briefly (1 s / 2 s,
    // up to two retries) so the retry does not slam immediately into the
    // dying socket before the connection resets.
    const retryableReadFailure =
      endpoint.method === Methods.GET
        ? interruptedResponse || abortedReadBody || diag.unexpectedHttpError
        : retryIdempotentTransport && interruptedResponse;
    const retryableTelemetryFailure =
      diag.phase === "fetch" &&
      interruptedResponse &&
      (isWebVitalsPost || (isTrackingPost && isNoRequestStartTiming(diag)));
    // An unattributed empty reply leaves an onboarding write unconfirmed.
    // Its caller opts in because the payload has a stable engagement id.
    // Resend the same payload once and keep the original failure receipt.
    const retryableTrackingReceipt =
      isTrackingPost &&
      retryIdempotentTransport &&
      retryOf === undefined &&
      !signal?.aborted &&
      isUnattributedEmptyJsonResponse(getResponseReceipt(diag));
    // An empty 200 or a plain-text or empty refusal can come from something in front of
    // our edge, which marks every answer it sends (prod RCwcbI_pk47qH5Vm).
    // Vitals are append-only samples, so send the small batch once more even
    // while hidden. The error goes only when our edge answered the resend to a
    // refusal; an empty 200 keeps it.
    const retryableWebVitalsReceipt =
      isWebVitalsPost &&
      diag.keepalive === true &&
      retryOf === undefined &&
      !signal?.aborted &&
      (diag.unattributedWebVitalsRefusal === true ||
        isUnattributedEmptyJsonResponse(getResponseReceipt(diag)));
    const canRetryTransport =
      retryableReadFailure ||
      retryableTelemetryFailure ||
      retryableTrackingReceipt ||
      retryableWebVitalsReceipt ||
      retryablePreRequestLoss;
    if (interruptedResponse && typeof document !== "undefined") {
      recordBrowserTransportFailure("http", requestId, failedAt);
      if (diag.lineMoment) {
        countLineLoss(`${lineSend(endpoint.method)}-lost`, diag.lineMoment);
      }
    }
    const siblingDrops =
      (isIdempotentRead || retryableTelemetryFailure) && interruptedResponse
        ? concurrentTransportDrops(failedAt, ownRequestIds, isIdempotentRead)
        : [];
    diag.siblingDrops = siblingDrops;
    const concurrentTransportDrop = siblingDrops.length > 0;
    const stalledBeforeDispatch =
      (isIdempotentRead ||
        retryablePreRequestLoss ||
        retryableTelemetryFailure) &&
      diag.phase === "fetch" &&
      interruptedResponse &&
      // The person has waited out the limit: read once more, without a pause.
      !recordReadUnanswered &&
      (isNoRequestStartTiming(diag) ||
        (durationMs >= UNANSWERED_SLOW_FETCH_BACKOFF_MS &&
          fetchResourceTiming(diag).resourceTimingPhase === "unavailable"));
    const requestTrigger = classifyRequestTrigger(
      networkEventClock(),
      diag.fetchStartedAt ?? diag.startedAt,
    );
    const interruptedOnResume =
      isIdempotentRead &&
      diag.phase === "fetch" &&
      (requestTrigger === "after-page-resume" ||
        requestTrigger === "after-online-event");
    // A GET that stayed in the browser or received only part of its response
    // can hit the same interrupted connection if retried immediately.
    const startsTransportBackoff =
      concurrentTransportDrop ||
      stalledBeforeDispatch ||
      interruptedOnResume ||
      shortJsonBody;
    const useTransportBackoff =
      (isIdempotentRead ||
        retryablePreRequestLoss ||
        retryableTelemetryFailure) &&
      interruptedResponse &&
      (transportBackoffActive || startsTransportBackoff);
    const maxTransportRetries =
      useTransportBackoff && (isIdempotentRead || retryableTelemetryFailure)
        ? Math.max(1, concurrentDropRetryDelaysMs.length)
        : 1;
    if (
      !diag.lostResponseAdmitted &&
      retryCount < maxTransportRetries &&
      canRetryTransport &&
      (browserCanRetryRead() || (retryableWebVitalsReceipt && browserOnline()))
    ) {
      const backoffDelayMs = useTransportBackoff
        ? (concurrentDropRetryDelaysMs[
            Math.min(retryCount, concurrentDropRetryDelaysMs.length - 1)
          ] ?? 0)
        : 0;
      // Capture the failed attempt before a backoff or caller cancellation
      // changes document visibility or network state.
      if (!previous && interruptedResponse) {
        diag.deferredFailureContext ??= {
          ...requestProgress(diag),
          ...networkFailureContext(diag, durationMs),
        };
      }
      let backoff: RetryBackoffResult =
        backoffDelayMs > 0
          ? await waitForRetryBackoff(backoffDelayMs, diag.startedAt, signal)
          : { outcome: "retry" };
      if (
        backoff.outcome === "unavailable" &&
        !signal?.aborted &&
        !browserCanRetryRead() &&
        (isIdempotentRead || retryablePreRequestLoss)
      ) {
        const readiness = await waitForRequestRetry(diag.startedAt, signal);
        if (readiness.outcome === "retry") {
          backoff = { outcome: "retry" };
        } else if (readiness.outcome === "page-unloaded") {
          backoff = {
            outcome: "page-unloaded",
          };
        }
      }
      // The page left while this lost read or resendable write waited to
      // retry. The browser aborts in-flight requests as the navigation
      // commits, a few ms before pagehide reaches us (prod kFmo4r funnel
      // beacon, lwG-7H stream resume: pagehide 7-8 ms after the
      // failure, no request start, nothing seen by the visitor), so the unload
      // check above could not see it yet. The page lifecycle names the same
      // teardown window it uses for every other read. A sibling transport drop
      // before that window (real network trouble) keeps the error.
      if (
        backoff.outcome === "page-unloaded" &&
        !diag.lostResponseAdmitted &&
        !droppedBeforeTeardown(siblingDrops, diag.startedAt) &&
        isReadTornDownByPageUnload({
          isIdempotentRead: endsWithPage || retryableTelemetryFailure,
          isBrowserNetworkLoss: interruptedResponse,
          abortedReadBody,
          cause: readFailureLifecycle({ diag, failedAt, abortedReadBody }),
        })
      ) {
        diag.unloadedReadTeardown = true;
        reportPrevious("pending");
        reportFailure(result, diag, durationMs);
        return result;
      }
      // A page that was hidden for a while comes back with dead pooled
      // connections, so its first read fails at once and waits for the
      // backoff before it is read again. The visitor left before that retry
      // was due: nothing had settled the read, and no caller got its failure
      // (prod uaFJD3Dx_KpOGALA: H2 read failed 17 ms after a 7 min absence,
      // hidden again 667 ms later, unloaded at 1,017 ms).
      if (
        backoff.outcome === "page-unloaded" &&
        endpoint.method === Methods.GET &&
        diag.phase === "fetch" &&
        requestTrigger === "after-page-resume" &&
        !previous
      ) {
        diag.unloadedHiddenPendingRead = true;
        reportFailure(result, diag, durationMs);
        return result;
      }
      if (backoff.outcome === "retry" && !signal?.aborted) {
        transportBackoffActive ||= startsTransportBackoff;
        retryCount += 1;
        removePageHide?.();
        removePageHide = undefined;
        if (previous) {
          noteReplacedResend(previous.diag, diag);
        }
        pendingRetry = previous ?? {
          result,
          diag,
          durationMs,
          teardownCandidate: {
            isIdempotentRead: endsWithPage || retryableTelemetryFailure,
            isBrowserNetworkLoss: interruptedResponse,
            abortedReadBody,
            siblingDrops,
            failedAt,
          },
        };
        if (retryableTrackingReceipt) {
          // Both keepalive attempts can get a response with no app receipt.
          // This retry runs in a visible tab and has a server-deduplicated ID.
          pendingRetry.diag.retryTrackingWithoutKeepalive = true;
        }
        retryOf = previous ? previous.diag.requestId : requestId;
        continue;
      }
    }
    // A complete 4xx answer on the retry after an unanswered fetch failure
    // (e.g. confirmLostWrite's 404, prod GE0uyTcfWZPsgp-Z 12-20 04:37Z) means
    // the retry recovered the transport and our server answered cleanly. Keep
    // mid-body truncations (previous.diag.phase === "response-body") and
    // transient 408/429 or 5xx retries failed.
    const retryAnsweredCleanly =
      previous?.diag.phase === "fetch" &&
      diag.phase !== "fetch" &&
      diag.thrown === undefined &&
      diag.status !== undefined &&
      diag.status >= 400 &&
      diag.status < 500 &&
      diag.status !== 408 &&
      diag.status !== 429 &&
      diag.foreignProxyUnreachable !== true;
    // Nobody is left to read the lost answer, and the write is done (prod
    // FUiCT9AduQ7OwuTW: Stop answered 200, page left 39 ms after the cut).
    if (
      interruptedResponse &&
      isWriteAnsweredWithSuccess(endpoint.method, diag) &&
      pageLifecycle().pageUnloadedSince(diag.startedAt) !== null
    ) {
      diag.lostResponseAdmitted = true;
    }
    const previousReported = reportPrevious(
      diag.lostResponseAdmitted || retryAnsweredCleanly
        ? "succeeded"
        : "failed",
    );
    if (!reportedOnPagehide) {
      // The first row contains the original and retry identities. A distinct
      // failure on the retry still gets its own report.
      const summarized =
        previousReported &&
        previous !== undefined &&
        isTelemetryBeacon &&
        isUnattributedEmptyJsonResponse(getResponseReceipt(previous.diag)) &&
        isUnattributedEmptyJsonResponse(getResponseReceipt(diag));
      if (summarized) {
        onTransportFailureReported?.(diag.requestId);
      } else {
        reportFailure(result, diag, durationMs);
      }
    }
    // A foreign proxy's gateway error on a read is no response from us either.
    const lostBeforeResponse =
      (interruptedResponse &&
        diag.phase === "fetch" &&
        (diag.status ?? null) === null) ||
      (endpoint.method === Methods.GET &&
        diag.foreignProxyUnreachable === true);
    const lostReadBody =
      endpoint.method === Methods.GET &&
      diag.phase === "response-body" &&
      (interruptedResponse || abortedReadBody) &&
      diag.status !== undefined &&
      diag.status >= 200 &&
      diag.status < 300;
    // Lost again (before the response or mid-body): the held report keeps
    // waiting (its streak grew). Any other failure ends the wait and reports
    // the held loss. A read its caller cancelled says nothing about the line.
    if (readKey !== null && !lostBeforeResponse && !lostReadBody) {
      if (diag.callerAborted && diag.thrown?.name === "AbortError") {
        noteLostReadCancelled(readKey);
      } else {
        settleLostRead(readKey, {
          recovered: false,
          requestId,
          status: diag.status ?? null,
        });
      }
    }
    // The app receipt or the caller’s lookup proved the write was stored.
    const admitted = diag.lostResponseAdmitted
      ? { lostResponseAdmitted: true as const }
      : {};
    // The network lost it before any response: mark it so a query hook
    // refetches on reconnect instead of keeping the failure for staleTime.
    if (lostBeforeResponse) {
      return { ...result, noHttpResponse: true, ...admitted };
    }
    if (lostReadBody) {
      return { ...result, interruptedReadResponse: true };
    }
    if (
      confirmLostWrite &&
      diag.phase === "response-body" &&
      diag.lostWriteConfirmation?.outcome === "unconfirmed" &&
      diag.status !== undefined &&
      diag.status >= 200 &&
      diag.status < 300
    ) {
      return { ...result, interruptedWriteResponse: true };
    }
    return { ...result, ...admitted };
  }
}

/** Our edge or app answered this write with a 2xx: every failure of ours has 400 or more. */
function isWriteAnsweredWithSuccess(
  method: Methods,
  diag: CallDiagnostics,
): boolean {
  return (
    method !== Methods.GET &&
    diag.status !== undefined &&
    diag.status >= 200 &&
    diag.status < 300 &&
    (diag.responseRequestId === diag.requestId ||
      readEdgeRequestTimingHeader(diag.responseServerTiming ?? null) !== null)
  );
}

async function confirmLostWriteSafely(
  confirmLostWrite: (requestId: string, accepted: boolean) => Promise<boolean>,
  requestId: string,
  accepted: boolean,
): Promise<LostWriteConfirmationOutcome> {
  try {
    return (await confirmLostWrite(requestId, accepted))
      ? "confirmed"
      : "unconfirmed";
  } catch {
    // An unanswered proof keeps the original transport failure.
    return "check-rejected";
  }
}

async function callApiInner<TEndpoint extends CreateApiEndpointAny>(
  endpoint: TEndpoint,
  logger: EndpointLogger,
  user: JwtPayloadType,
  locale: CountryLanguage,
  requestData: TEndpoint["types"]["RequestOutput"],
  pathParams: TEndpoint["types"]["UrlVariablesOutput"],
  diag: CallDiagnostics,
  signal?: AbortSignal,
  nativeAuthToken?: string,
): Promise<ResponseType<TEndpoint["types"]["ResponseOutput"]>> {
  logger.debug("callApi", {
    endpoint: endpoint.path.join("/"),
    method: endpoint.method,
    pathParams,
  });

  const missingParam = findMissingEndpointPathParam(endpoint.path, pathParams);
  if (missingParam !== undefined) {
    const value = readEndpointPathParam(pathParams, missingParam);
    diag.alreadyLogged = true;
    logger.error("callApi: Missing URL path parameter", {
      paramName: missingParam,
      endpoint: endpoint.path.join("/"),
      availableParams: pathParams ? Object.keys(pathParams) : [],
      receivedValue: value === undefined ? "undefined" : JSON.stringify(value),
      callerStack: new Error().stack?.slice(0, 800),
      pagePath: platform.isBrowser ? getCurrentPathname() : null,
      method: endpoint.method,
    });
    return fail({
      message: hooksTranslation
        .scopedT(locale)
        .t("apiUtils.errors.missingUrlParam", {
          param: missingParam,
          path: endpoint.path.join("/"),
        }),
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
  }

  const browserRoutes = browserRoutesOf(user);
  let requiresClientRoute = browserRoutes !== undefined;

  if (!requiresClientRoute && endpoint.useClientRoute) {
    requiresClientRoute = await endpoint.useClientRoute({
      data: requestData,
      urlPathParams: pathParams,
      locale,
      logger,
    });
  }

  let shouldUseClientRoute = requiresClientRoute;

  if (!shouldUseClientRoute && endpoint.allowedClientRoles) {
    const { filterUserPermissionRoles, UserPermissionRole } =
      await import("../../identity/roles/enum");
    const clientPermissionRoles = filterUserPermissionRoles(
      endpoint.allowedClientRoles,
    );
    if (
      user.isPublic &&
      clientPermissionRoles.includes(UserPermissionRole.PUBLIC)
    ) {
      shouldUseClientRoute = true;
    } else if (
      user.roles?.some((role) => clientPermissionRoles.includes(role))
    ) {
      shouldUseClientRoute = true;
    }
  }

  if (shouldUseClientRoute) {
    const { endpointToToolName } = await import("../../core/core-utils/path");
    const getClientRouteHandler =
      browserRoutes ??
      (await import("@/generated/routes/client")).getClientRouteHandler;
    const pathKey = endpointToToolName(endpoint);
    const clientHandler = resolveClientRouteHandler<TEndpoint>(
      await getClientRouteHandler(pathKey),
    );
    if (clientHandler) {
      diag.transport = "client-route";
      return clientHandler({
        data: requestData,
        urlPathParams: pathParams,
        locale,
        logger,
        user,
      });
    }
    if (requiresClientRoute) {
      diag.transport = "client-route";
      diag.alreadyLogged = true;
      logger.error("Required client route handler is unavailable", {
        routePath: pathKey,
      });
      return fail({
        message: hooksTranslation
          .scopedT(locale)
          .t("widgets.recordState.serverError"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
    logger.warn(
      "Client handler not found, falling back to server API",
      pathKey,
    );
  }

  const { url, readBody } = buildUrl(endpoint, locale, requestData, pathParams);

  let recordDeadline: AbortSignal | undefined;
  let readingJsonResponse: Response | undefined;
  let receivedJsonText: string | undefined;
  // The server can only cut such a body off. Say so before anything is sent.
  const oversizedBytes =
    endpoint.method === Methods.GET ? null : oversizedFileBytes(requestData);
  if (oversizedBytes !== null) {
    diag.alreadyLogged = true;
    logger.info("callApi: upload over the request limit, not sent", {
      endpoint: endpoint.path.join("/"),
      uploadBytes: oversizedBytes,
    });
    return fail({
      message: getUploadTooLargeMessage(oversizedBytes, locale),
      errorType: ErrorResponseTypes.INVALID_PAYLOAD_ERROR,
    });
  }
  const postBody = buildBody(endpoint, requestData);
  diag.requestBody =
    endpoint.method === Methods.GET ? null : describeRequestBody(postBody);
  const isTrackingPost =
    endpoint.method === Methods.POST &&
    isEngagementEndpointPath(endpoint.path.join("/"));
  const isWebVitalsPost =
    endpoint.method === Methods.POST &&
    endpoint.path.join("/") === "analytics/web-vitals";
  const isBrowserErrorReport =
    platform.isBrowser && endpoint.path.join("/") === CLIENT_LOG_ENDPOINT_PATH;
  // Fire-and-forget telemetry (engagement tracking, web vitals) is sent right
  // before people leave or navigate: the TTFB/FCP batch goes out after first
  // paint, onboarding/visit events on arrival. iOS WebKit cancelled such a
  // non-keepalive POST when the page navigated or hid 41-71 ms later ("Load
  // failed", pageChangedSinceStart, 2026-11-30). keepalive lets the browser
  // finish it after the document is gone.
  const isTelemetryBeacon =
    isTrackingPost ||
    isWebVitalsPost ||
    (endpoint.method === Methods.POST &&
      isFunnelBeaconPath(endpoint.path.join("/")));
  // The effect of a small write is still needed after the page leaves: a
  // deleted favorite, the receipt of a delivered incognito turn, another
  // signup code (prod RLuIkiTysK3RUqY7), a setting changed just before (prod
  // a_YdKZQAtIFQSIjI: page left 0.7 s after the POST, it never arrived). Apart
  // from the named user actions, only writes a resend cannot run twice use
  // keepalive here. The retry policy separately decides whether to resend.
  const isPageExitSafeWrite =
    isBrowserErrorReport ||
    isUserActionWrite(endpoint, requestData) ||
    isStoredChatSend(endpoint, requestData) ||
    endpoint.resendSafe === true ||
    diag.idempotencyKey !== undefined;
  if (isTrackingPost) {
    diag.trackingEngagementType = extractTrackingEngagementType(requestData);
  }

  try {
    diag.phase = "prepare";
    const headers: Record<string, string> = {
      // Keep the router's normal 404 when an API request reaches its page
      // fallback. The endpoint response itself still needs to be JSON.
      Accept: "application/json, */*;q=0.1",
      [REQUEST_ID_HEADER_NAME]: diag.requestId,
      ...(diag.idempotencyKey !== undefined && {
        [IDEMPOTENCY_KEY_HEADER_NAME]: diag.idempotencyKey,
      }),
    };
    if (readBody !== undefined) {
      headers["Content-Type"] = READ_IN_BODY_CONTENT_TYPE;
      headers[READ_IN_BODY_HEADER] = Methods.GET;
    } else if (!(postBody instanceof FormData)) {
      headers["Content-Type"] = "application/json";
    }

    const isMutatingMethod =
      endpoint.method === Methods.POST ||
      endpoint.method === Methods.PUT ||
      endpoint.method === Methods.DELETE ||
      endpoint.method === Methods.PATCH;
    const sentCsrfToken = isMutatingMethod ? await getCsrfToken(logger) : null;
    if (isBrowserErrorReport && clientLogRefusedWithoutReadableCsrf) {
      if (!sentCsrfToken) {
        return fail({
          message: sharedTranslation
            .scopedT(locale)
            .t("errors.csrfFailedDetail", {
              reason: "csrf_header_missing",
            }),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }
      clientLogRefusedWithoutReadableCsrf = false;
    }
    if (sentCsrfToken) {
      headers[CSRF_TOKEN_HEADER_NAME] = sentCsrfToken;
    }
    diag.csrfHeaderSent = isMutatingMethod ? Boolean(sentCsrfToken) : null;
    // Record the page's read decision on the tracking request itself. When
    // the token is unreadable, the browser log upload may also get a 403.
    // Use `new URL()` instead of `URL.parse()` — Safari < 18 / Chrome < 126
    // lack `URL.parse` and threw TypeError on every tracking request.
    let urlOrigin: string | null = null;
    if (platform.isBrowser) {
      try {
        urlOrigin = new URL(url, getCurrentOrigin()).origin;
      } catch {
        urlOrigin = null;
      }
    }
    if (platform.isBrowser && urlOrigin === getCurrentOrigin()) {
      const buildId = readPageBuildId(currentBuildId());
      if (buildId) {
        headers[PAGE_BUILD_HEADER_NAME] = buildId;
        diag.reportedPageBuildId = buildId;
      }
      const { documentEdgeRequestId } = navigationTimingEvidence();
      if (documentEdgeRequestId) {
        headers[DOCUMENT_EDGE_REQUEST_HEADER] = documentEdgeRequestId;
      }
      const documentLeadState = documentLeadTimingEvidence();
      if (documentLeadState) {
        headers[DOCUMENT_LEAD_HEADER] = documentLeadState;
      }
      if (pageLostIdentity) {
        headers[LOST_IDENTITY_HEADER] = pageLostIdentity;
      }
      if (isWebVitalsPost) {
        const proof = guestDocumentProof();
        if (proof) {
          headers[GUEST_DOCUMENT_PROOF_HEADER] = proof;
        }
      }
    }
    const reportCsrfCookieRead =
      platform.isBrowser &&
      (isTrackingPost || isBrowserErrorReport) &&
      urlOrigin === getCurrentOrigin();

    let nativeRequestToken: string | undefined;
    if (platform.isReactNative) {
      headers[CREDIT_USAGE_NATIVE_HEADER] = "react-native";
      const { t: authT } = authScopedTranslation.scopedT(locale);
      const storedToken =
        nativeAuthToken === undefined
          ? await AuthClientRepository.getAuthToken(logger, authT)
          : success(nativeAuthToken);
      const leadId = user?.leadId;
      if (storedToken.success && storedToken.data && leadId) {
        nativeRequestToken = storedToken.data;
        headers.Authorization = `Bearer ${storedToken.data}${BEARER_LEAD_ID_SEPARATOR}${leadId}`;
        logger.debug(
          "Added Authorization header for React Native authentication",
        );
      } else if (leadId) {
        headers.Authorization = `Bearer ${BEARER_LEAD_ID_SEPARATOR}${leadId}`;
        logger.debug("Added public leadId-only Authorization header");
      }
    }

    const options: RequestInit = {
      method: readBody === undefined ? endpoint.method : Methods.POST,
      body: readBody,
      headers,
      credentials: "include",
      // Endpoint answers are per user and per moment. Never let the browser
      // answer a read from its HTTP cache: prod 3bc1c76a/77310e5b got a 200
      // with a stale response shape and a mismatched x-request-id. Browser only:
      // React Native's fetch polyfill turns no-store into a `_` query.
      ...(platform.isBrowser ? { cache: "no-store" } : {}),
    };
    if (
      platform.isBrowser &&
      endpoint.method === Methods.POST &&
      endpoint.path.join("/") === "vibe/agent/ai-stream/stream"
    ) {
      // Chat starts on the canonical API URL. Following a 301, 302 or 303
      // can turn its POST into a GET while retaining the CSRF header.
      options.redirect = "manual";
    }
    if (reportCsrfCookieRead) {
      headers[CSRF_COOKIE_READABLE_HEADER_NAME] = sentCsrfToken ? "1" : "0";
    }
    if (reportCsrfCookieRead && isTrackingPost) {
      options.mode = "same-origin";
    }

    if (
      platform.isBrowser &&
      endpoint.method === Methods.GET &&
      "usage" in endpoint.fields &&
      endpoint.fields.usage.request === "urlPathParams" &&
      /^\/[^/]+\/tools(?:\/|$)/.test(getCurrentPathname())
    ) {
      recordDeadline = AbortSignal.timeout(15_000);
    }
    if (recordDeadline && signal) {
      options.signal = combineAbortSignals([recordDeadline, signal]);
    } else if (recordDeadline) {
      options.signal = recordDeadline;
    } else if (signal) {
      options.signal = signal;
    }

    if (endpoint.method !== Methods.GET && postBody) {
      options.body = postBody;
      // A request started while the tab is hidden (final telemetry/vitals
      // flush, last autosave) is torn down if the page unloads next. keepalive
      // lets it finish; browsers cap keepalive bodies at 64 KB in total.
      if (
        platform.isBrowser &&
        typeof postBody === "string" &&
        postBody.length < KEEPALIVE_MAX_BODY_CHARS &&
        // Over the browser's shared 64 KB, fetch refuses the request outright.
        pendingKeepaliveBodyBytes + postBody.length <
          KEEPALIVE_PENDING_MAX_CHARS &&
        !diag.retryTrackingWithoutKeepalive &&
        (isTelemetryBeacon ||
          isPageExitSafeWrite ||
          currentVisibility() === "hidden")
      ) {
        options.keepalive = true;
        diag.keepalive = true;
      }
    }

    diag.phase = "fetch";
    diag.fetchUrl = url;
    const keepaliveBodyBytes =
      options.keepalive && typeof postBody === "string"
        ? new TextEncoder().encode(postBody).byteLength
        : undefined;
    const fetchWithAdmissionRetry = async (): Promise<Response> => {
      for (;;) {
        diag.fetchStartedAt = Date.now();
        diag.fetchStartedAtMonotonic = performance.now();
        diag.serviceWorkerAtDispatch = platform.isBrowser
          ? serviceWorkerControl()
          : undefined;
        const finishDispatch = platform.isBrowser
          ? trackBrowserFetch(url, keepaliveBodyBytes)
          : undefined;
        // The WS client asks whether HTTP crossed a socket outage and how it
        // ended (realtime/client: the outage deadline waits for it).
        const trackHttpPath =
          platform.isBrowser && urlOrigin === getCurrentOrigin();
        if (trackHttpPath) {
          recordBrowserHttpStart(diag.requestId, diag.fetchStartedAt);
        }
        let response: Response;
        let responded = false;
        const line = trackHttpPath
          ? lineReport(lineSend(endpoint.method))
          : undefined;
        if (trackHttpPath) {
          diag.lineMoment = lineMoment(diag.fetchStartedAt);
        }
        if (line) {
          headers[LINE_TALLY_HEADER] = line.header;
        }
        const send = (copySignal = options.signal): Promise<Response> =>
          // oxlint-disable-next-line restricted/no-raw-fetch
          fetch(url, { ...options, signal: copySignal });
        // A chat message has its own watch, and a file may take long to begin.
        const mayRunTwice =
          endpoint.method === Methods.GET || diag.resendPolicy === "idempotent";
        try {
          response =
            trackHttpPath &&
            mayRunTwice &&
            !isTelemetryBeacon &&
            !isBrowserErrorReport &&
            !(postBody instanceof FormData) &&
            endpoint.path.join("/") !== "vibe/agent/ai-stream/stream"
              ? await fetchAgainWhenUnseen(
                  send,
                  {
                    requestId: diag.requestId,
                    endpoint: `${endpoint.path.join("/")}/${endpoint.method}`,
                    signal: options.signal,
                  },
                  () => {
                    // The hub never saw the first copy.
                    countLineLoss(
                      `${lineSend(endpoint.method)}-lost`,
                      diag.lineMoment,
                    );
                    const now = Date.now();
                    diag.unseenCopyAfterMs =
                      now - (diag.fetchStartedAt ?? diag.startedAt);
                    diag.fetchStartedAt = now;
                    diag.fetchStartedAtMonotonic = performance.now();
                  },
                )
              : await send();
          responded = true;
        } finally {
          diag.fetchDispatchEvidence = finishDispatch?.();
          line?.settle(responded);
          if (trackHttpPath) {
            recordBrowserHttpSettled(diag.requestId, Date.now(), responded);
          }
        }
        const timing = response.headers.get("server-timing");
        const edgeNode = readEdgeTimingHeader(timing);
        if (
          platform.isBrowser &&
          urlOrigin === getCurrentOrigin() &&
          !response.redirected &&
          edgeNode
        ) {
          recordBrowserEdgeResponse({
            at: Date.now(),
            requestId: diag.requestId,
            edgeRequestId: readEdgeRequestTimingHeader(timing),
            node: edgeNode,
            status: response.status,
            // Which call got this answer: a nearby 403 next to two instant
            // "Failed to fetch" reports could not be traced (prod 985074ea /
            // b0e7ea05, 12-11 17:21, no edge access log for it).
            endpoint: `${endpoint.path.join("/")}/${endpoint.method}`,
          });
        }
        if (
          !platform.isBrowser ||
          urlOrigin !== getCurrentOrigin() ||
          response.redirected ||
          response.status !== 503 ||
          response.headers.get("x-ha-request-outcome") !== "pre-dispatch" ||
          !edgeNode
        ) {
          return response;
        }
        // The edge proved that the app never received the body. The browser
        // can resend the original JSON or FormData with the same request ID.
        const rejections = (diag.admissionRejections ??= []);
        const delay = ADMISSION_RETRY_DELAYS_MS[rejections.length];
        rejections.push({ edgeRequestId: readEdgeRequestTimingHeader(timing) });
        if (delay === undefined || signal?.aborted) {
          return response;
        }
        const backoff = await waitForRetryBackoff(
          delay,
          diag.startedAt,
          signal,
          () => true,
        );
        if (backoff.outcome !== "retry" || signal?.aborted) {
          return response;
        }
        void response.body?.cancel().catch(() => undefined);
      }
    };
    let response = await fetchWithAdmissionRetry();
    noteReadInBodySupport(response.headers);
    // The browser lost the cookies this page was opened with. A guest gets a
    // new identity and the call, refused before any handler ran, is sent
    // exactly once more; an account must sign in, because repeating its call
    // would act as someone else.
    let lostIdentity: LostIdentityReason | null = null;
    const cookieFailureKey =
      platform.isBrowser && isFramePath(getCurrentPathname())
        ? "apiUtils.errors.frameCookiesBlocked"
        : "apiUtils.errors.cookiesBlocked";
    const renewalDocument: { leadState?: string } = {};
    if (
      platform.isBrowser &&
      urlOrigin === getCurrentOrigin() &&
      !isTelemetryBeacon &&
      (await isLostIdentityResponse(response))
    ) {
      if (!user.isPublic) {
        lostIdentity = "signed-out";
      } else if (
        (await renewGuestIdentity(logger, (state) => {
          if (state) {
            renewalDocument.leadState = state;
          }
        })) &&
        !signal?.aborted
      ) {
        const renewedCsrfToken = isMutatingMethod
          ? await getCsrfToken(logger)
          : null;
        if (renewedCsrfToken) {
          headers[CSRF_TOKEN_HEADER_NAME] = renewedCsrfToken;
        }
        // Still refused after this: the server logs it as an error.
        headers[IDENTITY_RENEWED_HEADER] = renewalDocument.leadState ?? "1";
        response = await fetchWithAdmissionRetry();
        if (await isLostIdentityResponse(response)) {
          lostIdentity = explainLostIdentity();
        } else {
          logger.info(OperationalOutcome.GUEST_IDENTITY_RENEWED);
          notifyGuestLeadRecovered();
        }
      } else {
        lostIdentity = explainLostIdentity();
      }
      pageLostIdentity = lostIdentity;
      // Nothing of an app page loads without cookies: say why at once, not
      // only when a message fails. Public pages read fine without them.
      if (
        lostIdentity === "cookies-blocked" &&
        !isPublicDocumentPath(getCurrentPathname()) &&
        firstCookiesBlockedNotice()
      ) {
        toast({
          description: hooksTranslation.scopedT(locale).t(cookieFailureKey),
          duration: COOKIES_BLOCKED_NOTICE_MS,
        });
      }
    }
    diag.headersReceivedAt = Date.now();
    diag.status = response.status;
    // CSRF race: a parallel response (first visit, or the 1-day cookie expired
    // in an idle tab) stamped a new token after we read the cookie, so this
    // request carried a token we did not echo. Re-read and retry once when the
    // cookie changed; a real forgery has no readable cookie to retry with.
    if (
      response.status === 403 &&
      response.headers.has(CSRF_REJECTED_HEADER_NAME)
    ) {
      const reason = readCsrfRejection(response);
      if (reason) {
        diag.csrfRejection = {
          reason,
          initialHeaderSent: Boolean(sentCsrfToken),
          responseRequestId: readEdgeRequestId(
            response.headers.get(REQUEST_ID_HEADER_NAME) ?? undefined,
          ),
          edgeRequestId: readEdgeRequestTimingHeader(
            response.headers.get("server-timing"),
          ),
          cookieRecheck: null,
        };
      }
      const freshCsrfToken = await getCsrfToken(logger);
      if (diag.csrfRejection) {
        diag.csrfRejection.cookieRecheck = !freshCsrfToken
          ? "unreadable"
          : freshCsrfToken === sentCsrfToken
            ? "unchanged"
            : "changed";
      }
      if (freshCsrfToken && freshCsrfToken !== sentCsrfToken) {
        headers[CSRF_TOKEN_HEADER_NAME] = freshCsrfToken;
        headers[CSRF_RETRY_HEADER_NAME] = "1";
        if (reportCsrfCookieRead) {
          headers[CSRF_COOKIE_READABLE_HEADER_NAME] = "1";
        }
        diag.csrfHeaderSent = true;
        response = await fetchWithAdmissionRetry();
      }
      if (
        isBrowserErrorReport &&
        urlOrigin === getCurrentOrigin() &&
        !sentCsrfToken &&
        !freshCsrfToken &&
        reason === "csrf_header_missing" &&
        response.headers.get(REQUEST_ID_HEADER_NAME) === diag.requestId
      ) {
        // The app confirmed it cannot accept this report. Further reports
        // wait for a readable cookie or a new document.
        clientLogRefusedWithoutReadableCsrf = true;
      }
    }
    diag.headersReceivedAt = Date.now();
    diag.status = response.status;
    // Any HTTP response proves the network is back for reads it lost.
    markNetworkReachable();
    diag.redirected = response.redirected || response.type === "opaqueredirect";
    diag.via = response.headers.get("via");
    diag.responseRequestId = readEdgeRequestId(
      response.headers.get(REQUEST_ID_HEADER_NAME) ?? undefined,
    );
    diag.responseServerTiming = response.headers.get("server-timing");
    if (
      isWebVitalsPost &&
      platform.isBrowser &&
      urlOrigin === getCurrentOrigin() &&
      response.ok &&
      !response.redirected &&
      diag.responseRequestId === diag.requestId &&
      diag.responseServerTiming
        ?.split(",")
        .some((metric) => metric.trim() === GUEST_LEAD_RECOVERED_TIMING_METRIC)
    ) {
      notifyGuestLeadRecovered();
    }
    if (
      endpoint.method === Methods.GET &&
      endpoint.path.join("/") === "vibe/agent/chat/settings" &&
      !user.isPublic &&
      platform.isBrowser &&
      urlOrigin === getCurrentOrigin() &&
      response.status === 401 &&
      !response.redirected &&
      diag.responseRequestId === diag.requestId &&
      diag.responseServerTiming
        ?.split(",")
        .some(
          (metric) => metric.trim() === CHAT_SETTINGS_IDENTITY_MISSING_METRIC,
        )
    ) {
      refreshBrowserIdentity(logger);
    }
    const retryAfter = response.headers.get("retry-after");
    const leadFailurePhase = readLeadFailureTimingHeader(
      diag.responseServerTiming,
    );
    if (
      platform.isBrowser &&
      urlOrigin === getCurrentOrigin() &&
      !diag.redirected &&
      response.status === 503 &&
      diag.responseRequestId === diag.requestId &&
      readEdgeTimingHeader(diag.responseServerTiming) &&
      leadFailurePhase !== null
    ) {
      const [phase, databasePhase, extra] =
        response.headers.get("x-ha-lead-failure")?.split(":", 3) ?? [];
      if (
        phase === leadFailurePhase &&
        extra === undefined &&
        !databasePhase?.includes(";")
      ) {
        diag.leadDatabasePhase = readLeadDatabasePhaseHeader(
          databasePhase ?? null,
        )?.phase;
      }
    }
    if (
      platform.isBrowser &&
      user.isPublic &&
      urlOrigin === getCurrentOrigin() &&
      !diag.redirected &&
      response.status === 503 &&
      diag.responseRequestId === diag.requestId &&
      readEdgeTimingHeader(diag.responseServerTiming) &&
      leadFailurePhase === "lookup" &&
      retryAfter !== null &&
      /^\d+$/.test(retryAfter)
    ) {
      const retryAfterMs = Number(retryAfter) * 1_000;
      if (retryAfterMs <= 2_147_483_647) {
        diag.leadLookupRetryAfterMs = retryAfterMs;
      }
    }
    diag.phase = "response-body";
    diag.unexpectedHttpError = !response.redirected && response.status >= 500;
    // A proxy/gateway error (502/503 "Service Unavailable") has a plain-text
    // body — report the HTTP status, not a JSON parse error.
    const responseContentType = response.headers.get("content-type") ?? "";
    const expectedText = endpoint.http?.text?.contentType;
    const isTextDocument =
      response.ok &&
      expectedText !== undefined &&
      responseContentType.toLowerCase() === expectedText.toLowerCase();
    const isJsonBody = responseContentType.includes("application/json");
    if (!isJsonBody && !isTextDocument) {
      // Also covers a 200 HTML page: fetch follows redirects, so a request
      // bounced to a page or reached an intermediary. Retain the origin/path
      // relationship, app and edge markers, and correlation IDs so the
      // response can be traced without recording the page content or URL.
      const h = response.headers;
      const body = await readNonJsonBodyEvidence(response);
      diag.bodyReadEvidence = body.readEvidence;
      const contentType = h.get("content-type");
      const via = h.get("via");
      const poweredBy = h.get("x-powered-by");
      const servedBy = h.get("x-vibe-upstream") ?? h.get("x-served-by");
      const haUpstreamObserved = h.has("x-ha-upstream");
      const proxyTimingStage = readProxyTimingHeader(h.get("server-timing"));
      const edgeTimingNode = readEdgeTimingHeader(h.get("server-timing"));
      const edgeRequestId = readEdgeRequestTimingHeader(h.get("server-timing"));
      const hasVibeCors = h.has("access-control-allow-credentials");
      const responseRequestId = diag.responseRequestId ?? null;
      const helpToolRequest =
        endpoint.method === Methods.GET &&
        endpoint.path.join("/") === "vibe/help-tool";
      const nonJsonDetails = {
        requestId: diag.requestId,
        ...requestProgress(diag),
        fetchTimingCandidate: {
          ...fetchResourceTiming(diag),
        },
        endpoint: `${endpoint.path.join("/")}/${endpoint.method}`,
        ...(helpToolRequest && {
          helpToolInstanceSelectorPresent:
            isJsonObject(requestData) &&
            typeof requestData["instanceId"] === "string" &&
            requestData["instanceId"].length > 0,
        }),
        status: response.status,
        requestBodyKind: diag.requestBody?.kind ?? null,
        requestBodySize: diag.requestBody?.size ?? null,
        contentType,
        redirected: response.redirected,
        responseUrl: describeResponseUrl(url, response.url),
        responseType: response.type,
        responseRequestId,
        documentEdgeRequestId: navigationTimingEvidence().documentEdgeRequestId,
        via,
        server: h.get("server"),
        poweredBy,
        servedBy,
        haUpstreamObserved,
        proxyTimingStage,
        edgeTimingNode,
        edgeRequestId,
        contentLength: h.get("content-length"),
        hasVibeCors,
        networkFilter: body.networkFilter,
        retryOfRequestId: diag.retryOf ?? null,
      };
      const responder = {
        status: response.status,
        server: nonJsonDetails.server,
        contentType,
        responseType: response.type,
        hasVibeCors,
        haUpstreamObserved,
        edgeRequestId,
        edgeTimingNode,
        proxyTimingStage,
        responseRequestId,
        via,
        poweredBy,
        servedBy,
      };
      const isNetworkPortalIntercept =
        !body.networkFilter && isThirdPartyHtmlPortalResponse(responder);
      if (!response.redirected && response.status === 404) {
        diag.unexpectedHttpError = true;
      }
      const deferRetryableGetNonJson =
        endpoint.method === Methods.GET && diag.unexpectedHttpError;
      const unattributedWebVitalsRefusal =
        isWebVitalsPost &&
        platform.isBrowser &&
        urlOrigin === getCurrentOrigin() &&
        [404, 502, 503, 504].includes(response.status) &&
        response.type === "basic" &&
        !response.redirected &&
        nonJsonDetails.responseUrl === "requested-path" &&
        (contentType === null
          ? body.readEvidence["outcome"] === "empty"
          : /^text\/plain(?:;|$)/i.test(contentType)) &&
        !body.networkFilter &&
        !hasVibeCors &&
        !haUpstreamObserved &&
        servedBy === null &&
        responseRequestId === null &&
        edgeRequestId === null &&
        edgeTimingNode === null &&
        proxyTimingStage === null &&
        !nonJsonDetails.fetchTimingCandidate.workerStartObserved &&
        !nonJsonDetails.fetchTimingCandidate.edgeRequestId &&
        !nonJsonDetails.fetchTimingCandidate.edgeTimingNode &&
        !nonJsonDetails.fetchTimingCandidate.proxyTimingStage;
      if (isNetworkPortalIntercept) {
        logger.info(
          OperationalOutcome.NETWORK_PORTAL_INTERCEPTED,
          nonJsonDetails,
        );
        diag.alreadyLogged = true;
      } else if (isForeignProxyRateLimitResponse(responder)) {
        logger.info(
          OperationalOutcome.FOREIGN_PROXY_RATE_LIMITED,
          nonJsonDetails,
        );
        diag.alreadyLogged = true;
      } else if (
        !body.networkFilter &&
        isForeignProxyUnreachableWebVitalsResponse({
          endpointPath: endpoint.path.join("/"),
          method: endpoint.method,
          ...responder,
        })
      ) {
        logger.info(OperationalOutcome.WEB_VITALS_REQUEUED, nonJsonDetails);
        diag.alreadyLogged = true;
      } else if (deferRetryableGetNonJson || unattributedWebVitalsRefusal) {
        diag.deferredNonJsonDetails = nonJsonDetails;
        if (unattributedWebVitalsRefusal) {
          diag.unattributedWebVitalsRefusal = true;
        }
        diag.foreignProxyUnreachable =
          !body.networkFilter && isForeignProxyUnreachableResponse(responder);
      } else {
        logger.error("callApi: non-JSON response", nonJsonDetails);
        diag.alreadyLogged = true;
      }
      const { t } = hooksTranslation.scopedT(locale);
      return fail({
        message: body.networkFilter
          ? t("apiUtils.errors.netFreeBlocked")
          : isNetworkPortalIntercept
            ? t("apiUtils.errors.networkPortalBlocked")
            : response.status === 413
              ? t("apiUtils.errors.uploadRejected")
              : t("apiUtils.errors.httpStatus", {
                  status: response.status,
                  url,
                }),
        errorType: ErrorResponseTypes.HTTP_ERROR,
        ...(isNetworkPortalIntercept ? { expected: true } : {}),
      });
    }
    readingJsonResponse = response;
    const bodyText = await response.text();
    receivedJsonText = isTextDocument ? undefined : bodyText;
    const parsedJson = jsonWidgetDataSchema.safeParse(
      isTextDocument
        ? { success: true, data: { body: bodyText } }
        : JSON.parse(bodyText),
    );
    const json: WidgetData = parsedJson.success ? parsedJson.data : undefined;
    readingJsonResponse = undefined;
    const serverBuildId = readPageBuildId(
      response.headers.get(SERVER_BUILD_HEADER_NAME),
    );
    // A tab left on an older build switches by itself (stale-build.ts).
    noteServerBuild(serverBuildId, logger);
    let parsedError = errorResponseSchema.safeParse(json);
    // Rolling-deploy skew tolerance (prod 2026-12-14 _zBSqYEqKLIkCKoS,
    // 8VMlxVoemJTYvfUs): when a newer server adds a structured refusal enum
    // value (e.g. allowance.scope = "highDemand") before an open tab reloads,
    // keep the core localized error envelope (success/message/errorType)
    // instead of turning a clean 402 into an unexpected HTTP 500 error.
    if (
      !parsedError.success &&
      isJsonObject(json) &&
      json["success"] === false &&
      (Object.hasOwn(json, "allowance") ||
        Object.hasOwn(json, "inferenceAccess") ||
        Object.hasOwn(json, "cardPaymentAccess"))
    ) {
      const stripped = Object.fromEntries(
        Object.entries(json).filter(
          ([key]) =>
            key !== "allowance" &&
            key !== "inferenceAccess" &&
            key !== "cardPaymentAccess",
        ),
      );
      parsedError = errorResponseSchema.safeParse(stripped);
    }

    if (!response.ok) {
      if (
        response.status === 401 &&
        response.headers.get(SESSION_IDLE_HEADER) === "1"
      ) {
        if (platform.isBrowser && urlOrigin === getCurrentOrigin()) {
          refreshBrowserIdentity(logger);
        } else if (platform.isReactNative && nativeRequestToken) {
          const { t: authT } = authScopedTranslation.scopedT(locale);
          const stored = await AuthClientRepository.getAuthToken(logger, authT);
          if (stored.success && stored.data === nativeRequestToken) {
            await AuthClientRepository.removeAuthToken(logger, authT);
          }
        }
      }
      if (parsedError.success) {
        diag.unexpectedHttpError = false;
        if (
          platform.isBrowser &&
          !user.isPublic &&
          response.status === 403 &&
          parsedError.data.publicRoleDenial === true
        ) {
          refreshBrowserIdentity(logger);
        }
        if (
          lostIdentity === "signed-out" ||
          lostIdentity === "cookies-blocked"
        ) {
          // Say what the person can do instead of "Authentication error".
          return {
            ...parsedError.data,
            message: hooksTranslation
              .scopedT(locale)
              .t(
                lostIdentity === "signed-out"
                  ? "apiUtils.errors.signedOut"
                  : cookieFailureKey,
              ),
          };
        }
        return parsedError.data;
      }
      recordMalformedJsonResponse(diag, response, json, url);
      return fail({
        message: hooksTranslation
          .scopedT(locale)
          .t("apiUtils.errors.httpStatus", { status: response.status, url }),
        errorType: ErrorResponseTypes.HTTP_ERROR,
      });
    }

    if (isJsonObject(json) && json.success === true) {
      // Content responses (text + image blocks, see createContentResponse)
      // have no schema'd fields — validation would strip them to {} and the
      // page would render nothing. Pass them through for ContentBlocksRenderer.
      if (isJsonObject(json.data) && "isContentResponse" in json.data) {
        return { success: true, data: json.data };
      }
      let responseValidationDetail: Record<string, LoggerMetadata> | undefined;
      // A server on another build than this page answered: a shape mismatch
      // is build skew (prod 81ArtwX5ZHttvtgH 12-19: a tab open since 12-07
      // expected apiUnlock fields that f6f8adeb35 removed on 12-13).
      const buildSkew = isResponseBuildSkew(
        serverBuildId,
        diag.reportedPageBuildId,
      );
      const validationResponse = validateData(
        json.data,
        endpoint.responseSchema,
        logger,
        Platform.NEXT_API,
        `${endpoint.path.join("/")}/${endpoint.method}`,
        locale,
        undefined,
        (phase) => {
          const timing = diag.responseServerTiming ?? null;
          responseValidationDetail = {
            ...requestProgress(diag),
            phase,
            status: response.status,
            responseRequestId: diag.responseRequestId ?? null,
            edgeRequestId: readEdgeRequestTimingHeader(timing),
            edgeTimingNode: readEdgeTimingHeader(timing),
            proxyTimingStage: readProxyTimingHeader(timing),
            reportedPageBuildId: diag.reportedPageBuildId ?? null,
            bodyKind:
              json.data === null
                ? "null"
                : Array.isArray(json.data)
                  ? "array"
                  : typeof json.data,
            // Field names only (identifier-shaped, so no ids or emails), to
            // tell an older response shape from a different body. Prod
            // pfiRBu (2026-12-08 14:59): a 200 from the new build lacked a
            // field that build always returns.
            bodyKeys: isJsonObject(json.data)
              ? Object.keys(json.data)
                  .filter((key) => /^[A-Za-z_][A-Za-z0-9_]{0,40}$/.test(key))
                  .slice(0, 16)
              : null,
          };
          return {
            responseValidationDetail,
            ...(buildSkew ? { serverBuildId } : {}),
          };
        },
        false,
        buildSkew ? OperationalOutcome.HTTP_RESPONSE_BUILD_SKEW : null,
      );
      if (!validationResponse.success && buildSkew) {
        // validateData counted it with the failing paths. The page's code is
        // older (or newer) than the API: only a reload fixes it.
        diag.alreadyLogged = true;
        showUpdateNotice(logger, "unreadable-answer");
        return fail({
          message: hooksTranslation
            .scopedT(locale)
            .t("apiUtils.errors.appUpdated"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      if (!validationResponse.success) {
        // validateData logged the failing paths; add the HTTP side + route
        logger.error(
          `callApi: response failed schema validation: ${endpoint.path.join("/")}/${endpoint.method}`,
          {
            endpoint: `${endpoint.path.join("/")}/${endpoint.method}`,
            status: response.status,
            errorMessage: validationResponse.message.slice(0, 500),
            responseValidationDetail,
          },
        );
        diag.alreadyLogged = true;
        return fail({
          message: hooksTranslation
            .scopedT(locale)
            .t("apiUtils.errors.responseValidation", {
              error: validationResponse.message,
            }),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      return { success: true, data: validationResponse.data };
    }

    if (parsedError.success) {
      return parsedError.data;
    }

    recordMalformedJsonResponse(diag, response, json, url);
    return fail({
      message: hooksTranslation
        .scopedT(locale)
        .t("apiUtils.errors.malformedResponse", { url }),
      errorType: ErrorResponseTypes.INTERNAL_ERROR,
    });
  } catch (error) {
    // Network failure, timeout, CORS, aborted request or JSON parse error -
    // reported by callApi() with the Error itself (name + stack).
    diag.thrown = error instanceof Error ? error : new Error(String(error));
    if (recordDeadline) {
      diag.recordDeadlineState = recordDeadline.aborted ? "expired" : "active";
    }
    if (
      platform.isBrowser &&
      error instanceof Error &&
      diag.phase !== "prepare"
    ) {
      recordBrowserRequestFailure(error, {
        endpoint: `${endpoint.path.join("/")}/${endpoint.method}`,
        requestId: diag.requestId,
        phase: diag.phase ?? null,
        responseStatus: diag.status ?? null,
      });
    }
    if (signal?.aborted) {
      diag.callerAborted = true;
      if (
        signal.reason instanceof Error ||
        (typeof DOMException !== "undefined" &&
          signal.reason instanceof DOMException)
      ) {
        recordBrowserRequestAbort(signal.reason, {
          endpoint: `${endpoint.path.join("/")}/${endpoint.method}`,
          requestId: diag.requestId,
          phase: diag.phase ?? null,
          responseStatus: diag.status ?? null,
        });
      }
    }
    if (typeof document !== "undefined" && readingJsonResponse) {
      const length = readingJsonResponse.headers.get("content-length");
      const bytes = length && /^\d{1,15}$/.test(length) ? Number(length) : null;
      const encoding = readingJsonResponse.headers.get("content-encoding");
      const timing = fetchResourceTiming(diag);
      diag.bodyReadEvidence = {
        declaredLengthBytes: bytes,
        hasContentEncoding: Boolean(encoding && encoding !== "identity"),
        responseBodyPresent: readingJsonResponse.body !== null,
        responseBodyUsed: readingJsonResponse.bodyUsed,
        receivedBytes:
          receivedJsonText === undefined
            ? null
            : new TextEncoder().encode(receivedJsonText).length,
        appDeadline: diag.recordDeadlineState ?? null,
        pagehideDuringRead:
          diag.headersReceivedAt !== undefined &&
          (pageLifecycle().lastPagehide()?.at ?? -1) >= diag.headersReceivedAt,
        visibilityAtReadFailure: currentVisibility(),
        timingCandidateCount: timing.resourceTimingCandidateCount,
        ...(timing.fetchTimingCorrelation
          ? { timingCorrelation: timing.fetchTimingCorrelation }
          : {}),
        timingPhase: timing.resourceTimingPhase,
        encodedBodySize: timing.encodedBodySize,
        decodedBodySize: timing.decodedBodySize,
      };
    }
    if (recordDeadline?.aborted) {
      return fail({
        message: hooksTranslation
          .scopedT(locale)
          .t("apiUtils.errors.recordTimeout"),
        errorType: ErrorResponseTypes.HTTP_ERROR,
      });
    }
    const thrownMessage = parseError(error).message;
    // The network dropped the request or its answer: tell the user what to
    // do, keep the browser's own message as the cause for callers that retry
    // network losses (isNetworkLossFailure).
    // The server refused for credits (402 headers arrived) and the browser
    // lost the body: the status alone decides the outcome, so the caller
    // shows its credit card, not a connection error (prod ziG7ios-4XqvwwHH
    // 12-18: guest send on cellular, 402 headers after a 9 s upload, body read
    // failed when the page hid).
    if (
      !signal?.aborted &&
      isBrowserNetworkLossMessage(thrownMessage) &&
      isUnreadCreditRefusal(diag)
    ) {
      return fail({
        message: hooksTranslation
          .scopedT(locale)
          .t("apiUtils.errors.creditRefusalUnread"),
        errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
        cause: failInline({
          message: thrownMessage,
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        }),
      });
    }
    if (!signal?.aborted && isBrowserNetworkLossMessage(thrownMessage)) {
      return fail({
        message: hooksTranslation
          .scopedT(locale)
          .t("apiUtils.errors.connectionLost"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
        cause: failInline({
          message: thrownMessage,
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        }),
      });
    }
    return fail({
      message: hooksTranslation
        .scopedT(locale)
        .t("apiUtils.errors.requestFailed", {
          path: endpoint.path.join("/"),
          error: thrownMessage,
        }),
      errorType: ErrorResponseTypes.INTERNAL_ERROR,
    });
  }
}
