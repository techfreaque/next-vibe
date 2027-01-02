/**
 * An issued invoice or credit note as the e-invoice model. The download and
 * the PDF attachment both read it here, so they cannot say different things.
 */

import "server-only";

import { and, eq, isNull } from "drizzle-orm";
import { db } from "next-vibe/database";
import { z } from "zod";

import { companies } from "@/companies/db";
import { contactPartners } from "@/contacts/db";
import { getInvoiceOpenBalanceParts } from "@/finance/document-balance";
import {
  companyPaymentSettings,
  paymentInvoiceLines,
  paymentInvoices,
} from "@/payment/db";
import { InvoiceStatus } from "@/payment/enum";
import { VatTreatment, type VatTreatmentValue } from "@/tax/compliance/enum";
import {
  draftVatChoiceSchema,
  type LegalSnapshot,
  legalSnapshotSchema,
} from "@/tax/compliance/legal-snapshot";
import { getCountryProfile } from "@/tax/compliance/profiles";
import { CompanyTaxRegime } from "@/tax/regime/enum";
import { getCompanyTaxRegime } from "@/tax/regime/policy";

import { isLeitwegId } from "./leitweg";
import type { UblInvoiceInput, UblParty } from "./ubl";

type Invoice = typeof paymentInvoices.$inferSelect;

/** How this customer is best served. Suggested, so nobody picks a standard. */
export type EInvoiceDelivery = "xrechnung" | "zugferd" | "peppol";

const metadataSchema = z.object({
  customerName: z.string().optional(),
  partnerId: z.uuid().optional(),
  originalInvoiceId: z.string().optional(),
  taxExemptionNotice: z.string().optional(),
  buyerReference: z.string().optional(),
});

/** Parses raw jsonb metadata (any shape) into the issue-time snapshot. */
function legalSnapshotOf(metadata: Invoice["metadata"]): LegalSnapshot | null {
  const parsed = z.object({ legal: legalSnapshotSchema }).safeParse(metadata);
  return parsed.success ? parsed.data.legal : null;
}

function isoDay(value: Date | null | undefined): string | null {
  return value ? value.toISOString().slice(0, 10) : null;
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

/** Public bodies are known by their Leitweg-ID; Germans read a PDF. */
export function suggestDelivery(
  sellerCountry: string | null,
  buyerCountry: string | null,
  buyerReference: string | null,
): EInvoiceDelivery {
  if (buyerReference && isLeitwegId(buyerReference)) {
    return "xrechnung";
  }
  return sellerCountry === "DE" && buyerCountry === "DE" ? "zugferd" : "peppol";
}

export async function readEInvoice(
  invoice: Invoice,
  buyerReference?: string,
): Promise<{
  input: UblInvoiceInput;
  /** Issue-time parties and terms exist, so later edits change nothing. */
  frozen: boolean;
  country: string | null;
  partnerId: string | null;
}> {
  const lines = await db
    .select()
    .from(paymentInvoiceLines)
    .where(eq(paymentInvoiceLines.invoiceId, invoice.id))
    .orderBy(paymentInvoiceLines.sortOrder);

  const snapshot = legalSnapshotOf(invoice.metadata);
  const meta = metadataSchema.safeParse(invoice.metadata).data ?? {};
  const draft = draftVatChoiceSchema.safeParse(invoice.metadata).data ?? {};
  const isCreditNote = invoice.providerInvoiceId.startsWith("CN-");
  const issueDate = invoice.invoiceDate;
  const partnerId = invoice.partnerId ?? meta.partnerId ?? null;

  const seller = snapshot
    ? { ...snapshot.issuer }
    : await liveIssuer(invoice.companyId);
  const buyer = snapshot?.customer
    ? { ...snapshot.customer }
    : meta.customerName
      ? { ...emptyParty(), name: meta.customerName }
      : null;

  const [partner] =
    partnerId && invoice.companyId
      ? await db
          .select({ reference: contactPartners.eInvoiceReference })
          .from(contactPartners)
          .where(
            and(
              eq(contactPartners.id, partnerId),
              eq(contactPartners.companyId, invoice.companyId),
            ),
          )
          .limit(1)
      : [];

  const regime =
    snapshot?.regime ??
    (invoice.companyId && issueDate
      ? (await getCompanyTaxRegime(db, invoice.companyId, new Date(issueDate)))
          .code
      : CompanyTaxRegime.STANDARD);
  const vatPayer = regime === CompanyTaxRegime.STANDARD;
  const country = snapshot?.country ?? seller.country;
  const treatment =
    snapshot?.treatment ?? draft.vatTreatment ?? VatTreatment.DOMESTIC;
  const notes = [
    ...new Set([
      ...(meta.taxExemptionNotice ? [meta.taxExemptionNotice] : []),
      ...(snapshot?.notes ?? []),
    ]),
  ];

  const [paySettings] = invoice.companyId
    ? await db
        .select()
        .from(companyPaymentSettings)
        .where(eq(companyPaymentSettings.companyId, invoice.companyId))
        .limit(1)
    : [];

  const reference =
    (buyerReference ?? meta.buyerReference ?? partner?.reference)?.trim() ||
    null;

  return {
    frozen: Boolean(snapshot),
    country,
    partnerId,
    input: {
      documentType: isCreditNote ? "CREDIT_NOTE" : "INVOICE",
      number: invoice.invoiceNumber,
      issueDate,
      dueDate: isoDay(invoice.dueDate),
      supplyDate: snapshot?.supplyDate ?? draft.supplyDate ?? issueDate,
      currency: invoice.currency,
      treatment,
      vatPayer,
      notes,
      exemptionReason: exemptionReason(country, treatment, vatPayer, notes),
      buyerReference: reference,
      smallBusinessExemption: regime === CompanyTaxRegime.DE_SMALL_BUSINESS,
      originalInvoice:
        isCreditNote && meta.originalInvoiceId
          ? await originalInvoice(meta.originalInvoiceId, invoice)
          : null,
      iban: paySettings?.bankIban?.trim() || null,
      bic: paySettings?.bankBic?.trim() || null,
      paymentUrl: invoice.invoiceUrl ?? null,
      paidAmount: isCreditNote ? 0 : await paidAmount(invoice),
      seller,
      buyer:
        buyer && reference && isLeitwegId(reference)
          ? { ...buyer, leitwegId: reference }
          : buyer,
      lines: lines.map((line) => ({
        description: line.description,
        quantity: line.quantity,
        unitPrice: line.unitPrice,
        taxRate: line.taxRate,
        taxAmount: line.taxAmount,
        lineTotal: line.lineTotal,
        unit: line.unit,
      })),
    },
  };
}

/** What has been received so far; the file asks for the rest only. */
async function paidAmount(invoice: Invoice): Promise<number> {
  if (invoice.status === InvoiceStatus.PAID) {
    return Number(invoice.amount);
  }
  if (!invoice.companyId || invoice.status !== InvoiceStatus.OPEN) {
    return 0;
  }
  const parts = getInvoiceOpenBalanceParts(
    db,
    invoice.companyId,
    invoice.currency,
  );
  const [balance] = await db
    .select({ amountPaid: parts.amountPaid })
    .from(paymentInvoices)
    .leftJoin(parts.payments, parts.paymentJoin)
    .leftJoin(parts.credits, parts.creditJoin)
    .where(eq(paymentInvoices.id, invoice.id))
    .limit(1);
  return Number(balance?.amountPaid ?? 0);
}

/** The legal note for the treatment, else the stored exemption notice. */
function exemptionReason(
  country: string | null,
  treatment: typeof VatTreatmentValue,
  vatPayer: boolean,
  notes: readonly string[],
): string | null {
  return vatPayer
    ? (getCountryProfile(country).invoice.notes[treatment] ?? null)
    : (notes[0] ?? null);
}

async function liveIssuer(companyId: string | null): Promise<UblParty> {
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
  return company ?? emptyParty();
}

async function originalInvoice(
  originalId: string,
  scope: Pick<Invoice, "companyId" | "userId">,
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
      invoiceDate: paymentInvoices.invoiceDate,
    })
    .from(paymentInvoices)
    .where(and(eq(paymentInvoices.id, originalId), invoiceScope))
    .limit(1);
  return original?.invoiceNumber
    ? { number: original.invoiceNumber, issueDate: original.invoiceDate }
    : null;
}
