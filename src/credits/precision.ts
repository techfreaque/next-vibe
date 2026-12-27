/** Decimal places shared by ledger amounts, wallet balances, packs and holds. */
export const CREDIT_DECIMAL_PLACES = 6;
export const CREDIT_SCALE = 10 ** CREDIT_DECIMAL_PLACES;

export function toLedgerCredits(credits: number): number {
  return Math.round(credits * CREDIT_SCALE) / CREDIT_SCALE;
}

/** Reserve enough at ledger precision to cover an unrounded estimate. */
export function ceilLedgerCredits(credits: number): number {
  return Math.ceil(credits * CREDIT_SCALE - 1e-9) / CREDIT_SCALE;
}
