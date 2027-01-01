/**
 * The signed link in the confirmation mail: whoever holds it answers for this
 * one cancellation without signing in. It shows no account data.
 */

import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";

import { coreEnv } from "next-vibe/core/env";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { publicLink } from "next-vibe/core/i18n/core/public-link";
import { identityEnv } from "next-vibe/identity/env";

import { CANCELED_PAGE } from "./constants";
import { type AskedReason, REASON_KEYS } from "./reasons";

const TOKEN_SHAPE = /^[0-9a-f]{64}$/;

export function cancellationToken(cancellationId: string): string {
  return createHmac("sha256", identityEnv.JWT_SECRET_KEY)
    .update(`cancellation-answer:${cancellationId}`)
    .digest("hex");
}

export function isCancellationToken(
  cancellationId: string,
  token: string,
): boolean {
  return (
    TOKEN_SHAPE.test(token) &&
    timingSafeEqual(
      Buffer.from(cancellationToken(cancellationId), "utf8"),
      Buffer.from(token, "utf8"),
    )
  );
}

export function cancellationAnswerLink(
  cancellationId: string,
  reason: AskedReason,
  locale: CountryLanguage,
): string {
  const query = new URLSearchParams({
    id: cancellationId,
    token: cancellationToken(cancellationId),
    reason: REASON_KEYS[reason],
  });
  return publicLink(`${CANCELED_PAGE}?${query}`, {
    origin: coreEnv.NEXT_PUBLIC_APP_URL,
    reader: locale,
  });
}
