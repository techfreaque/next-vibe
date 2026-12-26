import "server-only";

import type { NextRequest } from "next-vibe/ui/lib/request";

import { AUTH_TOKEN_COOKIE_NAME } from "@/env/constants";

import type { CountryLanguage } from "../../../core/i18n/core/config";
import type { EndpointLogger } from "../../../logger/types";

/**
 * Current lead of the account signed in on this request. A lead cookie that
 * names a removed lead is replaced with it, so a signed-in browser keeps the
 * account's identity instead of starting over as a new guest.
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
  );
  return session?.leadId ?? null;
}
