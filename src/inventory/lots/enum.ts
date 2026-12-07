/**
 * Client-safe enums for Inventory Lots, Serials, Expiry & Ageing.
 *
 * Pure string-literal tuples safe for both Drizzle schema (server) and
 * endpoint definitions / widgets (client bundle).
 */

export const LOT_TRACKING_TYPES = ["BATCH_LOT", "SERIAL"] as const;
export type LotTrackingType = (typeof LOT_TRACKING_TYPES)[number];

export const LOT_STATUSES = [
  "OPEN",
  "DEPLETED",
  "EXPIRED",
  "QUARANTINED",
] as const;
export type LotStatus = (typeof LOT_STATUSES)[number];

export const EXPIRY_STATUSES = [
  "EXPIRED",
  "EXPIRING_SOON",
  "OK",
  "NONE",
] as const;
export type ExpiryStatus = (typeof EXPIRY_STATUSES)[number];

export const AGEING_BUCKETS = [
  "0-30",
  "31-60",
  "61-90",
  "91-180",
  "180+",
] as const;
export type AgeingBucket = (typeof AGEING_BUCKETS)[number];
