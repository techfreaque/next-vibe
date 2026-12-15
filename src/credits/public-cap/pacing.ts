/**
 * Hourly pacing of the shared free-tier pool (pure, unit tested).
 *
 * Max 2026-12-14: on busy days Europe emptied the whole daily pool by the
 * afternoon and the Americas and Asia got nothing. The daily cap (Max's cap
 * setting, the source of truth) is now split into HOURLY_SLOTS equal slots.
 * Budget a quiet hour leaves unused carries forward to later hours of the same
 * UTC day; nothing carries past 00:00 UTC.
 *
 * Pressure = spend in the current slot / (slot budget + carry-over). Stages:
 * - normal   below STAGE_PROMPT_SHARE
 * - prompt   personal free-tier prompts show at once for everyone they fit
 * - limited  per-visitor daily limit by tier (TIER_DAILY_LIMIT)
 * - slotFull free use pauses until the next slot opens (top of the hour)
 * - exhausted the daily pool itself is used up until 00:00 UTC
 */

import {
  HOURLY_SLOTS,
  POOL_EXHAUSTED_LEFT_SHARE,
  STAGE_LIMIT_SHARE,
  STAGE_PROMPT_SHARE,
  STAGE_SLOT_FULL_SHARE,
  TIER_DAILY_LIMIT,
} from "./constants";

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
export function poolExhausted(capAmount: number, spendToday: number): boolean {
  return (
    capAmount > 0 &&
    capAmount - spendToday < capAmount * POOL_EXHAUSTED_LEFT_SHARE
  );
}

export interface HourlySlot {
  /** UTC hour of the current slot (0-23). */
  slotIndex: number;
  /** When the next slot opens (top of the next UTC hour). */
  nextSlotAt: Date;
  /** capAmount / HOURLY_SLOTS. */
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
}: {
  capAmount: number;
  spendToday: number;
  slotSpend: number;
  now: Date;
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
  const slotBudget = cap / HOURLY_SLOTS;
  const spentInSlot = Math.max(0, slotSpend);
  const spentBefore = Math.max(0, spendToday - spentInSlot);
  const carryOver = Math.max(0, slotBudget * slotIndex - spentBefore);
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
    stage: stageOf(capAmount, spendToday, pressure),
  };
}

function stageOf(
  capAmount: number,
  spendToday: number,
  pressure: number,
): FreeTierStage {
  // A zero cap is refused by the gate's own pool check, not by pacing.
  if (!(capAmount > 0)) {
    return "normal";
  }
  if (poolExhausted(capAmount, spendToday)) {
    return "exhausted";
  }
  if (pressure >= STAGE_SLOT_FULL_SHARE) {
    return "slotFull";
  }
  if (pressure >= STAGE_LIMIT_SHARE) {
    return "limited";
  }
  return pressure >= STAGE_PROMPT_SHARE ? "prompt" : "normal";
}

/** Order of the stages, for "at or past" comparisons. */
export function stageRank(stage: FreeTierStage): number {
  return FREE_TIER_STAGES.indexOf(stage);
}

/** Daily limit of a tier while the limit stage is active. */
export function tierDailyLimit(tier: FreeTierLimitTier): number {
  return TIER_DAILY_LIMIT[tier];
}

/**
 * Free credits a visitor (or linked IP/account pool) may still use today in
 * the limit stage. `usedToday` counts settled spend today plus live reservations.
 */
export function tierCreditsLeft(
  tier: FreeTierLimitTier,
  usedToday: number,
): number {
  return Math.max(0, TIER_DAILY_LIMIT[tier] - Math.max(0, usedToday));
}

/** The tier one step up and its daily limit, or null at the top tier. */
export function nextTierLimit(
  tier: FreeTierLimitTier,
): { tier: FreeTierLimitTier; limit: number } | null {
  if (tier === "guest") {
    return { tier: "account", limit: TIER_DAILY_LIMIT.account };
  }
  if (tier === "account") {
    return {
      tier: "accountNewsletter",
      limit: TIER_DAILY_LIMIT.accountNewsletter,
    };
  }
  return null;
}
