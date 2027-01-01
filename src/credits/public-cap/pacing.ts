import {
  type PublicCapPacing,
  SLOT_RELEASE_STEPS,
  type TIER_DAILY_LIMIT,
} from "./constants";
import { type DayPlan, MIN_ROOM } from "./plan";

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

/**
 * Running replies finish past a full hour (FreePoolReply) and later hours pay
 * that back. Each hour keeps this share, so one bad hour never closes the next.
 */
const MIN_SLOT_SHARE = 0.5;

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
  /** What earlier hours of this UTC day left unused; negative = overspent. */
  carryOver: number;
  /** What this slot may spend: budget + carry-over, never past the daily cap. */
  available: number;
  /** Spent (and reserved) in this slot so far. */
  slotSpend: number;
  /** slotSpend / available (1 when nothing is available). */
  pressure: number;
  /** Release step of the slot `now` falls in (0 .. releaseSteps - 1). */
  releaseStep: number;
  releaseSteps: number;
  /** Part of `available` released so far: steps up to and including this one. */
  released: number;
  /** Part of `released` that earlier steps (and carry-over) released. */
  releasedEarlier: number;
  /** When the next step opens (`nextSlotAt` in the last step). */
  nextReleaseAt: Date;
  /**
   * The credits released so far are used up while the hour still has more
   * to release: free use waits for `nextReleaseAt`. Never true in the last
   * step (everything is released; a full slot is the `slotFull` stage).
   */
  releaseFull: boolean;
  stage: FreeTierStage;
  tierDailyLimits: ReturnType<typeof tierDailyLimits>;
}

/** Normalize weights for both the gate and the settings preview. */
export function hourlyBudgetShares(weights: number[]): number[] {
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  return weights.map((weight) => (total > 0 ? weight / total : 0));
}

/** What visitors see of the plan rule: the daily limits always count. */
export function planStage(plan: DayPlan): FreeTierStage {
  if (plan.left <= 0) {
    return "exhausted";
  }
  return plan.open > 0 && plan.room >= MIN_ROOM ? "limited" : "slotFull";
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
  const carryOver = earlierBudget - spentBefore;
  const available = Math.max(
    0,
    Math.min(
      Math.max(slotBudget + carryOver, slotBudget * MIN_SLOT_SHARE),
      cap - spentBefore,
    ),
  );
  const pressure = available > 0 ? spentInSlot / available : 1;
  const release = releaseOf(now, nextSlotAt, available, carryOver);
  const releaseFull =
    release.releaseStep < release.releaseSteps - 1 &&
    (release.released > 0 ? spentInSlot / release.released : 1) >=
      settings.slotFullPercent / 100;
  return {
    slotIndex,
    nextSlotAt,
    slotBudget,
    carryOver,
    available,
    slotSpend: spentInSlot,
    pressure,
    ...release,
    releaseFull,
    stage: stageOf(capAmount, spendToday, pressure, settings),
    tierDailyLimits: tierDailyLimits(settings),
  };
}

/**
 * Stepwise release of the slot: step k (0-based) of n opens at
 * k * (60 / n) minutes and adds 1/n of `available`. Released amounts are
 * cumulative, so a step's unused credits stay in the next one.
 */
function releaseOf(
  now: Date,
  nextSlotAt: Date,
  available: number,
  carryOver: number,
): Pick<
  HourlySlot,
  | "releaseStep"
  | "releaseSteps"
  | "released"
  | "releasedEarlier"
  | "nextReleaseAt"
> {
  const releaseSteps = Math.max(1, Math.floor(SLOT_RELEASE_STEPS));
  const stepMs = HOUR_MS / releaseSteps;
  const slotStartMs = nextSlotAt.getTime() - HOUR_MS;
  const releaseStep = Math.min(
    releaseSteps - 1,
    Math.max(0, Math.floor((now.getTime() - slotStartMs) / stepMs)),
  );
  const carried = Math.max(0, Math.min(available, carryOver));
  const releasedAfter = (steps: number): number =>
    carried + ((available - carried) * steps) / releaseSteps;
  return {
    releaseStep,
    releaseSteps,
    released: releasedAfter(releaseStep + 1),
    releasedEarlier: releasedAfter(releaseStep),
    nextReleaseAt: new Date(slotStartMs + (releaseStep + 1) * stepMs),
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

/**
 * Free credits used today from which a visitor waits now, or null when
 * everybody is served alike. In the window, the newest release step belongs
 * to newcomers: the others get what earlier steps left over. In a full hour
 * nothing is left over, in a calm one nobody waits, and no credit is lost
 * because each step's rest opens to everyone with the next one.
 */
export function newcomersFirstLimit(
  slot: HourlySlot,
  settings: PublicCapPacing,
  now: Date,
): number | null {
  const rule = settings.newcomersFirst;
  if (
    !rule ||
    now < new Date(rule.from) ||
    now >= new Date(rule.until) ||
    slot.slotSpend < slot.releasedEarlier * (settings.slotFullPercent / 100)
  ) {
    return null;
  }
  return rule.credits;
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

/**
 * When a full hourly slot reopens, the free visitors it refused do not all
 * come back at the top of the hour: each gets a stable personal minute in
 * the first SLOT_REOPEN_SPREAD_MS of the new slot. Prod 2026-12-17/18: every
 * full slot ended in a burst in minutes 0-3 (credit debits 640 at minute 1
 * vs ~400 at minute 5), which ran into provider concurrency limits that
 * bill each refused request. The daily amounts and slot budgets stay as
 * they are; only the order of the first minutes changes.
 */
export const SLOT_REOPEN_SPREAD_MS = 10 * 60 * 1000;

/** Stable offset in [0, spreadMs) for a caller key (lead, IP hash or user). */
export function slotReopenOffsetMs(
  key: string,
  spreadMs: number = SLOT_REOPEN_SPREAD_MS,
): number {
  // FNV-1a: stable across processes and nodes, no crypto needed.
  let hash = 0x811c9dc5;
  for (let index = 0; index < key.length; index += 1) {
    hash ^= key.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  // Whole seconds: the reopen time reads as a clock time.
  const seconds = Math.floor(spreadMs / 1000);
  return seconds > 0 ? (hash % seconds) * 1000 : 0;
}

/** When the slot that starts at `slotStart` opens for this caller. */
export function slotOpensForCallerAt(
  slotStart: Date,
  callerKey: string | undefined,
): Date {
  return new Date(
    slotStart.getTime() +
      (callerKey === undefined ? 0 : slotReopenOffsetMs(callerKey)),
  );
}

/** Start of the UTC hour slot `now` falls in. */
export function slotStartOf(now: Date): Date {
  return new Date(Math.floor(now.getTime() / HOUR_MS) * HOUR_MS);
}
