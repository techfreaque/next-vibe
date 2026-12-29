/**
 * Purchasing enums
 * Defines the enums used in the purchasing module using createEnumOptions pattern
 */

import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "./i18n";

/**
 * Purchase Order status enum
 * Tracks the lifecycle of a purchase order
 */
export const {
  enum: PurchaseOrderStatus,
  options: PurchaseOrderStatusOptions,
  Value: PurchaseOrderStatusValue,
} = createEnumOptions(scopedTranslation, {
  DRAFT: "enums.poStatus.draft",
  SENT: "enums.poStatus.sent",
  CONFIRMED: "enums.poStatus.confirmed",
  PARTIALLY_RECEIVED: "enums.poStatus.partiallyReceived",
  RECEIVED: "enums.poStatus.received",
  BILLED: "enums.poStatus.billed",
  CANCELLED: "enums.poStatus.cancelled",
});

// DB enum array for Drizzle: the column stores the translation-key values.
export const PurchaseOrderStatusDB = [
  PurchaseOrderStatus.DRAFT,
  PurchaseOrderStatus.SENT,
  PurchaseOrderStatus.CONFIRMED,
  PurchaseOrderStatus.PARTIALLY_RECEIVED,
  PurchaseOrderStatus.RECEIVED,
  PurchaseOrderStatus.BILLED,
  PurchaseOrderStatus.CANCELLED,
] as const;

/** Orders eligible for billing once they have an unbilled receipt. */
export const PURCHASE_ORDER_BILLABLE_STATUSES = [
  PurchaseOrderStatus.PARTIALLY_RECEIVED,
  PurchaseOrderStatus.RECEIVED,
] as const;

export const PURCHASE_ORDER_AWAITING_DELIVERY_STATUSES = [
  PurchaseOrderStatus.SENT,
  PurchaseOrderStatus.CONFIRMED,
  PurchaseOrderStatus.PARTIALLY_RECEIVED,
] as const;

/** Orders still waiting for goods: they count as open commitments. */
export const PURCHASE_ORDER_OPEN_STATUSES = [
  PurchaseOrderStatus.DRAFT,
  ...PURCHASE_ORDER_AWAITING_DELIVERY_STATUSES,
] as const;
