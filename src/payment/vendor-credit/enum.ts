/**
 * Vendor credit note enums
 * Credit notes received from suppliers and how their amount is used.
 */

import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "./i18n";

/** Lifecycle of a supplier credit note. */
export const {
  enum: VendorCreditStatus,
  options: VendorCreditStatusOptions,
  Value: VendorCreditStatusValue,
} = createEnumOptions(scopedTranslation, {
  DRAFT: "enums.status.draft",
  POSTED: "enums.status.posted",
  VOIDED: "enums.status.voided",
});

/** How part of a credit note is used: against a bill or refunded in cash. */
export const {
  enum: VendorCreditAllocationKind,
  options: VendorCreditAllocationKindOptions,
  Value: VendorCreditAllocationKindValue,
} = createEnumOptions(scopedTranslation, {
  BILL: "enums.allocationKind.bill",
  REFUND: "enums.allocationKind.refund",
});

// DB enum arrays for Drizzle (stored values are the enum translation keys)
export const VendorCreditStatusDB = [
  VendorCreditStatus.DRAFT,
  VendorCreditStatus.POSTED,
  VendorCreditStatus.VOIDED,
] as const;
export const VendorCreditAllocationKindDB = [
  VendorCreditAllocationKind.BILL,
  VendorCreditAllocationKind.REFUND,
] as const;
