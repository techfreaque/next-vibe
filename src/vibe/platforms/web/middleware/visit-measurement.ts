import { type NextRequest, NextResponse } from "next-vibe/ui/lib/request";

import { AUTH_TOKEN_COOKIE_NAME } from "@/env/constants";
import {
  extractTouch,
  internalPagePath,
  isAcquisitionVisit,
  isLikelyBot,
  isSignupPagePath,
  type Touch,
} from "@/leads/growth/attribution";

import { coreEnv } from "../../../core/env";
import type { CountryLanguage } from "../../../core/i18n/core/config";
import { matchesAppOrigin } from "../../../core/route/csrf";
import { parseError } from "../../../core/utils/parse-error";
import {
  getLeadIdFromRequest,
  LeadIdCheckResult,
} from "../../../identity/middleware/lead-id/index";
import { createEndpointLogger } from "../../../logger/server";
import { isPublicDocumentPath } from "./public-document";

function isVisitMeasurementPage(path: string): boolean {
  return /^\/[a-z]{2}-[A-Z]+\/story\/privacy-policy\/?$/.test(path);
}

/**
 * Public pages a signed-out visitor can arrive on. The guest chat entry
 * (/threads/incognito/new), help, docs and the skill and model catalogs are
 * entry points too: an arrival there without a recorded visit left the later
 * signup as an unexplained direct journey.
 */
const GUEST_LANDING_SECTION =
  /^\/[a-z]{2}-[A-Z]+\/(?:story|models|skills?|threads|chat|help|docs|install|pricing|track)(?:\/|$)/;

export function isGuestLandingPath(path: string): boolean {
  return (
    isPublicDocumentPath(path) ||
    isSignupPagePath(path) ||
    GUEST_LANDING_SECTION.test(path)
  );
}

const UUID_SEGMENT =
  /(?<=\/)[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}(?=\/|$)/gi;

/**
 * A browser document load of a public page: no API call, prefetch, RSC
 * fetch, HEAD, crawler or signed-in request is ever a landing.
 */
function isMeasurableDocument(request: NextRequest, pathname: string): boolean {
  const destination = request.headers.get("sec-fetch-dest");
  return !(
    request.method !== "GET" ||
    request.cookies.has(AUTH_TOKEN_COOKIE_NAME) ||
    request.headers.has("authorization") ||
    isVisitMeasurementPage(pathname) ||
    !isGuestLandingPath(pathname) ||
    (destination !== null && destination !== "document") ||
    !request.headers.get("accept")?.includes("text/html") ||
    request.headers.has("rsc") ||
    request.headers.has("next-router-prefetch") ||
    request.headers.get("purpose")?.includes("prefetch") ||
    request.headers.get("sec-purpose")?.includes("prefetch") ||
    isLikelyBot(request.headers.get("user-agent"))
  );
}

function ownHosts(): string[] {
  return [new URL(coreEnv.NEXT_PUBLIC_APP_URL).hostname];
}

/** Thread and other record ids name a visitor's own data, not a page. */
function pagePath(path: string | null): string | null {
  return path?.replaceAll(UUID_SEGMENT, ":id") ?? null;
}

export function landingTouch(
  request: NextRequest,
  publicOrigin: string,
  attributionUrl?: URL,
): Touch | null {
  const { pathname, search } = request.nextUrl;
  if (!isMeasurableDocument(request, attributionUrl?.pathname ?? pathname)) {
    return null;
  }
  const url = attributionUrl ?? URL.parse(`${pathname}${search}`, publicOrigin);
  if (!url || url.origin !== publicOrigin) {
    return null;
  }
  const hosts = ownHosts();
  const referer = request.headers.get("referer");
  const touch = extractTouch(url, referer, hosts, {
    includeReferrerUrl: false,
  });
  if (
    !isAcquisitionVisit(
      url,
      referer,
      hosts,
      touch,
      request.headers.get("sec-fetch-site"),
    )
  ) {
    return null;
  }

  const landingPath = pagePath(touch.landingPath);
  // Existing outreach mail uses utm_content for recipient slugs. Keep
  // the campaign attribution without retaining those per-recipient labels.
  return touch.source === "outreach" && touch.medium === "email"
    ? { ...touch, landingPath, content: null }
    : { ...touch, landingPath };
}

/**
 * The first page of a lead whose arrival was never measured: an internal
 * browser navigation (the lead was minted by a leadless public page, a
 * prefetch or an API call, or the first document did not qualify). It is
 * only ever written as a missing first touch, never as a visit of a known
 * journey. The page the navigation came from (same-site Referer, a public
 * page) is the page the visitor actually landed on; otherwise this page.
 * Only real browser navigations count (Sec-Fetch-Mode: navigate): crawlers
 * that replay our own links without cookies must not become journeys.
 * The landing touch is direct: query strings never reach the path, campaign
 * tags still carried on an internal URL stay in their utm_* columns.
 */
export function firstPageTouch(
  request: NextRequest,
  publicOrigin: string,
): Touch | null {
  if (
    request.headers.get("sec-fetch-mode") !== "navigate" ||
    !isMeasurableDocument(request, request.nextUrl.pathname)
  ) {
    return null;
  }
  const { pathname, search } = request.nextUrl;
  const url = URL.parse(`${pathname}${search}`, publicOrigin);
  if (!url || url.origin !== publicOrigin) {
    return null;
  }
  const hosts = ownHosts();
  const touch = extractTouch(url, null, hosts, { includeReferrerUrl: false });
  const fromPage = internalPagePath(request.headers.get("referer"), url, hosts);
  const landingPath = pagePath(
    fromPage && isGuestLandingPath(fromPage) ? fromPage : touch.landingPath,
  );
  return touch.source === "outreach" && touch.medium === "email"
    ? { ...touch, landingPath, content: null }
    : { ...touch, landingPath };
}

export function handleVisitMeasurementObjection(
  request: NextRequest,
  path: string,
  publicOrigin: string,
  locale: CountryLanguage,
  leadIdCheck: LeadIdCheckResult,
): Promise<NextResponse> | undefined {
  if (
    request.method !== "POST" ||
    !isVisitMeasurementPage(path) ||
    request.nextUrl.searchParams.get("visit-measurement") !== "stop"
  ) {
    return undefined;
  }
  return respondToVisitMeasurementObjection(
    request,
    path,
    publicOrigin,
    locale,
    leadIdCheck,
  );
}

async function respondToVisitMeasurementObjection(
  request: NextRequest,
  path: string,
  publicOrigin: string,
  locale: CountryLanguage,
  leadIdCheck: LeadIdCheckResult,
): Promise<NextResponse> {
  const origin = request.headers.get("origin");
  const site = request.headers.get("sec-fetch-site");
  if (
    matchesAppOrigin(origin, publicOrigin) !== true ||
    (site !== null && site !== "same-origin")
  ) {
    return new NextResponse(null, { status: 403 });
  }
  const leadId = getLeadIdFromRequest(request);
  if (leadIdCheck === LeadIdCheckResult.VALID && leadId) {
    try {
      const { objectToVisitMeasurement } =
        await import("../../../identity/lead/visit-objection");
      if (await objectToVisitMeasurement(leadId)) {
        const response = NextResponse.redirect(
          new URL(`${path}#visit-measurement`, publicOrigin),
          303,
        );
        response.headers.set("Cache-Control", "private, no-store");
        return response;
      }
    } catch (error) {
      createEndpointLogger(false, locale).error(
        "Could not save the visit measurement objection",
        parseError(error),
      );
    }
  }
  const { scopedTranslation } = await import("../../../identity/lead/i18n");
  return new NextResponse(
    scopedTranslation.scopedT(locale).t("errors.visitObjectionFailed"),
    {
      status: 503,
      headers: {
        "Cache-Control": "private, no-store",
        "Content-Type": "text/plain; charset=utf-8",
      },
    },
  );
}
