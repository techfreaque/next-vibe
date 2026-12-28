import {
  type CountryLanguage,
  defaultLocale,
} from "next-vibe/core/i18n/core/config";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import type { TranslatedKeyType } from "next-vibe/core/i18n/core/scoped-translation";

import { scopedTranslation, type UsagePolicyT } from "./i18n";
import {
  isSubscriptionPolicySource,
  type PacingOverride,
  type PacingOverrideMode,
  type PolicyDenialReason,
  type WindowKind,
} from "./pacing";

export interface AdmissionBlockMessageInput {
  model: string;
  source: string;
  reason: PolicyDenialReason;
  window?: WindowKind | null;
  usedPercent?: number | null;
  targetPercent?: number | null;
  reservePercent: number;
  resetsAt?: string | null;
  /** When a window ahead of its pace admits autonomous work again. */
  paceCatchesUpAt?: string | null;
  override?: PacingOverride | null;
  weeklyUsedUsd?: number | null;
  weeklyBudgetUsd?: number | null;
  estimatedRunValueUsd?: number | null;
  maxValuePerRunUsd?: number | null;
  userWeeklyValueUsd?: number | null;
  grantWeeklyValueBudgetUsd?: number | null;
  /** Why the live quota probe failed (reason "unknown"). */
  probeError?: string | null;
}

export interface NoEligibleCandidateSummary {
  source: string;
  installed: boolean;
  reason: PolicyDenialReason | null;
  usedPercent: number | null;
  targetPercent: number | null;
  reservePercent: number;
  override: PacingOverride | null;
}

function formatDateTime(
  iso: string | null | undefined,
  locale: CountryLanguage,
  unavailable: string,
): string {
  if (!iso) {
    return unavailable;
  }
  const ms = Date.parse(iso);
  if (!Number.isFinite(ms)) {
    return unavailable;
  }
  return new Date(ms).toLocaleString(stableIntlLocale(locale), {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function formatUsd(
  amount: number | null | undefined,
  locale: CountryLanguage,
  unavailable: string,
): string {
  if (amount === null || amount === undefined || !Number.isFinite(amount)) {
    return unavailable;
  }
  return new Intl.NumberFormat(stableIntlLocale(locale), {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 4,
  }).format(amount);
}

function sourceLabel(source: string, t: UsagePolicyT): string {
  if (isSubscriptionPolicySource(source)) {
    return t(`sources.${source}`);
  }
  return source;
}

function overrideModeLabel(mode: PacingOverrideMode, t: UsagePolicyT): string {
  return t(`overrideModes.${mode}`);
}

function reasonLabel(reason: PolicyDenialReason, t: UsagePolicyT): string {
  return t(`reasons.${reason}`);
}

function windowLabel(
  window: WindowKind | null | undefined,
  t: UsagePolicyT,
): string {
  return window === "fiveHour" ? t("windows.fiveHour") : t("windows.weekly");
}

function formatOverrideDetail(
  override: PacingOverride | null | undefined,
  locale: CountryLanguage,
  t: UsagePolicyT,
): string {
  if (!override) {
    return t("errors.admission.noOverrideDetail");
  }
  const unavailable = t("errors.admission.unavailable");
  return t("errors.admission.overrideDetail", {
    mode: overrideModeLabel(override.mode, t),
    expiresAt: formatDateTime(override.expiresAt, locale, unavailable),
  });
}

/**
 * Format a localized, discriminatory admission refusal message including
 * used %, target %, effective reserve %, reset time, and active override/expiry.
 */
export function formatAdmissionBlockMessage(
  input: AdmissionBlockMessageInput,
  locale: CountryLanguage = defaultLocale,
): TranslatedKeyType {
  const { t } = scopedTranslation.scopedT(locale);
  const unavailable = t("errors.admission.unavailable");
  const source = sourceLabel(input.source, t);
  const window = windowLabel(input.window, t);
  const used =
    input.usedPercent === null || input.usedPercent === undefined
      ? unavailable
      : String(Math.round(input.usedPercent * 100) / 100);
  const target =
    input.targetPercent === null || input.targetPercent === undefined
      ? unavailable
      : `${Math.round(input.targetPercent * 100) / 100}%`;
  const resetsAt = formatDateTime(input.resetsAt, locale, unavailable);
  const details = formatOverrideDetail(input.override, locale, t);

  switch (input.reason) {
    case "paused":
      return t("errors.admission.paused", {
        model: input.model,
        source,
        overrideExpiry: formatDateTime(
          input.override?.expiresAt,
          locale,
          unavailable,
        ),
        details,
      });
    case "exhausted":
      return t("errors.admission.exhausted", {
        model: input.model,
        source,
        window,
        used,
        resetsAt,
        details,
      });
    case "reserve":
      return t("errors.admission.reserve", {
        model: input.model,
        source,
        window,
        used,
        reserve: input.reservePercent,
        target,
        resetsAt,
        details,
      });
    case "pace":
      return t("errors.admission.pace", {
        model: input.model,
        source,
        window,
        used,
        target,
        reserve: input.reservePercent,
        resetsAt,
        resumesAt: formatDateTime(input.paceCatchesUpAt, locale, unavailable),
        details,
      });
    case "unknown":
      return input.probeError
        ? t("errors.admission.probeFailed", {
            model: input.model,
            source,
            reserve: input.reservePercent,
            error: input.probeError,
            details,
          })
        : t("errors.admission.unknown", {
            model: input.model,
            source,
            reserve: input.reservePercent,
            details,
          });
    case "source_weekly_budget":
      return t("errors.admission.sourceWeeklyBudget", {
        model: input.model,
        source,
        usedUsd: formatUsd(input.weeklyUsedUsd, locale, unavailable),
        budgetUsd: formatUsd(input.weeklyBudgetUsd, locale, unavailable),
        details,
      });
    case "source_run_budget":
      return t("errors.admission.sourceRunBudget", {
        model: input.model,
        source,
        estimatedUsd: formatUsd(
          input.estimatedRunValueUsd,
          locale,
          unavailable,
        ),
        maxUsd: formatUsd(input.maxValuePerRunUsd, locale, unavailable),
        details,
      });
    case "grant_required":
      return t("errors.admission.grantRequired", {
        model: input.model,
        source,
      });
    case "grant_denied":
      return t("errors.admission.grantDenied", {
        model: input.model,
        source,
      });
    case "grant_weekly_budget":
      return t("errors.admission.grantWeeklyBudget", {
        model: input.model,
        source,
        usedUsd: formatUsd(input.userWeeklyValueUsd, locale, unavailable),
        budgetUsd: formatUsd(
          input.grantWeeklyValueBudgetUsd,
          locale,
          unavailable,
        ),
      });
    case "raw_host_tools_forbidden":
      return t("errors.admission.rawHostToolsForbidden", {
        model: input.model,
        source,
      });
    default:
      return t("errors.unknown.description");
  }
}

/**
 * Format a localized summary explaining why no native subscription route is
 * eligible for auto-selection, reporting used %, target %, reserve %, and
 * active override + expiry per candidate.
 */
export function formatNoEligibleRouteMessage(
  candidates: readonly NoEligibleCandidateSummary[],
  locale: CountryLanguage = defaultLocale,
): TranslatedKeyType {
  const { t } = scopedTranslation.scopedT(locale);
  const unavailable = t("errors.admission.unavailable");
  const parts = candidates.map((candidate) => {
    const source = sourceLabel(candidate.source, t);
    if (!candidate.installed) {
      return t("errors.noEligibleRoute.notInstalled", { source });
    }
    const reason = candidate.reason
      ? reasonLabel(candidate.reason, t)
      : t("reasons.unknown");
    const used =
      candidate.usedPercent === null
        ? unavailable
        : `${Math.round(candidate.usedPercent * 100) / 100}%`;
    const target =
      candidate.targetPercent === null
        ? unavailable
        : `${Math.round(candidate.targetPercent * 100) / 100}%`;
    const override = candidate.override
      ? `${overrideModeLabel(candidate.override.mode, t)} -> ${formatDateTime(candidate.override.expiresAt, locale, unavailable)}`
      : t("overrideModes.none");
    return t("errors.noEligibleRoute.candidateDetail", {
      source,
      reason,
      used,
      target,
      reserve: candidate.reservePercent,
      override,
    });
  });
  return t("errors.noEligibleRoute.header", {
    summary: parts.length > 0 ? parts.join("; ") : unavailable,
  });
}
