/**
 * Invoice Get Repository
 * Retrieves a single invoice with its lines, verifying company membership
 */

import "server-only";

import { and, desc, eq, inArray, isNull, or, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";
import { accountNameSql } from "next-vibe/identity/user/names";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import {
  accountNodes,
  journalEntries,
  journalEntryLines,
} from "@/chart-of-accounts/db";
import {
  AccountSubtype,
  JournalEntryStatus,
  JournalSourceType,
  ledgerEntryStatuses,
  LineType,
} from "@/chart-of-accounts/enum";
import { automaticPostingAccountOrder } from "@/chart-of-accounts/shared/auto-post";
import { accountingDateSchema } from "@/chart-of-accounts/shared/calendar-date";
import { companyPosting } from "@/chart-of-accounts/shared/company-chart";
import { templateAccountLabel } from "@/chart-of-accounts/templates/labels";
import { companies } from "@/companies/db";
import { contactPartners } from "@/contacts/db";
import {
  getInvoiceOpenBalanceParts,
  readCustomerCreditCents,
} from "@/finance/document-balance";
import { getDocumentAccess } from "@/finance/document-company-scope";
import { lineShape } from "@/finance/line-shape";
import { VatTreatmentDB } from "@/tax/compliance/enum";
import { getLineSettlementPolicy } from "@/tax/line-settlement";

import {
  paymentAccountingEvidence,
  paymentAccountingPostings,
} from "../../../accounting/db";
import { accountingDocumentId } from "../../../accounting/sale-document";
import {
  documentEmailDeliveries,
  paymentEstimates,
  paymentInvoiceLines,
  paymentInvoiceReceipts,
  paymentInvoices,
} from "../../../db";
import { findInvoiceMailGaps } from "../../../document-delivery/mail-state";
import { EstimateStatus, InvoiceStatus } from "../../../enum";
import { listSentReminders } from "../../reminders/shared/history";
import { readActiveInvoiceReminderHold } from "../../reminders/shared/state";
import { buildInvoiceViewUrl } from "../../shared/view-token";
import {
  getCustomerAdvanceBalance,
  invoiceCustomerKey,
} from "../apply-advance/advances";
import { invoiceMailClaimSchema } from "../send/delivery-state";
import { listInvoiceReminders } from "../send-reminder/history";
import type {
  InvoiceGetResponseOutput,
  InvoiceGetUrlPathParams,
} from "./definition";
import { scopedTranslation } from "./i18n";

const supplySchema = z.object({
  supplyDate: accountingDateSchema.optional().catch(undefined),
  vatTreatment: z.enum(VatTreatmentDB).optional().catch(undefined),
});

/** Supply date and VAT treatment as chosen on the draft. */
function savedSupply(
  metadata: Parameters<typeof supplySchema.safeParse>[0],
): Pick<InvoiceGetResponseOutput, "supplyDate" | "vatTreatment"> {
  return supplySchema.safeParse(metadata).data ?? {};
}

export class InvoiceGetRepository {
  static async getInvoice(
    userId: string,
    urlPathParams: InvoiceGetUrlPathParams,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<InvoiceGetResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);

    try {
      const [invoice] = await db
        .select()
        .from(paymentInvoices)
        .where(eq(paymentInvoices.id, urlPathParams.invoiceId))
        .limit(1);

      if (!invoice) {
        return fail({
          message: t("get.errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }

      const access = await getDocumentAccess(userId, invoice);
      if (!access) {
        return fail({
          message: t("get.errors.forbidden.title"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }

      const lines = await db
        .select()
        .from(paymentInvoiceLines)
        .where(eq(paymentInvoiceLines.invoiceId, invoice.id))
        .orderBy(paymentInvoiceLines.sortOrder);

      const metadataSchema = z.object({ customerId: z.string().optional() });
      const parsedMeta = metadataSchema.safeParse(invoice.metadata);
      const savedCustomer = z
        .object({ customerName: z.string().trim().min(1) })
        .safeParse(invoice.metadata);
      const customerId = parsedMeta.success
        ? (parsedMeta.data.customerId ?? null)
        : null;

      const quoteOrigin = z
        .object({ estimateId: z.uuid() })
        .safeParse(invoice.metadata);
      const [sourceEstimate] =
        invoice.companyId && quoteOrigin.success
          ? await db
              .select({
                id: paymentEstimates.id,
                number: paymentEstimates.estimateNumber,
              })
              .from(paymentEstimates)
              .where(
                and(
                  eq(paymentEstimates.id, quoteOrigin.data.estimateId),
                  eq(paymentEstimates.companyId, invoice.companyId),
                  eq(paymentEstimates.invoiceId, invoice.id),
                  eq(paymentEstimates.status, EstimateStatus.CONVERTED),
                ),
              )
              .limit(1)
          : [];

      const [customer] =
        customerId && z.uuid().safeParse(customerId).success
          ? await db
              .select({ name: accountNameSql(users) })
              .from(users)
              .where(eq(users.id, customerId))
              .limit(1)
          : [];

      const [partner] =
        invoice.partnerId && invoice.companyId
          ? await db
              .select({ name: contactPartners.name })
              .from(contactPartners)
              .where(
                and(
                  eq(contactPartners.id, invoice.partnerId),
                  eq(contactPartners.companyId, invoice.companyId),
                ),
              )
              .limit(1)
          : [];

      const {
        payments,
        credits,
        paymentJoin,
        creditJoin,
        amountPaid,
        openAmount,
      } = getInvoiceOpenBalanceParts(
        db,
        invoice.companyId ?? undefined,
        invoice.currency,
      );
      const [balance] = await db
        .select({ amountPaid, openAmount, issuedCredit: credits.credited })
        .from(paymentInvoices)
        .leftJoin(payments, paymentJoin)
        .leftJoin(credits, creditJoin)
        .where(eq(paymentInvoices.id, invoice.id));
      const paymentAccounts =
        access.canManage &&
        invoice.companyId &&
        invoice.status === InvoiceStatus.OPEN &&
        Number(invoice.amount) > 0
          ? await db
              .select({
                name: accountNodes.name,
                code: accountNodes.code,
                country: companies.country,
                subtype: accountNodes.subtype,
              })
              .from(accountNodes)
              .innerJoin(companies, eq(companies.id, accountNodes.companyId))
              .where(
                and(
                  eq(accountNodes.companyId, invoice.companyId),
                  eq(accountNodes.isActive, true),
                  eq(accountNodes.isPostable, true),
                  inArray(accountNodes.subtype, [
                    AccountSubtype.BANK,
                    AccountSubtype.CASH,
                  ]),
                ),
              )
              .orderBy(
                ...automaticPostingAccountOrder(
                  await companyPosting(db, invoice.companyId),
                ),
              )
          : undefined;
      const paymentAccountName = (subtype: string): string | undefined => {
        const account = paymentAccounts?.find(
          (item) => item.subtype === subtype,
        );
        return (
          account &&
          templateAccountLabel(
            account.country,
            account.code,
            account.name,
            locale,
          )
        );
      };
      const receipts = invoice.companyId
        ? await InvoiceGetRepository.listJournalReceipts({
            ...invoice,
            companyId: invoice.companyId,
          })
        : [];
      const voidReversal =
        invoice.status === InvoiceStatus.VOID &&
        invoice.companyId &&
        invoice.journalEntryId
          ? await InvoiceGetRepository.findVoidReversal(
              invoice.id,
              invoice.companyId,
              invoice.journalEntryId,
            )
          : undefined;
      const refunds = invoice.companyId
        ? await InvoiceGetRepository.listRefunds(invoice.id, invoice.companyId)
        : [];
      // The balance is net of refunds; people read "paid" as what came in.
      const recordedPayments =
        Math.round(
          (Number(balance?.amountPaid ?? 0) +
            refunds.reduce((sum, refund) => sum + refund.amount, 0)) *
            100,
        ) / 100;
      const creditOrigin = z
        .object({ originalInvoiceId: z.uuid() })
        .safeParse(invoice.metadata);
      const [creditedInvoice] =
        invoice.companyId && creditOrigin.success
          ? await db
              .select({
                id: paymentInvoices.id,
                number: paymentInvoices.invoiceNumber,
                status: paymentInvoices.status,
                openAmount,
              })
              .from(paymentInvoices)
              .leftJoin(payments, paymentJoin)
              .leftJoin(credits, creditJoin)
              .where(
                and(
                  eq(paymentInvoices.id, creditOrigin.data.originalInvoiceId),
                  eq(paymentInvoices.companyId, invoice.companyId),
                ),
              )
          : [];
      const corrections =
        invoice.companyId && !creditOrigin.success
          ? await db
              .select({
                lineId: sql<string>`${paymentInvoices.metadata}->>'correctedLineId'`,
                priceChange: paymentInvoiceLines.unitPrice,
              })
              .from(paymentInvoices)
              .innerJoin(
                paymentInvoiceLines,
                eq(paymentInvoiceLines.invoiceId, paymentInvoices.id),
              )
              .where(
                and(
                  eq(paymentInvoices.companyId, invoice.companyId),
                  eq(paymentInvoices.status, InvoiceStatus.OPEN),
                  eq(paymentInvoices.currency, invoice.currency),
                  sql`${paymentInvoices.amount} < 0`,
                  sql`${paymentInvoices.metadata}->>'originalInvoiceId' = ${invoice.id}`,
                  sql`${paymentInvoices.metadata}->>'correctedLineId' is not null`,
                ),
              )
          : [];
      const priceChanges = new Map(
        corrections.map(({ lineId, priceChange }) => [lineId, priceChange]),
      );
      // What a credit note gives back is settled on the invoice it corrects.
      const ledgerInvoice =
        access.canManage && invoice.companyId && !creditOrigin.success
          ? { ...invoice, companyId: invoice.companyId }
          : undefined;
      const customerCredit = ledgerInvoice
        ? (await readCustomerCreditCents(db, ledgerInvoice)) / 100
        : undefined;
      const customerKey = invoiceCustomerKey(invoice);
      const availableAdvance =
        ledgerInvoice && customerKey && invoice.status === InvoiceStatus.OPEN
          ? Math.max(
              0,
              (
                await getCustomerAdvanceBalance(
                  db,
                  ledgerInvoice.companyId,
                  customerKey,
                  invoice.currency,
                )
              ).amount,
            )
          : undefined;
      const sameCustomer = invoice.partnerId
        ? eq(paymentInvoices.partnerId, invoice.partnerId)
        : customerId
          ? sql`${paymentInvoices.metadata}->>'customerId' = ${customerId}`
          : undefined;
      const [customerBalance] =
        ledgerInvoice && sameCustomer
          ? await db
              .select({ open: sql<string>`coalesce(sum(${openAmount}), 0)` })
              .from(paymentInvoices)
              .leftJoin(payments, paymentJoin)
              .leftJoin(credits, creditJoin)
              .where(
                and(
                  eq(paymentInvoices.companyId, ledgerInvoice.companyId),
                  eq(paymentInvoices.currency, invoice.currency),
                  eq(paymentInvoices.status, InvoiceStatus.OPEN),
                  sameCustomer,
                ),
              )
          : [];
      const reminderHold =
        access.canManage &&
        invoice.companyId &&
        invoice.status === InvoiceStatus.OPEN
          ? await readActiveInvoiceReminderHold(invoice.companyId, invoice.id)
          : undefined;
      const recentReminders = access.canManage
        ? await listInvoiceReminders(invoice.id, invoice.companyId)
        : undefined;

      const sentReminders = access.canManage
        ? await listSentReminders(invoice.id)
        : undefined;

      const sentEmails = access.canManage
        ? await db
            .select({
              id: documentEmailDeliveries.id,
              sentAt: documentEmailDeliveries.sentAt,
              recipientEmail: documentEmailDeliveries.recipientEmail,
            })
            .from(documentEmailDeliveries)
            .where(
              and(
                eq(documentEmailDeliveries.documentId, invoice.id),
                eq(
                  documentEmailDeliveries.documentType,
                  invoice.providerInvoiceId?.startsWith("CN-")
                    ? "credit_note"
                    : "invoice",
                ),
                eq(documentEmailDeliveries.status, "sent"),
              ),
            )
            .orderBy(desc(documentEmailDeliveries.sentAt))
            .limit(50)
        : [];
      const linkMail = access.canManage
        ? z
            .object({ invoiceEmailDelivery: invoiceMailClaimSchema })
            .safeParse(invoice.metadata).data?.invoiceEmailDelivery
        : undefined;

      const remainingCredit =
        Math.max(
          0,
          Math.round(Number(invoice.amount) * 100) -
            Math.round(Number(balance?.issuedCredit ?? 0) * 100),
        ) / 100;
      const mailGap =
        access.canManage &&
        (invoice.status === InvoiceStatus.OPEN ||
          invoice.status === InvoiceStatus.PAID)
          ? (await findInvoiceMailGaps([invoice.id])).get(invoice.id)
          : undefined;
      return success({
        id: invoice.id,
        mailGap,
        invoiceNumber: invoice.invoiceNumber,
        customerViewUrl:
          access.canManage &&
          invoice.status === InvoiceStatus.VOID &&
          invoice.invoiceNumber
            ? buildInvoiceViewUrl(invoice.id)
            : undefined,
        companyName: access.companyName,
        canManage: access.canManage,
        canCreateCreditNote:
          invoice.companyId !== null &&
          access.canManage &&
          remainingCredit > 0 &&
          (invoice.status === InvoiceStatus.OPEN ||
            invoice.status === InvoiceStatus.PAID),
        remainingCredit,
        companyId: invoice.companyId ?? null,
        customerId,
        partnerId: invoice.partnerId,
        customerName:
          partner?.name ??
          customer?.name ??
          (savedCustomer.success ? savedCustomer.data.customerName : null),
        sourceEstimate,
        creditedInvoice: creditedInvoice && {
          id: creditedInvoice.id,
          number: creditedInvoice.number,
          amountDue:
            creditedInvoice.status === InvoiceStatus.OPEN
              ? Number(creditedInvoice.openAmount)
              : 0,
        },
        invoiceSequenceNumber: invoice.invoiceSequenceNumber ?? null,
        currency: invoice.currency,
        paymentAccounts: paymentAccounts && {
          bank: paymentAccountName(AccountSubtype.BANK),
          cash: paymentAccountName(AccountSubtype.CASH),
        },
        lineSettlement: getLineSettlementPolicy(
          invoice.currency,
          invoice.metadata,
        ),
        status: invoice.status,
        amount: invoice.amount,
        amountPaid:
          invoice.status === InvoiceStatus.PAID && recordedPayments === 0
            ? Math.max(0, Number(invoice.amount))
            : recordedPayments,
        amountCredited: Number(balance?.issuedCredit ?? 0),
        customerCredit,
        customerOpen: customerBalance && Number(customerBalance.open),
        availableAdvance,
        refunds,
        amountDue:
          invoice.status === InvoiceStatus.OPEN
            ? Number(balance?.openAmount ?? 0)
            : 0,
        invoiceDate: new Date(`${invoice.invoiceDate}T00:00:00.000Z`),
        dueDate: invoice.dueDate ?? null,
        paidAt: invoice.paidAt ?? null,
        notes: invoice.notes ?? null,
        paymentTermsId: invoice.paymentTermsId,
        ...savedSupply(invoice.metadata),
        journalEntryId: invoice.journalEntryId ?? null,
        voidReversal,
        createdAt: invoice.createdAt,
        updatedAt: invoice.updatedAt,
        receipts,
        reminderHold,
        recentReminders,
        sentReminders,
        sentEmails: access.canManage
          ? [
              ...sentEmails.map((email) => ({
                ...email,
                sentAt: email.sentAt.toISOString(),
              })),
              ...(linkMail?.status === "accepted"
                ? [
                    {
                      id: linkMail.attemptId,
                      sentAt: linkMail.updatedAt,
                      recipientEmail: linkMail.recipient,
                    },
                  ]
                : []),
            ]
          : undefined,
        lines: lines.map((l) => ({
          id: l.id,
          description: l.description,
          ...lineShape(l),
          productId: l.productId ?? null,
          quantity: l.quantity,
          unitPrice: l.unitPrice,
          correctedUnitPrice: priceChanges.has(l.id)
            ? Math.round(
                (l.unitPrice + (priceChanges.get(l.id) ?? 0)) * 10_000,
              ) / 10_000
            : undefined,
          taxRate: l.taxRate ?? null,
          taxAmount: l.taxAmount,
          lineTotal: l.lineTotal,
          sortOrder: l.sortOrder ?? null,
          createdAt: l.createdAt,
          updatedAt: l.updatedAt,
        })),
      });
    } catch (error) {
      const parsed = parseError(error);
      logger.error("Failed to get invoice", { error: parsed.message });
      return fail({
        message: t("get.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  private static async findVoidReversal(
    invoiceId: string,
    companyId: string,
    originalId: string,
  ): Promise<InvoiceGetResponseOutput["voidReversal"]> {
    const reversal = alias(journalEntries, "invoice_void_reversal");
    const [linked] = await db
      .select({
        originalEntryNumber: journalEntries.entryNumber,
        entryId: reversal.id,
        entryNumber: reversal.entryNumber,
        effectiveDate: reversal.date,
      })
      .from(journalEntries)
      .innerJoin(
        reversal,
        and(
          eq(reversal.id, journalEntries.reversedById),
          eq(reversal.reversalOfId, journalEntries.id),
          eq(reversal.companyId, companyId),
          eq(reversal.sourceType, JournalSourceType.AR_INVOICE),
          eq(reversal.sourceId, invoiceId),
          eq(reversal.status, JournalEntryStatus.POSTED),
        ),
      )
      .where(
        and(
          eq(journalEntries.id, originalId),
          eq(journalEntries.companyId, companyId),
          eq(journalEntries.sourceType, JournalSourceType.AR_INVOICE),
          eq(journalEntries.sourceId, invoiceId),
          eq(journalEntries.status, JournalEntryStatus.REVERSED),
          isNull(journalEntries.reversalOfId),
        ),
      )
      .limit(1);
    return linked;
  }

  /** Money given back or kept as advance after the invoice was paid. */
  private static async listRefunds(
    invoiceId: string,
    companyId: string,
  ): Promise<NonNullable<InvoiceGetResponseOutput["refunds"]>> {
    const rows = await db
      .select({
        entryId: journalEntries.id,
        entryNumber: journalEntries.entryNumber,
        date: journalEntries.date,
        amount:
          sql`coalesce(sum(${journalEntryLines.amount}) filter (where ${accountNodes.subtype} = ${AccountSubtype.ACCOUNTS_RECEIVABLE}), 0)`.mapWith(
            Number,
          ),
        keptAsAdvance: sql<boolean>`bool_or(${accountNodes.subtype} = ${AccountSubtype.CUSTOMER_ADVANCE})`,
      })
      .from(journalEntries)
      .innerJoin(
        journalEntryLines,
        eq(journalEntryLines.journalEntryId, journalEntries.id),
      )
      .innerJoin(accountNodes, eq(accountNodes.id, journalEntryLines.accountId))
      .where(
        and(
          eq(journalEntries.companyId, companyId),
          eq(journalEntries.sourceType, JournalSourceType.AR_REFUND),
          eq(journalEntries.sourceId, invoiceId),
          eq(journalEntries.status, JournalEntryStatus.POSTED),
          isNull(journalEntries.reversedById),
          isNull(journalEntries.reversalOfId),
        ),
      )
      .groupBy(journalEntries.id)
      .orderBy(desc(journalEntries.date), desc(journalEntries.id));
    return rows;
  }

  private static async listJournalReceipts(
    invoice: typeof paymentInvoices.$inferSelect & { companyId: string },
  ): Promise<InvoiceGetResponseOutput["receipts"]> {
    const { id: invoiceId, companyId, currency, journalEntryId } = invoice;
    const evidence = z
      .object({ accountingEvidenceId: z.uuid() })
      .safeParse(invoice.metadata);
    // Direct processor sales debit clearing without a separate AR receipt.
    const [directReceipt] =
      journalEntryId &&
      evidence.success &&
      invoice.providerInvoiceId ===
        accountingDocumentId(evidence.data.accountingEvidenceId)
        ? await db
            .select({
              id: paymentAccountingPostings.journalEntryId,
              provider: paymentAccountingPostings.provider,
              reference: paymentAccountingPostings.externalId,
              grossMinor: paymentAccountingPostings.grossMinor,
            })
            .from(paymentAccountingEvidence)
            .innerJoin(
              paymentAccountingPostings,
              and(
                eq(
                  paymentAccountingPostings.provider,
                  paymentAccountingEvidence.provider,
                ),
                eq(
                  paymentAccountingPostings.merchantId,
                  paymentAccountingEvidence.merchantId,
                ),
                eq(
                  paymentAccountingPostings.externalId,
                  paymentAccountingEvidence.externalId,
                ),
                eq(
                  paymentAccountingPostings.sourceKind,
                  paymentAccountingEvidence.sourceKind,
                ),
              ),
            )
            .where(
              and(
                eq(
                  paymentAccountingEvidence.id,
                  evidence.data.accountingEvidenceId,
                ),
                eq(paymentAccountingPostings.sourceKind, "sale"),
                eq(paymentAccountingPostings.companyId, companyId),
                eq(paymentAccountingPostings.journalEntryId, journalEntryId),
                eq(paymentAccountingPostings.currency, currency),
                isNull(paymentAccountingPostings.receiptEntryId),
              ),
            )
        : [];
    const reversal = alias(journalEntries, "receipt_reversal");
    const rows = await db
      .select({
        entryId: journalEntries.id,
        entryNumber: journalEntries.entryNumber,
        reference: sql<string | null>`(
          select min(${paymentInvoiceReceipts.receiptKey})
          from ${paymentInvoiceReceipts}
          where ${paymentInvoiceReceipts.invoiceId} = ${invoiceId}
            and ${paymentInvoiceReceipts.scopeId} = ${companyId}
            and ${paymentInvoiceReceipts.isCompanyScope}
            and ${paymentInvoiceReceipts.journalEntryId} = ${journalEntries.id}
        )`,
        date: journalEntries.date,
        amount: sql`sum(${journalEntryLines.amount})`.mapWith(Number),
        status: journalEntries.status,
        reversalDate: reversal.date,
        reversalEntryNumber: reversal.entryNumber,
        reversalReason: reversal.memo,
      })
      .from(journalEntries)
      .innerJoin(
        journalEntryLines,
        eq(journalEntryLines.journalEntryId, journalEntries.id),
      )
      .innerJoin(accountNodes, eq(accountNodes.id, journalEntryLines.accountId))
      .leftJoin(
        reversal,
        and(
          eq(reversal.id, journalEntries.reversedById),
          eq(reversal.reversalOfId, journalEntries.id),
          eq(reversal.companyId, companyId),
        ),
      )
      .where(
        and(
          eq(journalEntries.companyId, companyId),
          eq(journalEntries.sourceType, JournalSourceType.AR_PAYMENT),
          inArray(journalEntries.status, ledgerEntryStatuses),
          isNull(journalEntries.reversalOfId),
          eq(journalEntryLines.currency, currency),
          eq(accountNodes.companyId, companyId),
          or(
            and(
              eq(journalEntries.sourceId, invoiceId),
              eq(journalEntryLines.type, LineType.CREDIT),
              eq(accountNodes.subtype, AccountSubtype.ACCOUNTS_RECEIVABLE),
            ),
            directReceipt && eq(journalEntries.id, directReceipt.id),
          ),
        ),
      )
      .groupBy(journalEntries.id, reversal.id)
      .orderBy(desc(journalEntries.date), desc(journalEntries.id));
    return rows.map(({ status, ...row }) => ({
      ...row,
      ...(directReceipt?.id === row.entryId && {
        amount: directReceipt.grossMinor / 100,
        provider: directReceipt.provider,
        reference: directReceipt.reference,
      }),
      reversed:
        status === JournalEntryStatus.REVERSED ||
        row.reversalEntryNumber !== null,
    }));
  }
}
