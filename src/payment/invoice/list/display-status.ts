import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";
import { z } from "zod";

import type { InvoiceStatusDB } from "../../enum";
import { InvoiceStatus } from "../../enum";
import { scopedTranslation } from "./i18n";

export const {
  enum: InvoiceDisplayStatus,
  options: invoiceDisplayStatusOptions,
} = createEnumOptions(scopedTranslation, {
  ...InvoiceStatus,
  OVERDUE: "widget.overdue",
  PARTLY_PAID: "widget.partlyPaid",
  CREDIT_NOTE: "widget.creditNote",
});

export const invoiceDisplayStatusSchema = z.enum(InvoiceDisplayStatus);

export function deriveInvoiceDisplayStatus(row: {
  status: (typeof InvoiceStatusDB)[number];
  amount: string;
  amountPaid: number;
  amountDue: number;
  isOverdue: boolean;
}): z.infer<typeof invoiceDisplayStatusSchema> {
  if (row.isOverdue) {
    return InvoiceDisplayStatus.OVERDUE;
  }
  if (row.amountPaid > 0 && row.amountDue > 0) {
    return InvoiceDisplayStatus.PARTLY_PAID;
  }
  if (Number(row.amount) < 0 && row.status === InvoiceStatus.OPEN) {
    return InvoiceDisplayStatus.CREDIT_NOTE;
  }
  return row.status;
}
