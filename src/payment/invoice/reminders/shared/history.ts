import "server-only";

import { and, desc, eq, isNotNull } from "drizzle-orm";
import { db } from "next-vibe/database";

import { paymentInvoiceReminderDeliveries, type ReminderStage } from "../db";

/** Reminder emails that left for this invoice, newest first. */
export async function listSentReminders(invoiceId: string): Promise<
  {
    id: string;
    sentAt: string;
    stage: ReminderStage;
    recipientEmail: string | null;
  }[]
> {
  const rows = await db
    .select({
      id: paymentInvoiceReminderDeliveries.id,
      sentAt: paymentInvoiceReminderDeliveries.sentAt,
      stage: paymentInvoiceReminderDeliveries.stage,
      recipientEmail: paymentInvoiceReminderDeliveries.recipientEmail,
    })
    .from(paymentInvoiceReminderDeliveries)
    .where(
      and(
        eq(paymentInvoiceReminderDeliveries.invoiceId, invoiceId),
        eq(paymentInvoiceReminderDeliveries.status, "sent"),
        isNotNull(paymentInvoiceReminderDeliveries.sentAt),
      ),
    )
    .orderBy(desc(paymentInvoiceReminderDeliveries.sentAt));
  return rows.flatMap((row) =>
    row.sentAt ? [{ ...row, sentAt: row.sentAt.toISOString() }] : [],
  );
}
