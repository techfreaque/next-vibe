import "server-only";

import { type NextRequest, NextResponse } from "next-vibe/ui/lib/request";

import {
  AUTH_TOKEN_COOKIE_NAME,
  LEAD_ID_COOKIE_NAME,
  SESSION_HINT_COOKIE_NAME,
} from "@/env/constants";
import { authPageHref } from "@/user/public/login/callback-url";

import type { CountryLanguage } from "../../../core/i18n/core/config";
import { parseError } from "../../../core/utils/parse-error";
import {
  SESSION_IDLE_LOGIN_PARAM,
  SESSION_IDLE_LOGIN_VALUE,
} from "../../../identity/session/idle";
import { createEndpointLogger } from "../../../logger/server";
import type { EndpointLogger } from "../../../logger/types";

/**
 * Current lead of the account signed in on this request. A lead cookie that
 * names a removed lead is replaced with it, so a signed-in browser keeps the
 * account's identity instead of starting over as a new guest. An account can
 * hold several leads: the one that took the removed lead's place comes first,
 * because this browser's guest files belong to it.
 */
export async function signedInLeadId(
  request: NextRequest,
  locale: CountryLanguage,
  logger: EndpointLogger,
): Promise<string | null> {
  const token = request.cookies.get(AUTH_TOKEN_COOKIE_NAME)?.value;
  if (!token) {
    return null;
  }
  const { AuthRepository } = await import("../../../identity/auth/repository");
  const verified = await AuthRepository.verifyJwt(token, logger, locale);
  if (!verified.success) {
    return null;
  }
  const session = await AuthRepository.validateSession(
    token,
    verified.data.id,
    locale,
    logger,
    false,
  );
  if (!session) {
    return null;
  }
  const { findRotatedLead } =
    await import("../../../identity/lead/rotated-lead");
  const cookieLeadId = request.cookies.get(LEAD_ID_COOKIE_NAME)?.value;
  return (
    (cookieLeadId ? await findRotatedLead(session.id, cookieLeadId) : null) ??
    session.leadId
  );
}

/** Expired browser documents go through sign-in with a same-site return path. */
export async function idleSessionRedirect(
  request: NextRequest,
  locale: CountryLanguage,
  publicOrigin: string,
): Promise<NextResponse | null> {
  const token = request.cookies.get(AUTH_TOKEN_COOKIE_NAME)?.value;
  const path = request.nextUrl.pathname;
  if (
    !token ||
    request.headers.get("sec-fetch-dest") === "iframe" ||
    !request.headers.get("accept")?.includes("text/html")
  ) {
    return null;
  }

  try {
    const { hasIdleSessionToken } =
      await import("../../../identity/session/activity");
    if (!(await hasIdleSessionToken(token))) {
      return null;
    }
    const target = new URL(
      authPageHref(
        locale,
        "login",
        path === `/${locale}/user/login`
          ? request.nextUrl.searchParams.get("callbackUrl")
          : `${path}${request.nextUrl.search}`,
      ),
      publicOrigin,
    );
    target.searchParams.set(SESSION_IDLE_LOGIN_PARAM, SESSION_IDLE_LOGIN_VALUE);
    const response = NextResponse.redirect(target, 307);
    response.cookies.delete(AUTH_TOKEN_COOKIE_NAME);
    response.cookies.delete(SESSION_HINT_COOKIE_NAME);
    response.headers.set("Cache-Control", "private, no-store");
    return response;
  } catch (error) {
    createEndpointLogger(false, locale).error(
      "Could not check the document session deadline",
      parseError(error),
    );
    return null;
  }
}
