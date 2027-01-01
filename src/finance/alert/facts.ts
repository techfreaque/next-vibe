import { z } from "zod";

import { AlertSeverityDB, FinanceAlertTypeDB, FinanceSourceDB } from "../enum";

/** One finding of the monitor, with the numbers that led to it. */
const alertItemSchema = z.object({
  type: z.enum(FinanceAlertTypeDB),
  severity: z.enum(AlertSeverityDB),
  subject: z.string(),
  dedupKey: z.string(),
  metadata: z.record(
    z.string(),
    z.union([z.string(), z.number(), z.boolean(), z.null()]),
  ),
});

export const providerAlertFactsSchema = z.object({
  provider: z.enum(FinanceSourceDB),
  item: alertItemSchema,
});

/** What pushed a provider or model below the margin we need. */
const marginFindingSchema = z.object({
  name: z.string(),
  cause: z.enum([
    "paidPrice",
    "shownPrice",
    "ledgerMargin",
    "absorbed",
    "unsettled",
    "unexplained",
  ]),
  netMargin: z.number().nullable(),
  costUsd: z.number(),
  earnedUsd: z.number(),
  missingUsd: z.number(),
});

const priceGapSchema = z.object({
  name: z.string(),
  host: z.string(),
  answers: z.number(),
  listedUsd: z.number(),
  billedUsd: z.number(),
});

export const financeAlertFactsSchema = z.discriminatedUnion("about", [
  z.object({ about: z.literal("findings"), items: z.array(alertItemSchema) }),
  z.object({
    about: z.literal("margin"),
    day: z.string(),
    below: z.array(marginFindingSchema),
    gaps: z.array(priceGapSchema),
  }),
]);

export type AlertItem = z.infer<typeof alertItemSchema>;
export type ProviderAlertFacts = z.infer<typeof providerAlertFactsSchema>;
export type FinanceAlertFacts = z.infer<typeof financeAlertFactsSchema>;
