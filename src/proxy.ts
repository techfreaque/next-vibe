/**
 * Next.js Middleware
 *
 * This file implements the middleware for the application.
 */

import type { NextRequest, NextResponse } from "next-vibe/ui/lib/request";
import {
  NextRequest as NextRequestClass,
  NextResponse as NextResponseClass,
} from "next-vibe/ui/lib/request";

import { LEAD_ID_COOKIE_NAME } from "./env/constants";
import { type languageDefaults } from "./vibe/core/i18n";
import {
  availableCountries,
  type CountryLanguage,
} from "./vibe/core/i18n/core/config";
import { guestLeadCheckoutDelayMs } from "./vibe/identity/lead/database-deadline";
import {
  DOCUMENT_LEAD_TIMING_METRIC,
  GUEST_DOCUMENT_PROOF_TIMING_METRIC,
  GUEST_RENEWAL_DOCUMENT_HEADER,
  VERIFIED_CRAWLER_TIMING_METRIC,
} from "./vibe/logger/document-lead-timing";
import {
  applyFrameIdentity,
  FRAME_LEAD_ID_COOKIE_NAME,
} from "./vibe/platforms/vibe-frame/frame-identity";
// we have to use relative paths as vercel cant resolve import aliases from here
import { middleware } from "./vibe/platforms/web/middleware";
import { privateWhenSettingCookies } from "./vibe/platforms/web/middleware/cookie-cache-control";
import { answerLostCookieProbe } from "./vibe/platforms/web/middleware/cookie-probe";
import { applySessionHint } from "./vibe/platforms/web/middleware/document-hints";
import {
  issueGuestDocumentProof,
  permitsGuestDocumentProof,
} from "./vibe/platforms/web/middleware/guest-document-proof";
import { answerNativeForm } from "./vibe/platforms/web/middleware/native-form";
import {
  forwardDegradedPublicDocument,
  forwardVerifiedCrawlerDocument,
  isAnonymousDocumentRead,
  markDegradedPublicDocument,
  markVerifiedCrawlerDocument,
} from "./vibe/platforms/web/middleware/public-document";
import {
  applyResponseIdentityCookies,
  isRootEndpointPath,
} from "./vibe/platforms/web/middleware/utils";
import { LEAD_CHECKOUT_DELAY_HEADER } from "./vibe/realtime/core/proxy-timing";

const defaultLocale: `${typeof languageDefaults.language}-${typeof languageDefaults.country}` =
  "en-GLOBAL";

// Routing accepts regional variants independently of the indexable locale set.
// Uses `availableCountries` (the configured regional `countryInfo` subset), never
// the full 250-country ISO list, so adding selectable countries never creates new routes.
const supportedLocales: CountryLanguage[] = availableCountries.flatMap(
  ({ languages, code }) =>
    languages.map((language): CountryLanguage => `${language}-${code}`),
);

/**
 * Middleware implementation
 */
export async function proxy(incoming: NextRequest): Promise<NextResponse> {
  if (isRootEndpointPath(incoming.nextUrl.pathname)) {
    return NextResponseClass.next();
  }
  // Identity of an embedded frame, resolved before anything reads a cookie.
  const incomingHeaders = new Headers(incoming.headers);
  const request = applyFrameIdentity(incomingHeaders, incoming.nextUrl.pathname)
    ? new NextRequestClass(incoming.url, {
        headers: incomingHeaders,
        method: incoming.method,
      })
    : incoming;
  const nativeForm = answerNativeForm(request);
  if (nativeForm) {
    return nativeForm;
  }
  const lostProbe = answerLostCookieProbe(request);
  if (lostProbe) {
    return lostProbe;
  }
  const response = await middleware(request, {
    supportedLocales,
    defaultLocale,
    allowMixedLocales: true,
  });

  // For passthrough responses (NextResponse.next(), not redirects/errors or a
  // final answer like the 204 CORS preflight), inject x-pathname so server
  // components can read the current pathname without URL hacks.
  if (response.headers.get("x-middleware-next") === "1") {
    const requestHeaders = new Headers(request.headers);
    const degraded = forwardDegradedPublicDocument(requestHeaders, response);
    const verifiedCrawler = forwardVerifiedCrawlerDocument(
      requestHeaders,
      response,
    );
    requestHeaders.set("x-pathname", request.nextUrl.pathname);
    applyResponseIdentityCookies(
      requestHeaders,
      response.headers.getSetCookie(),
    );
    const withPathname = NextResponseClass.next({
      request: { headers: requestHeaders },
    });
    if (typeof response.cookies?.getAll === "function") {
      response.cookies.getAll().forEach((cookie) => {
        withPathname.cookies.set(cookie);
      });
    } else {
      // TanStack/Bun: response.cookies is not a Next.js RequestCookies instance.
      // Copy Set-Cookie headers manually via the standard Headers API.
      response.headers.forEach((value, key) => {
        if (key.toLowerCase() === "set-cookie") {
          withPathname.headers.append("set-cookie", value);
        }
      });
    }
    response.headers.forEach((value, key) => {
      if (key !== "set-cookie") {
        withPathname.headers.set(key, value);
      }
    });
    if (degraded) {
      markDegradedPublicDocument(withPathname);
    }
    if (!/^\/api(?:\/|$)/.test(request.nextUrl.pathname)) {
      // The Bun proxy sizes anonymous render admission from this and strips it.
      withPathname.headers.set(
        LEAD_CHECKOUT_DELAY_HEADER,
        String(guestLeadCheckoutDelayMs()),
      );
    }
    if (verifiedCrawler) {
      markVerifiedCrawlerDocument(withPathname);
      // Static pages cannot render the crawler meta per request: the root
      // head script adds it from this navigation timing entry.
      withPathname.headers.append(
        "Server-Timing",
        `${VERIFIED_CRAWLER_TIMING_METRIC};desc="1"`,
      );
    } else if (
      !degraded &&
      !/^\/api(?:\/|$)/.test(request.nextUrl.pathname) &&
      typeof withPathname.cookies?.set === "function"
    ) {
      // Static pages render once for everyone: the readable hint lets the
      // head script show a signed-in visitor's chrome before first paint.
      applySessionHint(request, withPathname);
    }
    const navigation = request.headers.get("sec-fetch-mode") === "navigate";
    const guestRenewal =
      request.headers.has(GUEST_RENEWAL_DOCUMENT_HEADER) &&
      request.headers.get("sec-fetch-site") === "same-origin";
    if (
      !verifiedCrawler &&
      request.method === "GET" &&
      (navigation || guestRenewal) &&
      !/^\/api(?:\/|$)/.test(request.nextUrl.pathname)
    ) {
      // Report what the document received and attempted to send. Only a
      // later request can tell us whether the browser returned the cookie.
      const state = degraded
        ? "degraded"
        : withPathname.cookies.get(LEAD_ID_COOKIE_NAME) ||
            withPathname.cookies.get(FRAME_LEAD_ID_COOKIE_NAME)
          ? "cookie-set"
          : request.cookies.has(LEAD_ID_COOKIE_NAME)
            ? "cookie-present"
            : "no-cookie";
      withPathname.headers.append(
        "Server-Timing",
        `${DOCUMENT_LEAD_TIMING_METRIC};desc="${state}"`,
      );
      if (
        navigation &&
        (state === "cookie-set" || state === "cookie-present") &&
        isAnonymousDocumentRead(request) &&
        permitsGuestDocumentProof(request.nextUrl.pathname)
      ) {
        const proof = issueGuestDocumentProof(request.nextUrl.pathname);
        withPathname.headers.append(
          "Server-Timing",
          `${GUEST_DOCUMENT_PROOF_TIMING_METRIC};desc="${proof}"`,
        );
      }
    }
    return privateWhenSettingCookies(withPathname);
  }

  return privateWhenSettingCookies(response);
}

/**
 * Middleware configuration
 */
export const config = {
  matcher: [
    // Match all paths except static files and specific API routes.
    // Every bare-root file in public/ MUST be listed here: middleware runs
    // before public/ serving and 404s bare-root paths with an extension, so an
    // unlisted public file (was: logo.png, og-image.jpg — the OG image and
    // structured-data logo) is unreachable.
    "/",
    // Retired link preview pictures (src/seo/retired-images.ts): redirected.
    "/images/(careers-hero|home-hero|imprint-hero|not-found|privacy-hero|terms-hero)\\.jpg",
    "/((?!_next/static|_next/image|image|images|favicon\\.ico|favicon\\.png|favicon\\.svg|logo\\.png|og-image\\.jpg|robots\\.txt|vibe-frame|voice-samples|api/[^/]+/manifest|_serverFn).*)",
  ],
};
