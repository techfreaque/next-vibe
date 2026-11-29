/**
 * Canonical idempotency key for a subscription period's credit grant.
 * Shared by every grant path (invoice handlers, subscription.updated, sync)
 * and by the renewal payment record, so a refund finds the credits it bought.
 *
 * Client+server safe. No imports.
 */
export function subscriptionRenewalSessionKey(
  providerSubscriptionId: string,
  periodEndMs: number,
): string {
  return `renewal_${providerSubscriptionId}_${periodEndMs}`;
}

/**
 * Paid-invoice id for a NOWPayments subscription grant. A NOWPayments
 * "subscription" is one invoice paying one period, so the invoice alone
 * identifies the period. addUserCredits stores it as the ledger grantKey
 * (`subscription-invoice:<id>`, unique), which every grant path for that
 * invoice shares.
 */
export function nowPaymentsInvoiceGrantId(invoiceId: string): string {
  return `nowpayments-${invoiceId}`;
}
