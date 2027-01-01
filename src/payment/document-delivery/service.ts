/**
 * Document PDF & Platform Email Delivery Service
 *
 * Generates branded PDF/A-3B documents (with ZUGFeRD/Factur-X CII XML & payment QR)
 * for invoices, credit notes, and estimates, and delivers them exclusively via the
 * platform `hi@` mailer (never `thea@`), recording every send/resend in
 * `document_email_deliveries`.
 */

import "server-only";

import { and, count, desc, eq, gte, or, sql } from "drizzle-orm";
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
import { users } from "next-vibe/identity/user/db";
import { accountNameSql } from "next-vibe/identity/user/names";
import type { EndpointLogger } from "next-vibe/logger/types";
import { createElement } from "react";
import { z } from "zod";

import { readCompanyLogo } from "@/companies/_shared/logo";
import { companies } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { contactPartners } from "@/contacts/db";
import { getInvoiceOpenBalanceParts } from "@/finance/document-balance";
import { getDocumentAccess } from "@/finance/document-company-scope";
import {
  generateDocumentPdf,
  type PdfDocumentKind,
  type PdfParty,
} from "@/finance/pdf/document-pdf";
import {
  buildInvoicePaymentQr,
  type PaymentQrKind,
} from "@/finance/pdf/payment-qr";
import { buildCiiInvoice } from "@/finance/pdf/zugferd-cii";
import { CampaignType } from "@/messenger/accounts/enum";
import { mailGreeting } from "@/messenger/greeting/greeting";
import { EmailSendingRepository } from "@/messenger/providers/email/smtp-client/email-sending/repository";
import { systemMailboxEnv } from "@/messenger/system-mailbox/env";
import { readProviderIssued } from "@/payment/accounting/provider-document";
import {
  companyPaymentSettings,
  documentEmailDeliveries,
  paymentEstimateLines,
  paymentEstimates,
  paymentInvoiceLines,
  paymentInvoices,
} from "@/payment/db";
import { InvoiceStatus } from "@/payment/enum";
import { buildInvoiceViewUrl } from "@/payment/invoice/shared/view-token";
import { invoiceTermsText } from "@/payment/payment-terms/shared";
import { VatTreatment } from "@/tax/compliance/enum";
import { readLegalSnapshot } from "@/tax/compliance/legal-snapshot";

import { scopedTranslation } from "./i18n";
import {
  documentMail,
  invoiceLinkMail,
  readConfirmedMail,
  readDocumentMailForRetry,
} from "./mail-state";

const invoiceMetaSchema = z
  .object({
    customerId: z.uuid().optional(),
    partnerId: z.uuid().optional(),
    customerName: z.string().optional(),
    customerEmail: z.email().optional(),
    originalInvoiceId: z.uuid().optional(),
    originalInvoiceNumber: z.string().optional(),
    buyerReference: z.string().optional(),
    taxExemptionNotice: z.string().optional(),
  })
  .loose();

/**
 * Document mails one company may send through the platform mailer per UTC
 * day (every attempt in `document_email_deliveries` counts). Keeps the hi@
 * mailer from being usable as a bulk relay.
 */
export const DOCUMENT_EMAIL_DAILY_CAP = 200;

function normalizeEmail(email: string | null | undefined): string | null {
  const trimmed = email?.trim().toLowerCase();
  return trimmed ? trimmed : null;
}

/**
 * Emails stored for the document's customer partner: the partner itself, its
 * parent (when the partner is a person of a customer company) and every
 * contact person under that customer. Same company only.
 */
async function partnerContactEmails(
  companyId: string,
  partnerId: string,
): Promise<string[]> {
  const [partner] = await db
    .select({
      id: contactPartners.id,
      parentId: contactPartners.parentId,
      email: contactPartners.email,
    })
    .from(contactPartners)
    .where(
      and(
        eq(contactPartners.id, partnerId),
        eq(contactPartners.companyId, companyId),
      ),
    )
    .limit(1);
  if (!partner) {
    return [];
  }
  const rootId = partner.parentId ?? partner.id;
  const rows = await db
    .select({ email: contactPartners.email })
    .from(contactPartners)
    .where(
      and(
        eq(contactPartners.companyId, companyId),
        or(
          eq(contactPartners.id, rootId),
          eq(contactPartners.parentId, rootId),
        ),
      ),
    );
  return [partner.email, ...rows.map((row) => row.email)].flatMap((email) => {
    const normalized = normalizeEmail(email);
    return normalized ? [normalized] : [];
  });
}

function sanitizeFilename(name: string): string {
  return (
    name.replaceAll(/[^A-Za-z0-9._-]+/gu, "_").replaceAll(/^_+|_+$/gu, "") ||
    "document"
  );
}

function isoDate(d: Date | null | undefined): string {
  return (d ?? new Date()).toISOString().slice(0, 10);
}

export interface GeneratedDocumentPdf {
  documentId: string;
  documentType: PdfDocumentKind;
  documentNumber: string;
  filename: string;
  contentType: string;
  pdfBytes: Uint8Array;
  pdfBase64: string;
  hasZugferd: boolean;
  qrKind: PaymentQrKind | null;
  qrSvg: string | null;
  paymentUrl: string | null;
  companyId: string | null;
  companyName: string;
  defaultRecipientEmail: string | null;
  defaultRecipientName: string | null;
  /** Customer partner (contact_partners) the document is addressed to. */
  partnerId: string | null;
  /** Every email stored on the document for its customer, lowercased. */
  customerEmails: string[];
}

export interface DeliveryRecordItem {
  id: string;
  documentType: PdfDocumentKind;
  documentId: string;
  documentNumber: string;
  recipientEmail: string;
  senderEmail: string;
  subject: string;
  attachmentFilename: string | null;
  status: "sent" | "failed";
  messageId: string | null;
  errorMessage: string | null;
  isResend: boolean;
  sentAt: string;
}

export class DocumentDeliveryService {
  static async generateInvoicePdf(
    invoiceId: string,
    userId: string,
    locale: CountryLanguage = defaultLocale,
    logger: EndpointLogger,
  ): Promise<ResponseType<GeneratedDocumentPdf>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const [invoice] = await db
        .select()
        .from(paymentInvoices)
        .where(eq(paymentInvoices.id, invoiceId))
        .limit(1);
      if (!invoice) {
        return fail({
          message: t("errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const access = await getDocumentAccess(userId, invoice);
      if (!access) {
        return fail({
          message: t("errors.forbidden.title"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }

      const [company] = invoice.companyId
        ? await db
            .select()
            .from(companies)
            .where(eq(companies.id, invoice.companyId))
            .limit(1)
        : [];
      const [paySettings] = invoice.companyId
        ? await db
            .select()
            .from(companyPaymentSettings)
            .where(eq(companyPaymentSettings.companyId, invoice.companyId))
            .limit(1)
        : [];

      const lines = await db
        .select()
        .from(paymentInvoiceLines)
        .where(eq(paymentInvoiceLines.invoiceId, invoice.id))
        .orderBy(paymentInvoiceLines.sortOrder);

      const metaParsed = invoiceMetaSchema.safeParse(invoice.metadata ?? {});
      const meta = metaParsed.success ? metaParsed.data : undefined;
      const isCreditNote = invoice.providerInvoiceId.startsWith("CN-");
      // Older credit notes may only store the link to their source invoice.
      const [source] =
        isCreditNote && meta?.originalInvoiceId && invoice.companyId
          ? await db
              .select({
                metadata: paymentInvoices.metadata,
                invoiceNumber: paymentInvoices.invoiceNumber,
              })
              .from(paymentInvoices)
              .where(
                and(
                  eq(paymentInvoices.id, meta.originalInvoiceId),
                  eq(paymentInvoices.companyId, invoice.companyId),
                ),
              )
              .limit(1)
          : [];
      const sourceMeta = invoiceMetaSchema.safeParse(source?.metadata).data;
      const legal =
        readLegalSnapshot(invoice.metadata) ??
        (source ? readLegalSnapshot(source.metadata) : null);
      const kind: PdfDocumentKind = isCreditNote ? "credit_note" : "invoice";
      const docNumber =
        invoice.invoiceNumber?.trim() ||
        (invoice.invoiceSequenceNumber
          ? `${isCreditNote ? "CN" : "INV"}-${invoice.invoiceSequenceNumber}`
          : invoice.providerInvoiceId);

      // Resolve customer contact email & name
      let recipientEmail: string | null =
        meta?.customerEmail ??
        legal?.customer?.email ??
        sourceMeta?.customerEmail ??
        null;
      let recipientName: string | null =
        meta?.customerName ??
        legal?.customer?.name ??
        sourceMeta?.customerName ??
        null;
      let customerUserEmail: string | null = null;
      if (meta?.customerId) {
        const [customer] = await db
          .select({ email: users.email, name: accountNameSql(users) })
          .from(users)
          .where(eq(users.id, meta.customerId))
          .limit(1);
        customerUserEmail = customer?.email ?? null;
        recipientEmail = recipientEmail ?? customerUserEmail;
        recipientName = recipientName ?? customer?.name ?? null;
      }
      const partnerId = invoice.partnerId ?? meta?.partnerId ?? null;
      if (!recipientEmail && partnerId && invoice.companyId) {
        const [partner] = await db
          .select({ email: contactPartners.email })
          .from(contactPartners)
          .where(
            and(
              eq(contactPartners.id, partnerId),
              eq(contactPartners.companyId, invoice.companyId),
            ),
          )
          .limit(1);
        recipientEmail = z.email().safeParse(partner?.email).data ?? null;
      }
      const customerEmails = [
        meta?.customerEmail,
        legal?.customer?.email,
        sourceMeta?.customerEmail,
        customerUserEmail,
      ].flatMap((email) => {
        const normalized = normalizeEmail(email);
        return normalized ? [normalized] : [];
      });

      // Compute open balance
      let amountPaid = 0;
      let amountDue = Number(invoice.amount);
      if (invoice.companyId && invoice.status === InvoiceStatus.OPEN) {
        const parts = getInvoiceOpenBalanceParts(
          db,
          invoice.companyId,
          invoice.currency,
        );
        const [bal] = await db
          .select({
            amountPaid: parts.amountPaid,
            openAmount: parts.openAmount,
          })
          .from(paymentInvoices)
          .leftJoin(parts.payments, parts.paymentJoin)
          .leftJoin(parts.credits, parts.creditJoin)
          .where(eq(paymentInvoices.id, invoice.id))
          .limit(1);
        if (bal) {
          amountPaid = Number(bal.amountPaid ?? 0);
          amountDue = Number(bal.openAmount ?? invoice.amount);
        }
      } else if (invoice.status === InvoiceStatus.PAID) {
        amountPaid = Number(invoice.amount);
        amountDue = 0;
      }

      const seller: PdfParty = {
        name: legal?.issuer?.name ?? company?.name ?? "Company",
        addressLine1:
          legal?.issuer?.addressLine1 ?? company?.addressLine1 ?? null,
        addressLine2:
          legal?.issuer?.addressLine2 ?? company?.addressLine2 ?? null,
        city: legal?.issuer?.city ?? company?.city ?? null,
        postalCode: legal?.issuer?.postalCode ?? company?.postalCode ?? null,
        country: legal?.issuer?.country ?? company?.country ?? "DE",
        registrationNumber:
          legal?.issuer?.registrationNumber ??
          company?.registrationNumber ??
          null,
        taxId: legal?.issuer?.taxId ?? company?.taxId ?? null,
        vatNumber: legal?.issuer?.vatNumber ?? company?.vatNumber ?? null,
        email: legal?.issuer?.email ?? company?.email ?? null,
        phone: legal?.issuer?.phone ?? company?.phone ?? null,
        website: company?.website ?? null,
      };
      const buyer: PdfParty = {
        name: recipientName ?? "Customer",
        recipient: legal?.customer?.recipient ?? null,
        addressLine1: legal?.customer?.addressLine1 ?? null,
        addressLine2: legal?.customer?.addressLine2 ?? null,
        city: legal?.customer?.city ?? null,
        postalCode: legal?.customer?.postalCode ?? null,
        country: legal?.customer?.country ?? null,
        registrationNumber: legal?.customer?.registrationNumber ?? null,
        taxId: legal?.customer?.taxId ?? null,
        vatNumber: legal?.customer?.vatNumber ?? null,
        email: recipientEmail,
      };

      const total = Number(invoice.amount);
      const taxAmount = lines.reduce((sum, l) => sum + l.taxAmount, 0);
      const subtotal = Math.round((total - taxAmount) * 100) / 100;
      const issueDateStr = invoice.invoiceDate;
      const dueDateStr = invoice.dueDate ? isoDate(invoice.dueDate) : null;
      const supplyDateStr = legal?.supplyDate ?? issueDateStr;

      const paymentUrl = isCreditNote
        ? null
        : invoice.invoiceUrl ||
          (invoice.status === InvoiceStatus.OPEN ||
          invoice.status === InvoiceStatus.PAID
            ? buildInvoiceViewUrl(invoice.id)
            : null);

      const bankIban = paySettings?.bankIban?.trim() || null;
      const bankBic = paySettings?.bankBic?.trim() || null;
      const bankHolder = paySettings?.bankAccountHolder?.trim() || seller.name;

      const paymentQr =
        !isCreditNote && bankIban && amountDue > 0
          ? buildInvoicePaymentQr(seller.country, {
              beneficiaryName: bankHolder,
              iban: bankIban,
              bic: bankBic,
              amount: amountDue,
              currency: invoice.currency,
              reference: docNumber,
              remittanceText: docNumber,
              dueDate: dueDateStr,
              variableSymbol: docNumber.replaceAll(/\D+/gu, "").slice(0, 10),
              beneficiaryAddressLine1: seller.addressLine1,
              beneficiaryAddressLine2: [seller.postalCode, seller.city]
                .filter(Boolean)
                .join(" "),
            })
          : null;

      const notes: string[] = [];
      if (meta?.taxExemptionNotice) {
        notes.push(meta.taxExemptionNotice);
      }
      if (invoice.notes) {
        notes.push(invoice.notes);
      }
      // Payment terms: instalments and early payment discount, if any.
      if (!isCreditNote) {
        notes.push(...(await invoiceTermsText(db, invoice, locale)));
      }

      // Embed ZUGFeRD / Factur-X EN 16931 CII XML for issued invoices & credit notes
      const isIssued =
        invoice.status === InvoiceStatus.OPEN ||
        invoice.status === InvoiceStatus.PAID;
      const zugferdXml =
        isIssued && lines.length > 0
          ? buildCiiInvoice({
              number: docNumber,
              issueDate: issueDateStr,
              supplyDate: supplyDateStr,
              dueDate: dueDateStr,
              currency: invoice.currency,
              isCreditNote,
              treatment: legal?.treatment ?? VatTreatment.DOMESTIC,
              buyerReference: meta?.buyerReference ?? null,
              paymentIban: bankIban,
              paymentBic: bankBic,
              paymentUrl,
              notes,
              seller: {
                name: seller.name,
                addressLine1: seller.addressLine1 ?? null,
                addressLine2: seller.addressLine2 ?? null,
                city: seller.city ?? null,
                postalCode: seller.postalCode ?? null,
                country: seller.country ?? null,
                registrationNumber: seller.registrationNumber ?? null,
                taxId: seller.taxId ?? null,
                vatNumber: seller.vatNumber ?? null,
                email: seller.email ?? null,
                phone: seller.phone ?? null,
              },
              buyer: {
                name: buyer.name,
                addressLine1: buyer.addressLine1 ?? null,
                addressLine2: buyer.addressLine2 ?? null,
                city: buyer.city ?? null,
                postalCode: buyer.postalCode ?? null,
                country: buyer.country ?? null,
                registrationNumber: buyer.registrationNumber ?? null,
                taxId: buyer.taxId ?? null,
                vatNumber: buyer.vatNumber ?? null,
                email: buyer.email ?? null,
              },
              lines: lines.map((l) => ({
                description: l.description,
                quantity: l.quantity,
                unitPrice: l.unitPrice,
                netAmount: Math.round((l.lineTotal - l.taxAmount) * 100) / 100,
                taxRate: l.taxRate,
                taxAmount: l.taxAmount,
              })),
            })
          : null;

      const pdfBytes = generateDocumentPdf({
        kind,
        locale,
        countryCode: seller.country,
        documentNumber: docNumber,
        issueDate: issueDateStr,
        supplyDate: supplyDateStr,
        dueDate: dueDateStr,
        originalInvoiceNumber:
          meta?.originalInvoiceNumber ?? source?.invoiceNumber ?? null,
        buyerReference: meta?.buyerReference ?? null,
        currency: invoice.currency,
        seller,
        logo: await readCompanyLogo(company?.logoUrl),
        buyer,
        lines: lines.map((l) => ({
          description: l.description,
          quantity: l.quantity,
          unitPrice: l.unitPrice,
          taxRate: l.taxRate,
          taxAmount: l.taxAmount,
          lineTotal: l.lineTotal,
        })),
        subtotal,
        taxAmount,
        total,
        amountPaid,
        amountDue,
        notes,
        bankIban,
        bankBic,
        bankHolder,
        paymentUrl,
        paymentQr,
        zugferdXml,
      });

      const filename = `${sanitizeFilename(docNumber)}.pdf`;
      return success({
        documentId: invoice.id,
        documentType: kind,
        documentNumber: docNumber,
        filename,
        contentType: "application/pdf",
        pdfBytes,
        pdfBase64: Buffer.from(pdfBytes).toString("base64"),
        hasZugferd: Boolean(zugferdXml),
        qrKind: paymentQr?.kind ?? null,
        qrSvg: paymentQr?.svg ?? null,
        paymentUrl,
        companyId: invoice.companyId,
        companyName: seller.name,
        defaultRecipientEmail: recipientEmail,
        defaultRecipientName: recipientName,
        partnerId,
        customerEmails,
      });
    } catch (error) {
      logger.error("Failed to generate invoice PDF", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  static async generateEstimatePdf(
    estimateId: string,
    userId: string,
    locale: CountryLanguage = defaultLocale,
    logger: EndpointLogger,
  ): Promise<ResponseType<GeneratedDocumentPdf>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const [estimate] = await db
        .select()
        .from(paymentEstimates)
        .where(eq(paymentEstimates.id, estimateId))
        .limit(1);
      if (!estimate) {
        return fail({
          message: t("errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const auth = await CompanyAuthRepository.requireMember(
        userId,
        estimate.companyId,
        CompanyMemberRole.VIEWER,
        logger,
        locale,
      );
      if (!auth.success) {
        return auth;
      }

      const [company] = await db
        .select()
        .from(companies)
        .where(eq(companies.id, estimate.companyId))
        .limit(1);
      const lines = await db
        .select()
        .from(paymentEstimateLines)
        .where(eq(paymentEstimateLines.estimateId, estimate.id))
        .orderBy(paymentEstimateLines.sortOrder);

      const seller: PdfParty = {
        name: company?.name ?? "Company",
        addressLine1: company?.addressLine1 ?? null,
        addressLine2: company?.addressLine2 ?? null,
        city: company?.city ?? null,
        postalCode: company?.postalCode ?? null,
        country: company?.country ?? "DE",
        registrationNumber: company?.registrationNumber ?? null,
        taxId: company?.taxId ?? null,
        vatNumber: company?.vatNumber ?? null,
        email: company?.email ?? null,
        phone: company?.phone ?? null,
        website: company?.website ?? null,
      };
      const buyer: PdfParty = {
        name: estimate.customerName ?? "Customer",
        email: estimate.customerEmail ?? null,
      };
      const notes = [estimate.notes, estimate.terms].filter((n): n is string =>
        Boolean(n && n.trim().length > 0),
      );

      const pdfBytes = generateDocumentPdf({
        kind: "estimate",
        locale,
        countryCode: seller.country,
        documentNumber: estimate.estimateNumber,
        issueDate: isoDate(estimate.createdAt),
        dueDate: estimate.validUntil ? isoDate(estimate.validUntil) : null,
        currency: estimate.currency,
        seller,
        logo: await readCompanyLogo(company?.logoUrl),
        buyer,
        lines: lines.map((l) => ({
          description: l.description,
          quantity: l.quantity,
          unitPrice: l.unitPrice,
          taxRate: l.taxRate,
          taxAmount: l.taxAmount,
          lineTotal: l.lineTotal,
        })),
        subtotal: estimate.subtotal,
        taxAmount: estimate.taxAmount,
        total: estimate.total,
        notes,
      });

      const filename = `${sanitizeFilename(estimate.estimateNumber)}.pdf`;
      return success({
        documentId: estimate.id,
        documentType: "estimate",
        documentNumber: estimate.estimateNumber,
        filename,
        contentType: "application/pdf",
        pdfBytes,
        pdfBase64: Buffer.from(pdfBytes).toString("base64"),
        hasZugferd: false,
        qrKind: null,
        qrSvg: null,
        paymentUrl: null,
        companyId: estimate.companyId,
        companyName: seller.name,
        defaultRecipientEmail: estimate.customerEmail ?? null,
        defaultRecipientName: estimate.customerName ?? null,
        partnerId: estimate.partnerId ?? null,
        customerEmails: [estimate.customerEmail].flatMap((email) => {
          const normalized = normalizeEmail(email);
          return normalized ? [normalized] : [];
        }),
      });
    } catch (error) {
      logger.error("Failed to generate estimate PDF", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * Sends a document PDF via the platform mailer (`hi@` system account, NEVER `thea@`)
   * and records every send/resend attempt in `document_email_deliveries`.
   */
  static async sendDocumentEmail(params: {
    documentType: PdfDocumentKind;
    documentId: string;
    recipientEmail?: string;
    recipientName?: string;
    customMessage?: string;
    isResend?: boolean;
    retryMailId?: string;
    userId: string;
    locale: CountryLanguage;
    logger: EndpointLogger;
  }): Promise<ResponseType<DeliveryRecordItem>> {
    const { t } = scopedTranslation.scopedT(params.locale);

    const previous = params.retryMailId
      ? await readDocumentMailForRetry(params.retryMailId, params.documentId)
      : undefined;
    if (params.retryMailId && !previous) {
      return fail({
        message: t("deliver.retryUnavailable"),
        errorType: ErrorResponseTypes.CONFLICT,
      });
    }
    const originalLocale = z
      .enum(CountryLanguageValues)
      .safeParse(previous?.locale);
    const mailLocale = originalLocale.success
      ? originalLocale.data
      : params.locale;
    const pdfResult =
      params.documentType === "estimate" && !params.retryMailId
        ? await DocumentDeliveryService.generateEstimatePdf(
            params.documentId,
            params.userId,
            mailLocale,
            params.logger,
          )
        : await DocumentDeliveryService.generateInvoicePdf(
            params.documentId,
            params.userId,
            mailLocale,
            params.logger,
          );

    if (!pdfResult.success) {
      return pdfResult;
    }

    const doc = pdfResult.data;
    // Only a company sends its documents by mail; the platform's own checkout
    // invoices (no company) are never mailed from here.
    if (!doc.companyId) {
      return fail({
        message: t("errors.forbidden.title"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }
    const auth = await CompanyAuthRepository.requireMember(
      params.userId,
      doc.companyId,
      CompanyMemberRole.ACCOUNTANT,
      params.logger,
      params.locale,
    );
    if (!auth.success) {
      return auth;
    }

    // Stripe already issued the customer invoice for this payment: our row
    // is a bookkeeping record and never goes to the customer as a second one.
    if (doc.documentType !== "estimate") {
      const [record] = await db
        .select({
          metadata: paymentInvoices.metadata,
          status: paymentInvoices.status,
        })
        .from(paymentInvoices)
        .where(eq(paymentInvoices.id, params.documentId))
        .limit(1);
      if (
        params.retryMailId &&
        record?.status !== InvoiceStatus.OPEN &&
        record?.status !== InvoiceStatus.PAID
      ) {
        return fail({
          message: t("deliver.retryUnavailable"),
          errorType: ErrorResponseTypes.CONFLICT,
        });
      }
      const issued = readProviderIssued(record?.metadata ?? null);
      if (issued) {
        return fail({
          message: t("deliver.providerIssued", {
            number: issued.providerInvoiceNumber ?? issued.providerInvoiceId,
          }),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }
    }

    if (previous?.isReminder) {
      const deliveryId = z
        .uuid()
        .safeParse(
          String(previous.metadata?.recoverableKey ?? "").slice(
            "invoice-reminder:".length,
          ),
        );
      if (!deliveryId.success || previous.bodyText === null) {
        return fail({
          message: t("deliver.retryUnavailable"),
          errorType: ErrorResponseTypes.CONFLICT,
        });
      }
      const { runDueInvoiceReminders } =
        await import("../invoice/reminders/shared/engine");
      const summary = await runDueInvoiceReminders({
        companyId: doc.companyId,
        invoiceIds: [doc.documentId],
        locale: mailLocale,
        logger: params.logger,
        dryRun: false,
        retry: {
          deliveryId: deliveryId.data,
          mailId: previous.id,
          recipientEmail: previous.recipientEmail,
          subject: previous.subject,
          text: previous.bodyText,
        },
      });
      const confirmed = await readConfirmedMail(previous.id);
      if (summary.sentCount !== 1 || !confirmed?.sentAt) {
        return fail({
          message: t("deliver.retryUnavailable"),
          errorType: ErrorResponseTypes.CONFLICT,
        });
      }
      return success({
        id: confirmed.id,
        documentType: doc.documentType,
        documentId: doc.documentId,
        documentNumber: doc.documentNumber,
        recipientEmail: confirmed.recipientEmail,
        senderEmail: confirmed.senderEmail,
        subject: confirmed.subject,
        attachmentFilename: null,
        status: "sent",
        messageId: confirmed.messageId,
        errorMessage: null,
        isResend: true,
        sentAt: confirmed.sentAt.toISOString(),
      });
    }

    // Recipients are limited to the contacts stored for the document's
    // customer: the mailer is never a relay to arbitrary addresses.
    const recipientEmail = previous?.recipientEmail ?? params.recipientEmail;
    const recipient = normalizeEmail(recipientEmail);
    const allowedRecipients = new Set([
      ...doc.customerEmails,
      ...(doc.partnerId
        ? await partnerContactEmails(doc.companyId, doc.partnerId)
        : []),
    ]);
    if (!recipientEmail || !recipient || !allowedRecipients.has(recipient)) {
      return fail({
        message: t("deliver.recipientNotCustomer", {
          email: recipientEmail ?? "",
        }),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }

    if (doc.documentType !== "estimate" && !previous?.isInvoiceLink) {
      const [confirmed] = await db
        .select()
        .from(documentEmailDeliveries)
        .where(
          and(
            eq(documentEmailDeliveries.documentId, doc.documentId),
            eq(documentEmailDeliveries.documentType, doc.documentType),
            eq(documentEmailDeliveries.status, "sent"),
            sql`lower(${documentEmailDeliveries.recipientEmail}) = ${recipient}`,
          ),
        )
        .orderBy(desc(documentEmailDeliveries.sentAt))
        .limit(1);
      if (confirmed) {
        return success({
          ...confirmed,
          sentAt: confirmed.sentAt.toISOString(),
        });
      }
    }

    const dayStart = new Date();
    dayStart.setUTCHours(0, 0, 0, 0);
    const [sentToday] = await db
      .select({ total: count() })
      .from(documentEmailDeliveries)
      .where(
        and(
          eq(documentEmailDeliveries.companyId, doc.companyId),
          gte(documentEmailDeliveries.sentAt, dayStart),
        ),
      );
    if ((sentToday?.total ?? 0) >= DOCUMENT_EMAIL_DAILY_CAP) {
      return fail({
        message: t("deliver.dailyLimitReached", {
          limit: DOCUMENT_EMAIL_DAILY_CAP,
        }),
        errorType: ErrorResponseTypes.TOO_MANY_REQUESTS,
      });
    }

    const { t: mailT } = scopedTranslation.scopedT(mailLocale);
    const subject =
      doc.documentType === "credit_note"
        ? mailT("deliver.subjectCreditNote", {
            number: doc.documentNumber,
            company: doc.companyName,
          })
        : doc.documentType === "estimate"
          ? mailT("deliver.subjectEstimate", {
              number: doc.documentNumber,
              company: doc.companyName,
            })
          : mailT("deliver.subjectInvoice", {
              number: doc.documentNumber,
              company: doc.companyName,
            });

    const lines: string[] = [
      mailGreeting(
        mailLocale,
        "formal",
        params.recipientName ?? doc.defaultRecipientName,
      ),
      mailT("deliver.bodyIntro", { document: doc.documentNumber }),
    ];
    if (params.customMessage?.trim()) {
      lines.push(params.customMessage.trim());
    }
    if (doc.paymentUrl) {
      lines.push(`${mailT("deliver.bodyPayOnline")} ${doc.paymentUrl}`);
    }
    const textBody = lines.join("\n\n");

    const htmlElement = createElement(
      "div",
      {
        style: {
          fontFamily: "sans-serif",
          lineHeight: "1.6",
          color: "#111827",
        },
      },
      ...lines.map((line, index) =>
        createElement("p", { key: String(index) }, line),
      ),
    );

    const sendRes = await EmailSendingRepository.sendEmail(
      {
        ...(previous?.bodyHtml
          ? { html: previous.bodyHtml }
          : { jsx: htmlElement }),
        text: previous?.bodyText ?? textBody,
        subject: previous?.bodyHtml ? previous.subject : subject,
        templateId: `document-${doc.documentType}`,
        toEmail: recipientEmail,
        toName:
          previous?.recipientName ??
          params.recipientName ??
          doc.defaultRecipientName ??
          recipientEmail,
        recoverableMail:
          doc.documentType === "estimate"
            ? undefined
            : previous?.isInvoiceLink
              ? invoiceLinkMail(doc.documentId, mailLocale, params.retryMailId)
              : documentMail(
                  doc.documentId,
                  recipient,
                  mailLocale,
                  params.retryMailId,
                ),
        locale: mailLocale,
        senderName: doc.companyName,
        campaignType: CampaignType.SYSTEM,
        attachments: previous?.isInvoiceLink
          ? undefined
          : [
              {
                filename: doc.filename,
                content: Buffer.from(doc.pdfBytes),
                contentType: "application/pdf",
              },
            ],
      },
      params.logger,
      mailLocale,
    );

    // Guard: verify the platform mailer never used thea@
    const theaAddress =
      systemMailboxEnv.THEA_MAIL_ADDRESS?.trim().toLowerCase();
    const senderAccountName = sendRes.success
      ? sendRes.data.result.accountName
      : "platform-smtp";
    if (theaAddress && senderAccountName.toLowerCase().includes(theaAddress)) {
      return fail({
        message: t("deliver.theaBlocked"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }

    const status = sendRes.success ? "sent" : "failed";
    const messageId = sendRes.success ? sendRes.data.result.messageId : null;
    const errorMessage = sendRes.success ? null : sendRes.message;

    const [logged] = await db
      .insert(documentEmailDeliveries)
      .values({
        companyId: doc.companyId,
        documentType: doc.documentType,
        documentId: doc.documentId,
        documentNumber: doc.documentNumber,
        recipientEmail,
        senderEmail: senderAccountName,
        subject,
        attachmentFilename: previous?.isInvoiceLink ? null : doc.filename,
        status,
        messageId,
        errorMessage,
        isResend: Boolean(params.retryMailId || params.isResend),
        sentByUserId: params.userId,
      })
      .returning();

    if (!sendRes.success) {
      return fail({
        message: t("deliver.mailerUnavailable"),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      });
    }

    if (previous?.isInvoiceLink) {
      await db
        .update(paymentInvoices)
        .set({
          metadata: sql`jsonb_set(${paymentInvoices.metadata}, '{invoiceEmailDelivery,status}', '"accepted"'::jsonb)`,
        })
        .where(
          and(
            eq(paymentInvoices.id, doc.documentId),
            sql`lower(${paymentInvoices.metadata}->'invoiceEmailDelivery'->>'recipient') = ${recipient}`,
          ),
        );
    }

    return success({
      id: logged.id,
      documentType: logged.documentType,
      documentId: logged.documentId,
      documentNumber: logged.documentNumber,
      recipientEmail: logged.recipientEmail,
      senderEmail: logged.senderEmail,
      subject: logged.subject,
      attachmentFilename: logged.attachmentFilename,
      status: logged.status,
      messageId: logged.messageId,
      errorMessage: logged.errorMessage,
      isResend: logged.isResend,
      sentAt: logged.sentAt.toISOString(),
    });
  }

  static async listDeliveries(
    documentType: PdfDocumentKind,
    documentId: string,
    userId: string,
    locale: CountryLanguage,
    logger: EndpointLogger,
  ): Promise<
    ResponseType<{
      documentNumber: string;
      defaultRecipientEmail: string | null;
      defaultRecipientName: string | null;
      deliveries: DeliveryRecordItem[];
    }>
  > {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const pdfMeta =
        documentType === "estimate"
          ? await DocumentDeliveryService.generateEstimatePdf(
              documentId,
              userId,
              locale,
              logger,
            )
          : await DocumentDeliveryService.generateInvoicePdf(
              documentId,
              userId,
              locale,
              logger,
            );
      if (!pdfMeta.success) {
        return pdfMeta;
      }

      const rows = await db
        .select()
        .from(documentEmailDeliveries)
        .where(
          and(
            eq(documentEmailDeliveries.documentId, documentId),
            eq(documentEmailDeliveries.documentType, pdfMeta.data.documentType),
          ),
        )
        .orderBy(desc(documentEmailDeliveries.sentAt))
        .limit(50);

      return success({
        documentNumber: pdfMeta.data.documentNumber,
        defaultRecipientEmail: pdfMeta.data.defaultRecipientEmail,
        defaultRecipientName: pdfMeta.data.defaultRecipientName,
        deliveries: rows.map((row) => ({
          id: row.id,
          documentType: row.documentType,
          documentId: row.documentId,
          documentNumber: row.documentNumber,
          recipientEmail: row.recipientEmail,
          // The stored value is the name of the mail account; customers see
          // the company as the sender.
          senderEmail: pdfMeta.data.companyName || row.senderEmail,
          subject: row.subject,
          attachmentFilename: row.attachmentFilename,
          status: row.status,
          messageId: row.messageId,
          errorMessage: row.errorMessage,
          isResend: row.isResend,
          sentAt: row.sentAt.toISOString(),
        })),
      });
    } catch (error) {
      logger.error("Failed to load document delivery log", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
