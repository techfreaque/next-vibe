/**
 * Next.js Handler Creation
 * Thin adapter that extracts Next.js request data and delegates to shared generic handler
 * Handles ONLY Next.js-specific concerns: NextRequest parsing, NextResponse wrapping, streaming
 */

import { coreEnv } from "next-vibe/core/env";
import {
  DefaultFolderId,
  FIXTURE_SCOPE_HEADER,
} from "next-vibe/core/execution-context";
import { Environment } from "next-vibe/env/env-util";
import type { NextRequest } from "next-vibe/ui/lib/request";
import { NextResponse } from "next-vibe/ui/lib/request";
import { z } from "zod";

import {
  AUTH_TOKEN_COOKIE_NAME,
  CSRF_COOKIE_READABLE_HEADER_NAME,
  CSRF_REJECTED_HEADER_NAME,
  CSRF_RETRY_HEADER_NAME,
  CSRF_TOKEN_COOKIE_NAME,
  CSRF_TOKEN_HEADER_NAME,
  LEAD_ID_COOKIE_NAME,
  REQUEST_ID_HEADER_NAME,
} from "@/env/constants";

import { databaseUnavailableEvidence } from "../../database/error-diagnostics";
import { isGoogleUserTriggeredFetcher } from "../../identity/middleware/lead-id/crawler-ranges";
import { isEngagementEndpointPath } from "../../logger/document-lead-timing";
import { CLIENT_LOG_PATH } from "../../logger/error-monitor/client-log/constants";
import { foreignScriptRejectionOutcome } from "../../logger/http-refusal";
import { OperationalOutcome } from "../../logger/operational-outcomes";
import {
  PAGE_BUILD_HEADER_NAME,
  readPageBuildId,
  SERVER_BUILD_HEADER_NAME,
} from "../../logger/page-build-header";
import {
  userAgentFamily,
  userAgentProduct,
} from "../../logger/request-diagnostics";
import {
  httpCallerForLogger,
  httpRefusalForLogger,
  httpRefusalOccurrenceForLogger,
  isAuthorityKey,
  logSecurityRejection,
  resolveHttpRefusalIdentity,
  setHttpSecurityContext,
} from "../../logger/security-event";
import { createEndpointLogger } from "../../logger/server";
import { readServerBuildId } from "../../logger/server-build";
import { Platform } from "../../platforms/platforms";
import {
  trackInFlightRequest,
  trackStreamingResponse,
} from "../../platforms/web/in-flight-requests";
import { readEdgeRequestId } from "../../realtime/core/proxy-timing";
import {
  recordRequestReceipt,
  tracksBrowserHandlerReceipt,
} from "../../realtime/server/request-receipts";
import type { CreateApiEndpointAny } from "../definition/endpoint-base";
import { Methods } from "../definition/enums";
import { endpointHttpLocale } from "../definition/http-address";
import {
  isReadInBody,
  TAKES_READ_IN_BODY_HEADER,
} from "../definition/private-read";
import { type CountryLanguage, defaultLocale } from "../i18n/core/config";
import { scopedTranslation as sharedScopedTranslation } from "../i18n/shared";
import { WidgetDataSchema } from "../utils/json";
import { parseError } from "../utils/parse-error";
import {
  bytesToMegabytes,
  isContentLengthTooLarge,
  MAX_REQUEST_BODY_BYTES,
  MAX_UPLOAD_MEGABYTES,
  readBoundedRequestBody,
} from "./body-limit";
import { matchesAppOrigin, validateCsrf } from "./csrf";
import { ErrorResponseError } from "./error-response-error";
import { type ApiHandlerOptions, createGenericHandler } from "./handler";
import {
  MALFORMED_REQUEST_BODY,
  parseRequestBody,
  parseSearchParams,
  RequestBodyTooLarge,
} from "./next-request-parser";
import {
  describeRequestForLog,
  wrapErrorResponse,
  wrapSuccessResponse,
} from "./next-response";
import {
  recordHttpRefusal,
  refusalGuardIp,
  refusalGuardResponse,
  refusalGuardRetryAfter,
  reportBlockedPageRequest,
} from "./refusal-guard";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
  fileResponseSecurityHeaders,
  isContentResponse,
  isFileResponse,
  isStreamingResponse,
  type ResponseType,
} from "./response.schema";

/** How many cookies named `name` the raw Cookie header carries. */
function countCookies(cookieHeader: string | null, name: string): number {
  if (!cookieHeader) {
    return 0;
  }
  return cookieHeader
    .split(";")
    .filter((part) => part.trim().startsWith(`${name}=`)).length;
}

export { fileResponseSecurityHeaders } from "./response.schema";

/** Client-minted ids are uuids; accept any short token, never arbitrary text. */
const REQUEST_ID_PATTERN = /^[A-Za-z0-9_-]{8,64}$/;
const TRANSPORT_TRACE_ENDPOINTS = new Set([
  "credits",
  "user/public/login",
  "user/public/signup",
  "vibe/agent/ai-stream/stream",
  "vibe/agent/ai-stream/cancel",
  "vibe/agent/skills/[id]",
  "vibe/agent/skills/favorites/create",
]);

/**
 * Correlation id for this request: the browser's x-request-id when present
 * and well-formed (so its error report and these rows match), else minted
 * here so server-only rows of one request still group together.
 */
export function resolveRequestId(request: NextRequest): string {
  const fromClient = request.headers.get(REQUEST_ID_HEADER_NAME);
  if (fromClient && REQUEST_ID_PATTERN.test(fromClient)) {
    return fromClient;
  }
  return crypto.randomUUID();
}

/**
 * API handler return type
 * Supports:
 * - Standard JSON responses (NextResponse<ResponseType<TResponseOutput>>)
 * - Streaming responses (Response)
 * - File responses (NextResponse<Buffer | ReadableStream | Blob>)
 */
export type NextHandlerReturnType<TResponseOutput, TUrlVariablesInput> = (
  request: NextRequest,
  {
    params,
  }: { params: Promise<TUrlVariablesInput & { locale?: CountryLanguage }> },
) => Promise<
  | NextResponse<ResponseType<TResponseOutput> | Buffer | ReadableStream | Blob>
  | Response
>;

const routeParamsSchema = z
  .object({
    locale: z
      .custom<CountryLanguage>((val) => typeof val === "string")
      .optional(),
  })
  .catchall(WidgetDataSchema);

/**
 * Create a Next.js route handler
 * Thin wrapper that extracts NextRequest data and delegates to shared generic handler
 * @param options - API handler options
 * @returns Next.js route handler function
 */
export function createNextHandler<T extends CreateApiEndpointAny>(
  options: ApiHandlerOptions<T>,
): NextHandlerReturnType<
  T["types"]["ResponseOutput"],
  T["types"]["UrlVariablesOutput"]
> {
  const { endpoint } = options;
  const endpointPath = endpoint.path.join("/");
  const isEngagementEndpoint = isEngagementEndpointPath(endpointPath);
  const tracksHandlerReceipt = tracksBrowserHandlerReceipt(endpointPath);

  // Create the shared generic handler (handles auth, permissions, validation, business logic, email)
  const genericHandler = createGenericHandler(options);

  return async (
    request: NextRequest,
    {
      params,
    }: {
      params: Promise<
        T["types"]["UrlVariablesOutput"] & { locale?: CountryLanguage }
      >;
    },
  ) => {
    const httpReceivedAt = performance.now();
    // A read whose fields must not be in the address arrives as a POST.
    const readInBody =
      endpoint.method === Methods.GET && request.method === "POST";
    // One marked as a read never runs a write either: the proxies in front send
    // a read again after a failure.
    if (
      request.method === "POST" &&
      readInBody !== isReadInBody(request.headers)
    ) {
      return new Response(null, {
        status: 405,
        headers: { Allow: endpoint.method },
      });
    }
    // Extract Next.js-specific data
    const parsedParams = routeParamsSchema.safeParse(await params);
    const { locale: routeLocale, ...urlPathParams } = parsedParams.success
      ? parsedParams.data
      : { locale: defaultLocale };
    const locale = endpointHttpLocale(endpoint.http, routeLocale);
    const requestId = resolveRequestId(request);
    const guardIp = refusalGuardIp(request);
    const retryAfter = refusalGuardRetryAfter(guardIp);
    if (retryAfter) {
      reportBlockedPageRequest(
        request,
        endpointPath,
        retryAfter,
        createEndpointLogger(false, locale, { requestId }),
      );
      return refusalGuardResponse(retryAfter, requestId, locale);
    }
    const logger = createEndpointLogger(false, locale, { requestId });
    setHttpSecurityContext(
      logger,
      request.headers,
      () => describeRequestForLog(request),
      request,
    );
    const traceStartedAt =
      isEngagementEndpoint || TRANSPORT_TRACE_ENDPOINTS.has(endpointPath)
        ? Date.now()
        : null;
    const traceContext = {
      requestId,
      endpoint: endpointPath,
      method: endpoint.method,
    };
    let traceStage: "csrf" | "body-limit" | "request-body" | "endpoint" =
      "csrf";
    let traceAbort: (() => void) | undefined;
    let responseStatus: number | null = null;
    let handlerCancelled: boolean | undefined;
    let expectedRefusal = false;
    const serverBuild = await readServerBuildId();
    const respondWithError = (
      error: ErrorResponseType,
      refusalAlreadyReported = false,
    ): NextResponse<ErrorResponseType> => {
      const response = wrapErrorResponse(
        error,
        logger,
        locale,
        endpoint,
        request,
        refusalAlreadyReported,
      );
      if (response.status >= 500) {
        response.headers.set(REQUEST_ID_HEADER_NAME, requestId);
      }
      // A refusal can come from an older page: it has to learn that.
      if (serverBuild !== null) {
        response.headers.set(SERVER_BUILD_HEADER_NAME, serverBuild);
      }
      responseStatus = response.status;
      return response;
    };

    // Counted until the handler returns: the deploy drain waits for these
    // (a recreate mid image-generation POST used to answer a bare 502).
    const httpRequest = {
      endpoint: endpointPath,
      method: request.method,
      requestId: readEdgeRequestId(requestId),
    };
    const endInFlight = trackInFlightRequest(httpRequest);
    try {
      if (traceStartedAt !== null) {
        logger.info("API transport entered handler", traceContext);
        traceAbort = (): void => {
          logger.info("API transport aborted while handler was active", {
            ...traceContext,
            handlerStage: traceStage,
            elapsedMs: Date.now() - traceStartedAt,
          });
        };
        if (request.signal.aborted) {
          traceAbort();
        } else {
          request.signal.addEventListener("abort", traceAbort, { once: true });
        }
      }
      // CSRF double-submit validation for mutating browser requests
      const csrfCheck = validateCsrf(
        request,
        endpoint.method,
        coreEnv.NEXT_PUBLIC_APP_URL,
        isEngagementEndpoint,
      );
      const csrfRetry = request.headers.get(CSRF_RETRY_HEADER_NAME) === "1";
      if (!csrfCheck.valid) {
        await resolveHttpRefusalIdentity(logger, locale);
        const origin = request.headers.get("origin");
        const parsedOrigin = origin === null ? null : URL.parse(origin);
        const referer = request.headers.get("referer");
        const parsedReferer = referer === null ? null : URL.parse(referer);
        const originMatchesPublicApp = matchesAppOrigin(
          origin,
          coreEnv.NEXT_PUBLIC_APP_URL,
        );
        const refererMatchesPublicApp = matchesAppOrigin(
          referer,
          coreEnv.NEXT_PUBLIC_APP_URL,
        );
        const cookieToken = request.cookies.get(CSRF_TOKEN_COOKIE_NAME)?.value;
        const headerToken = request.headers.get(CSRF_TOKEN_HEADER_NAME);
        const cookieReadClaim = request.headers.get(
          CSRF_COOKIE_READABLE_HEADER_NAME,
        );
        const callerRequestId = request.headers.get(REQUEST_ID_HEADER_NAME);
        const refererFromApp =
          refererMatchesPublicApp === true ||
          parsedReferer?.origin === request.nextUrl.origin;
        const refererPage = refererFromApp
          ? (parsedReferer?.pathname.match(
              /^\/(?:[a-z]{2}-(?:[A-Z]{2}|GLOBAL)\/)?(threads|skill|tools|login|signup|frame)(?:\/|$)/,
            )?.[1] ?? "other")
          : null;
        // Compare the wire headers with the tracking client's read claim.
        // The claim can be absent in older clients or removed in transit.
        const csrfDetails = {
          reason: csrfCheck.reason,
          endpoint: endpoint.path.join("/"),
          method: endpoint.method,
          csrfCookieCount: countCookies(
            request.headers.get("cookie"),
            CSRF_TOKEN_COOKIE_NAME,
          ),
          csrfTokenMatched: Boolean(cookieToken && headerToken === cookieToken),
          secFetchSite: request.headers.get("sec-fetch-site"),
          secFetchMode: request.headers.get("sec-fetch-mode"),
          hasOrigin: origin !== null,
          originMatchesPublicApp,
          refererMatchesPublicApp,
          handlerMatchesPublicApp: matchesAppOrigin(
            request.nextUrl.origin,
            coreEnv.NEXT_PUBLIC_APP_URL,
          ),
          originRelation:
            origin === null
              ? "missing"
              : parsedOrigin === null
                ? "opaque-or-invalid"
                : originMatchesPublicApp === true ||
                    parsedOrigin.origin === request.nextUrl.origin
                  ? "same-origin"
                  : "different-origin",
          hasCsrfHeader: request.headers.has(CSRF_TOKEN_HEADER_NAME),
          ...(isEngagementEndpoint || endpointPath === CLIENT_LOG_PATH.join("/")
            ? {
                csrfClientReportedCookieReadable:
                  cookieReadClaim === "1"
                    ? true
                    : cookieReadClaim === "0"
                      ? false
                      : null,
              }
            : {}),
          hasRequestId: callerRequestId !== null,
          csrfCallerContext: {
            client: userAgentFamily(request.headers.get("user-agent")),
            // Names software the family table does not know ("other-mobile"
            // gave no clue in prod -wwL0Mnd-Wo2Gscw 2026-12-19: client-log
            // POSTs from our page build with no Origin, no fetch metadata
            // and a foreign Referer).
            userAgentProduct: userAgentProduct(
              request.headers.get("user-agent"),
            ),
            // Host of a foreign Referer only (no path or query): tells a
            // proxy, translator or mirror serving our page from its origin.
            foreignRefererHost:
              parsedReferer &&
              !refererFromApp &&
              (parsedReferer.protocol === "https:" ||
                parsedReferer.protocol === "http:")
                ? parsedReferer.hostname.slice(0, 100)
                : null,
            refererPage,
            requestIdHeader:
              callerRequestId === null
                ? "absent"
                : REQUEST_ID_PATTERN.test(callerRequestId)
                  ? "accepted"
                  : "malformed",
          },
          hasLeadCookie: request.cookies.has(LEAD_ID_COOKIE_NAME),
          hasSessionCookie: request.cookies.has(AUTH_TOKEN_COOKIE_NAME),
          refererRelation:
            referer === null
              ? "missing"
              : parsedReferer === null
                ? "invalid"
                : refererMatchesPublicApp === true ||
                    parsedReferer.origin === request.nextUrl.origin
                  ? "same-origin"
                  : "different-origin",
          csrfRetry,
        };
        const csrfCaller = httpCallerForLogger(logger);
        const scriptedOutcome = foreignScriptRejectionOutcome(csrfCaller);
        const securityRejection =
          csrfCheck.reason === "csrf_cross_site" &&
          // An opaque Origin ("null": sandboxed frame, data: page) is as
          // foreign as a named one. The matcher answers null for it, which
          // logged a cross-site write that carried cookies as a CSRF failure
          // of our own page (prod -TczGqtOGqL9O8an 2026-12-25).
          (originMatchesPublicApp === false || origin === "null") &&
          refererMatchesPublicApp !== true;
        if (securityRejection) {
          logSecurityRejection(logger, {
            endpoint: endpointPath,
            reason: csrfCheck.reason,
            keys: ["origin", "sec-fetch-site"],
            ip: csrfCaller?.ip ?? null,
          });
        } else if (scriptedOutcome !== null) {
          // A script holding copied cookies has no victim to protect; the
          // 403 is its answer (prod GDRkMG-pVx6h_RB6: 21 login POSTs with a
          // Chrome user agent and no fetch metadata; kKNVXdsyCYhGCBmx: curl
          // posting newsletter/unsubscribe with a cookie jar). Our pages
          // always send the page build header, so their CSRF failures stay
          // warnings.
          logger.info(scriptedOutcome, {
            ...csrfDetails,
            ...httpRefusalForLogger(logger, csrfCheck.reason),
          });
        } else if (
          isGoogleUserTriggeredFetcher(csrfCaller?.ip) &&
          csrfDetails.secFetchSite === null &&
          csrfDetails.secFetchMode === null
        ) {
          // Google's user-triggered proxies (translate, previews) replay a
          // page's requests from their own ranges without fetch metadata or
          // our CSRF header (prod voYSF1524lu9O-U8: client-log POST from
          // 66.102.6.41). No user's browser sent it; the 403 is the answer.
          logger.info(OperationalOutcome.CSRF_GOOGLE_PROXY_REJECTED, {
            ...csrfDetails,
            ...httpRefusalForLogger(logger, csrfCheck.reason),
          });
        } else {
          logger.warn("[CSRF] Mutating request rejected", {
            ...csrfDetails,
            ...httpRefusalForLogger(logger, csrfCheck.reason),
            ...(csrfCaller && {
              occurrenceEvidence: {
                ...httpRefusalOccurrenceForLogger(logger, csrfCaller, {
                  stage: "csrf",
                  endpointPath,
                  method: endpoint.method,
                }),
                clientRequestId: readEdgeRequestId(
                  callerRequestId ?? undefined,
                ),
                edgeIngressId: readEdgeRequestId(
                  request.headers.get("x-vibe-edge-request-id") ?? undefined,
                ),
                userAgentProduct:
                  csrfDetails.csrfCallerContext.userAgentProduct,
                foreignRefererHost:
                  csrfDetails.csrfCallerContext.foreignRefererHost,
                foreignRefererProtocol:
                  parsedReferer && !refererFromApp
                    ? parsedReferer.protocol === "https:"
                      ? "https"
                      : parsedReferer.protocol === "http:"
                        ? "http"
                        : "other"
                    : null,
                refererRelation: csrfDetails.refererRelation,
                csrfCookieCount: csrfDetails.csrfCookieCount,
                csrfHeader: csrfDetails.hasCsrfHeader,
                clientCookieReadable:
                  csrfDetails.csrfClientReportedCookieReadable ?? null,
                csrfRetry,
              },
            }),
          });
        }
        const { t: sharedT } = sharedScopedTranslation.scopedT(locale);
        const csrfResponse = respondWithError(
          // `errorTypes.forbidden` is the generic ErrorResponseTypes label and
          // renders param-free, so the CSRF reason gets its own key.
          fail({
            message: sharedT("errors.csrfFailedDetail", {
              reason: csrfCheck.reason ?? sharedT("errors.csrfReasonUnknown"),
            }),
            errorType: ErrorResponseTypes.FORBIDDEN,
          }),
          true,
        );
        // Machine-readable marker: callApi re-reads the cookie and retries
        // once (a parallel response re-stamped the token between its cookie
        // read and the send).
        csrfResponse.headers.set(CSRF_REJECTED_HEADER_NAME, csrfCheck.reason);
        csrfResponse.headers.set(REQUEST_ID_HEADER_NAME, requestId);
        return csrfResponse;
      }
      if (csrfCheck.fetchMetadataFallback) {
        logger.info("[CSRF] Same-origin request accepted by Fetch Metadata", {
          reason: csrfCheck.fetchMetadataFallback,
          endpoint: endpoint.path.join("/"),
          method: endpoint.method,
          csrfRetry,
        });
      } else if (csrfCheck.guestTrackingOriginFallback) {
        logger.info("[CSRF] Guest tracking accepted by public origin", {
          reason: csrfCheck.guestTrackingOriginFallback,
          ...traceContext,
          csrfRetry,
        });
      } else if (csrfRetry && csrfCheck.checked) {
        logger.info("[CSRF] Retried request passed validation", {
          endpoint: endpoint.path.join("/"),
          method: endpoint.method,
        });
      }

      // The proxy truncates bodies above MAX_REQUEST_BODY_BYTES, so parsing
      // would yield `{}` and a misleading "every field missing" validation
      // error. Name the real cause instead. A chunked body has no
      // Content-Length: the parser counts its bytes and lands here too.
      const respondBodyTooLarge = async (
        bodyBytes: number,
        measuredBy: "content-length" | "chunked-read",
      ): Promise<NextResponse<ErrorResponseType>> => {
        traceStage = "body-limit";
        await resolveHttpRefusalIdentity(logger, locale);
        const contentType = request.headers
          .get("content-type")
          ?.split(";", 1)[0]
          ?.trim();
        logger.warn("Request body exceeds proxy limit", {
          ...httpRefusalForLogger(logger, "request-body-limit"),
          endpoint: endpointPath,
          method: endpoint.method,
          contentLength: request.headers.get("content-length"),
          measuredBy,
          limit: MAX_REQUEST_BODY_BYTES,
          excessBodyBytes: bodyBytes - MAX_REQUEST_BODY_BYTES,
          contentType: contentType ?? "(none)",
          reportedPageBuildId: readPageBuildId(
            request.headers.get(PAGE_BUILD_HEADER_NAME),
          ),
          fetchSite: request.headers.get("sec-fetch-site"),
          fetchMode: request.headers.get("sec-fetch-mode"),
        });
        const { t: sharedT } = sharedScopedTranslation.scopedT(locale);
        return respondWithError(
          fail({
            message: sharedT(
              endpointPath === "vibe/agent/ai-stream/stream"
                ? "errors.streamBodyTooLargeDetail"
                : "errors.uploadTooLargeDetail",
              {
                size: bytesToMegabytes(bodyBytes),
                limit: MAX_UPLOAD_MEGABYTES,
              },
            ),
            errorType: ErrorResponseTypes.INVALID_PAYLOAD_ERROR,
          }),
          true,
        );
      };
      const contentLength = request.headers.get("content-length");
      if (
        (endpoint.method !== Methods.GET || readInBody) &&
        isContentLengthTooLarge(contentLength)
      ) {
        return await respondBodyTooLarge(
          Number(contentLength),
          "content-length",
        );
      }

      // Extract raw request data WITHOUT validation
      // genericHandler will handle all validation
      traceStage = "request-body";
      const unsafeKeys = new Set<string>();
      const recordUnsafeKey = (key: string): void => {
        if (unsafeKeys.size < 20) {
          unsafeKeys.add(key);
        }
      };
      const readBody = readInBody
        ? await readBoundedRequestBody(request.body)
        : null;
      if (readBody?.tooLarge) {
        return await respondBodyTooLarge(
          readBody.receivedBytes,
          "chunked-read",
        );
      }
      const requestData =
        endpoint.method === Methods.GET
          ? parseSearchParams(
              readBody
                ? new URLSearchParams(new TextDecoder().decode(readBody.bytes))
                : request.nextUrl.searchParams,
              endpoint.requestSchema,
              recordUnsafeKey,
            )
          : await parseRequestBody(request, logger, recordUnsafeKey, () =>
              resolveHttpRefusalIdentity(logger, locale),
            );
      if (requestData instanceof RequestBodyTooLarge) {
        return await respondBodyTooLarge(
          requestData.receivedBytes,
          "chunked-read",
        );
      }
      if (requestData === MALFORMED_REQUEST_BODY) {
        const { t } = sharedScopedTranslation.scopedT(locale);
        return respondWithError(
          fail({
            message: t("errorTypes.bad_request"),
            errorType: ErrorResponseTypes.BAD_REQUEST,
          }),
          true,
        );
      }
      const requestSchema = endpoint.requestSchema;
      const authorityKeys =
        requestSchema instanceof z.ZodObject &&
        typeof requestData === "object" &&
        requestData !== null &&
        !Array.isArray(requestData)
          ? Object.keys(requestData).filter(
              (key) =>
                isAuthorityKey(key) && !Object.hasOwn(requestSchema.shape, key),
            )
          : [];
      if (unsafeKeys.size > 0 || authorityKeys.length > 0) {
        await resolveHttpRefusalIdentity(logger, locale);
        logSecurityRejection(logger, {
          endpoint: endpointPath,
          reason:
            unsafeKeys.size > 0
              ? "unsafe-request-key"
              : "unexpected-authority-keys",
          keys: [...unsafeKeys, ...authorityKeys],
          ip: httpCallerForLogger(logger)?.ip ?? null,
          inputSource:
            endpoint.method === Methods.GET && !readInBody
              ? "query-string"
              : "request-body",
          unsafeKeyCount: unsafeKeys.size,
          authorityKeyCount: authorityKeys.length,
        });
        const { t } = sharedScopedTranslation.scopedT(locale);
        return respondWithError(
          fail({
            message: t("errorTypes.validation_error"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          }),
          true,
        );
      }

      // The handler's abort signal follows the HTTP client's disconnect
      // until an `outlivesClient` endpoint detaches it (paid upstream work).
      const clientGone = new AbortController();
      let clientDetached = false;
      const onClientGone = (): void => {
        if (!clientDetached) {
          clientGone.abort(request.signal.reason);
        }
      };
      if (request.signal.aborted) {
        onClientGone();
      } else {
        request.signal.addEventListener("abort", onClientGone, { once: true });
      }
      const detachFromClient = (): void => {
        clientDetached = true;
        request.signal.removeEventListener("abort", onClientGone);
      };

      // Call shared generic handler (does auth, permissions, validation, business logic, email, SMS)
      traceStage = "endpoint";
      const result = await genericHandler({
        data: requestData,
        urlPathParams,
        // Explicit own key: the handler authenticates from the request. A
        // missing key would let a polluted Object.prototype.user skip auth.
        user: undefined,
        locale,
        logger,
        platform: Platform.NEXT_API,
        request, // Pass NextRequest for auth context
        toolExecutionContext: {
          requestId,
          httpReceivedAt,
          // Live web request — under fixtures only when a dev/test browser
          // E2E run opts in via FIXTURE_SCOPE_HEADER (ignored in prod).
          fixtureScopeId:
            coreEnv.NODE_ENV === Environment.DEVELOPMENT ||
            coreEnv.NODE_ENV === Environment.TEST
              ? (request.headers.get(FIXTURE_SCOPE_HEADER) ?? undefined)
              : undefined,
          rootFolderId: DefaultFolderId.PRIVATE,
          threadId: undefined,
          // no user context — UTC (dates not user-facing here)
          timezone: "UTC",
          aiMessageId: undefined,
          skillId: undefined,
          headless: undefined,
          subAgentDepth: 0,
          voiceEnabled: false,
          currentToolMessageId: undefined,
          callerToolCallId: undefined,
          pendingToolMessages: undefined,
          duplicateToolCallKeys: undefined,
          executeClaimCount: undefined,
          pendingTimeoutMs: undefined,
          leafMessageId: undefined,
          waitingForRemoteResult: undefined,
          favoriteId: undefined,
          abortSignal: clientGone.signal,
          detachFromClient,
          callerCallbackMode: undefined,
          onEscalatedTaskCancel: undefined,
          escalateToTask: undefined,
          isRevival: undefined,
        },
      });

      if (isFileResponse(result)) {
        responseStatus = 200;
        logger.debug("Returning file response");
        const headers = new Headers({
          "Content-Type": result.contentType,
          ...fileResponseSecurityHeaders(result.contentType),
          ...result.headers,
        });
        const { buffer } = result;
        if (Buffer.isBuffer(buffer)) {
          if (!headers.has("content-length")) {
            headers.set("content-length", String(buffer.byteLength));
          }
          // Use the Buffer's exact byte range. Uint8Array.from calls its
          // iterator and can hold the renderer for seconds on a large file.
          const bytes =
            buffer.buffer instanceof ArrayBuffer
              ? new Uint8Array(
                  buffer.buffer,
                  buffer.byteOffset,
                  buffer.byteLength,
                )
              : new Uint8Array(buffer);
          return new Response(bytes, { status: 200, headers });
        }
        // Media players need Content-Length even when Next pipes a Blob.
        if (buffer instanceof Blob && !headers.has("content-length")) {
          headers.set("content-length", String(buffer.size));
        }
        return new Response(buffer, { status: 200, headers });
      }

      // Handle streaming responses (Next.js-specific)
      if (isStreamingResponse(result)) {
        responseStatus = result.response.status;
        logger.debug("Returning streaming response");
        let streamResponse = result.response;
        if (
          responseStatus >= 500 &&
          !streamResponse.headers.has(REQUEST_ID_HEADER_NAME)
        ) {
          const headers = new Headers(streamResponse.headers);
          headers.set(REQUEST_ID_HEADER_NAME, requestId);
          streamResponse = new Response(streamResponse.body, {
            status: streamResponse.status,
            statusText: streamResponse.statusText,
            headers,
          });
        }
        if (request.method === "HEAD" || request.signal.aborted) {
          // Next does not pipe a HEAD body or a response whose socket already
          // closed. Cancel the unused body instead of tracking a stream that
          // will never be consumed.
          void streamResponse.body?.cancel().catch((error) => {
            logger.error("Could not cancel an undeliverable HTTP response", {
              ...httpRequest,
              error: parseError(error),
            });
          });
          return new Response(null, {
            status: streamResponse.status,
            statusText: streamResponse.statusText,
            headers: streamResponse.headers,
          });
        }
        return trackStreamingResponse(streamResponse, httpRequest);
      }

      // Handle content responses - return content blocks as JSON
      if (isContentResponse(result)) {
        responseStatus = 200;
        logger.debug("Returning content response");
        // Keep the marker on the wire: EndpointRenderer only renders content
        // blocks (images!) when it sees `isContentResponse` in the data.
        return NextResponse.json({
          success: true,
          data: { isContentResponse: true, content: result.content },
        });
      }

      // Handle errors - wrap in NextResponse
      if (!result.success) {
        if (result.errorType.errorCode < 500) {
          await resolveHttpRefusalIdentity(logger, locale);
        }
        expectedRefusal = result.expected === true;
        if (endpoint.http?.text && result.errorType.errorCode === 404) {
          responseStatus = 404;
          return new Response(result.message, { status: 404 });
        }
        return respondWithError(result);
      }

      if (endpoint.http?.text) {
        const textResult = z
          .object({ body: z.string() })
          .safeParse(result.data);
        if (!textResult.success) {
          const { t } = sharedScopedTranslation.scopedT(locale);
          return respondWithError(
            fail({
              message: t("errors.internalDetail", {
                error: "Missing HTTP response body",
              }),
              errorType: ErrorResponseTypes.INTERNAL_ERROR,
            }),
          );
        }
        responseStatus = 200;
        return new Response(textResult.data.body, {
          headers: {
            "Content-Type": endpoint.http.text.contentType,
            "Cache-Control": endpoint.http.text.cacheControl,
          },
        });
      }

      // Wrap validated success result in NextResponse
      responseStatus = 200;
      if (endpointPath === "vibe/agent/ai-stream/cancel") {
        handlerCancelled = z
          .object({ cancelled: z.boolean() })
          .safeParse(result.data).data?.cancelled;
      }
      return wrapSuccessResponse(result.data, 200, {
        ...result.headers,
        [TAKES_READ_IN_BODY_HEADER]: "1",
        ...(serverBuild === null
          ? {}
          : { [SERVER_BUILD_HEADER_NAME]: serverBuild }),
      });
    } catch (error) {
      // Handle ErrorResponseError - return the contained proper error response
      if (error instanceof ErrorResponseError) {
        if (error.errorResponse.errorType.errorCode < 500) {
          await resolveHttpRefusalIdentity(logger, locale);
        }
        expectedRefusal = error.errorResponse.expected === true;
        logger.debug("ErrorResponseError caught", {
          errorType: error.errorResponse.errorType,
        });
        const response = respondWithError(error.errorResponse);
        for (const [name, value] of Object.entries(error.headers ?? {})) {
          response.headers.set(name, value);
        }
        return response;
      }

      // Handle unexpected errors
      const failure = parseError(error);
      logger.error("Unexpected error in Next.js handler", failure);
      const { t: sharedT } = sharedScopedTranslation.scopedT(locale);
      // The generic internal error label renders without parameters.
      return respondWithError({
        ...fail({
          message: sharedT("errors.internalDetail", {
            error: failure.message,
          }),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        }),
        ...databaseUnavailableEvidence(failure),
      });
    } finally {
      if (traceAbort) {
        request.signal.removeEventListener("abort", traceAbort);
      }
      endInFlight();
      if (
        guardIp &&
        !expectedRefusal &&
        (responseStatus === 400 ||
          responseStatus === 401 ||
          responseStatus === 403 ||
          responseStatus === 404)
      ) {
        const caller = httpCallerForLogger(logger);
        if (caller) {
          void recordHttpRefusal(guardIp, endpointPath, caller, logger);
        }
      }
      if (traceStartedAt !== null) {
        logger.info("API transport left handler", {
          ...traceContext,
          handlerStage: traceStage,
          responseStatus,
          clientDisconnected: request.signal.aborted,
          elapsedMs: Date.now() - traceStartedAt,
        });
      }
      if (tracksHandlerReceipt && request.headers.has(PAGE_BUILD_HEADER_NAME)) {
        void recordRequestReceipt(
          requestId,
          {
            outcome: "api-handler-returned",
            handlerStage: traceStage,
            handlerClientDisconnected: request.signal.aborted,
            ...(responseStatus === 200 &&
              handlerCancelled !== undefined && { handlerCancelled }),
            responseStatus,
            receivedBytes: null,
            contentLength: null,
            elapsedMs: Math.round(performance.now() - httpReceivedAt),
            at: Date.now(),
          },
          undefined,
          "handler",
        );
      }
    }
  };
}
