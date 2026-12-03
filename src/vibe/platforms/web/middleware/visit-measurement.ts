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
    (!isPublicDocumentPath(pathname) &&
      !isSignupPagePath(pathname) &&
      !/^\/[a-z]{2}-[A-Z]+\/(?:track|pricing|story\/build-a-skill)\/?$/.test(
        pathname,
      )) ||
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

  // Existing outreach mail uses utm_content for recipient slugs. Keep
  // the campaign attribution without retaining those per-recipient labels.
  return touch.source === "outreach" && touch.medium === "email"
    ? { ...touch, content: null }
    : touch;
}
