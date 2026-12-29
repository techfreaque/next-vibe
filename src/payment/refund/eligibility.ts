import { z } from "zod";

import type { paymentTransactions } from "../db";
import { CheckoutMode, PaymentProvider, PaymentStatus } from "../enum";

interface RefundableTransaction {
  provider: string;
  status: string;
  mode: string;
  amount: string | number;
  providerPaymentIntentId: string | null;
  providerSessionId: string | null;
}

const adminWhopRefundSchema = z.object({
  adminWhopRefund: z.object({
    key: z.string(),
    state: z.literal("unclear").default("unclear"),
    amountMinor: z.number().int().positive(),
    remainingMinor: z.number().int().positive(),
    currency: z.string(),
    membershipId: z.string().nullable(),
    reason: z.string().nullable(),
    startedAt: z.number(),
  }),
});

export type WhopRefundIntent = z.infer<
  typeof adminWhopRefundSchema
>["adminWhopRefund"];

export function readWhopRefundIntent(
  metadata: (typeof paymentTransactions.$inferSelect)["metadata"],
): WhopRefundIntent | undefined {
  return adminWhopRefundSchema.safeParse(metadata).data?.adminWhopRefund;
}

export function canStartStripeRefund(
  transaction: RefundableTransaction,
): boolean {
  const amount = Number(transaction.amount);
  return (
    transaction.provider === PaymentProvider.STRIPE &&
    transaction.status === PaymentStatus.SUCCEEDED &&
    transaction.mode !== CheckoutMode.SETUP &&
    Number.isFinite(amount) &&
    amount > 0 &&
    (transaction.providerPaymentIntentId?.startsWith("pi_") === true ||
      transaction.providerSessionId?.startsWith("cs_") === true)
  );
}

export function canStartRefund(transaction: RefundableTransaction): boolean {
  const amount = Number(transaction.amount);
  return transaction.provider === PaymentProvider.WHOP
    ? transaction.status === PaymentStatus.SUCCEEDED &&
        transaction.mode !== CheckoutMode.SETUP &&
        Number.isFinite(amount) &&
        amount > 0 &&
        transaction.providerPaymentIntentId?.startsWith("pay_") === true
    : canStartStripeRefund(transaction);
}
