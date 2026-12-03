import { z } from "zod";

const sessionId = z.string().regex(/^cs_live_[a-zA-Z0-9]+$/u);
const invoiceId = z.string().regex(/^in_[a-zA-Z0-9]+$/u);
const intentId = z.string().regex(/^pi_[a-zA-Z0-9]+$/u);
const accountId = z.string().regex(/^acct_[a-zA-Z0-9]+$/u);
const currency = z
  .string()
  .regex(/^[a-zA-Z]{3}$/u)
  .transform((value) => value.toUpperCase());
const positiveMinor = z.number().int().positive();
const liveStripeEvent = z.object({
  id: z.string().regex(/^evt_[a-zA-Z0-9]+$/u),
  livemode: z.literal(true),
  account: accountId.nullish(),
  type: z.string(),
  data: z.object({ object: z.json() }),
});
const subscriptionCheckout = z.object({
  id: sessionId,
  invoice: invoiceId,
  mode: z.literal("subscription"),
  payment_status: z.literal("paid"),
  amount_total: positiveMinor,
  currency,
});
const paidInvoicePayment = z.object({
  invoice: invoiceId,
  status: z.literal("paid"),
  amount_paid: positiveMinor,
  currency,
  payment: z.object({
    type: z.literal("payment_intent"),
    payment_intent: intentId,
  }),
});

export interface StripeInvoiceLink {
  merchantId: string;
  invoiceId: string;
  currency: string;
  grossMinor: number;
  checkoutId?: string;
  paymentIntentId?: string;
}

/** Additional signed IDs that correlate an invoice to a checkout or captured intent. */
export function readStripeInvoiceLink(
  body: z.infer<ReturnType<typeof z.json>>,
  deliveryId: string,
  credentialId: string,
): StripeInvoiceLink | undefined {
  const parsed = liveStripeEvent.safeParse(body);
  if (!parsed.success || parsed.data.id !== deliveryId) {
    return undefined;
  }
  const event = parsed.data;
  const merchantId = `live:${event.account ?? credentialId}`;
  if (
    event.type === "checkout.session.completed" ||
    event.type === "checkout.session.async_payment_succeeded"
  ) {
    const checkout = subscriptionCheckout.safeParse(event.data.object);
    return checkout.success
      ? {
          merchantId,
          invoiceId: checkout.data.invoice,
          currency: checkout.data.currency,
          grossMinor: checkout.data.amount_total,
          checkoutId: checkout.data.id,
        }
      : undefined;
  }
  if (event.type === "invoice_payment.paid") {
    const payment = paidInvoicePayment.safeParse(event.data.object);
    return payment.success
      ? {
          merchantId,
          invoiceId: payment.data.invoice,
          currency: payment.data.currency,
          grossMinor: payment.data.amount_paid,
          paymentIntentId: payment.data.payment.payment_intent,
        }
      : undefined;
  }
  return undefined;
}
