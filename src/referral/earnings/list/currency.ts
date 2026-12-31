/**
 * Earnings are stored in credits (1 credit = 1 USD cent), so credits rows
 * show their USD value like the payout views. Legacy rows keep their ISO code.
 */
export function earningCurrency(currency: string): string {
  return /^[A-Z]{3}$/u.test(currency) ? currency : "USD";
}
