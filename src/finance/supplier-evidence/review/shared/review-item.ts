import "server-only";

import { and, eq, sql } from "drizzle-orm";
import { CurrenciesArr } from "next-vibe/core/i18n/core/config";
import type { db } from "next-vibe/database";

import { journalEntries } from "@/chart-of-accounts/db";
import {
  JournalEntryStatus,
  JournalSourceType,
} from "@/chart-of-accounts/enum";
import { contactPartners } from "@/contacts/db";
import { accountingOriginals } from "@/finance/document-archive/db";
import { paymentBills } from "@/payment/db";

import {
  supplierDocumentReviewItems,
  type SupplierDocumentReviewRow,
} from "../db";
import type { ReviewItemDto } from "../enum";

export type ReviewDbClient =
  | typeof db
  | Parameters<Parameters<typeof db.transaction>[0]>[0];

export function normalizeCompactId(
  value: string | null | undefined,
): string | null {
  if (!value) {
    return null;
  }
  const normalized = value.replace(/[\s.\-_/]+/gu, "").toUpperCase();
  return normalized.length > 0 ? normalized : null;
}

export function normalizeFoldedName(
  value: string | null | undefined,
): string | null {
  if (!value) {
    return null;
  }
  const normalized = value.trim().replace(/\s+/gu, " ").toUpperCase();
  return normalized.length > 0 ? normalized : null;
}

export function formatNumeric2(value: number | null): string | null {
  if (value === null || !Number.isFinite(value)) {
    return null;
  }
  return (Math.round(value * 100) / 100).toFixed(2);
}

export function isSupportedCurrency(
  code: string,
): code is (typeof CurrenciesArr)[number] {
  for (const allowed of CurrenciesArr) {
    if (allowed === code) {
      return true;
    }
  }
  return false;
}

function toIsoDateOnly(value: string | Date | null): string | null {
  if (value === null) {
    return null;
  }
  if (value instanceof Date) {
    return value.toISOString().slice(0, 10);
  }
  return value.slice(0, 10);
}

export function toReviewItemDto(row: SupplierDocumentReviewRow): ReviewItemDto {
  return {
    id: row.id,
    companyId: row.companyId,
    sourceChannel: row.sourceChannel,
    status: row.status,
    documentType: row.documentType,
    sourceFilename: row.sourceFilename,
    sourceMimeType: row.sourceMimeType,
    sourceSha256: row.sourceSha256,
    rawPayloadText: row.rawPayloadText,
    supplierName: row.supplierName,
    supplierVatNumber: row.supplierVatNumber,
    supplierRegistrationNumber: row.supplierRegistrationNumber,
    supplierIban: row.supplierIban,
    matchedVendorId: row.matchedVendorId,
    documentNumber: row.documentNumber,
    issueDate: toIsoDateOnly(row.issueDate),
    dueDate: toIsoDateOnly(row.dueDate),
    currency: row.currency,
    subtotal: row.subtotal,
    taxAmount: row.taxAmount,
    totalAmount: row.totalAmount,
    extractedLines: row.extractedLines ?? [],
    fieldConfidences: row.fieldConfidences ?? {},
    overallConfidence: row.overallConfidence,
    uncertaintyReasons: row.uncertaintyReasons ?? [],
    duplicateCandidateBillIds: row.duplicateCandidateBillIds ?? [],
    correctionHistory: row.correctionHistory ?? [],
    createdBillId: row.createdBillId,
    resolutionNote: row.resolutionNote,
    resolvedByUserId: row.resolvedByUserId,
    resolvedAt: row.resolvedAt ? row.resolvedAt.toISOString() : null,
    submittedByUserId: row.submittedByUserId,
    revision: row.revision,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export interface MatchedVendor {
  id: string;
  name: string;
  vatNumber: string | null;
  defaultPaymentTermsDays: number | null;
}

/**
 * Matches an incoming supplier against active company vendors in
 * vendor partners (priority: VAT number -> tax/registration ID -> exact name).
 */
export async function matchVendorForCompany(
  tx: ReviewDbClient,
  companyId: string,
  supplier: {
    explicitVendorId?: string | null;
    name?: string | null;
    vatNumber?: string | null;
    registrationNumber?: string | null;
  },
): Promise<MatchedVendor | null> {
  const vendors = await tx
    .select({
      id: contactPartners.id,
      name: contactPartners.name,
      vatNumber: contactPartners.vatNumber,
      taxId: contactPartners.taxId,
      defaultPaymentTermsDays: contactPartners.vendorPaymentTermsDays,
    })
    .from(contactPartners)
    .where(
      and(
        eq(contactPartners.companyId, companyId),
        eq(contactPartners.isVendor, true),
        eq(contactPartners.isActive, true),
      ),
    );

  if (supplier.explicitVendorId) {
    const explicit = vendors.find((v) => v.id === supplier.explicitVendorId);
    if (explicit) {
      return {
        id: explicit.id,
        name: explicit.name,
        vatNumber: explicit.vatNumber,
        defaultPaymentTermsDays: explicit.defaultPaymentTermsDays,
      };
    }
  }

  const targetVat = normalizeCompactId(supplier.vatNumber);
  if (targetVat) {
    const vatMatch = vendors.find(
      (v) => normalizeCompactId(v.vatNumber) === targetVat,
    );
    if (vatMatch) {
      return {
        id: vatMatch.id,
        name: vatMatch.name,
        vatNumber: vatMatch.vatNumber,
        defaultPaymentTermsDays: vatMatch.defaultPaymentTermsDays,
      };
    }
  }

  const targetReg = normalizeCompactId(supplier.registrationNumber);
  if (targetReg) {
    const taxIdMatch = vendors.find(
      (v) => normalizeCompactId(v.taxId) === targetReg,
    );
    if (taxIdMatch) {
      return {
        id: taxIdMatch.id,
        name: taxIdMatch.name,
        vatNumber: taxIdMatch.vatNumber,
        defaultPaymentTermsDays: taxIdMatch.defaultPaymentTermsDays,
      };
    }
  }

  const targetName = normalizeFoldedName(supplier.name);
  if (targetName) {
    const nameMatch = vendors.find(
      (v) => normalizeFoldedName(v.name) === targetName,
    );
    if (nameMatch) {
      return {
        id: nameMatch.id,
        name: nameMatch.name,
        vatNumber: nameMatch.vatNumber,
        defaultPaymentTermsDays: nameMatch.defaultPaymentTermsDays,
      };
    }
  }

  return null;
}

/**
 * Scans existing company AP bills (`payment_bills`), archived originals
 * (`accounting_originals`), and previously approved review items for potential
 * duplicate bills (matching SHA-256 or supplier + document number).
 */
export async function findDuplicateBillCandidates(
  tx: ReviewDbClient,
  params: {
    companyId: string;
    sourceSha256: string;
    supplierName: string | null;
    supplierVatNumber: string | null;
    documentNumber: string | null;
    excludeReviewId?: string;
    excludeBillId?: string | null;
  },
): Promise<string[]> {
  const candidates = new Set<string>();

  // 1. Exact SHA-256 match in accounting_originals
  const originalMatches = await tx
    .select({ billId: accountingOriginals.billId })
    .from(accountingOriginals)
    .where(
      and(
        eq(accountingOriginals.companyId, params.companyId),
        eq(accountingOriginals.sha256, params.sourceSha256),
      ),
    );
  for (const row of originalMatches) {
    candidates.add(row.billId);
  }

  // 2. Exact SHA-256 match against already-converted review items
  const priorReviews = await tx
    .select({
      id: supplierDocumentReviewItems.id,
      createdBillId: supplierDocumentReviewItems.createdBillId,
    })
    .from(supplierDocumentReviewItems)
    .where(
      and(
        eq(supplierDocumentReviewItems.companyId, params.companyId),
        eq(supplierDocumentReviewItems.sourceSha256, params.sourceSha256),
      ),
    );
  for (const prior of priorReviews) {
    if (prior.createdBillId && prior.id !== params.excludeReviewId) {
      candidates.add(prior.createdBillId);
    }
  }

  // 3. Supplier + document number match in payment_bills (excluding reversed-only postings)
  const targetRef = normalizeCompactId(params.documentNumber);
  const targetVat = normalizeCompactId(params.supplierVatNumber);
  const targetName = normalizeCompactId(params.supplierName);

  if (targetRef && (targetVat || targetName)) {
    const bills = await tx
      .select({
        id: paymentBills.id,
        billNumber: paymentBills.billNumber,
        supplierName: paymentBills.supplierName,
        supplierVatNumber: paymentBills.supplierVatNumber,
      })
      .from(paymentBills)
      .where(
        and(
          eq(paymentBills.companyId, params.companyId),
          sql`not (
            exists (
              select 1 from ${journalEntries}
              where ${journalEntries.companyId} = ${paymentBills.companyId}
                and ${journalEntries.sourceType} = ${JournalSourceType.AP_BILL}
                and ${journalEntries.sourceId} = ${paymentBills.id}
                and ${journalEntries.reversalOfId} is null
                and ${journalEntries.status} = ${JournalEntryStatus.REVERSED}
            )
            and not exists (
              select 1 from ${journalEntries}
              where ${journalEntries.companyId} = ${paymentBills.companyId}
                and ${journalEntries.sourceType} = ${JournalSourceType.AP_BILL}
                and ${journalEntries.sourceId} = ${paymentBills.id}
                and ${journalEntries.reversalOfId} is null
                and ${journalEntries.status} = ${JournalEntryStatus.POSTED}
            )
          )`,
        ),
      );

    for (const bill of bills) {
      if (normalizeCompactId(bill.billNumber) !== targetRef) {
        continue;
      }
      const billVat = normalizeCompactId(bill.supplierVatNumber);
      const billName = normalizeCompactId(bill.supplierName);
      const supplierMatches =
        (targetVat !== null && billVat !== null && targetVat === billVat) ||
        (targetName !== null && billName !== null && targetName === billName);
      if (supplierMatches) {
        candidates.add(bill.id);
      }
    }
  }

  if (params.excludeBillId) {
    candidates.delete(params.excludeBillId);
  }

  return [...candidates];
}
