import type { ProfileCountry } from "@/tax/compliance/profiles";

export const recognitionPolicies = ["immediate", "deferred"] as const;
export const accountingSourceKinds = [
  "sale",
  "fee",
  "refund",
  "chargeback",
] as const;

/** Whop ledger line types that are a fee of the sale itself. */
export const whopSaleFeeKinds = [
  "payment_processing_fixed_fee",
  "payment_processing_percentage_fee",
  "whop_processing_fee",
  "fraud_prevention_fee",
  "fx_percentage_fee",
  "billing_percentage_fee",
  "orchestration_percentage_fee",
  "cross_border_percentage_fee",
  "sales_tax_fee",
  "three_ds_fixed_fee",
] as const;
/** Fees Whop charges after the sale. */
export const whopPostSaleFeeKinds = [
  "dispute_alert_fee",
  "payment_dispute_fee",
] as const;
export const feeKinds = [...whopSaleFeeKinds, ...whopPostSaleFeeKinds] as const;
export type FeeKind = (typeof feeKinds)[number];

export const germanSmallBusinessRevenueCode = "4185";

/** Chart template codes a small business moves to once it charges VAT. */
export const standardRevenueCodes: Partial<
  Record<ProfileCountry, { taxed: string; untaxed: string }>
> = { DE: { taxed: "4000", untaxed: "4400" } };
