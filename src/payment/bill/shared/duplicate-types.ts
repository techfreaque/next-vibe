import { z } from "zod";

import { BillStatusDB } from "../../enum";

export const billDuplicateRecordSchema = z.object({
  id: z.uuid(),
  reference: z.string().nullable(),
  supplier: z.string(),
  date: z.iso.date(),
  currency: z.string(),
  total: z.string(),
  status: z.enum(BillStatusDB),
  source: z.enum([
    "manual",
    "mailbox",
    "imported",
    "bank",
    "purchaseOrder",
    "supplierEvidence",
  ]),
  archived: z.boolean(),
  reversed: z.boolean(),
});

export const billDuplicateEvidenceSchema = z.object({
  original: z.boolean(),
  reference: z.boolean(),
  referenceVariant: z.boolean(),
  sameAmountAndDate: z.boolean(),
});

export const billDuplicatePairSchema = z.object({
  first: billDuplicateRecordSchema,
  second: billDuplicateRecordSchema,
  evidence: billDuplicateEvidenceSchema,
  exact: z.boolean(),
});

export const billDuplicateReportSchema = z.object({
  pairs: billDuplicatePairSchema.array(),
  hasMore: z.boolean(),
});

export const scheduledBillDuplicateReportSchema =
  billDuplicateReportSchema.extend({
    reviewedAt: z.iso.datetime(),
  });

export type BillDuplicateRecord = z.infer<typeof billDuplicateRecordSchema>;
export type BillDuplicatePair = z.infer<typeof billDuplicatePairSchema>;
export type BillDuplicateReport = z.infer<typeof billDuplicateReportSchema>;
export type ScheduledBillDuplicateReport = z.infer<
  typeof scheduledBillDuplicateReportSchema
>;
