import "server-only";

import { and, desc, eq, inArray, isNull, lt, type SQL, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { type Email, emails } from "@/messenger/messages/db";
import { MessageStatus, MessageType } from "@/messenger/messages/enum";
import {
  recordRecoverableMail,
  type RecoverableMail,
  recoverableMailGap,
  unconfirmedMailCutoff,
} from "@/messenger/providers/email/smtp-client/send-once";

import { paymentInvoices } from "../db";
import { InvoiceStatus } from "../enum";

const resourceId = sql<string>`${emails.metadata}->>'recoverableResourceId'`;
const documentPurpose = "invoice-pdf";
const linkPurpose = "invoice-link";
export const reminderPurpose = "invoice-reminder";

export function invoiceLinkMail(
  id: string,
  locale: CountryLanguage,
  retryId?: string,
): RecoverableMail {
  return {
    key: `invoice-link:${id}`,
    resourceId: id,
    purpose: linkPurpose,
    locale,
    retryId,
  };
}

export function documentMail(
  id: string,
  recipient: string,
  locale: CountryLanguage,
  retryId?: string,
): RecoverableMail {
  return {
    key: `invoice-pdf:${id}:${recipient.toLowerCase()}`,
    resourceId: id,
    purpose: documentPurpose,
    locale,
    retryId,
  };
}

export async function recordRecurringMailIntent(
  tx: Pick<typeof db, "insert">,
  invoiceId: string,
  invoiceNumber: string,
  recipientEmail: string,
  recipientName: string | null,
  locale: CountryLanguage,
): Promise<void> {
  await recordRecoverableMail(
    documentMail(invoiceId, recipientEmail, locale),
    {
      recipientEmail,
      recipientName,
      subject: invoiceNumber,
      senderEmail: "",
      type: MessageType.SYSTEM,
    },
    tx,
  );
}

export async function findInvoiceMailGaps(
  invoiceIds: readonly string[],
): Promise<Map<string, { retryId: string | null }>> {
  const gaps = new Map<string, { retryId: string | null }>();
  if (invoiceIds.length === 0) {
    return gaps;
  }
  const rows = await db
    .select({
      invoiceId: resourceId,
      id: emails.id,
      sentAt: emails.sentAt,
      messageId: emails.messageId,
      updatedAt: emails.updatedAt,
      nextAttemptAt: emails.nextAttemptAt,
      status: emails.status,
      metadata: emails.metadata,
    })
    .from(emails)
    .where(and(inArray(resourceId, invoiceIds), unconfirmed()))
    .orderBy(desc(emails.updatedAt));

  for (const row of rows) {
    const gap = recoverableMailGap(row);
    if (gap && !gaps.has(row.invoiceId)) {
      gaps.set(row.invoiceId, {
        retryId:
          gap === "retryable" &&
          (row.metadata?.recoverablePurpose === documentPurpose ||
            row.metadata?.recoverablePurpose === linkPurpose ||
            row.metadata?.recoverablePurpose === reminderPurpose)
            ? row.id
            : null,
      });
    }
  }
  return gaps;
}

function unconfirmed(): SQL | undefined {
  return and(
    isNull(emails.sentAt),
    isNull(emails.nextAttemptAt),
    inArray(emails.status, [MessageStatus.PENDING, MessageStatus.FAILED]),
    lt(emails.updatedAt, unconfirmedMailCutoff()),
  );
}

export async function readDocumentMailForRetry(
  id: string,
  invoiceId: string,
): Promise<
  (Email & { isInvoiceLink: boolean; isReminder: boolean }) | undefined
> {
  const [row] = await db
    .select()
    .from(emails)
    .where(
      and(
        eq(emails.id, id),
        eq(resourceId, invoiceId),
        inArray(sql<string>`${emails.metadata}->>'recoverablePurpose'`, [
          documentPurpose,
          linkPurpose,
          reminderPurpose,
        ]),
      ),
    );
  if (!row || recoverableMailGap(row) !== "retryable") {
    return undefined;
  }
  return {
    ...row,
    isInvoiceLink: row.metadata?.recoverablePurpose === linkPurpose,
    isReminder: row.metadata?.recoverablePurpose === reminderPurpose,
  };
}

export async function readConfirmedMail(
  id: string,
): Promise<Email | undefined> {
  const [row] = await db.select().from(emails).where(eq(emails.id, id));
  return row?.sentAt ? row : undefined;
}

export async function reportInvoiceMailGaps(
  logger: EndpointLogger,
): Promise<void> {
  const rows = await db
    .selectDistinct({ id: paymentInvoices.id })
    .from(paymentInvoices)
    .innerJoin(emails, eq(resourceId, sql`${paymentInvoices.id}::text`))
    .where(
      and(
        inArray(paymentInvoices.status, [
          InvoiceStatus.OPEN,
          InvoiceStatus.PAID,
        ]),
        sql`not (coalesce(${paymentInvoices.metadata}, '{}'::jsonb) ? 'invoiceMailGapLogged')`,
        unconfirmed(),
      ),
    );
  if (rows.length === 0) {
    return;
  }
  const claimed = await db
    .update(paymentInvoices)
    .set({
      metadata: sql`coalesce(${paymentInvoices.metadata}, '{}'::jsonb) || '{"invoiceMailGapLogged":true}'::jsonb`,
    })
    .where(
      and(
        inArray(
          paymentInvoices.id,
          rows.map(({ id }) => id),
        ),
        sql`not (coalesce(${paymentInvoices.metadata}, '{}'::jsonb) ? 'invoiceMailGapLogged')`,
        sql`exists (select 1 from ${emails} where ${resourceId} = ${paymentInvoices.id}::text and ${unconfirmed()})`,
      ),
    )
    .returning({ id: paymentInvoices.id });
  for (const { id } of claimed) {
    logger.error("Invoice mail was not confirmed as sent", { invoiceId: id });
  }
}
