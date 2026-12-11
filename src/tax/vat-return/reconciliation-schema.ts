import { z } from "zod";

const findingSchema = z.object({
  source: z.enum([
    "invoice",
    "creditNote",
    "bill",
    "expenseReport",
    "supplierCreditNote",
  ]),
  sourceId: z.uuid().nullable(),
  reference: z.string(),
  journalEntryId: z.uuid().nullable(),
  reversal: z.boolean(),
  date: z.iso.date(),
  taxDate: z.iso.date().nullable(),
  lineId: z.uuid().nullable(),
  lineNumber: z.number().int().positive().nullable(),
  description: z.string().nullable(),
  rate: z.number().nullable(),
  currency: z.string().nullable(),
  kind: z.enum(["source", "input", "output", "review"]),
  reason: z.enum([
    "sourceAmount",
    "postedAmount",
    "unresolvedRate",
    "missingHistory",
    "missingLines",
    "sourceTotals",
    "missingPosting",
    "postingLink",
    "postingPeriod",
    "postingCurrency",
    "reversalLink",
    "reverseCharge",
    "reversalAmount",
  ]),
  expected: z.number().nullable(),
  actual: z.number().nullable(),
});

export const reconciliationSchema = z.object({
  profileAvailable: z.boolean(),
  checked: z.number().int().nonnegative(),
  affected: z.number().int().nonnegative(),
  findings: z.array(findingSchema),
  totals: z.array(
    z.object({
      currency: z.string(),
      source: z.number(),
      input: z.number(),
      output: z.number(),
    }),
  ),
});

export type VatReconciliation = z.infer<typeof reconciliationSchema>;
export type VatFinding = z.infer<typeof findingSchema>;
