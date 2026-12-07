/**
 * Client-safe enum constants for fixed asset lifecycle GL events.
 */

export const ASSET_LIFECYCLE_EVENT_TYPES = [
  "ACQUISITION_POST",
  "TECHNICAL_IMPROVEMENT",
  "DISPOSAL_SALE",
  "DISPOSAL_SCRAP",
] as const;

export type AssetLifecycleEventType =
  (typeof ASSET_LIFECYCLE_EVENT_TYPES)[number];
