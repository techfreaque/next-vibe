import type { NextRequest } from "next-vibe/ui/lib/request";

import { AUTH_TOKEN_COOKIE_NAME } from "@/env/constants";
import {
  extractTouch,
  isAcquisitionVisit,
  isLikelyBot,
  isSignupPagePath,
  type Touch,
} from "@/leads/growth/attribution";

import { coreEnv } from "../../../core/env";
import { isPublicDocumentPath } from "./public-document";

export function isVisitMeasurementPage(path: string): boolean {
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

export function landingTouch(
  request: NextRequest,
  publicOrigin: string,
): Touch | null {
  const { pathname, search } = request.nextUrl;
  const destination = request.headers.get("sec-fetch-dest");
  if (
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
  ) {
    return null;
  }

  const url = URL.parse(`${pathname}${search}`, publicOrigin);
  if (!url || url.origin !== publicOrigin) {
    return null;
  }
  const ownHosts = [new URL(coreEnv.NEXT_PUBLIC_APP_URL).hostname];
  const referer = request.headers.get("referer");
  const touch = extractTouch(url, referer, ownHosts, {
    includeReferrerUrl: false,
  });
  if (
    !isAcquisitionVisit(
      url,
      referer,
      ownHosts,
      touch,
      request.headers.get("sec-fetch-site"),
    )
  ) {
    return null;
  }

  // Thread and other record ids name a visitor's own data, not a page.
  const landingPath =
    touch.landingPath?.replaceAll(UUID_SEGMENT, ":id") ?? null;
  // Existing outreach mail uses utm_content for recipient slugs. Keep
  // the campaign attribution without retaining those per-recipient labels.
  return touch.source === "outreach" && touch.medium === "email"
    ? { ...touch, landingPath, content: null }
    : { ...touch, landingPath };
}
