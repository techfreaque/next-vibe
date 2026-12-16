import type { PublicCapPacing, TIER_DAILY_LIMIT } from "./constants";

export const FREE_TIER_STAGES = [
  "normal",
  "prompt",
  "limited",
  "slotFull",
  "exhausted",
] as const;
export type FreeTierStage = (typeof FREE_TIER_STAGES)[number];

/** Free tiers the stage limit tells apart (credits/free-allowance.ts FreeTier). */
export type FreeTierLimitTier = keyof typeof TIER_DAILY_LIMIT;

const HOUR_MS = 60 * 60 * 1000;

/** True once what is left of the shared pool is too little to serve a request. */
export function poolExhausted(
  capAmount: number,
  spendToday: number,
  exhaustedPercent: number,
): boolean {
  return (
    capAmount > 0 &&
    (spendToday >= capAmount ||
      capAmount - spendToday < capAmount * (exhaustedPercent / 100))
  );
}

export interface HourlySlot {
  /** UTC hour of the current slot (0-23). */
  slotIndex: number;
  /** When the next slot opens (top of the next UTC hour). */
  nextSlotAt: Date;
  /** This UTC hour’s share of the daily cap. */
  slotBudget: number;
  /** Budget earlier hours of this UTC day left unused. */
  carryOver: number;
  /** What this slot may spend: budget + carry-over, never past the daily cap. */
  available: number;
  /** Spent (and reserved) in this slot so far. */
  slotSpend: number;
  /** slotSpend / available (1 when nothing is available). */
  pressure: number;
  stage: FreeTierStage;
  tierDailyLimits: ReturnType<typeof tierDailyLimits>;
}

/** Normalize weights for both the gate and the settings preview. */
export function hourlyBudgetShares(weights: number[]): number[] {
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  return weights.map((weight) => (total > 0 ? weight / total : 0));
}

export function tierDailyLimits(
  settings: PublicCapPacing,
): Record<FreeTierLimitTier, number> {
  return {
    guest: settings.guestDailyLimit,
    account: settings.accountDailyLimit,
    accountNewsletter: settings.newsletterDailyLimit,
  };
}

/**
 * Current slot of the shared pool.
 * `spendToday` and `slotSpend` must count the same things (settled spend plus
 * live reservations, or settled only): spend before this slot is the difference.
 */
export function hourlySlot({
  capAmount,
  spendToday,
  slotSpend,
  now,
  settings,
}: {
  capAmount: number;
  spendToday: number;
  slotSpend: number;
  now: Date;
  settings: PublicCapPacing;
}): HourlySlot {
  const slotIndex = now.getUTCHours();
  const nextSlotAt = new Date(
    Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      now.getUTCDate(),
      slotIndex,
    ) + HOUR_MS,
  );
  const cap = Math.max(0, capAmount);
  const weights = settings.hourlyWeights;
  const uniform = weights.every((weight) => weight === weights[0]);
  const shares = hourlyBudgetShares(weights);
  const slotBudget = uniform
    ? cap / weights.length
    : cap * (shares[slotIndex] ?? 0);
  const earlierBudget = uniform
    ? slotBudget * slotIndex
    : cap * shares.slice(0, slotIndex).reduce((sum, share) => sum + share, 0);
  const spentInSlot = Math.max(0, slotSpend);
  const spentBefore = Math.max(0, spendToday - spentInSlot);
  const carryOver = Math.max(0, earlierBudget - spentBefore);
  const available = Math.max(
    0,
    Math.min(slotBudget + carryOver, cap - spentBefore),
  );
  const pressure = available > 0 ? spentInSlot / available : 1;
  return {
    slotIndex,
    nextSlotAt,
    slotBudget,
    carryOver,
    available,
    slotSpend: spentInSlot,
    pressure,
    stage: stageOf(capAmount, spendToday, pressure, settings),
    tierDailyLimits: tierDailyLimits(settings),
  };
}

function stageOf(
  capAmount: number,
  spendToday: number,
  pressure: number,
  settings: PublicCapPacing,
): FreeTierStage {
  // A zero cap is refused by the gate's own pool check, not by pacing.
  if (!(capAmount > 0)) {
    return "normal";
  }
  if (poolExhausted(capAmount, spendToday, settings.exhaustedPercent)) {
    return "exhausted";
  }
  if (pressure >= settings.slotFullPercent / 100) {
    return "slotFull";
  }
  if (pressure >= settings.limitedPercent / 100) {
    return "limited";
  }
  return pressure >= settings.promptPercent / 100 ? "prompt" : "normal";
}

/** Order of the stages, for "at or past" comparisons. */
export function stageRank(stage: FreeTierStage): number {
  return FREE_TIER_STAGES.indexOf(stage);
}

/**
 * Free credits a visitor (or linked IP/account pool) may still use today in
 * the limit stage. `usedToday` counts settled spend today plus live reservations.
 */
export function tierCreditsLeft(
  tier: FreeTierLimitTier,
  usedToday: number,
  limits: HourlySlot["tierDailyLimits"],
): number {
  return Math.max(0, limits[tier] - Math.max(0, usedToday));
}

/** The tier one step up and its daily limit, or null at the top tier. */
export function nextTierLimit(
  tier: FreeTierLimitTier,
  limits: HourlySlot["tierDailyLimits"],
): { tier: FreeTierLimitTier; limit: number } | null {
  if (tier === "guest") {
    return { tier: "account", limit: limits.account };
  }
  if (tier === "account") {
    return {
      tier: "accountNewsletter",
      limit: limits.accountNewsletter,
    };
  }
  return null;
}
