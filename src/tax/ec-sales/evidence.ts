import { z } from "zod";

import { InvoiceStatus, type InvoiceStatusValue } from "@/payment/enum";
import { invoiceMailClaimSchema } from "@/payment/invoice/[invoiceId]/send/delivery-state";

import { VatTreatment } from "../compliance/enum";
import {
  checkEuVatId,
  isEuCountry,
  normalizeIdentifier,
  vatIdCountry,
} from "../compliance/identifiers";
import {
  type DocumentMetadata,
  type LegalSnapshot,
  readLegalSnapshot,
} from "../compliance/legal-snapshot";
import type { CompanyTaxRegimeValue } from "../regime/enum";
import {
  calendarDay,
  dayString,
  type EcDocument,
  type EcGroup,
  type EcIssue,
  type EcUnresolved,
} from "./model";
import type { EcCategory, EcSalesProfile } from "./profile";

const creditReference = z.object({ originalInvoiceId: z.uuid() });
const emailEvidence = z.object({
  invoiceEmailDelivery: invoiceMailClaimSchema,
});

export interface EcInvoice {
  id: string;
  number: string | null;
  metadata: DocumentMetadata;
  status: typeof InvoiceStatusValue;
  amount: string;
  currency: string;
  createdAt: Date;
  updatedAt: Date;
  paidAt: Date | null;
  issuePostedOn: Date | null;
  firstReceiptOn: Date | null;
  originalId: string | null;
  originalMetadata: DocumentMetadata;
  originalStatus: typeof InvoiceStatusValue | null;
  originalCurrency: string | null;
  lineCount: number;
  grossUnits: number;
  taxedLineCount: number;
}

export interface EcSale {
  document: EcDocument;
  legal: LegalSnapshot;
  issuerVatId: string;
  recipientVatId: string;
  category: EcCategory;
  currency: string;
  date: string;
  cents: number;
}

interface EvidenceContext {
  profile: EcSalesProfile;
  country: string;
  legalCountry: string;
  from: string;
  to: string;
  regimeAt: (day: string) => typeof CompanyTaxRegimeValue;
}

const categoryByTreatment = {
  [VatTreatment.EU_GOODS_EXEMPT]: "goods",
  [VatTreatment.EU_SERVICES_REVERSE_CHARGE]: "services",
  [VatTreatment.EU_TRIANGULAR]: "triangular",
  [VatTreatment.DOMESTIC]: null,
  [VatTreatment.REVERSE_CHARGE_DOMESTIC]: null,
  [VatTreatment.EXPORT_EXEMPT]: null,
  [VatTreatment.SERVICES_OUTSIDE_EU]: null,
  [VatTreatment.EU_OSS]: null,
  [VatTreatment.EXEMPT]: null,
} satisfies Record<LegalSnapshot["treatment"], EcCategory | null>;

export function supplyTaxPoint(
  category: EcCategory,
  legal: Pick<LegalSnapshot, "issueDate" | "supplyDate">,
  slovakTaxPoint: boolean,
): string | null {
  if (!slovakTaxPoint || category !== "goods") {
    return legal.supplyDate;
  }
  if (legal.issueDate < legal.supplyDate) {
    return null;
  }
  const supplied = new Date(`${legal.supplyDate}T00:00:00Z`);
  const deadline = dayString(
    new Date(
      Date.UTC(supplied.getUTCFullYear(), supplied.getUTCMonth() + 1, 15),
    ),
  );
  return legal.issueDate < deadline ? legal.issueDate : deadline;
}

export function isForeignRecipient(
  id: string,
  country: string,
  category: EcCategory,
  supplyDate: string,
): boolean {
  const prefix = id.slice(0, 2);
  // Northern Ireland is in the goods VAT regime only. The UK transition
  // ended on 31 December 2020 (Council Directive (EU) 2020/1756).
  if (prefix === "GB") {
    return supplyDate < "2021-01-01" && country !== "GB";
  }
  if (prefix === "XI") {
    return supplyDate >= "2021-01-01" && category !== "services";
  }
  const member = vatIdCountry(id);
  return prefix !== "GR" && isEuCountry(member) && member !== country;
}

export function classifyEcInvoice(
  invoice: EcInvoice,
  { profile, country, legalCountry, from, to, regimeAt }: EvidenceContext,
): { sale?: EcSale; unresolved?: EcUnresolved } {
  const inPeriod = (day: string): boolean => from <= day && day < to;
  const localDay = (date: Date): string => calendarDay(date, profile.timeZone);
  const created = localDay(invoice.createdAt);
  const posted = invoice.issuePostedOn
    ? dayString(invoice.issuePostedOn)
    : null;
  const reference = creditReference.safeParse(invoice.metadata);
  const originalId = reference.success
    ? reference.data.originalInvoiceId
    : null;
  const isCredit = Number(invoice.amount) < 0 || originalId !== null;
  const ownLegal = readLegalSnapshot(invoice.metadata);
  const legal = isCredit
    ? readLegalSnapshot(invoice.originalMetadata)
    : ownLegal;
  const issuerVatId = normalizeIdentifier(legal?.issuer.vatNumber);
  const recipientVatId = normalizeIdentifier(legal?.customer?.vatNumber);
  const document = {
    invoiceId: invoice.id,
    invoiceNumber: invoice.number || invoice.id,
    originalInvoiceId: invoice.originalId,
  };
  const problem = (
    issue: EcIssue,
    date: string | null,
  ): { unresolved: EcUnresolved } => ({
    unresolved: { ...document, issue, date, issuerVatId, recipientVatId },
  });
  const delivery = emailEvidence.safeParse(invoice.metadata);
  const claim = delivery.success ? delivery.data.invoiceEmailDelivery : null;
  // "accepted" is the persisted successful mail delivery operation. The filing
  // review checks the first notification against the underlying correspondence.
  const notification =
    claim?.status === "accepted" ? localDay(new Date(claim.updatedAt)) : null;
  const uncertain = posted
    ? inPeriod(posted)
    : inPeriod(created) || inPeriod(localDay(invoice.updatedAt));
  if (!legal) {
    return uncertain || (isCredit && notification && inPeriod(notification))
      ? problem(isCredit ? "original" : "snapshot", notification)
      : {};
  }

  const category = categoryByTreatment[legal.treatment];
  if (!category) {
    return {};
  }

  const receipt = invoice.firstReceiptOn
    ? dayString(invoice.firstReceiptOn)
    : invoice.paidAt
      ? localDay(invoice.paidAt)
      : null;
  const date = isCredit
    ? notification
    : supplyTaxPoint(category, legal, Boolean(profile.filing));
  const pendingCredit = isCredit && !notification && (posted ?? created) < to;
  const advance =
    !isCredit &&
    category === "services" &&
    receipt &&
    receipt < legal.supplyDate;
  if (advance && (inPeriod(receipt) || inPeriod(legal.supplyDate))) {
    return problem(
      "advance",
      inPeriod(legal.supplyDate) ? legal.supplyDate : receipt,
    );
  }
  if (
    date
      ? !inPeriod(date)
      : !pendingCredit && !uncertain && !inPeriod(legal.supplyDate)
  ) {
    return {};
  }

  if (invoice.status === InvoiceStatus.VOID) {
    return problem("void", date);
  }
  if (
    isCredit &&
    (!invoice.originalId ||
      invoice.originalCurrency !== invoice.currency ||
      invoice.originalStatus === InvoiceStatus.DRAFT ||
      invoice.originalStatus === InvoiceStatus.VOID ||
      invoice.originalId === invoice.id)
  ) {
    return problem("original", date);
  }
  if (!date) {
    return problem(isCredit ? "notice" : "taxPoint", null);
  }
  if (!posted || (isCredit && date < (posted ?? created))) {
    return problem(isCredit ? "notice" : "taxPoint", date);
  }
  if (
    !issuerVatId ||
    checkEuVatId(issuerVatId) !== "ok" ||
    vatIdCountry(issuerVatId) !== country ||
    legal.country !== legalCountry ||
    legal.issuer.country?.trim().toUpperCase() !== country
  ) {
    return problem("issuer", date);
  }
  if (
    !recipientVatId ||
    checkEuVatId(recipientVatId) !== "ok" ||
    !isForeignRecipient(recipientVatId, country, category, legal.supplyDate)
  ) {
    return problem("recipient", date);
  }
  if (
    !profile.regimes[category].includes(regimeAt(legal.supplyDate)) ||
    legal.regime !== regimeAt(legal.supplyDate)
  ) {
    return problem("regime", date);
  }

  // At zero VAT, the issued document total is the accounting base. Reconcile
  // its sign and cents against the 4-decimal persisted source lines.
  const cents = Math.round(Number(invoice.amount) * 100);
  if (
    !invoice.lineCount ||
    invoice.taxedLineCount !== 0 ||
    !Number.isSafeInteger(cents) ||
    !Number.isSafeInteger(invoice.grossUnits) ||
    (isCredit ? cents >= 0 : cents <= 0) ||
    Math.sign(invoice.grossUnits) *
      Math.round(Math.abs(invoice.grossUnits) / 100) !==
      cents
  ) {
    return problem("amount", date);
  }
  return {
    sale: {
      document: { ...document, date },
      issuerVatId,
      recipientVatId,
      category,
      legal,
      date,
      cents,
      currency: invoice.currency,
    },
  };
}

type GroupTotal = Omit<EcGroup, "amount"> & { cents: number };

export function groupEcSales(sales: EcSale[]): GroupTotal[] {
  const byKey = new Map<string, GroupTotal>();
  for (const {
    issuerVatId,
    recipientVatId,
    category,
    currency,
    document,
    cents,
  } of sales) {
    const key = JSON.stringify([
      issuerVatId,
      recipientVatId,
      category,
      currency,
    ]);
    const current = byKey.get(key);
    if (current) {
      current.cents += cents;
      current.documents.push(document);
    } else {
      byKey.set(key, {
        issuerVatId,
        recipientVatId,
        category,
        currency,
        cents,
        documents: [document],
      });
    }
  }
  return [...byKey.entries()]
    .toSorted(([a], [b]) => a.localeCompare(b))
    .map(([, group]) => group);
}
