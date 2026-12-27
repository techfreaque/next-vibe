/**
 * Reverse session token: the credential a peer uses to call THIS instance
 * back (cloud → local). It must be session-backed, because the auth layer
 * validates every web token against the `sessions` table.
 *
 * Minted in-process for the local user running the connect: sign a JWT and
 * store its session row. No HTTP self-login, so it neither depends on the
 * peer's credentials matching a local account nor on NEXT_PUBLIC_APP_URL
 * pointing at this very process (an installer copy on a non-default port, a
 * one-shot `vibe unbottled-login` CLI run).
 */

import "server-only";

import { AUTH_TOKEN_COOKIE_MAX_AGE_SECONDS } from "@/env/constants";

import type { CountryLanguage } from "../core/i18n/core/config";
import { AuthRepository } from "../identity/auth/repository";
import type { JwtPrivatePayloadType } from "../identity/auth/types";
import { SessionRepository } from "../identity/session/repository";
import type { EndpointLogger } from "../logger/types";

export interface ReverseSessionToken {
  token: string;
  leadId: string;
}

/**
 * Returns a session-backed token for `user`, or a bare signed JWT when the
 * session row cannot be written (reverse calls then fail auth; logged).
 */
export async function mintReverseSessionToken(
  user: JwtPrivatePayloadType,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<ReverseSessionToken | null> {
  const signed = await AuthRepository.signJwt(user, logger, locale);
  if (!signed.success) {
    logger.warn("[CONNECT] Could not sign the reverse token", {
      userId: user.id,
    });
    return null;
  }
  const session = await SessionRepository.create(
    {
      userId: user.id,
      token: signed.data,
      kind: "peer",
      expiresAt: new Date(
        Date.now() + AUTH_TOKEN_COOKIE_MAX_AGE_SECONDS * 1000,
      ),
    },
    locale,
  );
  if (!session.success) {
    logger.warn(
      "[CONNECT] Reverse token has no session (reverse calls may fail auth)",
      { userId: user.id, error: session.message },
    );
  }
  return { token: signed.data, leadId: user.leadId };
}
