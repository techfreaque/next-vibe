import { z } from "zod";

import { SubscriptionPlanDB } from "./enum";

/** What the card is charged at a renewal, in the charged currency. */
export const renewalChargeSchema = z.object({
  currency: z.string().regex(/^[A-Z]{3}$/u),
  amountMinor: z.number().int().positive(),
});

export type RenewalCharge = z.infer<typeof renewalChargeSchema>;

export const plannedChangeSchema = renewalChargeSchema.extend({
  plan: z.enum(SubscriptionPlanDB),
  at: z.iso.datetime(),
  quoteKey: z.string(),
});

export type PlannedChange = z.infer<typeof plannedChangeSchema>;
