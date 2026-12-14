export const CREDITS_PUBLIC_CAP_ALIAS = "credits-public-cap" as const;
export const PUBLIC_CAP_CREDIT_PRECISION = 16;
export const PUBLIC_CAP_CREDIT_SCALE = 6;
export const PUBLIC_CAP_CREDIT_UPPER_BOUND =
  10 ** (PUBLIC_CAP_CREDIT_PRECISION - PUBLIC_CAP_CREDIT_SCALE);

/** Share of the shared daily free-tier pool at which the per-visitor limit activates (50%). */
export const HIGH_DEMAND_START_SHARE = 0.5;

/** Maximum free credits a visitor (or linked IP/account pool) may use in a UTC day once active. */
export const HIGH_DEMAND_DAILY_LIMIT = 20;
