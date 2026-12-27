import { createHmac } from "node:crypto";

import { identityEnv } from "next-vibe/identity/env";
import { z } from "zod";

const text = z.string().nullish().catch(null);
const integer = z
  .union([z.number(), z.string().regex(/^\d+$/u).transform(Number)])
  .pipe(z.number().int())
  .nullish()
  .catch(null);

export const whopFingerprintCardSchema = z.object({
  brand: text,
  issuer_identification_number: text,
  last4: text,
  exp_month: integer,
  exp_year: integer,
});

export function cardIdentityKey(namespace: string, value: string): string {
  const digest = createHmac("sha256", identityEnv.JWT_SECRET_KEY)
    .update(JSON.stringify(["payment-card-link:v2", namespace, value]))
    .digest("hex");
  return `v2:${digest}`;
}

/**
 * Whop reports the issuer number as 8 digits in every stored payload
 * (payment_webhooks, Dec 2026); a 6-digit BIN is accepted for the same card
 * shape. The key keeps the digits as sent, so stored 8-digit keys stay stable.
 */
const WHOP_BIN = /^\d{6}(?:\d{2})?$/u;

interface WhopCardNumber {
  brand: string;
  bin: string;
  last4: string;
  month: number | null | undefined;
  year: number | null | undefined;
}

function normalizedWhopBrand(
  brand: string | null | undefined,
): string | undefined {
  return brand
    ?.trim()
    .toLowerCase()
    .replace(/[-_\s]/gu, "");
}

/** A conservative count on one account. Never use this key to link accounts
 * or to verify that a retry used the same card. */
export function whopCardDisplayKey(
  card: z.input<typeof whopFingerprintCardSchema> | null | undefined,
): string | undefined {
  const brand = normalizedWhopBrand(card?.brand);
  const last4 = card?.last4;
  return brand && last4 && /^\d{4}$/u.test(last4)
    ? cardIdentityKey("whop-card-display", JSON.stringify([brand, last4]))
    : undefined;
}

function whopCardNumber(
  card: z.input<typeof whopFingerprintCardSchema> | null | undefined,
): WhopCardNumber | undefined {
  const parsed = whopFingerprintCardSchema.safeParse(card);
  if (!parsed.success) {
    return undefined;
  }
  return normalizeWhopCardNumber(parsed.data);
}

function normalizeWhopCardNumber(
  card: z.output<typeof whopFingerprintCardSchema>,
): WhopCardNumber | undefined {
  const { issuer_identification_number: bin, last4 } = card;
  const brand = normalizedWhopBrand(card.brand);
  if (
    !brand ||
    !bin ||
    !WHOP_BIN.test(bin) ||
    !last4 ||
    !/^\d{4}$/u.test(last4)
  ) {
    return undefined;
  }
  return {
    brand,
    bin,
    last4,
    month: card.exp_month,
    year: card.exp_year,
  };
}

/**
 * The full instrument (number parts + expiry). Account linking and stored
 * card identities use this key, so it never links two cards that only share
 * issuer number and last four digits.
 */
export function whopCardFingerprint(
  card: z.input<typeof whopFingerprintCardSchema> | null | undefined,
): string | undefined {
  const number = whopCardNumber(card);
  if (!number) {
    return undefined;
  }
  const { brand, bin, last4, month, year } = number;
  if (
    !month ||
    month < 1 ||
    month > 12 ||
    !year ||
    year < 2000 ||
    year > 9999
  ) {
    return undefined;
  }
  return cardIdentityKey(
    "whop-card",
    JSON.stringify([brand, bin, last4, month, year]),
  );
}

/**
 * The card number parts only (brand, issuer number, last four). Whop leaves
 * exp_month/exp_year null on most declined attempts while it still sends the
 * issuer number, so payment-attempt rules judge cards by this key: a decline
 * without expiry and the paid retry with expiry count as the same card.
 */
export function whopCardNumberKey(
  card: z.input<typeof whopFingerprintCardSchema> | null | undefined,
): string | undefined {
  return whopCardNumberKeyFromNumber(whopCardNumber(card));
}

export function whopCardNumberKeyFromValidated(
  card: z.output<typeof whopFingerprintCardSchema>,
): string | undefined {
  return whopCardNumberKeyFromNumber(normalizeWhopCardNumber(card));
}

function whopCardNumberKeyFromNumber(
  number: WhopCardNumber | undefined,
): string | undefined {
  return number
    ? cardIdentityKey(
        "whop-card-number",
        JSON.stringify([number.brand, number.bin, number.last4]),
      )
    : undefined;
}
