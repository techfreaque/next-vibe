import { z } from "zod";

import { TaxReportDirectionDB } from "./enum";

export const taxReportDocumentSchema = z.object({
  kind: z.enum([
    "invoice",
    "bill",
    "supplierCreditNote",
    "expenseReport",
    "tillSale",
  ]),
  id: z.uuid(),
  reference: z.string().nullable(),
  date: z.iso.date(),
  direction: z.enum(TaxReportDirectionDB),
  rate: z.number().nullable(),
  taxAmount: z.number(),
  taxableAmount: z.number(),
});
