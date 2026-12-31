/**
 * Books what a provider confirms for a company invoice: full payment, part
 * payment in crypto and refund. Runs BEFORE the product and credit flows and
 * is serialized by lockLedgerCompany + invoice row lock.
 */

import "server-only";

import { createHash } from "node:crypto";

import { and, eq, inArray, sql } from "drizzle-orm";
import {
  type CountryLanguage,
  CountryLanguageValues,
  defaultLocale,
} from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import {
  AccountSubtype,
  JournalSourceType,
  LineType,
} from "@/chart-of-accounts/enum";
import { postJournalEntry } from "@/chart-of-accounts/shared/auto-post";
import {
  type LedgerTransaction,
  lockLedgerCompany,
} from "@/chart-of-accounts/shared/ledger-write";
import { companies } from "@/companies/db";
import {
  companyPaymentSettings,
  paymentInvoiceLines,
  paymentInvoiceReceipts,
  paymentInvoices,
  paymentTransactions,
} from "@/payment/db";
import {
  InvoiceStatus,
  PaymentProvider,
  type PaymentProviderValue,
  PaymentStatus,
} from "@/payment/enum";
import { splitProportionally } from "@/payment/invoice/line/shared/accounting";
import { scopedTranslation } from "@/payment/invoice/recurring/i18n";
import { decimalToMinor } from "@/payment/money";
import type { WebhookData, WebhookEvent } from "@/payment/providers/types";

import {
  readInvoiceClearingAccount,
  readInvoiceOpenCents,
} from "./online-checkout";
import {
  ERP_INVOICE_CHECKOUT_TYPE,
  isErpInvoiceTransaction,
  isErpInvoiceWebhook,
} from "./online-payment";

type Provider = typeof PaymentProviderValue;
type Invoice = typeof paymentInvoices.$inferSelect;

const PROVIDER_NAME = {
  [PaymentProvider.STRIPE]: "Stripe",
  [PaymentProvider.WHOP]: "Whop",
  [PaymentProvider.NOWPAYMENTS]: "NOWPayments",
} as const satisfies Record<Provider, string>;

export interface InvoiceSettlementResult {
  handled: boolean;
  settled: boolean;
  conflict: boolean;
  invoiceId?: string;
  journalEntryId?: string | null;
}

const checkoutMetadataSchema = z.object({
  erpInvoiceId: z.uuid(),
  companyId: z.uuid(),
  locale: z
    .enum(CountryLanguageValues)
    .default(defaultLocale)
    .catch(defaultLocale),
});

/** Cents already booked per crypto payment that did not arrive in full. */
const partialPaymentsSchema = z.object({
  partialPayments: z.record(z.string(), z.number().int()).optional(),
});

function readPartialPayments(
  metadata: Invoice["metadata"],
): Record<string, number> {
  return (
    partialPaymentsSchema.safeParse(metadata ?? {}).data?.partialPayments ?? {}
  );
}

/**
 * One key per payment, not per checkout: a checkout page can take a second
 * payment, and that one must show up as a conflict, not as a redelivery.
 */
function receiptKeyOf(provider: Provider, data: WebhookData): string {
  return provider === PaymentProvider.STRIPE
    ? `stripe-checkout:${data.id}`
    : paymentReceiptKey(
        provider,
        (provider === PaymentProvider.NOWPAYMENTS
          ? data.metadata?.paymentId
          : data.payment_intent) ?? data.id,
      );
}

function paymentReceiptKey(provider: Provider, paymentId: string): string {
  return `${PROVIDER_NAME[provider].toLowerCase()}:${paymentId}`;
}

async function findReceipt(
  tx: LedgerTransaction,
  companyId: string,
  receiptKey: string,
): Promise<typeof paymentInvoiceReceipts.$inferSelect | undefined> {
  const [receipt] = await tx
    .select()
    .from(paymentInvoiceReceipts)
    .where(
      and(
        eq(paymentInvoiceReceipts.scopeId, companyId),
        eq(paymentInvoiceReceipts.isCompanyScope, true),
        eq(paymentInvoiceReceipts.receiptKey, receiptKey),
      ),
    )
    .limit(1);
  return receipt;
}

async function lockInvoice(
  tx: LedgerTransaction,
  companyId: string,
  invoiceId: string,
): Promise<Invoice | undefined> {
  await lockLedgerCompany(tx, companyId);
  const [invoice] = await tx
    .select()
    .from(paymentInvoices)
    .where(
      and(
        eq(paymentInvoices.id, invoiceId),
        eq(paymentInvoices.companyId, companyId),
      ),
    )
    .limit(1)
    .for("update");
  return invoice;
}

/** Money in (sign 1) or back out (sign -1) between clearing account and receivable. */
async function postInvoiceMoney(
  tx: LedgerTransaction,
  params: {
    companyId: string;
    invoice: Invoice;
    provider: Provider;
    cents: number;
    clearingAccountId: string | null;
    refund: boolean;
    logger: EndpointLogger;
  },
): Promise<string> {
  const { companyId, invoice, provider, cents, clearingAccountId, refund } =
    params;
  const label = invoice.invoiceNumber?.trim() || invoice.providerInvoiceId;
  const [bankSide, receivableSide] = refund
    ? [LineType.CREDIT, LineType.DEBIT]
    : [LineType.DEBIT, LineType.CREDIT];
  const journalEntryId = await postJournalEntry(
    {
      companyId,
      date: new Date(),
      description: `${PROVIDER_NAME[provider]} ${refund ? "refund" : "payment"}: ${label}`,
      sourceType: refund
        ? JournalSourceType.AR_REFUND
        : JournalSourceType.AR_PAYMENT,
      sourceId: invoice.id,
      postedByUserId: invoice.userId ?? undefined,
      lines: [
        {
          accountNodeId: clearingAccountId ?? undefined,
          subtype: AccountSubtype.BANK,
          type: bankSide,
          amount: cents / 100,
          currency: invoice.currency,
        },
        {
          subtype: AccountSubtype.ACCOUNTS_RECEIVABLE,
          type: receivableSide,
          amount: cents / 100,
          currency: invoice.currency,
        },
      ],
      logger: params.logger,
    },
    tx,
  );
  if (!journalEntryId) {
    return tx.rollback();
  }
  return journalEntryId;
}

async function writeReceipt(
  tx: LedgerTransaction,
  params: {
    companyId: string;
    invoiceId: string;
    receiptKey: string;
    cents: number;
    currency: string;
    journalEntryId: string | null;
  },
): Promise<void> {
  const { companyId, invoiceId, receiptKey, cents, currency } = params;
  await tx.insert(paymentInvoiceReceipts).values({
    invoiceId,
    scopeId: companyId,
    isCompanyScope: true,
    receiptKey,
    requestDigest: createHash("sha256")
      .update(`${companyId}:${invoiceId}:${receiptKey}:${cents}:${currency}`)
      .digest("hex"),
    journalEntryId: params.journalEntryId,
    response: { success: true, message: null },
  });
}

/** The account that acts for the selling company, as recurring invoices do. */
async function readSellerActor(companyId: string): Promise<string | null> {
  const [company] = await db
    .select({ ownerUserId: companies.ownerUserId })
    .from(companies)
    .where(eq(companies.id, companyId));
  return company?.ownerUserId ?? null;
}

/** Number and issue a draft whose money arrived. False when it cannot be issued. */
async function issuePaidDraft(
  invoiceId: string,
  companyId: string,
  locale: CountryLanguage,
  logger: EndpointLogger,
): Promise<boolean> {
  const actorId = await readSellerActor(companyId);
  if (!actorId) {
    return false;
  }
  const { InvoiceSendRepository } =
    await import("../[invoiceId]/send/repository");
  const issued = await InvoiceSendRepository.sendInvoice(
    actorId,
    { invoiceId },
    logger,
    locale,
  );
  if (issued.success) {
    return true;
  }
  // A second delivery can have issued it meanwhile.
  const [current] = await db
    .select({ status: paymentInvoices.status })
    .from(paymentInvoices)
    .where(eq(paymentInvoices.id, invoiceId));
  if (current && current.status !== InvoiceStatus.DRAFT) {
    return true;
  }
  logger.error("A paid draft invoice could not be issued", {
    invoiceId,
    reason: issued.message,
  });
  return false;
}

async function mailIssuedInvoice(
  invoiceId: string,
  companyId: string,
  locale: CountryLanguage,
  logger: EndpointLogger,
): Promise<void> {
  const actorId = await readSellerActor(companyId);
  const [invoice] = await db
    .select({ metadata: paymentInvoices.metadata })
    .from(paymentInvoices)
    .where(eq(paymentInvoices.id, invoiceId));
  const recipient = z
    .object({ customerEmail: z.email() })
    .safeParse(invoice?.metadata).data?.customerEmail;
  if (!actorId || !recipient) {
    logger.error("A paid invoice has no recipient for its mail", { invoiceId });
    return;
  }
  const { DocumentDeliveryService } =
    await import("../../document-delivery/service");
  const mail = await DocumentDeliveryService.sendDocumentEmail({
    documentType: "invoice",
    documentId: invoiceId,
    recipientEmail: recipient,
    isResend: false,
    userId: actorId,
    locale,
    logger,
  });
  if (!mail.success) {
    logger.error("A paid invoice could not be mailed", {
      invoiceId,
      reason: mail.message,
    });
  }
}

export async function settleErpInvoicePayment(
  eventData: WebhookData,
  provider: Provider,
  logger: EndpointLogger,
): Promise<ResponseType<InvoiceSettlementResult>> {
  if (!isErpInvoiceWebhook(eventData)) {
    return success({ handled: false, settled: false, conflict: false });
  }
  const metadata = checkoutMetadataSchema.safeParse({
    ...eventData.metadata,
    erpInvoiceId:
      eventData.metadata?.erpInvoiceId ?? eventData.metadata?.invoiceId,
  });
  const paidCents = eventData.amount_total ?? 0;
  const paidCurrency = (eventData.currency ?? "").toUpperCase();
  const { t } = scopedTranslation.scopedT(
    metadata.data?.locale ?? defaultLocale,
  );
  if (!metadata.success || !eventData.id || paidCents <= 0) {
    logger.error("Payment of an invoice names no invoice", {
      provider,
      sessionId: eventData.id,
    });
    return fail({
      message: t("errors.validation.description"),
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
  }
  const { erpInvoiceId: invoiceId, companyId, locale } = metadata.data;
  const paymentId =
    provider === PaymentProvider.NOWPAYMENTS
      ? eventData.metadata?.paymentId
      : eventData.payment_intent;
  const receiptKey = receiptKeyOf(provider, eventData);

  try {
    const [observed] = await db
      .select({
        status: paymentInvoices.status,
        amount: paymentInvoices.amount,
        currency: paymentInvoices.currency,
      })
      .from(paymentInvoices)
      .where(
        and(
          eq(paymentInvoices.id, invoiceId),
          eq(paymentInvoices.companyId, companyId),
        ),
      );
    // Another amount than the draft says is a conflict and issues nothing.
    const paidDraft =
      observed?.status === InvoiceStatus.DRAFT &&
      decimalToMinor(observed.amount) === paidCents &&
      observed.currency === paidCurrency;
    if (
      paidDraft &&
      !(await issuePaidDraft(invoiceId, companyId, locale, logger))
    ) {
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }

    const result = await db.transaction(async (tx) => {
      const invoice = await lockInvoice(tx, companyId, invoiceId);
      if (!invoice) {
        return fail({
          message: t("errors.notFound.description"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const markPaidRow = async (conflict: boolean): Promise<void> => {
        if (provider === PaymentProvider.STRIPE) {
          return;
        }
        await tx
          .update(paymentTransactions)
          .set({
            status: PaymentStatus.SUCCEEDED,
            ...(paymentId ? { providerPaymentIntentId: paymentId } : {}),
            ...(conflict
              ? {
                  metadata: sql`coalesce(${paymentTransactions.metadata}, '{}'::jsonb) || '{"invoiceConflict": true}'::jsonb`,
                }
              : {}),
            updatedAt: new Date(),
          })
          .where(
            and(
              eq(paymentTransactions.provider, provider),
              eq(paymentTransactions.providerSessionId, eventData.id),
              inArray(paymentTransactions.status, [
                PaymentStatus.PENDING,
                PaymentStatus.PROCESSING,
                PaymentStatus.FAILED,
                PaymentStatus.EXPIRED,
              ]),
            ),
          );
      };

      const existing = await findReceipt(tx, companyId, receiptKey);
      if (existing) {
        await markPaidRow(false);
        return success({
          handled: true,
          settled: true,
          conflict: false,
          invoiceId: invoice.id,
          journalEntryId: existing.journalEntryId,
        });
      }

      const openCents = await readInvoiceOpenCents(tx, invoice, companyId);
      // A crypto payment can be topped up: its first part is booked already.
      const alreadyBooked = paymentId
        ? (readPartialPayments(invoice.metadata)[paymentId] ?? 0)
        : 0;
      const cents = paidCents - alreadyBooked;
      if (
        invoice.status !== InvoiceStatus.OPEN ||
        invoice.currency.toUpperCase() !== paidCurrency ||
        cents !== openCents
      ) {
        const conflictNote = {
          provider,
          sessionId: eventData.id,
          paymentId: paymentId ?? null,
          paidCents,
          paidCurrency,
          expectedOpenCents: openCents,
          invoiceStatus: invoice.status,
          recordedAt: new Date().toISOString(),
        };
        await tx
          .update(paymentInvoices)
          .set({
            metadata: sql`coalesce(${paymentInvoices.metadata}, '{}'::jsonb) || jsonb_build_object('paymentConflict', ${JSON.stringify(conflictNote)}::jsonb)`,
            updatedAt: new Date(),
          })
          .where(eq(paymentInvoices.id, invoice.id));
        await markPaidRow(true);
        // Money arrived that the invoice does not ask for: a person refunds it.
        logger.error("Payment does not match the invoice: refund or book it", {
          invoiceId: invoice.id,
          ...conflictNote,
        });
        return success({
          handled: true,
          settled: false,
          conflict: true,
          invoiceId: invoice.id,
        });
      }

      const stripe = provider === PaymentProvider.STRIPE;
      const [settings] = stripe
        ? await tx
            .select({
              autoBook: companyPaymentSettings.autoBookStripePayments,
              clearingAccountId: companyPaymentSettings.stripeClearingAccountId,
            })
            .from(companyPaymentSettings)
            .where(eq(companyPaymentSettings.companyId, companyId))
            .limit(1)
        : [];
      const autoBook = settings?.autoBook ?? true;
      const journalEntryId = autoBook
        ? await postInvoiceMoney(tx, {
            companyId,
            invoice,
            provider,
            cents,
            clearingAccountId: stripe
              ? (settings?.clearingAccountId ?? null)
              : await readInvoiceClearingAccount(tx, companyId, provider),
            refund: false,
            logger,
          })
        : null;
      await writeReceipt(tx, {
        companyId,
        invoiceId: invoice.id,
        receiptKey,
        cents,
        currency: paidCurrency,
        journalEntryId,
      });
      await tx
        .update(paymentInvoices)
        .set({
          status: InvoiceStatus.PAID,
          paidAt: new Date(),
          metadata: sql`coalesce(${paymentInvoices.metadata}, '{}'::jsonb) || ${JSON.stringify(
            {
              settledBy: { provider, sessionId: eventData.id },
              ...(autoBook ? {} : { needsBooking: true }),
            },
          )}::jsonb`,
          updatedAt: new Date(),
        })
        .where(eq(paymentInvoices.id, invoice.id));
      await markPaidRow(false);
      return success({
        handled: true,
        settled: true,
        conflict: false,
        invoiceId: invoice.id,
        journalEntryId,
      });
    });
    if (paidDraft && result.success && result.data.settled) {
      await mailIssuedInvoice(invoiceId, companyId, locale, logger);
    }
    return result;
  } catch (error) {
    logger.error("Failed to settle an invoice payment", {
      provider,
      invoiceId,
      error: parseError(error),
    });
    return fail({
      message: t("errors.server.description"),
      errorType: ErrorResponseTypes.INTERNAL_ERROR,
    });
  }
}

/**
 * A crypto payment below the asked amount. The received share is booked, the
 * invoice stays open for the rest and the next checkout asks only for that.
 * Null when the checkout is not one of an invoice.
 */
export async function settleErpInvoicePartialPayment(
  event: WebhookEvent,
  payment: { paymentId: string; invoiceId: string },
  receivedShare: number | null,
  logger: EndpointLogger,
): Promise<"credited" | "unchanged" | "failed" | null> {
  const provider = PaymentProvider.NOWPAYMENTS;
  const [row] = await db
    .select({
      amount: paymentTransactions.amount,
      currency: paymentTransactions.currency,
      status: paymentTransactions.status,
      metadata: paymentTransactions.metadata,
    })
    .from(paymentTransactions)
    .where(
      and(
        eq(paymentTransactions.provider, provider),
        eq(paymentTransactions.providerSessionId, payment.invoiceId),
        isErpInvoiceTransaction,
      ),
    )
    .limit(1);
  if (!row) {
    return null;
  }
  if (row.status !== PaymentStatus.PROCESSING) {
    return "unchanged";
  }
  const metadata = checkoutMetadataSchema.safeParse(row.metadata);
  const askedCents = decimalToMinor(row.amount) ?? 0;
  const cents = Math.floor(askedCents * (receivedShare ?? 0));
  if (
    !metadata.success ||
    event.data.currency?.toUpperCase() !== row.currency ||
    event.data.amount_total !== askedCents ||
    cents <= 0 ||
    cents >= askedCents
  ) {
    logger.error("A part payment of an invoice could not be read", {
      paymentId: payment.paymentId,
      providerInvoiceId: payment.invoiceId,
    });
    return "failed";
  }
  const { erpInvoiceId: invoiceId, companyId, locale } = metadata.data;
  const receiptKey = `${paymentReceiptKey(provider, payment.paymentId)}:partial`;
  try {
    const [observed] = await db
      .select({ status: paymentInvoices.status })
      .from(paymentInvoices)
      .where(eq(paymentInvoices.id, invoiceId));
    const wasDraft = observed?.status === InvoiceStatus.DRAFT;
    if (
      wasDraft &&
      !(await issuePaidDraft(invoiceId, companyId, locale, logger))
    ) {
      return "failed";
    }
    const outcome = await db.transaction(async (tx) => {
      const invoice = await lockInvoice(tx, companyId, invoiceId);
      if (!invoice) {
        return "failed";
      }
      if (await findReceipt(tx, companyId, receiptKey)) {
        return "unchanged";
      }
      if (
        invoice.status !== InvoiceStatus.OPEN ||
        cents >= (await readInvoiceOpenCents(tx, invoice, companyId))
      ) {
        logger.error("A part payment does not fit the invoice: refund it", {
          invoiceId,
          paymentId: payment.paymentId,
          cents,
          status: invoice.status,
        });
        return "failed";
      }
      const journalEntryId = await postInvoiceMoney(tx, {
        companyId,
        invoice,
        provider,
        cents,
        clearingAccountId: await readInvoiceClearingAccount(
          tx,
          companyId,
          provider,
        ),
        refund: false,
        logger,
      });
      await writeReceipt(tx, {
        companyId,
        invoiceId,
        receiptKey,
        cents,
        currency: invoice.currency,
        journalEntryId,
      });
      await tx
        .update(paymentInvoices)
        .set({
          // The old link still asks for the full amount.
          invoiceUrl: null,
          metadata: sql`coalesce(${paymentInvoices.metadata}, '{}'::jsonb) || ${JSON.stringify(
            {
              partialPayments: {
                ...readPartialPayments(invoice.metadata),
                [payment.paymentId]: cents,
              },
            },
          )}::jsonb`,
          updatedAt: new Date(),
        })
        .where(eq(paymentInvoices.id, invoiceId));
      return "credited";
    });
    if (wasDraft && outcome === "credited") {
      await mailIssuedInvoice(invoiceId, companyId, locale, logger);
    }
    return outcome;
  } catch (error) {
    logger.error("Failed to book a part payment of an invoice", {
      invoiceId,
      error: parseError(error),
    });
    return "failed";
  }
}

/**
 * The provider paid an invoice back: money out of the clearing account and a
 * credit note for the same amount, both on the refund day. A refund of money
 * that never reached the invoice (a double payment) books nothing here.
 */
export async function bookErpInvoiceRefund(
  refund: {
    transactionId: string;
    providerRefundId: string;
    /** Null: the whole payment. */
    amountMinor: number | null;
  },
  logger: EndpointLogger,
): Promise<ResponseType<{ booked: boolean }>> {
  const [row] = await db
    .select()
    .from(paymentTransactions)
    .where(
      and(
        eq(paymentTransactions.id, refund.transactionId),
        isErpInvoiceTransaction,
      ),
    )
    .limit(1);
  const metadata = checkoutMetadataSchema.safeParse(row?.metadata);
  if (!row || !metadata.success || !row.providerPaymentIntentId) {
    return success({ booked: false });
  }
  const { erpInvoiceId: invoiceId, companyId, locale } = metadata.data;
  const { t } = scopedTranslation.scopedT(locale);
  const { provider } = row;
  const paidKey = paymentReceiptKey(provider, row.providerPaymentIntentId);
  const receiptKey = `${paidKey}:refund:${refund.providerRefundId}`;
  const actorId = await readSellerActor(companyId);
  const { CreditNoteCreateRepository } =
    await import("../../credit-note/create/repository");
  try {
    return await db.transaction(async (tx) => {
      const invoice = await lockInvoice(tx, companyId, invoiceId);
      if (!invoice || !actorId) {
        return fail({
          message: t("errors.notFound.description"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const received =
        (await findReceipt(tx, companyId, paidKey)) ??
        (await findReceipt(tx, companyId, `${paidKey}:partial`));
      if (!received || (await findReceipt(tx, companyId, receiptKey))) {
        return success({ booked: false });
      }
      const partialCents = readPartialPayments(invoice.metadata)[
        row.providerPaymentIntentId ?? ""
      ];
      const invoiceCents = decimalToMinor(invoice.amount) ?? 0;
      const cents =
        refund.amountMinor ??
        (received.receiptKey === paidKey
          ? (decimalToMinor(row.amount) ?? 0)
          : (partialCents ?? 0));
      const journalEntryId = await postInvoiceMoney(tx, {
        companyId,
        invoice,
        provider,
        cents,
        clearingAccountId:
          provider === PaymentProvider.STRIPE
            ? null
            : await readInvoiceClearingAccount(tx, companyId, provider),
        refund: true,
        logger,
      });
      const lines = await tx
        .select()
        .from(paymentInvoiceLines)
        .where(eq(paymentInvoiceLines.invoiceId, invoice.id))
        .orderBy(paymentInvoiceLines.sortOrder, paymentInvoiceLines.id);
      const shares = splitProportionally(
        lines.map((line) => line.lineTotal),
        cents,
      );
      const credited = await CreditNoteCreateRepository.issueCreditNote(
        tx,
        actorId,
        {
          companyId,
          invoiceId,
          reason: t("checkout.refundReason", {
            provider: PROVIDER_NAME[provider],
          }),
          settledLines:
            cents === invoiceCents
              ? undefined
              : lines.flatMap((line, index) => {
                  const total = shares[index] ?? 0;
                  const net = Math.round(total / (1 + line.taxRate));
                  return total > 0
                    ? [
                        {
                          description: line.description,
                          quantity: 1,
                          unitPrice: net / 100,
                          taxRate: line.taxRate,
                          taxAmount: (total - net) / 100,
                          lineTotal: total / 100,
                          productId: line.productId,
                          revenueAccountId: line.revenueAccountId,
                          dimensionId: line.dimensionId,
                        },
                      ]
                    : [];
                }),
        },
        logger,
        locale,
      );
      if (!credited.success) {
        logger.error("The refund of an invoice needs a credit note by hand", {
          invoiceId,
          reason: credited.message,
        });
        return tx.rollback();
      }
      await writeReceipt(tx, {
        companyId,
        invoiceId,
        receiptKey,
        cents,
        currency: invoice.currency,
        journalEntryId,
      });
      return success({ booked: true });
    });
  } catch (error) {
    logger.error("Failed to book the refund of an invoice", {
      invoiceId,
      provider,
      error: parseError(error),
    });
    return fail({
      message: t("errors.server.description"),
      errorType: ErrorResponseTypes.INTERNAL_ERROR,
    });
  }
}

export { ERP_INVOICE_CHECKOUT_TYPE, isErpInvoiceWebhook };
