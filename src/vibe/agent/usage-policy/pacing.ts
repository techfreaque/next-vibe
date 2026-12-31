import { CronExpressionParser } from "cron-parser";
import { z } from "zod";

export const pacingOverrideModes = [
  "free-today",
  "burn-until-reset",
  "pause",
] as const;
export type PacingOverrideMode = (typeof pacingOverrideModes)[number];

export const subscriptionPolicySources = [
  "claude-code",
  "codex",
  "antigravity-google",
  "antigravity-claude",
] as const;
export type SubscriptionPolicySource =
  (typeof subscriptionPolicySources)[number];

export const policySourceSchema = z.enum(subscriptionPolicySources);
export type PolicySource = z.infer<typeof policySourceSchema>;

export function isSubscriptionPolicySource(
  source: string,
): source is SubscriptionPolicySource {
  return subscriptionPolicySources.some((item) => item === source);
}

const reservePercent = z.number().min(0).max(100);

export const sourcePacingSchema = z.object({
  enabled: z.boolean(),
  reservePercent,
  resetDayReservePercent: reservePercent.nullable(),
  burnHours: z.number().min(0).max(168),
  timezone: z.string().refine((value) => {
    try {
      Intl.DateTimeFormat("en", { timeZone: value }).resolvedOptions();
      return true;
    } catch {
      return false;
    }
  }),
  maxValuePerRunUsd: z.number().positive().nullable(),
  weeklyBudgetUsd: z.number().positive().nullable(),
});

export type SourcePacing = z.infer<typeof sourcePacingSchema>;

// A new policy keeps the last percentage point for owner requests.
export const defaultSourcePacing: SourcePacing = {
  enabled: true,
  reservePercent: 1,
  resetDayReservePercent: null,
  burnHours: 0,
  timezone: "UTC",
  maxValuePerRunUsd: null,
  weeklyBudgetUsd: null,
};

/** The reserve belongs to the pacing: without it, the source is used up. */
export function ownerReservePercent(policy: SourcePacing): number {
  return policy.enabled ? policy.reservePercent : 0;
}

export const pacingOverrideSchema = z.object({
  mode: z.enum(pacingOverrideModes),
  expiresAt: z.string().refine((value) => Number.isFinite(Date.parse(value))),
});

export interface PacingOverride {
  mode: PacingOverrideMode;
  expiresAt: string;
}

export type WindowKind = "weekly" | "fiveHour";

export interface MeasuredWindow {
  usedPercent: number;
  resetsAt: string | null;
}

export const paceReasons = [
  "paused",
  "unknown",
  "exhausted",
  "reserve",
  "pace",
] as const;
export type PaceReason = (typeof paceReasons)[number];

export const policyDenialReasons = [
  ...paceReasons,
  "source_weekly_budget",
  "source_run_budget",
  "grant_required",
  "grant_denied",
  "grant_weekly_budget",
  "raw_host_tools_forbidden",
] as const;
export type PolicyDenialReason = (typeof policyDenialReasons)[number];

export interface WindowPace {
  usedPercent: number;
  targetPercent: number | null;
  reservePercent: number;
  resetsAt: string | null;
  autonomousCeilingPercent: number | null;
  reason: PaceReason | null;
  /** When a window that is ahead of its pace admits autonomous work again. */
  paceCatchesUpAt: string | null;
}

/**
 * In its last hours a weekly quota has no later day to save for, and one
 * five-hour window is the most that still fits: use what is left.
 */
const FINAL_BURN_HOURS = 5;

const windowHours = { weekly: 168, fiveHour: 5 } satisfies Record<
  WindowKind,
  number
>;

export function activePacingOverride(
  override: PacingOverride | null,
  nowMs: number,
): PacingOverride | null {
  return override && Date.parse(override.expiresAt) > nowMs ? override : null;
}

/** Use the admin's calendar midnight, including DST changes. */
export function overrideExpiry(
  mode: PacingOverrideMode,
  timezone: string,
  resetsAt: string | null,
  nowMs: number,
): string | null {
  const reset = resetsAt ? Date.parse(resetsAt) : NaN;
  if (mode === "burn-until-reset") {
    return reset > nowMs ? new Date(reset).toISOString() : null;
  }
  const midnight = CronExpressionParser.parse("0 0 * * *", {
    currentDate: new Date(nowMs),
    tz: timezone,
  })
    .next()
    .toDate()
    .getTime();
  return new Date(
    reset > nowMs ? Math.min(reset, midnight) : midnight,
  ).toISOString();
}

/**
 * `monthly` is a calendar-month plan window (flat-rate provider plans such as
 * Gab Plus, providers/quota-routes.ts): same pace, reserve and end-of-window
 * burn as `weekly`, but its length is passed in because months differ.
 */
export type PacedWindowKind = WindowKind | "monthly";

export function evaluatePacingWindow(
  kind: PacedWindowKind,
  measured: MeasuredWindow,
  settings: SourcePacing,
  requestedOverride: PacingOverride | null,
  nowMs: number,
  ownerInteractive: boolean,
  windowMs?: number,
): WindowPace {
  const lengthMs =
    windowMs ?? (kind === "monthly" ? 0 : windowHours[kind] * 3_600_000);
  const reset = measured.resetsAt ? Date.parse(measured.resetsAt) : NaN;
  const remainingMs = reset - nowMs;
  const known = remainingMs > 0 && lengthMs > 0;
  // A five-hour window whose stated reset already passed has reset to a fresh
  // inactive window; an untouched five-hour bucket (0% with no reset) is idle.
  const fiveHourInactive =
    kind === "fiveHour" &&
    ((measured.resetsAt !== null && Number.isFinite(reset) && reset <= nowMs) ||
      (measured.resetsAt === null && measured.usedPercent <= 0));
  const elapsedShare = known
    ? Math.max(0, Math.min(1, 1 - remainingMs / lengthMs))
    : null;
  // Only the long window is spread over its days. Holding back inside a
  // five-hour window would leave weekly quota unused.
  const paced = kind !== "fiveHour";
  const targetPercent =
    elapsedShare === null || !paced
      ? null
      : Math.round(10_000 * elapsedShare) / 100;
  const override = activePacingOverride(requestedOverride, nowMs);
  let reserve = ownerReservePercent(settings);
  if (
    settings.enabled &&
    known &&
    kind !== "fiveHour" &&
    settings.resetDayReservePercent !== null
  ) {
    const calendar = new Intl.DateTimeFormat("en-CA", {
      timeZone: settings.timezone,
    });
    if (calendar.format(reset) === calendar.format(nowMs)) {
      reserve = settings.resetDayReservePercent;
    }
  }
  const reserveCeiling = 100 - reserve;
  const burnMs =
    Math.max(settings.burnHours, kind === "weekly" ? FINAL_BURN_HOURS : 0) *
    3_600_000;
  const burn = known && paced && remainingMs <= burnMs;
  const unpaced =
    !paced ||
    !settings.enabled ||
    burn ||
    override?.mode === "free-today" ||
    override?.mode === "burn-until-reset";
  const ceiling = unpaced
    ? reserveCeiling
    : targetPercent === null
      ? null
      : Math.min(targetPercent, reserveCeiling);
  let reason: PaceReason | null = null;
  if (override?.mode === "pause") {
    reason = "paused";
  } else if (known && measured.usedPercent >= 100) {
    reason = "exhausted";
  } else if (!ownerInteractive && !fiveHourInactive) {
    if (!known || ceiling === null) {
      reason = paced ? "unknown" : null;
    } else if (measured.usedPercent >= reserveCeiling) {
      reason = "reserve";
    } else if (measured.usedPercent >= ceiling) {
      reason = "pace";
    }
  }
  return {
    usedPercent: measured.usedPercent,
    targetPercent,
    reservePercent: reserve,
    resetsAt: measured.resetsAt,
    autonomousCeilingPercent: ceiling,
    reason,
    paceCatchesUpAt:
      reason === "pace"
        ? new Date(
            Math.min(
              reset - lengthMs * (1 - measured.usedPercent / 100),
              reset - burnMs,
            ),
          ).toISOString()
        : null,
  };
}

export interface SubscriptionPace {
  weekly: WindowPace | null;
  fiveHour: WindowPace | null;
  reason: PaceReason | null;
  reservePercent: number;
  override: PacingOverride | null;
}

export function evaluateSubscription(
  windows: { weekly: MeasuredWindow | null; fiveHour: MeasuredWindow | null },
  policy: SourcePacing,
  requestedOverride: PacingOverride | null,
  nowMs: number,
  ownerInteractive: boolean,
): SubscriptionPace {
  const override = activePacingOverride(requestedOverride, nowMs);
  const weekly =
    windows.weekly &&
    evaluatePacingWindow(
      "weekly",
      windows.weekly,
      policy,
      override,
      nowMs,
      ownerInteractive,
    );
  const fiveHour =
    windows.fiveHour &&
    evaluatePacingWindow(
      "fiveHour",
      windows.fiveHour,
      policy,
      override,
      nowMs,
      ownerInteractive,
    );
  // Only a measurement refuses a run. Without one the provider decides.
  if (weekly?.reason === "unknown") {
    weekly.reason = null;
  }
  return {
    weekly,
    fiveHour,
    reason:
      override?.mode === "pause"
        ? "paused"
        : (fiveHour?.reason ?? weekly?.reason ?? null),
    reservePercent: weekly?.reservePercent ?? ownerReservePercent(policy),
    override,
  };
}

export interface UserSourceGrantRecord {
  userId: string;
  source: string;
  allowed: boolean;
  weeklyValueBudgetUsd: number | null;
  updatedAt?: string;
}

export interface SourceBudgetObservation {
  sourceWeeklyUsedUsd?: number | null;
  estimatedRunValueUsd?: number | null;
  userWeeklyValueUsd?: number | null;
}

export interface SourceAdmissionInput {
  source: string;
  isSubscription?: boolean;
  isAdmin: boolean;
  ownerInteractive: boolean;
  requestsRawHostTools?: boolean;
  grant?: Pick<
    UserSourceGrantRecord,
    "allowed" | "weeklyValueBudgetUsd"
  > | null;
  windows?: {
    weekly: MeasuredWindow | null;
    fiveHour: MeasuredWindow | null;
  } | null;
  policy: SourcePacing;
  override: PacingOverride | null;
  nowMs: number;
  budget?: SourceBudgetObservation | null;
}

export interface SourceAdmissionResult {
  allowed: boolean;
  reason: PolicyDenialReason | null;
  blockingWindow: WindowKind | null;
  pace: SubscriptionPace | null;
  override: PacingOverride | null;
  effectiveReservePercent: number;
  effectiveOwnerInteractive: boolean;
  effectiveMaxValuePerRunUsd: number | null;
  remainingSourceWeeklyBudgetUsd: number | null;
  remainingGrantWeeklyBudgetUsd: number | null;
}

export function evaluateSourceAdmission(
  input: SourceAdmissionInput,
): SourceAdmissionResult {
  const isSubscription =
    input.isSubscription ?? isSubscriptionPolicySource(input.source);
  const effectiveOwnerInteractive = input.isAdmin && input.ownerInteractive;
  const activeOverride = activePacingOverride(input.override, input.nowMs);
  const pace =
    isSubscription && input.windows
      ? evaluateSubscription(
          input.windows,
          input.policy,
          activeOverride,
          input.nowMs,
          effectiveOwnerInteractive,
        )
      : isSubscription
        ? evaluateSubscription(
            { weekly: null, fiveHour: null },
            input.policy,
            activeOverride,
            input.nowMs,
            effectiveOwnerInteractive,
          )
        : null;

  const effectiveReservePercent =
    pace?.reservePercent ?? ownerReservePercent(input.policy);
  const sourceWeeklyUsed = input.budget?.sourceWeeklyUsedUsd ?? null;
  const estimatedRunValue = input.budget?.estimatedRunValueUsd ?? null;
  const userWeeklyValue = input.budget?.userWeeklyValueUsd ?? null;

  const remainingSourceWeeklyBudgetUsd =
    input.policy.weeklyBudgetUsd !== null && sourceWeeklyUsed !== null
      ? Math.max(0, input.policy.weeklyBudgetUsd - sourceWeeklyUsed)
      : input.policy.weeklyBudgetUsd;

  const grantBudget = input.grant?.weeklyValueBudgetUsd ?? null;
  const remainingGrantWeeklyBudgetUsd =
    !input.isAdmin && grantBudget !== null && userWeeklyValue !== null
      ? Math.max(0, grantBudget - userWeeklyValue)
      : !input.isAdmin
        ? grantBudget
        : null;

  const deny = (
    reason: PolicyDenialReason,
    blockingWindow: WindowKind | null = null,
  ): SourceAdmissionResult => ({
    allowed: false,
    reason,
    blockingWindow,
    pace,
    override: activeOverride,
    effectiveReservePercent,
    effectiveOwnerInteractive,
    effectiveMaxValuePerRunUsd: input.policy.maxValuePerRunUsd,
    remainingSourceWeeklyBudgetUsd,
    remainingGrantWeeklyBudgetUsd,
  });

  // Never unlock raw host tools for non-admin users, even with a source grant.
  if (!input.isAdmin && input.requestsRawHostTools) {
    return deny("raw_host_tools_forbidden");
  }

  // Non-admin access to a subscription source requires an explicit active grant.
  if (!input.isAdmin && isSubscription) {
    if (!input.grant) {
      return deny("grant_required");
    }
    if (!input.grant.allowed) {
      return deny("grant_denied");
    }
  } else if (!input.isAdmin && input.grant && !input.grant.allowed) {
    return deny("grant_denied");
  }

  if (activeOverride?.mode === "pause") {
    return deny("paused");
  }

  if (pace && pace.reason !== null) {
    const blockingWindow: WindowKind | null = pace.fiveHour?.reason
      ? "fiveHour"
      : pace.weekly?.reason
        ? "weekly"
        : null;
    return deny(pace.reason, blockingWindow);
  }

  if (
    input.policy.maxValuePerRunUsd !== null &&
    estimatedRunValue !== null &&
    estimatedRunValue > input.policy.maxValuePerRunUsd
  ) {
    return deny("source_run_budget");
  }
  if (
    input.policy.weeklyBudgetUsd !== null &&
    sourceWeeklyUsed !== null &&
    (sourceWeeklyUsed >= input.policy.weeklyBudgetUsd ||
      (estimatedRunValue !== null &&
        sourceWeeklyUsed + estimatedRunValue > input.policy.weeklyBudgetUsd))
  ) {
    return deny("source_weekly_budget");
  }

  // Optional per-user grant weekly value budget.
  if (
    !input.isAdmin &&
    grantBudget !== null &&
    userWeeklyValue !== null &&
    (userWeeklyValue >= grantBudget ||
      (estimatedRunValue !== null &&
        userWeeklyValue + estimatedRunValue > grantBudget))
  ) {
    return deny("grant_weekly_budget");
  }

  return {
    allowed: true,
    reason: null,
    blockingWindow: null,
    pace,
    override: activeOverride,
    effectiveReservePercent,
    effectiveOwnerInteractive,
    effectiveMaxValuePerRunUsd: input.policy.maxValuePerRunUsd,
    remainingSourceWeeklyBudgetUsd,
    remainingGrantWeeklyBudgetUsd,
  };
}
