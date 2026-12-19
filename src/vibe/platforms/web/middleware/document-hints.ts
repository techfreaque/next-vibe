/**
 * Readable session hint that lets a cached (static/ISR) public document
 * show the visitor's chrome before first paint.
 *
 * Static pages are rendered once for everyone, so their HTML cannot carry the
 * visitor's session. SESSION_HINT_COOKIE_NAME ("1" while an auth cookie
 * exists) is read by the root layout's head script: the signed-in site chrome
 * shows right away and the account data loads after hydration. The auth
 * cookie itself stays HttpOnly; the hint grants nothing.
 *
 * The per-document markers (verified crawler, leadless document) travel as
 * Server-Timing on the document response instead (proxy.ts): crawler and
 * leadless responses never carry a Set-Cookie.
 */

import type { NextRequest, NextResponse } from "next-vibe/ui/lib/request";

import {
  AUTH_TOKEN_COOKIE_MAX_AGE_SECONDS,
  AUTH_TOKEN_COOKIE_NAME,
  SESSION_HINT_COOKIE_NAME,
} from "@/env/constants";

import { coreEnv } from "../../../core/env";
import { Environment } from "../../../env/env-util";

function secureCookies(): boolean {
  return (
    coreEnv.NODE_ENV === Environment.PRODUCTION && !coreEnv.IS_PREVIEW_MODE
  );
}

/** Cookie options for the session hint; shared with the auth handler. */
export function sessionHintCookie(): {
  name: string;
  value: string;
  httpOnly: false;
  path: string;
  secure: boolean;
  sameSite: "lax";
  maxAge: number;
} {
  return {
    name: SESSION_HINT_COOKIE_NAME,
    value: "1",
    httpOnly: false,
    path: "/",
    secure: secureCookies(),
    sameSite: "lax",
    maxAge: AUTH_TOKEN_COOKIE_MAX_AGE_SECONDS,
  };
}

/**
 * Keep the session hint in step with this request's auth cookie. Only
 * touches the response when the hint is out of date, so a settled browser
 * (and every guest) gets no Set-Cookie at all.
 */
export function applySessionHint(
  request: NextRequest,
  response: NextResponse,
): void {
  const signedIn = Boolean(request.cookies.get(AUTH_TOKEN_COOKIE_NAME)?.value);
  const hint = request.cookies.get(SESSION_HINT_COOKIE_NAME)?.value;
  if (signedIn && hint !== "1") {
    response.cookies.set(sessionHintCookie());
  } else if (!signedIn && hint !== undefined) {
    response.cookies.delete(SESSION_HINT_COOKIE_NAME);
  }
}
