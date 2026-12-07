/**
 * Client-safe enum constants for numbered internal vouchers.
 */

export const INTERNAL_VOUCHER_TYPES = [
  "GENERAL",
  "ACCRUAL",
  "DEFERRAL",
  "PROVISION",
  "ESTIMATED_ITEM",
  "ADJUSTMENT",
] as const;

export type InternalVoucherType = (typeof INTERNAL_VOUCHER_TYPES)[number];

export const INTERNAL_VOUCHER_STATUSES = ["POSTED", "REVERSED"] as const;

export type InternalVoucherStatus = (typeof INTERNAL_VOUCHER_STATUSES)[number];
