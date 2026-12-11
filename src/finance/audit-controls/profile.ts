/**
 * Country profiles for the continuous audit controls.
 *
 * Every threshold, window and calendar rule the detectors use comes from one
 * profile entry, picked by the company's country. No detector hardcodes a
 * value and no endpoint is country specific. A country without an entry gets
 * `undefined` and the endpoints show a clear "not configured for this country"
 * state instead of a wrong default.
 *
 * These are internal-control heuristics, not statutory limits. Every profile
 * is a DRAFT that an accountant must review before the numbers are relied on.
 *
 * Pure and client-safe: no db, no server-only imports.
 */

export const AUDIT_PROFILE_COUNTRIES = ["SK", "AT", "DE"] as const;

export type AuditProfileCountry = (typeof AUDIT_PROFILE_COUNTRIES)[number];

export interface AuditControlProfile {
  id: string;
  country: AuditProfileCountry;
  /** Always true: thresholds are drafts that need accountant review. */
  isDraft: true;
  /** Monetary thresholds are expressed in this currency only. */
  currency: string;
  /** Non-working days as UTC day numbers (0 = Sunday ... 6 = Saturday). */
  weekendDays: readonly number[];
  journal: {
    /** Smallest entry amount that counts as a "large" round amount. */
    roundAmountMinimum: number;
    /** A large amount is round when it is an exact multiple of this value. */
    roundAmountMultiple: number;
    /** Historical postings an account needs before outlier tests apply. */
    outlierMinHistory: number;
    /** Flag amounts above mean + k * standard deviation. */
    outlierStddevMultiplier: number;
    /** Flag amounts at or above this multiple of the median. */
    outlierMedianMultiple: number;
    /** Share of history on the normal side that makes the other side unusual. */
    unusualSideMinShare: number;
  };
  supplier: {
    /** Bills below this amount skip the approval step. */
    approvalThreshold: number;
    /** Bills inside this many days are tested as one split purchase. */
    splitWindowDays: number;
    /** Same-amount bills inside this many days are tested as duplicates. */
    duplicateWindowDays: number;
  };
  cutoff: {
    /** Items recorded this many days after period end are cut-off candidates. */
    lookaheadDays: number;
  };
  margin: {
    /** Margin drop in basis points that opens a finding. */
    dropBps: number;
    mediumDropBps: number;
    highDropBps: number;
  };
  weakness: {
    /** Quick ratio (L2) below this value is a weakness. */
    quickRatioMinimum: number;
    quickRatioHighBelow: number;
    /** Debt ratio (liabilities / assets) above this value is a weakness. */
    debtRatioMaximum: number;
    debtRatioHighAbove: number;
  };
  ratio: {
    /** Relative period-over-period move that is an anomaly (0.5 = 50 %). */
    jumpFraction: number;
    highJumpFraction: number;
    /** Ratios with a smaller absolute prior value are too noisy to compare. */
    minAbsPriorValue: number;
  };
}

function euroDraftProfile(country: AuditProfileCountry): AuditControlProfile {
  return {
    id: `${country}_AUDIT_CONTROLS_DRAFT_2026`,
    country,
    isDraft: true,
    currency: "EUR",
    weekendDays: [0, 6],
    journal: {
      roundAmountMinimum: 1000,
      roundAmountMultiple: 1000,
      outlierMinHistory: 4,
      outlierStddevMultiplier: 3,
      outlierMedianMultiple: 5,
      unusualSideMinShare: 0.9,
    },
    supplier: {
      approvalThreshold: 5000,
      splitWindowDays: 3,
      duplicateWindowDays: 7,
    },
    cutoff: { lookaheadDays: 30 },
    margin: { dropBps: 500, mediumDropBps: 1000, highDropBps: 1500 },
    weakness: {
      quickRatioMinimum: 1,
      quickRatioHighBelow: 0.5,
      debtRatioMaximum: 0.85,
      debtRatioHighAbove: 1,
    },
    ratio: { jumpFraction: 0.5, highJumpFraction: 1, minAbsPriorValue: 0.05 },
  };
}

const PROFILES: Record<AuditProfileCountry, AuditControlProfile> = {
  SK: euroDraftProfile("SK"),
  AT: euroDraftProfile("AT"),
  DE: euroDraftProfile("DE"),
};

function isProfileCountry(value: string): value is AuditProfileCountry {
  return AUDIT_PROFILE_COUNTRIES.some((country) => country === value);
}

/** Returns the profile for a company country, or undefined when unconfigured. */
export function resolveAuditControlProfile(
  country: string | null | undefined,
): AuditControlProfile | undefined {
  const normalized = country?.trim().toUpperCase();
  if (!normalized || !isProfileCountry(normalized)) {
    return undefined;
  }
  return PROFILES[normalized];
}

export type AuditProfileState =
  | { configured: true; profile: AuditControlProfile }
  | { configured: false; reason: "country" | "currency" };

/**
 * The profile only applies when the company books in the profile currency, so
 * a monetary threshold is never compared against another currency.
 */
export function resolveAuditProfileState(
  country: string | null | undefined,
  companyCurrency: string | null | undefined,
): AuditProfileState {
  const profile = resolveAuditControlProfile(country);
  if (!profile) {
    return { configured: false, reason: "country" };
  }
  if (
    (companyCurrency ?? profile.currency).toUpperCase() !== profile.currency
  ) {
    return { configured: false, reason: "currency" };
  }
  return { configured: true, profile };
}
