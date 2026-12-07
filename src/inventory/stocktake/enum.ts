/**
 * Client-safe enums for Inventory Stocktaking Sessions.
 */

export const STOCKTAKE_STATUSES = [
  "DRAFT",
  "COUNTING",
  "POSTED",
  "CANCELLED",
] as const;
export type StocktakeStatus = (typeof STOCKTAKE_STATUSES)[number];
