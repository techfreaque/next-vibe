/**
 * Direct debit data: company creditor facts, mandates with their derived
 * state, and the invoices a collection on a given day would take.
 */

import "server-only";

import { and, desc, eq, gt, inArray, or, sql } from "drizzle-orm";

import type { LedgerTransaction } from "@/chart-of-accounts/shared/ledger-write";
import { companies } from "@/companies/db";
import { contactPartners } from "@/contacts/db";
import { getInvoiceOpenBalanceParts } from "@/finance/document-balance";
import { formatCentsDecimal } from "@/payment/bill/payment-batch/sepa-pain001";
import { companyPaymentSettings, paymentInvoices } from "@/payment/db";
import { InvoiceStatus } from "@/payment/enum";

import {
  directDebitCollectionItems,
  directDebitCollections,
  directDebitSettings,
  sepaMandates,
} from "../db";
import {
  DirectDebitItemStatus,
  MandateScheme,
  type MandateSchemeValue,
  MandateStatus,
  type MandateStatusValue,
  SequenceType,
  type SequenceTypeValue,
  SkipReason,
  type SkipReasonValue,
} from "../enum";
import type { CandidateOut, CollectedItemOut } from "./endpoint-basics";
import {
  addBusinessDays,
  addDays,
  type DirectDebitProfile,
  directDebitProfile,
  mandateLapsed,
} from "./profile";

export interface DirectDebitContext {
  companyName: string;
  profile: DirectDebitProfile;
  creditorId: string | null;
  creditorName: string;
  creditorIban: string | null;
  creditorBic: string | null;
}

export async function loadDirectDebitContext(
  tx: Pick<LedgerTransaction, "select">,
  companyId: string,
): Promise<DirectDebitContext | null> {
  const [company] = await tx
    .select({
      name: companies.name,
      country: companies.country,
      creditorId: directDebitSettings.creditorId,
      holder: companyPaymentSettings.bankAccountHolder,
      iban: companyPaymentSettings.bankIban,
      bic: companyPaymentSettings.bankBic,
    })
    .from(companies)
    .leftJoin(
      directDebitSettings,
      eq(directDebitSettings.companyId, companies.id),
    )
    .leftJoin(
      companyPaymentSettings,
      eq(companyPaymentSettings.companyId, companies.id),
    )
    .where(eq(companies.id, companyId))
    .limit(1);
  if (!company) {
    return null;
  }
  return {
    companyName: company.name,
    profile: directDebitProfile(company.country),
    creditorId: company.creditorId ?? null,
    creditorName: company.holder?.trim() || company.name,
    creditorIban: company.iban?.trim() || null,
    creditorBic: company.bic?.trim() || null,
  };
}

export function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

/** First day a collection may be requested for, from today. */
export function earliestCollectionDate(
  profile: DirectDebitProfile,
  today: string,
): string {
  return addBusinessDays(today, profile.leadBusinessDays);
}

export function schemeCode(scheme: MandateSchemeValue): "CORE" | "B2B" {
  return scheme === MandateScheme.B2B ? "B2B" : "CORE";
}

export function sequenceCode(sequence: SequenceTypeValue): "FRST" | "RCUR" {
  return sequence === SequenceType.FRST ? "FRST" : "RCUR";
}

export interface MandateRow {
  id: string;
  partnerId: string;
  partnerName: string;
  reference: string;
  scheme: MandateSchemeValue;
  signedOn: string;
  debtorName: string;
  iban: string;
  bic: string | null;
  status: MandateStatusValue;
  lastCollectionOn: string | null;
  revokedOn: string | null;
  revokeReason: string | null;
  note: string | null;
}

/** Stored status, with an unused-for-too-long active mandate shown EXPIRED. */
export function effectiveMandateStatus(
  mandate: {
    status: MandateStatusValue;
    signedOn: string;
    lastCollectionOn: string | null;
  },
  onDate: string,
  profile: DirectDebitProfile,
): MandateStatusValue {
  if (
    mandate.status === MandateStatus.ACTIVE &&
    mandateLapsed(mandate, onDate, profile.mandateExpiryMonths)
  ) {
    return MandateStatus.EXPIRED;
  }
  return mandate.status;
}

export async function loadMandates(
  tx: Pick<LedgerTransaction, "select">,
  companyId: string,
  onDate: string,
  profile: DirectDebitProfile,
  mandateId?: string,
): Promise<MandateRow[]> {
  const rows = await tx
    .select({
      id: sepaMandates.id,
      partnerId: sepaMandates.partnerId,
      partnerName: contactPartners.name,
      reference: sepaMandates.reference,
      scheme: sepaMandates.scheme,
      signedOn: sepaMandates.signedOn,
      debtorName: sepaMandates.debtorName,
      iban: sepaMandates.iban,
      bic: sepaMandates.bic,
      status: sepaMandates.status,
      lastCollectionOn: sepaMandates.lastCollectionOn,
      revokedAt: sepaMandates.revokedAt,
      revokeReason: sepaMandates.revokeReason,
      note: sepaMandates.note,
    })
    .from(sepaMandates)
    .innerJoin(contactPartners, eq(contactPartners.id, sepaMandates.partnerId))
    .where(
      and(
        eq(sepaMandates.companyId, companyId),
        mandateId ? eq(sepaMandates.id, mandateId) : undefined,
      ),
    )
    .orderBy(contactPartners.name, desc(sepaMandates.signedOn));
  return rows.map(({ revokedAt, ...row }) => ({
    ...row,
    revokedOn: revokedAt?.toISOString().slice(0, 10) ?? null,
    status: effectiveMandateStatus(row, onDate, profile),
  }));
}

/** The invoices of one collection file, or those taken under one mandate. */
export async function loadCollectedItems(
  tx: Pick<LedgerTransaction, "select">,
  scope: { collectionId: string } | { mandateId: string },
): Promise<CollectedItemOut[]> {
  const rows = await tx
    .select({
      id: directDebitCollectionItems.id,
      collectionId: directDebitCollections.id,
      collectionNumber: directDebitCollections.collectionNumber,
      collectionDate: directDebitCollections.collectionDate,
      invoiceId: paymentInvoices.id,
      invoiceNumber: sql<string>`coalesce(${paymentInvoices.invoiceNumber}, ${paymentInvoices.id}::text)`,
      invoiceStatus: paymentInvoices.status,
      partnerName: contactPartners.name,
      mandateId: sepaMandates.id,
      mandateReference: sepaMandates.reference,
      amount: directDebitCollectionItems.amount,
      currency: directDebitCollections.currency,
      sequenceType: directDebitCollectionItems.sequenceType,
      status: directDebitCollectionItems.status,
      returnReason: directDebitCollectionItems.returnReason,
    })
    .from(directDebitCollectionItems)
    .innerJoin(
      directDebitCollections,
      eq(directDebitCollections.id, directDebitCollectionItems.collectionId),
    )
    .innerJoin(
      paymentInvoices,
      eq(paymentInvoices.id, directDebitCollectionItems.invoiceId),
    )
    .innerJoin(
      sepaMandates,
      eq(sepaMandates.id, directDebitCollectionItems.mandateId),
    )
    .innerJoin(contactPartners, eq(contactPartners.id, sepaMandates.partnerId))
    .where(
      "collectionId" in scope
        ? eq(directDebitCollectionItems.collectionId, scope.collectionId)
        : eq(directDebitCollectionItems.mandateId, scope.mandateId),
    )
    .orderBy(
      desc(directDebitCollections.collectionDate),
      directDebitCollectionItems.endToEndId,
    );
  return rows.map(({ invoiceStatus, ...row }) => ({
    ...row,
    invoicePaid: invoiceStatus === InvoiceStatus.PAID,
  }));
}

export interface CollectionCandidate {
  invoiceId: string;
  invoiceNumber: string;
  invoiceDate: string;
  dueDate: string | null;
  partnerName: string;
  currency: string;
  openCents: number;
  mandateId: string | null;
  mandateReference: string | null;
  mandateSignedOn: string | null;
  scheme: MandateSchemeValue | null;
  debtorName: string | null;
  iban: string | null;
  bic: string | null;
  sequenceType: SequenceTypeValue | null;
  skipReason: SkipReasonValue | null;
}

/**
 * Open invoices of every contact that has a mandate, due by the collection
 * date. Each one either goes in (with mandate and sequence type) or carries
 * the reason it stays out. Contacts without any mandate are not listed.
 */
export async function loadCollectionCandidates(
  tx: Pick<LedgerTransaction, "select">,
  companyId: string,
  collectionDate: string,
  profile: DirectDebitProfile,
): Promise<CollectionCandidate[]> {
  const mandates = await loadMandates(tx, companyId, collectionDate, profile);
  if (mandates.length === 0) {
    return [];
  }
  const partnerIds = [...new Set(mandates.map((mandate) => mandate.partnerId))];
  const partners = await tx
    .select({
      id: contactPartners.id,
      userId: contactPartners.userId,
      name: contactPartners.name,
    })
    .from(contactPartners)
    .where(
      and(
        eq(contactPartners.companyId, companyId),
        inArray(contactPartners.id, partnerIds),
      ),
    );
  const userIds = partners
    .map((partner) => partner.userId)
    .filter((id): id is string => id !== null);
  const partnerByUser = new Map(
    partners.flatMap((partner) =>
      partner.userId ? [[partner.userId, partner.id] as const] : [],
    ),
  );
  const nameByPartner = new Map(partners.map((p) => [p.id, p.name]));

  const { payments, credits, paymentJoin, creditJoin, openAmount } =
    getInvoiceOpenBalanceParts(tx, companyId);
  const dueBy = new Date(`${addDays(collectionDate, 1)}T00:00:00.000Z`);
  const invoices = await tx
    .select({
      id: paymentInvoices.id,
      invoiceNumber: sql<string>`coalesce(${paymentInvoices.invoiceNumber}, ${paymentInvoices.id}::text)`,
      invoiceDate: paymentInvoices.invoiceDate,
      dueDate: paymentInvoices.dueDate,
      currency: paymentInvoices.currency,
      partnerId: paymentInvoices.partnerId,
      userId: paymentInvoices.userId,
      openCents: sql<number>`round(${openAmount} * 100)`.mapWith(Number),
    })
    .from(paymentInvoices)
    .leftJoin(payments, paymentJoin)
    .leftJoin(credits, creditJoin)
    .where(
      and(
        eq(paymentInvoices.companyId, companyId),
        eq(paymentInvoices.status, InvoiceStatus.OPEN),
        gt(paymentInvoices.amount, "0"),
        or(
          inArray(paymentInvoices.partnerId, partnerIds),
          userIds.length > 0
            ? inArray(paymentInvoices.userId, userIds)
            : sql`false`,
        ),
        sql`(${paymentInvoices.dueDate} is null or ${paymentInvoices.dueDate} < ${dueBy})`,
      ),
    )
    .orderBy(paymentInvoices.invoiceDate, paymentInvoices.id);
  if (invoices.length === 0) {
    return [];
  }

  const submitted = await tx
    .select({
      invoiceId: directDebitCollectionItems.invoiceId,
      mandateId: directDebitCollectionItems.mandateId,
    })
    .from(directDebitCollectionItems)
    .where(
      and(
        eq(directDebitCollectionItems.companyId, companyId),
        eq(directDebitCollectionItems.status, DirectDebitItemStatus.SUBMITTED),
      ),
    );
  const submittedInvoices = new Set(submitted.map((row) => row.invoiceId));
  const usedMandates = new Set(submitted.map((row) => row.mandateId));
  const latestNotified = addDays(collectionDate, -profile.preNotificationDays);
  const firstInThisFile = new Set<string>();

  const out: CollectionCandidate[] = [];
  for (const invoice of invoices) {
    const partnerId =
      invoice.partnerId ??
      (invoice.userId ? (partnerByUser.get(invoice.userId) ?? null) : null);
    if (!partnerId) {
      continue;
    }
    const own = mandates.filter((mandate) => mandate.partnerId === partnerId);
    const active =
      own.find(
        (mandate) =>
          mandate.status === MandateStatus.ACTIVE &&
          mandate.scheme === MandateScheme.CORE,
      ) ?? own.find((mandate) => mandate.status === MandateStatus.ACTIVE);
    const expired = own.find(
      (mandate) => mandate.status === MandateStatus.EXPIRED,
    );
    let skipReason: SkipReasonValue | null = null;
    if (invoice.openCents <= 0) {
      skipReason = SkipReason.NOTHING_OPEN;
    } else if (submittedInvoices.has(invoice.id)) {
      skipReason = SkipReason.ALREADY_SUBMITTED;
    } else if (!active) {
      skipReason = expired ? SkipReason.MANDATE_EXPIRED : SkipReason.NO_MANDATE;
    } else if (invoice.currency !== profile.currency) {
      skipReason = SkipReason.NOT_EUR;
    } else if (invoice.invoiceDate > latestNotified) {
      skipReason = SkipReason.PRE_NOTIFICATION;
    }
    let sequenceType: SequenceTypeValue | null = null;
    if (active && skipReason === null) {
      // Several invoices of a new mandate in one file are all part of the
      // first collection, as one FRST block.
      const first =
        firstInThisFile.has(active.id) ||
        (active.lastCollectionOn === null && !usedMandates.has(active.id));
      if (first) {
        firstInThisFile.add(active.id);
        sequenceType = SequenceType.FRST;
      } else {
        sequenceType = SequenceType.RCUR;
      }
    }
    out.push({
      invoiceId: invoice.id,
      invoiceNumber: invoice.invoiceNumber,
      invoiceDate: invoice.invoiceDate,
      dueDate: invoice.dueDate?.toISOString().slice(0, 10) ?? null,
      partnerName: nameByPartner.get(partnerId) ?? "",
      currency: invoice.currency,
      openCents: Math.max(0, invoice.openCents),
      mandateId: active?.id ?? null,
      mandateReference: active?.reference ?? null,
      mandateSignedOn: active?.signedOn ?? null,
      scheme: active?.scheme ?? null,
      debtorName: active?.debtorName ?? null,
      iban: active?.iban ?? null,
      bic: active?.bic ?? null,
      sequenceType,
      skipReason,
    });
  }
  return out;
}

/** A candidate as the endpoints return it, without its bank details. */
export function candidateOut(row: CollectionCandidate): CandidateOut {
  return {
    invoiceId: row.invoiceId,
    invoiceNumber: row.invoiceNumber,
    invoiceDate: row.invoiceDate,
    dueDate: row.dueDate,
    partnerName: row.partnerName,
    currency: row.currency,
    amount: formatCentsDecimal(row.openCents),
    mandateReference: row.mandateReference,
    sequenceType: row.sequenceType,
    skipReason: row.skipReason,
  };
}
