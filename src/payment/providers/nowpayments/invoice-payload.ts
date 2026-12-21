/**
 * Request body for NOWPayments `POST /v1/invoice`.
 *
 * `customer_email` prefills the ChangeNOW Pro wallet signup that card payers
 * go through on the hosted page (NOWPayments support, 2026-12). Only a
 * confirmed address is sent; guests and unconfirmed accounts send none, and
 * neither does a buyer who unticked "fill in my email" at checkout
 * (`prefillEmail: false`, privacy policy: ChangeNOW).
 */
export interface NowPaymentsInvoicePayload {
  price_amount: number;
  price_currency: string;
  order_id: string;
  order_description: string;
  ipn_callback_url: string;
  success_url: string;
  cancel_url: string;
  partially_paid_url: string;
  is_fee_paid_by_user: boolean;
  customer_email?: string;
}

export interface NowPaymentsInvoiceBuyer {
  email: string;
  emailVerified: boolean;
}

export function buildNowPaymentsInvoicePayload(
  invoice: Omit<NowPaymentsInvoicePayload, "customer_email">,
  buyer: NowPaymentsInvoiceBuyer | undefined,
  prefillEmail: boolean,
): NowPaymentsInvoicePayload {
  const email = prefillEmail && buyer?.emailVerified ? buyer.email.trim() : "";
  return email ? { ...invoice, customer_email: email } : invoice;
}
