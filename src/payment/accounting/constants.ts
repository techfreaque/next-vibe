import type { ProfileCountry } from "@/tax/compliance/profiles";

export const recognitionPolicies = ["immediate", "deferred"] as const;
export const accountingSourceKinds = [
  "sale",
  "fee",
  "refund",
  "chargeback",
] as const;

export const germanSmallBusinessRevenueCode = "4185";

/** Chart template codes a small business moves to once it charges VAT. */
export const standardRevenueCodes: Partial<
  Record<ProfileCountry, { taxed: string; untaxed: string }>
> = { DE: { taxed: "4000", untaxed: "4400" } };
