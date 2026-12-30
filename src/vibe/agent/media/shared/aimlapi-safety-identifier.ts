import "server-only";

import { createHmac } from "node:crypto";

import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { identityEnv } from "next-vibe/identity/env";

/**
 * The pseudonym of the person behind a request, sent to AI/ML API and NanoGPT
 * so that they can act on one person instead of our whole account.
 */
export function aimlapiSafetyIdentifier(
  user: JwtPayloadType,
  /** The end user a /v1 customer named; counted apart per customer. */
  customerEndUserId?: string | null,
): string {
  const account = user.isPublic ? `lead:${user.leadId}` : `user:${user.id}`;
  const identity = customerEndUserId
    ? `${account}:end-user:${customerEndUserId}`
    : account;
  return createHmac("sha256", identityEnv.JWT_SECRET_KEY)
    .update(`aimlapi:safety-identifier:v1:${identity}`)
    .digest("hex");
}

/** The context with the pseudonym set; one a caller already set stays. */
export function withEndUserIdentifier<
  Context extends { aimlapiSafetyIdentifier?: string },
>(
  context: Context,
  user: JwtPayloadType,
  customerEndUserId?: string | null,
): Context {
  return context.aimlapiSafetyIdentifier && !customerEndUserId
    ? context
    : {
        ...context,
        aimlapiSafetyIdentifier: aimlapiSafetyIdentifier(
          user,
          customerEndUserId,
        ),
      };
}
