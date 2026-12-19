/**
 * A response that sets a cookie is one visitor's response. Static and ISR
 * pages answer with `Cache-Control: s-maxage=3600, stale-while-revalidate`,
 * which lets any shared cache (a TLS-inspecting company proxy, a CDN put in
 * front later) store the document, and HTTP caching does not forbid storing
 * a response that carries Set-Cookie. Such a cache could hand one guest's
 * `lead_id` and CSRF token to the next visitor (r1219e, 2026-12-19: the
 * first document of a fresh visitor on an ISR HIT carried both cookies under
 * that header). The proxy marks every cookie-setting response private;
 * Next.js only writes its own Cache-Control when none is set, so its ISR
 * cache keeps serving the page server-side.
 */

import type { NextResponse } from "next-vibe/ui/lib/request";

export const COOKIE_RESPONSE_CACHE_CONTROL = "private, no-store";

/** Marks a response private when it sets any cookie; others are unchanged. */
export function privateWhenSettingCookies(
  response: NextResponse,
): NextResponse {
  const setsCookie =
    typeof response.headers.getSetCookie === "function"
      ? response.headers.getSetCookie().length > 0
      : response.headers.has("set-cookie");
  if (!setsCookie) {
    return response;
  }
  const current = response.headers.get("cache-control");
  // An explicit private/no-store answer of the middleware already fits.
  if (current !== null && /\b(?:private|no-store)\b/i.test(current)) {
    return response;
  }
  response.headers.set("Cache-Control", COOKIE_RESPONSE_CACHE_CONTROL);
  return response;
}
