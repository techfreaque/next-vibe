/**
 * Lead ID Middleware
 *
 * This middleware ensures that every visitor has a leadId cookie set.
 */

import { and, DrizzleQueryError, eq, gt, isNull, ne, or } from "drizzle-orm";
import type { NextRequest, NextResponse } from "next-vibe/ui/lib/request";
import { NextResponse as NextResponseClass } from "next-vibe/ui/lib/request";

import { recordCrawlerLeadSignal } from "@/credits/anti-farming/crawler";
import {
  AUTH_TOKEN_COOKIE_NAME,
  LEAD_ID_COOKIE_NAME,
  REQUEST_ID_HEADER_NAME,
  VISITOR_PASS_COOKIE_NAME,
} from "@/env/constants";
import {
  clientIpFromHeaders,
  geoCountryForIp,
  geoRefreshDiagnostics,
} from "@/leads/geo/lookup";
import {
  hasUnsolicitedHighEntropyClientHints,
  matchesChrome131CrawlerHeaders,
  matchesMacChromeModelCrawlerHeaders,
} from "@/leads/growth/chrome-131-crawler";
import { recordVerifiedCrawlerVisit } from "@/leads/growth/crawler-visits";

import type { CountryLanguage } from "../../../core/i18n/core/config";
import { getLanguageAndCountryFromLocale } from "../../../core/i18n/core/language-utils";
import { scopedTranslation as sharedTranslation } from "../../../core/i18n/shared";
import { ErrorResponseTypes, fail } from "../../../core/route/response.schema";
import { parseError } from "../../../core/utils/parse-error";
import { db } from "../../../database";
import { pool } from "../../../database/client";
import { databaseFailureDiagnostics } from "../../../database/error-diagnostics";
import { describePgPoolCheckouts } from "../../../database/pool";
import { OperationalOutcome } from "../../../logger/operational-outcomes";
import {
  sanitizeRoutePath,
  userAgentFamily,
} from "../../../logger/request-diagnostics";
import { createEndpointLogger } from "../../../logger/server";
import type { EndpointLogger } from "../../../logger/types";
import { withLogContext } from "../../../logger/with-log-context";
import { frameExchangeTokens } from "../../../platforms/vibe-frame/db";
import {
  canRenderWithoutLead,
  markDegradedPublicDocument,
  markVerifiedCrawlerDocument,
} from "../../../platforms/web/middleware/public-document";
import {
  isPageRequest,
  isToolsDocument,
  pageRetryHtml,
  toolsDocumentHeaders,
  toolsDocumentHtml,
} from "../../../platforms/web/middleware/tools-document";
import { shouldSkipPath } from "../../../platforms/web/middleware/utils";
import { rendererStallsBetween } from "../../../platforms/web/renderer-stalls";
import {
  EDGE_LAST_LANE_HEADER,
  GUEST_LEAD_DB_BUDGET_MS,
  LEAD_CONGESTION_DELAY_MS,
  LEAD_DATABASE_PHASE_HEADER,
  leadFailureTimingHeader,
  readEdgeRequestId,
} from "../../../realtime/core/proxy-timing";
import { parseAcceptLanguage } from "../../lead/accept-language";
import {
  getLeadDriverFailure,
  guestLeadCheckoutDelayMs,
  GuestLeadDatabaseDeadlineError,
} from "../../lead/database-deadline";
import { leads } from "../../lead/db";
import {
  createAnonymousLead,
  validateLeadIdExists,
} from "../../lead/middleware-ops";
import { setVisitorCookies } from "../../lead/visitor-cookies";
import { FIRST_PASS_VERSION, signVisitorPass } from "../../lead/visitor-pass";
import {
  describeDeclaredCrawlerRequest,
  verifyCrawler,
} from "./verified-crawler";

export const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

enum LeadIdCheckResult {
  VALID = "valid",
  INVALID = "invalid",
  MISSING = "missing",
  SKIP = "skip",
}

/**
 * Get the current leadId from the request cookie
 * @param request The incoming request
 * @returns The leadId value or undefined if not present
 */
export function getLeadIdFromRequest(request: NextRequest): string | undefined {
  return request.cookies.get(LEAD_ID_COOKIE_NAME)?.value;
}

/**
 * Check if leadId needs to be created
 * @param request The incoming request
 * @returns Result of leadId validation
 */
export async function checkLeadId(
  request: NextRequest,
  deadlineMs?: number,
): Promise<LeadIdCheckResult> {
  const path = request.nextUrl.pathname;

  // Skip for static files
  if (shouldSkipPath(path)) {
    return LeadIdCheckResult.SKIP;
  }

  // Check if leadId cookie exists.
  // Frame routes handle auth via exchange token (?et=) redeemed before this check.
  const existingLeadId = request.cookies.get(LEAD_ID_COOKIE_NAME)?.value;

  if (!existingLeadId) {
    return LeadIdCheckResult.MISSING;
  }

  // Check if format is valid UUID
  if (!UUID_REGEX.test(existingLeadId)) {
    return LeadIdCheckResult.INVALID;
  }

  // Check if leadId exists in database. Only a confirmed miss is INVALID: a
  // failed lookup (DB slow/blip) used to count as missing, so API calls got
  // 401 invalid_identity and page loads minted a NEW lead over the cookie —
  // the visitor silently lost their guest credits, packs and chats.
  const exists = await validateLeadIdExists(existingLeadId, deadlineMs);
  if (exists === false) {
    return LeadIdCheckResult.INVALID;
  }

  return LeadIdCheckResult.VALID;
}

export { LeadIdCheckResult };

// ─── Exchange Token Redemption ────────────────────────────────────────────────

interface ExchangeTokenPayload {
  /** Null when the host page didn't provide a leadId - middleware creates a new lead */
  leadId: string | null;
  authToken: string | null;
}

/**
 * Redeem a short-lived exchange token minted by the config API.
 * Marks it as used (single-use) and returns lead_id + optional auth token.
 * Returns null if token is missing, expired, or already used.
 *
 * Atomicity: the UPDATE ... WHERE usedAt IS NULL ... RETURNING pattern is a
 * single round-trip. Only the connection that successfully updates the row
 * (rowCount > 0) gets the payload - concurrent redemptions are safely rejected.
 */
export async function redeemExchangeToken(
  token: string,
): Promise<ExchangeTokenPayload | null> {
  try {
    const now = new Date();

    // Atomic single-query redemption: mark used only if currently unused and not expired.
    // RETURNING gives us the row data without a separate SELECT.
    const updated = await db
      .update(frameExchangeTokens)
      .set({ usedAt: now })
      .where(
        and(
          eq(frameExchangeTokens.token, token),
          isNull(frameExchangeTokens.usedAt),
          // gt(expiresAt, now) - filter expired tokens atomically
          gt(frameExchangeTokens.expiresAt, now),
        ),
      )
      .returning({
        leadId: frameExchangeTokens.leadId,
        authToken: frameExchangeTokens.authToken,
      });

    const row = updated[0];
    if (!row) {
      // Token missing, already used, or expired - all treated the same
      return null;
    }

    return { leadId: row.leadId, authToken: row.authToken };
  } catch {
    return null;
  }
}

/** Bound ancillary work that can wait for a cold geo cache or telemetry.
 * Provisioning uses a cancellable transaction with the same absolute deadline. */
async function withinGuestBudget<T>(
  startWork: () => Promise<T>,
  deadlineMs: number,
): Promise<T> {
  const remainingMs = deadlineMs - performance.now();
  if (remainingMs <= 0) {
    return Promise.reject(new Error("Guest lead database deadline exceeded"));
  }
  const timeout = Promise.withResolvers<never>();
  const timer = setTimeout(
    () => timeout.reject(new Error("Guest lead database deadline exceeded")),
    remainingMs,
  );
  try {
    return await Promise.race([startWork(), timeout.promise]);
  } finally {
    clearTimeout(timer);
  }
}

function leadlessPublicDocument(): NextResponse {
  const response = NextResponseClass.next();
  response.headers.set("Cache-Control", "private, no-store");
  markDegradedPublicDocument(response);
  return response;
}

/**
 * Continue the request and give this browser the lead. `pass` only for a lead
 * that is proven to be this browser's.
 */
export function leadCookieResponse(
  request: NextRequest,
  leadId: string,
  pass?: string | null,
): NextResponse {
  const response = NextResponseClass.next();
  setVisitorCookies(response.cookies, leadId, {
    pass,
    held: request.cookies.get(VISITOR_PASS_COOKIE_NAME)?.value,
  });
  return response;
}

type LeadCreationStage = "crawler-policy" | "geo" | "provision";
type LeadCreationBudget = {
  entryRemainingMs: number;
  geoRemainingMs?: number;
  provisionRemainingMs?: number;
};
const GUEST_GEO_BUDGET_MS = 150;

/**
 * The edge marks a request it can no longer move to another origin: the peer
 * edge already chose this one (relay), or the other origin refused it. A
 * fail-fast 503 then is the user's final answer, not a cue to retry
 * elsewhere (prod 2026-12-18 04:00, r1218b: 57 user-facing 503s from guest
 * lookups during renderer stalls while the peer was draining). Caddy strips
 * the header from public requests (ha/edge-lb/routing/ingress.caddy).
 */
export function isEdgeLastLane(request: NextRequest): boolean {
  return request.headers.get(EDGE_LAST_LANE_HEADER) === "1";
}

/**
 * A lookup of a well-formed lead cookie missed its budget on the edge's last
 * lane. Only a confirmed miss invalidates a cookie (checkLeadId), so the
 * request continues with it: slower, never refused. The failure is logged
 * exactly like a refused lookup, marked as served.
 */
export function logLeadLookupServedOnLastLane(
  request: NextRequest,
  logger: EndpointLogger,
  error: Error,
  deadlineMs: number,
): void {
  logLeadFailure(request, logger, error, deadlineMs, "lookup", {
    status: 200,
    renderWithoutLead: false,
    servedOnLastLane: true,
  });
}

function leadFailureRequestId(request: NextRequest): string | undefined {
  const incomingRequestId = request.headers.get(REQUEST_ID_HEADER_NAME);
  return incomingRequestId && /^[A-Za-z0-9_-]{8,64}$/.test(incomingRequestId)
    ? incomingRequestId
    : undefined;
}

function logLeadFailure(
  request: NextRequest,
  logger: EndpointLogger,
  error: Error,
  deadlineMs: number,
  operation: "create" | "lookup",
  outcome: {
    status: number;
    renderWithoutLead: boolean;
    servedOnLastLane?: true;
  },
  creationStage?: LeadCreationStage,
  creationBudget?: LeadCreationBudget,
): ReturnType<typeof rendererStallsBetween> {
  const details = databaseFailureDiagnostics(error);
  const requestId = leadFailureRequestId(request);
  const databaseDeadline =
    error instanceof GuestLeadDatabaseDeadlineError ? error : undefined;
  const databaseAttempt = getLeadDriverFailure(error);
  const budgetOverrunMs = Math.round(performance.now() - deadlineMs);
  const elapsedMs = budgetOverrunMs + GUEST_LEAD_DB_BUDGET_MS;
  const overlappingStalls = rendererStallsBetween(Date.now() - elapsedMs);
  const attemptEvidence =
    databaseDeadline?.evidence ?? databaseAttempt?.evidence;
  const lastCheckoutConnectionFailure =
    attemptEvidence?.checkoutAtFailure?.lastConnectFailure;
  const phase = databaseDeadline?.phase ?? databaseAttempt?.phase;
  logger.error(
    operation === "create"
      ? "Anonymous lead creation failed in middleware"
      : outcome.servedOnLastLane
        ? "Anonymous lead lookup failed in middleware, request served with the lead it already had"
        : "Anonymous lead lookup failed in middleware",
    {
      ...details,
      stage:
        error instanceof DrizzleQueryError
          ? /^insert\b/i.test(error.query)
            ? "insert"
            : /^select\b/i.test(error.query)
              ? "lookup"
              : "other-query"
          : (creationStage ?? operation),
      ...(creationStage && { creationStage, creationBudget }),
      requestId,
      requestAborted: request.signal.aborted,
      occurrenceEvidence: {
        requestId: requestId ?? null,
        operation,
        status: outcome.status,
        renderWithoutLead: outcome.renderWithoutLead,
        servedOnLastLane: outcome.servedOnLastLane === true,
        creationStage: creationStage ?? null,
        phase: phase ?? null,
        phaseElapsedMs:
          databaseDeadline?.phaseElapsedMs ??
          databaseAttempt?.phaseElapsedMs ??
          null,
        databaseCode: details.databaseCode ?? null,
        driverFailure: details.driverFailure ?? null,
        budgetOverrunMs: Math.max(0, budgetOverrunMs),
        poolWaiting: attemptEvidence?.poolAtFailure.waiting ?? null,
        leadWaiting: attemptEvidence?.poolAtFailure.leadWaiting ?? null,
        oldestDriverCheckoutMs:
          attemptEvidence?.checkoutAtFailure?.oldestDriverCheckoutMs ?? null,
        idleLeadConnections: attemptEvidence?.poolAtFailure.idle ?? null,
        pendingDriverCheckouts:
          attemptEvidence?.checkoutAtFailure?.pending ?? null,
        lastCheckoutConnectionFailure:
          lastCheckoutConnectionFailure?.driverFailure ?? null,
        lastCheckoutConnectionCode:
          lastCheckoutConnectionFailure?.databaseCode ?? null,
        lastCheckoutConnectionFailureAgeMs:
          lastCheckoutConnectionFailure?.ageMs ?? null,
        stallGraceMs: attemptEvidence?.stallGraceMs ?? null,
        maxRendererStallMs: overlappingStalls.reduce(
          (max, stall) => Math.max(max, stall.stallMs),
          0,
        ),
      },
      elapsedMs,
      budgetOverrunMs: Math.max(0, budgetOverrunMs),
      databaseDeadlinePhase: databaseDeadline?.phase,
      databaseDeadlinePhaseElapsedMs: databaseDeadline?.phaseElapsedMs,
      databaseDeadlinePhaseStartBudgetMs: databaseDeadline?.phaseStartBudgetMs,
      refusalDetail: databaseDeadline?.evidence,
      databaseAttempt,
      poolTotal: databaseDeadline?.poolTotal,
      poolIdle: databaseDeadline?.poolIdle,
      poolWaiting: databaseDeadline?.poolWaiting,
      leadCheckoutWaiting: databaseDeadline?.leadCheckoutWaiting,
      oldestPoolCheckouts: databaseDeadline?.oldestPoolCheckouts,
      // Guest lookups have their own pool: show what holds the request pool.
      oldestAppPoolCheckouts:
        databaseDeadline && pool ? describePgPoolCheckouts(pool) : undefined,
      // A frozen renderer starves the deadline timer and cannot send the
      // next query, so Postgres ends the open transaction and the row reads
      // as a connection error (prod 3f5a76b1 12-11 16:14: deadline 9.7 s
      // late, idle-in-transaction kill, renderer stalled while the first AI
      // stream POST after go-live ran). Stalls overlapping this request:
      rendererStalls:
        overlappingStalls
          .map(
            (stall) =>
              `${String(stall.stallMs)}ms at ${new Date(stall.startedAt).toISOString()} in-flight: ${stall.inFlight}`,
          )
          .join(" | ") || undefined,
      rendererStallSamples: overlappingStalls.length
        ? overlappingStalls.map(({ startedAt, endedAt, stallMs, cpu }) => ({
            startedAt,
            endedAt,
            stallMs,
            ...(cpu && { cpu: { ...cpu } }),
          }))
        : undefined,
      method: request.method,
      path: sanitizeRoutePath(request.nextUrl.pathname),
      status: outcome.status,
      renderWithoutLead: outcome.renderWithoutLead,
      servedOnLastLane: outcome.servedOnLastLane,
      lookupHadExistingLeadCookie: request.cookies.has(LEAD_ID_COOKIE_NAME),
      fetchMode: request.headers.get("sec-fetch-mode"),
      flight: request.headers.get("rsc") === "1",
    },
  );
  return overlappingStalls;
}

export function leadFailureResponse(
  request: NextRequest,
  logger: EndpointLogger,
  error: Error,
  deadlineMs: number,
  locale: CountryLanguage,
  operation: "create" | "lookup",
  creationStage?: LeadCreationStage,
  creationBudget?: LeadCreationBudget,
): NextResponse {
  const details = databaseFailureDiagnostics(error);
  const renderPublic = !!details.driverFailure && canRenderWithoutLead(request);
  const status = renderPublic ? 200 : details.driverFailure ? 503 : 500;
  const requestId = leadFailureRequestId(request);
  const databaseDeadline =
    error instanceof GuestLeadDatabaseDeadlineError ? error : undefined;
  const databaseAttempt = getLeadDriverFailure(error);
  const overlappingStalls = logLeadFailure(
    request,
    logger,
    error,
    deadlineMs,
    operation,
    { status, renderWithoutLead: renderPublic },
    creationStage,
    creationBudget,
  );
  if (renderPublic) {
    return leadlessPublicDocument();
  }
  const longestStallMs = Math.max(
    0,
    ...overlappingStalls.map((stall) => stall.stallMs),
  );
  const leadDatabasePhase =
    databaseDeadline?.phase ?? databaseAttempt?.phase ?? "driver";
  const failurePhase = creationStage ?? operation;
  const responseInit = {
    status,
    headers: {
      "Cache-Control": "no-store",
      "Server-Timing": leadFailureTimingHeader(creationStage ?? "lookup"),
      ...(details.driverFailure && {
        [LEAD_DATABASE_PHASE_HEADER]:
          longestStallMs > 0
            ? `${leadDatabasePhase};${Math.round(longestStallMs)}`
            : leadDatabasePhase,
      }),
      ...(requestId ? { [REQUEST_ID_HEADER_NAME]: requestId } : {}),
      ...(status === 503
        ? {
            "Retry-After": "5",
            "X-HA-Lead-Failure": `${failurePhase}:${leadDatabasePhase}`,
          }
        : {}),
    },
  };
  if (request.nextUrl.pathname.startsWith("/api/")) {
    const { t } = sharedTranslation.scopedT(locale);
    return NextResponseClass.json(
      fail({
        message: t("errorTypes.database_error"),
        errorType: { ...ErrorResponseTypes.DATABASE_ERROR, errorCode: status },
      }),
      responseInit,
    );
  }
  const isTools = isToolsDocument(request, request.nextUrl.pathname);
  if (isTools || (status === 503 && isPageRequest(request))) {
    const html = isTools ? toolsDocumentHtml(locale) : pageRetryHtml(locale);
    return new NextResponseClass(request.method === "HEAD" ? null : html, {
      ...responseInit,
      headers: { ...responseInit.headers, ...toolsDocumentHeaders },
    });
  }
  return new NextResponseClass(
    status === 503 ? "Service Unavailable" : "Internal Server Error",
    responseInit,
  );
}

/**
 * Create a new leadId and set the cookie
 * @param request The incoming request
 * @param locale The locale for the request
 * @returns Response with leadId cookie set and redirect to ensure cookie is used
 */
export async function createLeadId(
  request: NextRequest,
  locale: CountryLanguage,
  deadlineMs = performance.now() + GUEST_LEAD_DB_BUDGET_MS,
): Promise<NextResponse> {
  const creationBudget: LeadCreationBudget = {
    entryRemainingMs: Math.round(deadlineMs - performance.now()),
  };
  if (
    matchesChrome131CrawlerHeaders(request.headers) &&
    !request.nextUrl.search &&
    canRenderWithoutLead(request)
  ) {
    return leadlessPublicDocument();
  }

  const requestId = readEdgeRequestId(
    request.headers.get(REQUEST_ID_HEADER_NAME) ?? undefined,
  );
  const logger = createEndpointLogger(false, locale);

  // Anonymous catalog documents already support leadless SSR. Serve the
  // direct model-crawl shape without spending a transaction on each page.
  // Browser user activation or client hints keep the normal path.
  if (
    !request.nextUrl.search &&
    /^\/[a-z]{2}-[A-Z]+\/models\/[\w.-]+\/?$/.test(request.nextUrl.pathname) &&
    canRenderWithoutLead(request) &&
    matchesMacChromeModelCrawlerHeaders(request.headers)
  ) {
    logger.info(OperationalOutcome.PUBLIC_MODEL_CRAWL_WITHOUT_LEAD, {
      requestId,
      method: request.method,
    });
    return leadlessPublicDocument();
  }

  // Client hints this site never requests come only from automation (prod
  // 2026-12-19 02:01: a scraper burst's guest-lead inserts held the 4-slot
  // lead pool on the stolen primary while returning visitors' lead lookups
  // timed out). The page still renders; a real visitor's first API call
  // provisions the lead.
  if (
    canRenderWithoutLead(request) &&
    hasUnsolicitedHighEntropyClientHints(request.headers)
  ) {
    logger.info(
      OperationalOutcome.PUBLIC_DOCUMENT_WITHOUT_LEAD_UNSOLICITED_HINTS,
      {
        requestId,
        method: request.method,
        path: sanitizeRoutePath(request.nextUrl.pathname),
      },
    );
    return leadlessPublicDocument();
  }

  const anonymousRead =
    (request.method === "GET" || request.method === "HEAD") &&
    !request.cookies.get(AUTH_TOKEN_COOKIE_NAME)?.value &&
    !request.headers.has("authorization");

  const ipAddress = clientIpFromHeaders(request.headers);
  const userAgent = request.headers.get("user-agent");
  const declaredCrawler = describeDeclaredCrawlerRequest(request);
  // Headless Chromium can run the interactive public chat. Its first
  // document needs the same guest identity as a headed browser, before
  // the consent status and protected chat requests run during hydration.
  const isPublicChatBrowserNavigation =
    declaredCrawler?.crawler === "headlesschrome" &&
    request.method === "GET" &&
    request.headers.get("sec-fetch-mode") === "navigate" &&
    request.headers.get("sec-fetch-dest") === "document" &&
    /^\/[a-z]{2}-[A-Z]+\/threads\/public(?:\/|$)/.test(
      request.nextUrl.pathname,
    );

  // Crawlers get full SSR HTML without a lead or a cookie. A self-declared
  // crawler UA is enough for any anonymous document read with no carried
  // identity (it only withholds a guest lead); otherwise the UA must also be
  // network-verified.
  if (
    anonymousRead &&
    !/^\/api(?:\/|$)/.test(request.nextUrl.pathname) &&
    !request.headers.has("next-action")
  ) {
    // curl, wget and scripts are no visitors: our own uptime probes made a
    // lead per request (nextvibe.dev 2027-01-02: 770 from two servers in 2 h).
    if (userAgentFamily(userAgent).startsWith("script")) {
      return leadlessPublicDocument();
    }

    const remainingMs = Math.max(0, deadlineMs - performance.now());
    const botFamily =
      declaredCrawler?.scope === "anonymous-document" &&
      !isPublicChatBrowserNavigation
        ? declaredCrawler.botFamily
        : (
            await verifyCrawler(userAgent, ipAddress, {
              timeoutMs: Math.min(150, remainingMs),
            })
          )?.botFamily;
    if (botFamily) {
      const isDocumentGet =
        request.method === "GET" &&
        request.headers.get("rsc") === null &&
        request.headers.get("next-router-prefetch") === null &&
        !request.headers.get("purpose")?.includes("prefetch") &&
        !request.headers.get("sec-purpose")?.includes("prefetch");
      if (isDocumentGet) {
        recordVerifiedCrawlerVisit(
          botFamily,
          logger,
          new Date(),
          request.nextUrl.pathname,
        );
      }
      const response = NextResponseClass.next();
      markVerifiedCrawlerDocument(response);
      return response;
    }
  }

  // A congested guest-lead pool would queue this insert behind the burst
  // and fail it after the full budget anyway (prod 2026-12-08: 1,278 lead
  // failures from scraper bursts of new anonymous visitors). Public pages
  // render without a lead at once; the visitor's first API call provisions
  // it once the pool has drained.
  if (
    canRenderWithoutLead(request) &&
    guestLeadCheckoutDelayMs() >= LEAD_CONGESTION_DELAY_MS
  ) {
    logger.info(OperationalOutcome.PUBLIC_DOCUMENT_WITHOUT_LEAD_CONGESTED, {
      requestId,
      method: request.method,
      path: sanitizeRoutePath(request.nextUrl.pathname),
    });
    return leadlessPublicDocument();
  }

  const browserSession = !request.nextUrl.pathname.startsWith("/api/");
  let leadId: string;
  let stage: LeadCreationStage = "crawler-policy";
  try {
    if (anonymousRead) {
      void recordCrawlerLeadSignal(userAgent, logger);
    }

    stage = "geo";
    creationBudget.geoRemainingMs = Math.round(deadlineMs - performance.now());
    // A cold geo cache is optional profile data. Reserve the lead budget for
    // identity provisioning, even when the geo table is slow to load.
    const optionalGeoDeadlineMs = performance.now() + GUEST_GEO_BUDGET_MS;
    const geoCountry = await withinGuestBudget(
      () => geoCountryForIp(ipAddress, logger, { allowStale: true }),
      Math.min(deadlineMs, optionalGeoDeadlineMs),
    ).catch((error: Error) => {
      if (
        deadlineMs <= optionalGeoDeadlineMs ||
        performance.now() >= deadlineMs
      ) {
        return Promise.reject(error);
      }
      logger.warn("Guest geo lookup did not finish before lead provisioning", {
        ...databaseFailureDiagnostics(parseError(error)),
        ...geoRefreshDiagnostics(),
        requestId: readEdgeRequestId(
          request.headers.get(REQUEST_ID_HEADER_NAME) ?? undefined,
        ),
        method: request.method,
        path: sanitizeRoutePath(request.nextUrl.pathname),
        requestAborted: request.signal.aborted,
        budgetMs: GUEST_GEO_BUDGET_MS,
        remainingLeadBudgetMs: Math.round(deadlineMs - performance.now()),
      });
      return null;
    });
    const acceptLang = parseAcceptLanguage(
      request.headers.get("accept-language"),
    );
    const clientInfo = {
      browserSession,
      userAgent: userAgent || undefined,
      ipAddress,
      acceptLanguage: acceptLang.primary,
      acceptLanguages: acceptLang.top,
      geoCountry,
    };
    // The insert itself uses a bounded transaction, so a timed-out checkout
    // cannot later create an identity after we have returned the document.
    stage = "provision";
    creationBudget.provisionRemainingMs = Math.round(
      deadlineMs - performance.now(),
    );
    const provisionLogger = requestId
      ? withLogContext(logger, { requestId })
      : logger;
    leadId = await createAnonymousLead(
      clientInfo,
      locale,
      provisionLogger,
      deadlineMs,
    );
    if (declaredCrawler) {
      provisionLogger.info("Declared crawler reached guest lead provisioning", {
        crawler: declaredCrawler.crawler,
        crawlerScope: declaredCrawler.scope,
        method: request.method,
        path: sanitizeRoutePath(request.nextUrl.pathname),
        navigation: request.headers.get("sec-fetch-mode") === "navigate",
        flight: request.headers.get("rsc") === "1",
        browserSession: clientInfo.browserSession,
      });
    }
  } catch (error) {
    return leadFailureResponse(
      request,
      logger,
      error instanceof Error ? error : parseError(error),
      deadlineMs,
      locale,
      "create",
      stage,
      creationBudget,
    );
  }

  if (!leadId) {
    return leadFailureResponse(
      request,
      logger,
      new Error("Guest provisioning returned no identity"),
      deadlineMs,
      locale,
      "create",
      stage,
      creationBudget,
    );
  }
  // A browser document always gets a record of its own. Other callers can get
  // one that a similar caller already uses, which proves nothing.
  const response = leadCookieResponse(
    request,
    leadId,
    browserSession
      ? signVisitorPass({ leadId, version: FIRST_PASS_VERSION })
      : null,
  );

  logger.debug("Lead ID cookie set in middleware", { leadId });

  return response;
}

/**
 * Update a lead's language and country from a locale string
 * Used by middleware to keep lead locale in sync when user changes language
 * @param leadId - The lead ID to update
 * @param locale - The new locale (e.g., "en-GLOBAL", "de-DE")
 */
export async function updateLeadLocale(
  leadId: string,
  locale: CountryLanguage,
): Promise<void> {
  const { language, country } = getLanguageAndCountryFromLocale(locale);
  await db
    .update(leads)
    .set({ language, country, updatedAt: new Date() })
    .where(
      and(
        eq(leads.id, leadId),
        or(ne(leads.language, language), ne(leads.country, country)),
      ),
    );
}
