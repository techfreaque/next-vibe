import { z } from "zod";

import { SubscriptionPlanDB } from "./enum";

export const plannedChangeSchema = z.object({
  plan: z.enum(SubscriptionPlanDB),
  at: z.iso.datetime(),
  currency: z.string().regex(/^[A-Z]{3}$/u),
  amountMinor: z.number().int().positive(),
  quoteKey: z.string(),
});

export type PlannedChange = z.infer<typeof plannedChangeSchema>;
