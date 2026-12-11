/**
 * Client-safe enum constants for fixed asset lifecycle GL events.
 */

export const ASSET_LIFECYCLE_EVENT_TYPES = [
  "ACQUISITION_POST",
  "TECHNICAL_IMPROVEMENT",
  "DISPOSAL_SALE",
  "DISPOSAL_SCRAP",
  "LOW_VALUE_EXPENSE",
] as const;

/**
 * Event types the generic lifecycle posting accepts. LOW_VALUE_EXPENSE is
 * booked only by the low-value expense action (src/assets/register/low-value).
 */
export const POSTABLE_ASSET_LIFECYCLE_EVENT_TYPES = [
  "ACQUISITION_POST",
  "TECHNICAL_IMPROVEMENT",
  "DISPOSAL_SALE",
  "DISPOSAL_SCRAP",
] as const;

export type AssetLifecycleEventType =
  (typeof ASSET_LIFECYCLE_EVENT_TYPES)[number];

export type PostableAssetLifecycleEventType =
  (typeof POSTABLE_ASSET_LIFECYCLE_EVENT_TYPES)[number];
