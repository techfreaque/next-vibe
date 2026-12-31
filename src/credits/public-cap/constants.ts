export const CREDITS_PUBLIC_CAP_ALIAS = "credits-public-cap" as const;
export const PUBLIC_CAP_CREDIT_PRECISION = 16;
export const PUBLIC_CAP_CREDIT_SCALE = 6;
export const PUBLIC_CAP_CREDIT_UPPER_BOUND =
  10 ** (PUBLIC_CAP_CREDIT_PRECISION - PUBLIC_CAP_CREDIT_SCALE);

export const HOURLY_SLOTS = 24;
export const PUBLIC_CAP_WAIT_KINDS = [
  "slot-full",
  "slot-step-full",
  "slot-reopen-wait",
  "newcomers-first",
  "plan-room",
  "plan-new-hour",
  "plan-evening",
] as const;
/** Free credits used today from which a visitor is no newcomer any more. */
export const NEWCOMER_CREDITS = 10;
export const PUBLIC_CAP_OTHER_REFUSAL_KINDS = [
  "global-cap",
  "lead-cap",
  "ip-cap",
  "single-request",
  "taper",
  "tier-limit",
  "fail-closed",
  "pool-reserved",
  // Historical refusals can still be in the churn lookback.
  "high-demand-cap",
  "newcomer-only",
] as const;
/**
 * Each hourly slot is released in this many equal steps (12 = one step every
 * 5 minutes). A step's unused credits stay available in the next step and,
 * after the last one, carry over to the next hour as before. Prod
 * 2026-12-19: with the whole hour released at :00, early demand drained the
 * slot after 29-57 min (mean 44) and every refusal landed at the end of the
 * hour. Replaying that demand curve, 12 steps fill the hour at minute 56-57
 * (6 steps: 53-54) with the same credits served; the daily total is unchanged.
 */
export const SLOT_RELEASE_STEPS = 12;
export const DEFAULT_CAP_AMOUNT = 500;
export const DEFAULT_PER_LEAD_CAP = 70;
export const DEFAULT_PER_IP_CAP = 130;

export const STAGE_PROMPT_SHARE = 0.5;
export const STAGE_LIMIT_SHARE = 0.7;
export const STAGE_SLOT_FULL_SHARE = 1;
export const TIER_DAILY_LIMIT = {
  guest: 10,
  account: 20,
  accountNewsletter: 40,
} as const;
export const POOL_EXHAUSTED_LEFT_SHARE = 0.001;
export const TAPER_START_SHARE = 0.8;
export const TAPER_REQUEST_SHARE = 0.01;
export const TAPER_MIN_REQUEST_CREDITS = 0.5;

export const DEFAULT_PACING: PublicCapPacing = {
  hourlyWeights: Array.from({ length: HOURLY_SLOTS }, () => 100 / HOURLY_SLOTS),
  promptPercent: STAGE_PROMPT_SHARE * 100,
  limitedPercent: STAGE_LIMIT_SHARE * 100,
  slotFullPercent: STAGE_SLOT_FULL_SHARE * 100,
  guestDailyLimit: TIER_DAILY_LIMIT.guest,
  accountDailyLimit: TIER_DAILY_LIMIT.account,
  newsletterDailyLimit: TIER_DAILY_LIMIT.accountNewsletter,
  exhaustedPercent: POOL_EXHAUSTED_LEFT_SHARE * 100,
  taperStartPercent: TAPER_START_SHARE * 100,
  taperRequestPercent: TAPER_REQUEST_SHARE * 100,
  taperMinCredits: TAPER_MIN_REQUEST_CREDITS,
};

/**
 * Who the shared pool serves: `plan` = new people first, everybody else by what
 * the day has left (plan.ts). `hours` = the hourly slots before 2027-01-01.
 */
export const PUBLIC_CAP_RULES = ["plan", "hours"] as const;

export interface PublicCapPacing {
  /** Absent = `plan`. */
  rule?: (typeof PUBLIC_CAP_RULES)[number];
  hourlyWeights: number[];
  promptPercent: number;
  limitedPercent: number;
  slotFullPercent: number;
  guestDailyLimit: number;
  accountDailyLimit: number;
  newsletterDailyLimit: number;
  exhaustedPercent: number;
  taperStartPercent: number;
  taperRequestPercent: number;
  taperMinCredits: number;
  /** Absent = off. The end is part of the setting, so it always stops itself. */
  newcomersFirst?: NewcomersFirst;
}

/**
 * While the hour is full, whoever already used `credits` free credits today
 * waits behind newcomers. Applies from `from` up to, not including, `until`.
 */
export interface NewcomersFirst {
  from: string;
  until: string;
  credits: number;
}

export interface PublicCapAlerts {
  dailyThresholds: number[];
  hourlyAlertEnabled: boolean;
  hourlyDigestHours: number;
}

export const DEFAULT_ALERTS: PublicCapAlerts = {
  dailyThresholds: [80, 100],
  hourlyAlertEnabled: true,
  hourlyDigestHours: 3,
};
