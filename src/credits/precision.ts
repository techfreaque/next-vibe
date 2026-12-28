/** Decimal places shared by ledger amounts, wallet balances, packs and holds. */
export const CREDIT_DECIMAL_PLACES = 6;
export const CREDIT_SCALE = 10 ** CREDIT_DECIMAL_PLACES;

export function toLedgerCredits(credits: number): number {
  return Math.round(credits * CREDIT_SCALE) / CREDIT_SCALE;
}

/** Digits a price keeps: "14.2", "114", "0.00517". */
const PRICE_DIGITS = 3;
/** Digits read from the exact price; float noise sits behind them. */
const EXACT_DIGITS = 10;

/**
 * The price of one unit or one use: three significant digits, rounded up, so
 * no price rises by 1 % and none falls below its margin. What this returns is
 * both shown and charged. Token charges stay exact and use it for display only.
 */
export function roundPrice(credits: number): number {
  if (!(credits > 0) || !Number.isFinite(credits)) {
    return 0;
  }
  const [mantissa = "0", exponent = "0"] = credits
    .toExponential(EXACT_DIGITS - 1)
    .split("e");
  const digits = Math.ceil(
    Number(mantissa.replace(".", "")) / 10 ** (EXACT_DIGITS - PRICE_DIGITS),
  );
  return Number(`${digits}e${Number(exponent) - (PRICE_DIGITS - 1)}`);
}

/** Reserve enough at ledger precision to cover an unrounded estimate. */
export function ceilLedgerCredits(credits: number): number {
  return Math.ceil(credits * CREDIT_SCALE - 1e-9) / CREDIT_SCALE;
}
