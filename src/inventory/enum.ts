/**
 * Inventory enums
 * Defines the enums used in the inventory module using createEnumOptions pattern
 */

import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "./i18n";

/**
 * Stock movement type enum
 * What triggered a stock level change
 */
export const {
  enum: StockMovementType,
  options: StockMovementTypeOptions,
  Value: StockMovementTypeValue,
} = createEnumOptions(scopedTranslation, {
  RECEIPT: "enums.movementType.receipt",
  ISSUE: "enums.movementType.issue",
  TRANSFER_IN: "enums.movementType.transferIn",
  TRANSFER_OUT: "enums.movementType.transferOut",
  ADJUSTMENT: "enums.movementType.adjustment",
  SALE: "enums.movementType.sale",
  RETURN: "enums.movementType.return",
});

/**
 * Warehouse transfer status enum
 * Lifecycle of a stock transfer between warehouses
 */
export const {
  enum: TransferStatus,
  options: TransferStatusOptions,
  Value: TransferStatusValue,
} = createEnumOptions(scopedTranslation, {
  DRAFT: "enums.transferStatus.draft",
  IN_TRANSIT: "enums.transferStatus.inTransit",
  RECEIVED: "enums.transferStatus.received",
  CANCELLED: "enums.transferStatus.cancelled",
});

// DB enum arrays for Drizzle
// Note: Raw string literals to remain compatible with drizzle-kit's CJS evaluation.
export const StockMovementTypeDB = [
  "RECEIPT",
  "ISSUE",
  "TRANSFER_IN",
  "TRANSFER_OUT",
  "ADJUSTMENT",
  "SALE",
  "RETURN",
] as const;

// The transfer status column stores the translation-key values.
export const TransferStatusDB = [
  TransferStatus.DRAFT,
  TransferStatus.IN_TRANSIT,
  TransferStatus.RECEIVED,
  TransferStatus.CANCELLED,
] as const;
export type TransferStatusDbValue = (typeof TransferStatusDB)[number];

export const {
  enum: NegativeStockPolicy,
  options: NegativeStockPolicyOptions,
  Value: NegativeStockPolicyValue,
} = createEnumOptions(scopedTranslation, {
  BLOCK: "enums.negativeStockPolicy.block",
  WARN: "enums.negativeStockPolicy.warn",
  ALLOW: "enums.negativeStockPolicy.allow",
});

export const NegativeStockPolicyDB = ["BLOCK", "WARN", "ALLOW"] as const;
export type NegativeStockPolicyDbValue = (typeof NegativeStockPolicyDB)[number];

/**
 * Stock status of one stock level, derived from available quantity and the
 * reorder point: out (nothing available), low (at or below the minimum) or in
 * stock.
 */
export const {
  enum: StockStatus,
  options: StockStatusOptions,
  Value: StockStatusValue,
} = createEnumOptions(scopedTranslation, {
  IN_STOCK: "enums.stockStatus.inStock",
  LOW: "enums.stockStatus.low",
  OUT: "enums.stockStatus.out",
});

export const StockStatusDB = [
  StockStatus.IN_STOCK,
  StockStatus.LOW,
  StockStatus.OUT,
] as const;
