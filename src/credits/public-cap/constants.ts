export const CREDITS_PUBLIC_CAP_ALIAS = "credits-public-cap" as const;
export const PUBLIC_CAP_CREDIT_PRECISION = 16;
export const PUBLIC_CAP_CREDIT_SCALE = 6;
export const PUBLIC_CAP_CREDIT_UPPER_BOUND =
  10 ** (PUBLIC_CAP_CREDIT_PRECISION - PUBLIC_CAP_CREDIT_SCALE);

/**
 * Hourly pacing (Max 2026-12-14): the daily cap is split into HOURLY_SLOTS
 * equal slots; what a quiet hour leaves unused carries over to later hours of
 * the same UTC day. Stages run on the current slot's pressure = spend in this
 * hour / (slot budget + carry-over), so Europe's afternoon can no longer empty
 * the whole day before the Americas and Asia wake up.
 */
export const HOURLY_SLOTS = 24;

/** Slot pressure at which every visitor sees their personal free-tier prompt at once. */
export const STAGE_PROMPT_SHARE = 0.5;

/** Slot pressure at which the per-visitor daily limit by tier (TIER_DAILY_LIMIT) applies. */
export const STAGE_LIMIT_SHARE = 0.7;

/** Slot pressure at which free use pauses until the next hourly slot opens. */
export const STAGE_SLOT_FULL_SHARE = 1;

/**
 * Free credits a visitor (incl. linked IP and related-account pools) may use
 * in one UTC day while the limit stage is active. Signing up or confirming
 * the newsletter raises it, so the limit itself points to the next step.
 */
export const TIER_DAILY_LIMIT = {
  guest: 10,
  account: 20,
  accountNewsletter: 40,
} as const;

/**
 * The shared daily pool counts as used up once less than this share of it is
 * left: the last few credits never cover a request, so they must not read as
 * "available" (prod 2026-12-14: 2.38 of 22,000 left, nobody could spend them).
 */
export const POOL_EXHAUSTED_LEFT_SHARE = 0.001;
