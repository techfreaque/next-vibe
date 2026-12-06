/**
 * Invoice E-Invoice Repository
 * Resolves an issued document and its recorded legal identities into a
 * Peppol BIS 3.0 file.
 */

import "server-only";

import { and, eq, isNull } from "drizzle-orm";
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
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import { journalEntries } from "@/chart-of-accounts/db";
import { companies } from "@/companies/db";
import { getDocumentAccess } from "@/finance/document-company-scope";
import { runPeppolRoundTrip } from "@/finance/e-invoice/round-trip";
import { createPeppolSandbox } from "@/finance/e-invoice/sandbox";
import {
  buildUblInvoice,
  documentEndpoint,
  PEPPOL_CUSTOMIZATION_ID,
  PEPPOL_PROFILE_ID,
  type UblFieldId,
  type UblInvoiceInput,
  type UblParty,
  validateUblInput,
} from "@/finance/e-invoice/ubl";
import { VatTreatment, type VatTreatmentValue } from "@/tax/compliance/enum";
import {
  draftVatChoiceSchema,
  type LegalSnapshot,
  legalSnapshotSchema,
  type PartySnapshot,
} from "@/tax/compliance/legal-snapshot";
import { getCountryProfile } from "@/tax/compliance/profiles";
import { CompanyTaxRegime } from "@/tax/regime/enum";
import { getCompanyTaxRegime } from "@/tax/regime/policy";

import {
  companyPaymentSettings,
  paymentInvoiceLines,
  paymentInvoices,
} from "../../../db";
import { InvoiceStatus } from "../../../enum";
import type {
  InvoiceEInvoiceRequestOutput,
  InvoiceEInvoiceResponseOutput,
  InvoiceEInvoiceUrlPathParams,
} from "./definition";
import { SandboxStatus } from "./enum";
import { type InvoiceEInvoiceTranslationKey, scopedTranslation } from "./i18n";

const FIELD_LABELS: Record<UblFieldId, InvoiceEInvoiceTranslationKey> = {
  "BT-1": "fields.bt1",
  "BT-2": "fields.bt2",
  "BT-5": "fields.bt5",
  "BT-9": "fields.bt9",
  "BT-27": "fields.bt27",
  "BT-31": "fields.bt31",
  "BT-34": "fields.bt34",
  "BT-40": "fields.bt40",
  "BT-44": "fields.bt44",
  "BT-48": "fields.bt48",
  "BT-49": "fields.bt49",
  "BT-55": "fields.bt55",
  "BT-153": "fields.bt153",
  "BT-10": "fields.bt10",
  "BT-35": "fields.bt35",
  "BT-37": "fields.bt37",
  "BT-38": "fields.bt38",
  "BT-42": "fields.bt42",
  "BT-43": "fields.bt43",
  "BT-50": "fields.bt50",
  "BT-52": "fields.bt52",
  "BT-53": "fields.bt53",
  "BG-25": "fields.bg25",
};

const metadataSchema = z.object({
  customerName: z.string().optional(),
  originalInvoiceId: z.string().optional(),
  taxExemptionNotice: z.string().optional(),
  buyerReference: z.string().optional(),
});

/** Parses raw jsonb metadata (any shape) into the issue-time snapshot. */
function legalSnapshotOf(
  metadata: (typeof paymentInvoices.$inferSelect)["metadata"],
): LegalSnapshot | null {
  const parsed = z.object({ legal: legalSnapshotSchema }).safeParse(metadata);
  return parsed.success ? parsed.data.legal : null;
}

function isoDay(value: Date | null | undefined): string | null {
  return value ? value.toISOString().slice(0, 10) : null;
}

function fromSnapshot(party: PartySnapshot): UblParty {
  return { ...party };
}

function emptyParty(): UblParty {
  return {
    name: null,
    addressLine1: null,
    addressLine2: null,
    city: null,
    postalCode: null,
    country: null,
    registrationNumber: null,
    taxId: null,
    vatNumber: null,
    email: null,
  };
}

export class InvoiceEInvoiceRepository {
  static async getEInvoice(
    userId: string,
    urlPathParams: InvoiceEInvoiceUrlPathParams,
    data: InvoiceEInvoiceRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<InvoiceEInvoiceResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);

    try {
      const [invoice] = await db
        .select()
        .from(paymentInvoices)
        .where(eq(paymentInvoices.id, urlPathParams.invoiceId))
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
      if (data.sandbox && !invoice.companyId) {
        return fail({
          message: t("sandbox.unavailable"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }
      if (data.sandbox && !access.canManage) {
        return fail({
          message: t("errors.forbidden.title"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }
      if (invoice.status === InvoiceStatus.DRAFT) {
        return fail({
          message: t("errors.conflict.description"),
          errorType: ErrorResponseTypes.CONFLICT,
        });
      }

      const lines = await db
        .select()
        .from(paymentInvoiceLines)
        .where(eq(paymentInvoiceLines.invoiceId, invoice.id))
        .orderBy(paymentInvoiceLines.sortOrder);

      const snapshot = legalSnapshotOf(invoice.metadata);
      const parsedMeta = metadataSchema.safeParse(invoice.metadata);
      const meta = parsedMeta.success ? parsedMeta.data : {};
      const parsedDraft = draftVatChoiceSchema.safeParse(invoice.metadata);
      const draft = parsedDraft.success ? parsedDraft.data : {};
      const isCreditNote = invoice.providerInvoiceId.startsWith("CN-");

      const issueDate =
        snapshot?.issueDate ??
        (await InvoiceEInvoiceRepository.postingDay(
          invoice.journalEntryId,
          invoice.companyId,
        )) ??
        isoDay(invoice.createdAt);

      const seller = snapshot
        ? fromSnapshot(snapshot.issuer)
        : await InvoiceEInvoiceRepository.liveIssuer(invoice.companyId);
      const buyer = snapshot?.customer
        ? fromSnapshot(snapshot.customer)
        : meta.customerName
          ? { ...emptyParty(), name: meta.customerName }
          : null;

      const regime =
        snapshot?.regime ??
        (invoice.companyId && issueDate
          ? (
              await getCompanyTaxRegime(
                db,
                invoice.companyId,
                new Date(issueDate),
              )
            ).code
          : CompanyTaxRegime.STANDARD);
      const vatPayer = regime === CompanyTaxRegime.STANDARD;
      const profile = getCountryProfile(snapshot?.country ?? seller.country);
      const jurisdiction = profile.eInvoicing.formats.includes("sk-efaktura")
        ? "sk-efaktura"
        : "peppol";
      const treatment =
        snapshot?.treatment ?? draft.vatTreatment ?? VatTreatment.DOMESTIC;
      const notes = [
        ...new Set([
          ...(meta.taxExemptionNotice ? [meta.taxExemptionNotice] : []),
          ...(snapshot?.notes ?? []),
        ]),
      ];

      const original =
        isCreditNote && meta.originalInvoiceId
          ? await InvoiceEInvoiceRepository.originalInvoice(
              meta.originalInvoiceId,
              invoice,
            )
          : null;

      const [paySettings] = invoice.companyId
        ? await db
            .select()
            .from(companyPaymentSettings)
            .where(eq(companyPaymentSettings.companyId, invoice.companyId))
            .limit(1)
        : [];

      const input: UblInvoiceInput = {
        documentType: isCreditNote ? "CREDIT_NOTE" : "INVOICE",
        number: invoice.invoiceNumber,
        issueDate,
        dueDate: isoDay(invoice.dueDate),
        supplyDate: snapshot?.supplyDate ?? draft.supplyDate ?? issueDate,
        currency: invoice.currency,
        treatment,
        vatPayer,
        notes,
        exemptionReason: InvoiceEInvoiceRepository.exemptionReason(
          snapshot,
          seller.country,
          treatment,
          vatPayer,
          notes,
        ),
        buyerReference:
          (data.buyerReference ?? meta.buyerReference)?.trim() || null,
        smallBusinessExemption: regime === CompanyTaxRegime.DE_SMALL_BUSINESS,
        originalInvoice: original,
        iban: paySettings?.bankIban ?? null,
        bic: paySettings?.bankBic ?? null,
        paymentUrl: invoice.invoiceUrl ?? null,
        seller,
        buyer,
        lines: lines.map((line) => ({
          description: line.description,
          quantity: line.quantity,
          unitPrice: line.unitPrice,
          taxRate: line.taxRate,
          taxAmount: line.taxAmount,
          lineTotal: line.lineTotal,
        })),
      };

      const number = invoice.invoiceNumber ?? invoice.id;
      const safeNumber = number.replace(/[^A-Za-z0-9._-]+/g, "-");
      const missingFields = (
        format: typeof jurisdiction | "xrechnung",
      ): InvoiceEInvoiceResponseOutput["missingFields"] =>
        validateUblInput(input, format).map((field) => ({
          field,
          label: t(FIELD_LABELS[field]),
        }));
      const missing = missingFields(jurisdiction);
      const xml = buildUblInvoice(input, jurisdiction);
      let training: InvoiceEInvoiceResponseOutput["training"];
      if (data.sandbox && invoice.companyId) {
        const sender = documentEndpoint(seller, jurisdiction);
        const recipient = documentEndpoint(buyer, jurisdiction);
        if (missing.length || !sender || !recipient) {
          training = { status: SandboxStatus.VALIDATION_FAILED };
        } else {
          const scope = {
            companyId: invoice.companyId,
            invoiceId: invoice.id,
            recipient,
          };
          const receipt = await runPeppolRoundTrip(createPeppolSandbox(scope), {
            ...scope,
            sender,
            customizationId: PEPPOL_CUSTOMIZATION_ID,
            profileId: PEPPOL_PROFILE_ID,
            xml,
          });
          if (!receipt.success) {
            logger.error("Peppol sandbox round-trip failed", {
              invoiceId: invoice.id,
              errorCode: receipt.errorType.errorCode,
            });
            return fail({
              message: t("sandbox.failed"),
              errorType: ErrorResponseTypes.INTERNAL_ERROR,
            });
          }
          if (receipt.data.outcome === "recipientUnavailable") {
            training = { status: SandboxStatus.RECIPIENT_UNAVAILABLE };
          } else if (receipt.data.outcome === "rejected") {
            training = { status: SandboxStatus.REJECTED };
          } else if (receipt.data.mode === "sandbox") {
            training = {
              status: SandboxStatus.RECEIVED,
              receiptId: receipt.data.deliveryId,
              recipient: receipt.data.recipient,
              sha256: receipt.data.sha256,
            };
          } else {
            logger.error("Peppol sandbox returned an unexpected adapter mode", {
              invoiceId: invoice.id,
            });
            return fail({
              message: t("sandbox.failed"),
              errorType: ErrorResponseTypes.INTERNAL_ERROR,
            });
          }
        }
      }
      return success({
        jurisdiction,
        xrechnung: profile.eInvoicing.formats.includes("xrechnung")
          ? {
              fileName: `xrechnung-${safeNumber}.xml`,
              xml: buildUblInvoice(input, "xrechnung"),
              missingFields: missingFields("xrechnung"),
            }
          : undefined,
        invoiceNumber: number,
        isCreditNote,
        fileName: `${isCreditNote ? "credit-note" : "invoice"}-${safeNumber}.xml`,
        ready: missing.length === 0,
        missingFields: missing,
        xml,
        training,
        canRunSandbox: Boolean(invoice.companyId && access.canManage),
      });
    } catch (error) {
      logger.error("Failed to build e-invoice", {
        error: parseError(error).message,
        invoiceId: urlPathParams.invoiceId,
      });
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /** The legal note for the treatment, else the stored exemption notice. */
  private static exemptionReason(
    snapshot: LegalSnapshot | null,
    country: string | null,
    treatment: typeof VatTreatmentValue,
    vatPayer: boolean,
    notes: readonly string[],
  ): string | null {
    if (!vatPayer) {
      return notes[0] ?? null;
    }
    const profileNote = getCountryProfile(snapshot?.country ?? country).invoice
      .notes[treatment];
    return profileNote ?? null;
  }

  private static async postingDay(
    journalEntryId: string | null,
    companyId: string | null,
  ): Promise<string | null> {
    if (!journalEntryId || !companyId) {
      return null;
    }
    const [entry] = await db
      .select({ date: journalEntries.date })
      .from(journalEntries)
      .where(
        and(
          eq(journalEntries.id, journalEntryId),
          eq(journalEntries.companyId, companyId),
        ),
      )
      .limit(1);
    return isoDay(entry?.date);
  }

  private static async liveIssuer(companyId: string | null): Promise<UblParty> {
    if (!companyId) {
      return emptyParty();
    }
    const [company] = await db
      .select({
        name: companies.name,
        addressLine1: companies.addressLine1,
        addressLine2: companies.addressLine2,
        city: companies.city,
        postalCode: companies.postalCode,
        country: companies.country,
        registrationNumber: companies.registrationNumber,
        taxId: companies.taxId,
        vatNumber: companies.vatNumber,
        email: companies.email,
        phone: companies.phone,
      })
      .from(companies)
      .where(and(eq(companies.id, companyId), eq(companies.isActive, true)))
      .limit(1);
    if (!company) {
      return emptyParty();
    }
    return company;
  }

  private static async originalInvoice(
    originalId: string,
    scope: Pick<typeof paymentInvoices.$inferSelect, "companyId" | "userId">,
  ): Promise<UblInvoiceInput["originalInvoice"]> {
    const { companyId, userId } = scope;
    const invoiceScope = companyId
      ? eq(paymentInvoices.companyId, companyId)
      : userId
        ? and(
            isNull(paymentInvoices.companyId),
            eq(paymentInvoices.userId, userId),
          )
        : undefined;
    if (!invoiceScope || !z.uuid().safeParse(originalId).success) {
      return null;
    }
    const [original] = await db
      .select({
        invoiceNumber: paymentInvoices.invoiceNumber,
        metadata: paymentInvoices.metadata,
        journalEntryId: paymentInvoices.journalEntryId,
        createdAt: paymentInvoices.createdAt,
      })
      .from(paymentInvoices)
      .where(and(eq(paymentInvoices.id, originalId), invoiceScope))
      .limit(1);
    if (!original?.invoiceNumber) {
      return null;
    }
    const issueDate =
      legalSnapshotOf(original.metadata)?.issueDate ??
      (await InvoiceEInvoiceRepository.postingDay(
        original.journalEntryId,
        companyId,
      )) ??
      isoDay(original.createdAt);
    return { number: original.invoiceNumber, issueDate };
  }
}
