/**
 * Quote View Token Utility
 * HMAC-SHA256 bearer tokens for the customer quote link. Same secret as the
 * invoice link, but the message carries an `estimate:` context so an invoice
 * token can never open a quote (and the other way round).
 */

import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";

import { coreEnv } from "next-vibe/core/env";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { publicLink } from "next-vibe/core/i18n/core/public-link";
import { identityEnv } from "next-vibe/identity/env";

const ESTIMATE_TOKEN_CONTEXT = "estimate:";
/** Hex SHA-256: anything else is refused before any DB query. */
const TOKEN_SHAPE = /^[0-9a-f]{64}$/;

export function generateEstimateViewToken(estimateId: string): string {
  return createHmac("sha256", identityEnv.JWT_SECRET_KEY)
    .update(`${ESTIMATE_TOKEN_CONTEXT}${estimateId}`)
    .digest("hex");
}

/** Timing-safe check of a quote token; malformed tokens fail without hashing. */
export function verifyEstimateViewToken(
  estimateId: string,
  token: string,
): boolean {
  if (!TOKEN_SHAPE.test(token)) {
    return false;
  }
  const expected = generateEstimateViewToken(estimateId);
  return timingSafeEqual(
    Buffer.from(expected, "utf8"),
    Buffer.from(token, "utf8"),
  );
}

/** The link the customer gets: /quote/<id>?token=… on the public app URL. */
export function buildEstimateViewUrl(
  estimateId: string,
  locale: CountryLanguage,
): string {
  return publicLink(
    `/quote/${estimateId}?token=${generateEstimateViewToken(estimateId)}`,
    { origin: coreEnv.NEXT_PUBLIC_APP_URL, reader: locale },
  );
}
