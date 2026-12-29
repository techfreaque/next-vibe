/**
 * Why a bank sends a direct debit back (ISO 20022 / EPC reason codes), in
 * words people know. Client-safe.
 */

/** The common codes, the most frequent one first. */
export const RETURN_REASON_CODES = [
  "AM04",
  "MD06",
  "MS02",
  "AC04",
  "MD01",
  "AC01",
  "AC06",
  "AC13",
  "MD07",
  "MS03",
  "SL01",
] as const;
type ReturnReasonCode = (typeof RETURN_REASON_CODES)[number];

export const RETURN_REASON_KEYS = {
  AM04: "returned.reasons.am04",
  MD06: "returned.reasons.md06",
  MS02: "returned.reasons.ms02",
  AC04: "returned.reasons.ac04",
  MD01: "returned.reasons.md01",
  AC01: "returned.reasons.ac01",
  AC06: "returned.reasons.ac06",
  AC13: "returned.reasons.ac13",
  MD07: "returned.reasons.md07",
  MS03: "returned.reasons.ms03",
  SL01: "returned.reasons.sl01",
} as const satisfies Record<ReturnReasonCode, string>;

/** The words for a code from the bank, if it is a common one. */
export function returnReasonKey(
  code: string | null | undefined,
): (typeof RETURN_REASON_KEYS)[ReturnReasonCode] | undefined {
  const known = RETURN_REASON_CODES.find((entry) => entry === code);
  return known && RETURN_REASON_KEYS[known];
}

/**
 * Codes after which the mandate cannot be used again: closed or wrong
 * account, no or cancelled mandate, debtor deceased, refused by the debtor's
 * bank for good.
 */
export const MANDATE_ENDING_REASONS: ReadonlySet<string> = new Set([
  "AC01",
  "AC04",
  "AC06",
  "AC13",
  "MD01",
  "MD07",
  "SL01",
]);
