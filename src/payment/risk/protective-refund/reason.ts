import type { ProtectiveRefundT } from "./i18n";

/** Why the app refunded by itself. A person writes the reason in own words. */
export const automaticRefundReasons = [
  "threeCountries",
  "newBuyerAccounts",
  "cardTesting",
  "unusedPlanPack",
  "blockedCard",
  "issuerFlag",
] as const;
export type AutomaticRefundReason = (typeof automaticRefundReasons)[number];

/** Readable text of a stored case reason, in the language of the reader. */
export function refundReasonText(reason: string, t: ProtectiveRefundT): string {
  const automatic = automaticRefundReasons.find((code) => code === reason);
  return automatic ? t(`reasons.${automatic}`) : reason;
}
