import { z } from "zod";

import { FlaggedByDB, PaymentAlertEventDB, RefundTriggerDB } from "./enum";

const moneySchema = z.object({ amount: z.string(), currency: z.string() });

/** What happened. The state of the payments is read when the text is written. */
export const paymentAlertFactsSchema = z.object({
  event: z.enum(PaymentAlertEventDB),
  at: z.iso.datetime(),
  userId: z.uuid().nullable(),
  /** The payments this is about: to decide on, given back or disputed. */
  paymentIds: z.array(z.uuid()),
  /** Payments that already go back because of it. */
  returning: z.array(z.uuid()).optional(),
  flaggedBy: z.enum(FlaggedByDB).optional(),
  refund: z
    .object({
      total: moneySchema,
      trigger: z.enum(RefundTriggerDB),
      /** Stored with the protective refund case. */
      reason: z.string().optional(),
      /** Fees of the payment that stay with the provider. */
      fee: moneySchema.nullable(),
      customerTold: z.boolean().nullable(),
    })
    .optional(),
  hold: z
    .object({
      providerPaymentId: z.string(),
      money: moneySchema.nullable(),
      sinceMinutes: z.number(),
    })
    .optional(),
});

export type PaymentAlertFacts = z.infer<typeof paymentAlertFactsSchema>;
