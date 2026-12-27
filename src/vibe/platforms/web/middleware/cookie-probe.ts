/**
 * Does this browser send our cookies at all?
 *
 * A page can write a cookie and read it back although no request ever carries
 * one: an add-on that removes the Cookie header, or one that deletes each
 * cookie right after it was set, leaves `document.cookie` looking healthy
 * (prod UUEGwfM1Cf3h-lgo; reproduced in Firefox 160 with both kinds, while no
 * cookie setting of Firefox itself does this). Only the server sees what
 * arrives. A page that asks for a new guest identity therefore sets a probe
 * cookie first. When the probe does not arrive, a new identity could not come
 * back either: no guest is created, no page is rendered, and the page learns
 * the cause.
 */

import type { NextRequest, NextResponse } from "next-vibe/ui/lib/request";
import { NextResponse as NextResponseClass } from "next-vibe/ui/lib/request";

import { defaultLocale } from "../../../core/i18n/core/config";
import {
  DOCUMENT_LEAD_TIMING_METRIC,
  GUEST_COOKIE_PROBE,
  GUEST_RENEWAL_DOCUMENT_HEADER,
  GUEST_RENEWAL_WITH_PROBE,
} from "../../../logger/document-lead-timing";
import { describeHttpCaller } from "../../../logger/http-refusal";
import { OperationalOutcome } from "../../../logger/operational-outcomes";
import {
  OUTCOME_DIMENSION_KEY,
  refusedDimension,
} from "../../../logger/outcome-dimension";
import { createEndpointLogger } from "../../../logger/server";

/** The answer to a renewal whose probe cookie got lost, else null. */
export function answerLostCookieProbe(
  request: NextRequest,
): NextResponse | null {
  if (
    request.method !== "GET" ||
    request.headers.get(GUEST_RENEWAL_DOCUMENT_HEADER) !==
      GUEST_RENEWAL_WITH_PROBE ||
    request.headers.get("sec-fetch-site") !== "same-origin" ||
    /^\/api(?:\/|$)/.test(request.nextUrl.pathname) ||
    request.cookies.has(GUEST_COOKIE_PROBE)
  ) {
    return null;
  }
  createEndpointLogger(false, defaultLocale).info(
    OperationalOutcome.GUEST_COOKIES_NOT_SENT,
    {
      [OUTCOME_DIMENSION_KEY]: refusedDimension(
        describeHttpCaller(request),
      ),
      cookieHeaderPresent: request.headers.has("cookie"),
    },
  );
  return new NextResponseClass(null, {
    status: 204,
    headers: {
      "Cache-Control": "private, no-store",
      "Server-Timing": `${DOCUMENT_LEAD_TIMING_METRIC};desc="cookies-not-sent"`,
    },
  });
}
