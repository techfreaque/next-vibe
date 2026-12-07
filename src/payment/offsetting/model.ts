/**
 * Mutual AR/AP Offsetting — Pure Domain Model
 *
 * Contains deterministic validation, bilateral counterparty matching,
 * cent-exact arithmetic, and draft bilateral netting notice generation.
 * Zero DB imports so every invariant is directly unit-testable and reusable.
 */

import type { MutualOffsetSide, MutualOffsetStatus } from "./enum";

export const NETTING_NOTICE_DISCLAIMER =
  "Draft bilateral netting notice — verify unilateral/bilateral statutory conditions and signatures with legal/accounting counsel.";

export interface AllocationCandidate {
  documentId: string;
  documentNumber: string;
  currency: string;
  allocatedCents: number;
  liveOpenCents: number;
}

export type OffsetValidationErrorCode =
  | "INVALID_CURRENCY"
  | "EMPTY_ALLOCATIONS"
  | "DUPLICATE_DOCUMENT"
  | "INVALID_AMOUNT"
  | "MIXED_CURRENCY"
  | "OVER_ALLOCATION"
  | "UNBALANCED";

export type OffsetValidationResult =
  | {
      ok: true;
      currency: string;
      totalOffsetCents: number;
      receivableTotalCents: number;
      payableTotalCents: number;
    }
  | {
      ok: false;
      code: OffsetValidationErrorCode;
      documentNumber?: string;
    };

export interface OpenDocumentSummary {
  id: string;
  documentNumber: string;
  counterpartyName: string | null;
  counterpartyTaxId: string | null;
  currency: string;
  totalCents: number;
  openCents: number;
  dueDate: string | null;
}

export interface EligibleCounterpartyCandidate {
  key: string;
  counterpartyName: string;
  counterpartyTaxId: string | null;
  currency: string;
  totalReceivableOpenCents: number;
  totalPayableOpenCents: number;
  maxOffsettableCents: number;
  receivables: Array<{
    invoiceId: string;
    documentNumber: string;
    totalCents: number;
    openCents: number;
    dueDate: string | null;
  }>;
  payables: Array<{
    billId: string;
    documentNumber: string;
    totalCents: number;
    openCents: number;
    dueDate: string | null;
  }>;
}

export interface NettingNoticeAllocationLine {
  side: MutualOffsetSide;
  documentNumber: string;
  openBeforeCents: number;
  allocatedCents: number;
}

export interface DraftNettingNotice {
  offsetNumber: string;
  status: MutualOffsetStatus;
  offsetDate: string;
  companyName: string;
  counterpartyName: string;
  counterpartyTaxId: string | null;
  currency: string;
  totalOffsetCents: number;
  totalOffsetFormatted: string;
  writtenNoticeReference: string | null;
  disclaimer: string;
  receivables: Array<{
    documentNumber: string;
    openBeforeFormatted: string;
    allocatedFormatted: string;
  }>;
  payables: Array<{
    documentNumber: string;
    openBeforeFormatted: string;
    allocatedFormatted: string;
  }>;
  markdownText: string;
}

export interface InvoiceCounterpartyFields {
  legalBuyerName?: string | null;
  legalBuyerVat?: string | null;
  legalBuyerTaxId?: string | null;
  customerName?: string | null;
  counterpartyName?: string | null;
  customerVatNumber?: string | null;
  customerTaxId?: string | null;
  counterpartyTaxId?: string | null;
  fallbackUserName?: string | null;
}

export function formatCentsDecimal(cents: number): string {
  const safe = Number.isSafeInteger(cents) ? cents : Math.round(cents);
  const sign = safe < 0 ? "-" : "";
  const abs = Math.abs(safe);
  const major = Math.floor(abs / 100);
  const minor = abs % 100;
  return `${sign}${major}.${String(minor).padStart(2, "0")}`;
}

export function parseIsoCalendarDate(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/u.exec(value.trim());
  if (!match) {
    return null;
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    !Number.isFinite(date.getTime()) ||
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }
  return date;
}

export function normalizeCounterpartyName(
  value: string | null | undefined,
): string {
  if (!value) {
    return "";
  }
  return value.trim().replace(/\s+/gu, " ");
}

export function normalizeCounterpartyTaxId(
  value: string | null | undefined,
): string | null {
  if (!value) {
    return null;
  }
  const normalized = value.replace(/[\s.-]+/gu, "").toUpperCase();
  return normalized.length > 0 ? normalized : null;
}

export function extractInvoiceCounterparty(fields: InvoiceCounterpartyFields): {
  name: string | null;
  taxId: string | null;
} {
  const rawName =
    fields.legalBuyerName ??
    fields.customerName ??
    fields.counterpartyName ??
    fields.fallbackUserName ??
    null;
  const rawTaxId =
    fields.legalBuyerVat ??
    fields.legalBuyerTaxId ??
    fields.customerVatNumber ??
    fields.customerTaxId ??
    fields.counterpartyTaxId ??
    null;
  const normalizedName = normalizeCounterpartyName(rawName);
  return {
    name: normalizedName.length > 0 ? normalizedName : null,
    taxId: normalizeCounterpartyTaxId(rawTaxId),
  };
}

/**
 * Enforces all core money-moving invariants for bilateral AR/AP offsetting:
 * - Valid 3-letter uppercase ISO currency
 * - Non-empty receivable and payable allocations
 * - No duplicate document IDs per side
 * - Strictly positive integer cent amounts
 * - Single-currency match across offset header, every AR invoice, and every AP bill
 * - Live open-balance ceiling per document (allocatedCents <= liveOpenCents)
 * - Strict bilateral balance: sum(AR allocatedCents) === sum(AP allocatedCents) > 0
 */
export function validateOffsetAllocations(params: {
  currency: string;
  receivables: readonly AllocationCandidate[];
  payables: readonly AllocationCandidate[];
}): OffsetValidationResult {
  const currency = params.currency.trim().toUpperCase();
  if (!/^[A-Z]{3}$/u.test(currency)) {
    return { ok: false, code: "INVALID_CURRENCY" };
  }

  if (params.receivables.length === 0 || params.payables.length === 0) {
    return { ok: false, code: "EMPTY_ALLOCATIONS" };
  }

  const seenReceivables = new Set<string>();
  let receivableTotalCents = 0;
  for (const item of params.receivables) {
    if (seenReceivables.has(item.documentId)) {
      return {
        ok: false,
        code: "DUPLICATE_DOCUMENT",
        documentNumber: item.documentNumber,
      };
    }
    seenReceivables.add(item.documentId);

    if (
      !Number.isSafeInteger(item.allocatedCents) ||
      item.allocatedCents <= 0
    ) {
      return {
        ok: false,
        code: "INVALID_AMOUNT",
        documentNumber: item.documentNumber,
      };
    }

    if (item.currency.trim().toUpperCase() !== currency) {
      return {
        ok: false,
        code: "MIXED_CURRENCY",
        documentNumber: item.documentNumber,
      };
    }

    if (
      !Number.isSafeInteger(item.liveOpenCents) ||
      item.allocatedCents > item.liveOpenCents
    ) {
      return {
        ok: false,
        code: "OVER_ALLOCATION",
        documentNumber: item.documentNumber,
      };
    }

    receivableTotalCents += item.allocatedCents;
  }

  const seenPayables = new Set<string>();
  let payableTotalCents = 0;
  for (const item of params.payables) {
    if (seenPayables.has(item.documentId)) {
      return {
        ok: false,
        code: "DUPLICATE_DOCUMENT",
        documentNumber: item.documentNumber,
      };
    }
    seenPayables.add(item.documentId);

    if (
      !Number.isSafeInteger(item.allocatedCents) ||
      item.allocatedCents <= 0
    ) {
      return {
        ok: false,
        code: "INVALID_AMOUNT",
        documentNumber: item.documentNumber,
      };
    }

    if (item.currency.trim().toUpperCase() !== currency) {
      return {
        ok: false,
        code: "MIXED_CURRENCY",
        documentNumber: item.documentNumber,
      };
    }

    if (
      !Number.isSafeInteger(item.liveOpenCents) ||
      item.allocatedCents > item.liveOpenCents
    ) {
      return {
        ok: false,
        code: "OVER_ALLOCATION",
        documentNumber: item.documentNumber,
      };
    }

    payableTotalCents += item.allocatedCents;
  }

  if (
    !Number.isSafeInteger(receivableTotalCents) ||
    !Number.isSafeInteger(payableTotalCents) ||
    receivableTotalCents <= 0 ||
    receivableTotalCents !== payableTotalCents
  ) {
    return { ok: false, code: "UNBALANCED" };
  }

  return {
    ok: true,
    currency,
    totalOffsetCents: receivableTotalCents,
    receivableTotalCents,
    payableTotalCents,
  };
}

/**
 * Matches open AR invoices and open AP bills belonging to the same counterparty
 * in the exact same currency.
 *
 * Matching prioritizes normalized Tax/VAT ID when present on both sides and
 * bridges by normalized lowercase counterparty name when one or both sides omit
 * a Tax/VAT ID (common for invoices without a buyer VAT snapshot).
 */
export function matchEligibleCounterparties(
  openInvoices: readonly OpenDocumentSummary[],
  openBills: readonly OpenDocumentSummary[],
): EligibleCounterpartyCandidate[] {
  interface Bucket {
    key: string;
    counterpartyName: string;
    counterpartyTaxId: string | null;
    currency: string;
    totalReceivableOpenCents: number;
    totalPayableOpenCents: number;
    receivables: EligibleCounterpartyCandidate["receivables"];
    payables: EligibleCounterpartyCandidate["payables"];
  }

  const buckets = new Map<string, Bucket>();
  const vatKeyIndex = new Map<string, string>();
  const nameKeyIndex = new Map<string, string>();

  const resolveBucket = (doc: OpenDocumentSummary): Bucket | null => {
    const currency = doc.currency.trim().toUpperCase();
    const name = normalizeCounterpartyName(doc.counterpartyName);
    const taxId = normalizeCounterpartyTaxId(doc.counterpartyTaxId);
    if (!currency || (!name && !taxId)) {
      return null;
    }

    const vatLookup = taxId ? `${currency}:vat:${taxId}` : null;
    const nameLookup = name ? `${currency}:name:${name.toLowerCase()}` : null;

    let bucketKey =
      (vatLookup ? vatKeyIndex.get(vatLookup) : undefined) ??
      (nameLookup ? nameKeyIndex.get(nameLookup) : undefined);

    if (!bucketKey) {
      bucketKey = vatLookup ?? nameLookup ?? `${currency}:doc:${doc.id}`;
      buckets.set(bucketKey, {
        key: bucketKey,
        counterpartyName: name || (taxId ?? doc.documentNumber),
        counterpartyTaxId: taxId,
        currency,
        totalReceivableOpenCents: 0,
        totalPayableOpenCents: 0,
        receivables: [],
        payables: [],
      });
    }

    const bucket = buckets.get(bucketKey);
    if (!bucket) {
      return null;
    }

    if (taxId && !bucket.counterpartyTaxId) {
      bucket.counterpartyTaxId = taxId;
    }
    if (name && bucket.counterpartyName === bucket.counterpartyTaxId) {
      bucket.counterpartyName = name;
    }
    if (vatLookup) {
      vatKeyIndex.set(vatLookup, bucketKey);
    }
    if (nameLookup) {
      nameKeyIndex.set(nameLookup, bucketKey);
    }

    return bucket;
  };

  for (const bill of openBills) {
    if (bill.openCents <= 0) {
      continue;
    }
    const bucket = resolveBucket(bill);
    if (!bucket) {
      continue;
    }
    bucket.payables.push({
      billId: bill.id,
      documentNumber: bill.documentNumber,
      totalCents: bill.totalCents,
      openCents: bill.openCents,
      dueDate: bill.dueDate,
    });
    bucket.totalPayableOpenCents += bill.openCents;
  }

  for (const invoice of openInvoices) {
    if (invoice.openCents <= 0) {
      continue;
    }
    const bucket = resolveBucket(invoice);
    if (!bucket) {
      continue;
    }
    bucket.receivables.push({
      invoiceId: invoice.id,
      documentNumber: invoice.documentNumber,
      totalCents: invoice.totalCents,
      openCents: invoice.openCents,
      dueDate: invoice.dueDate,
    });
    bucket.totalReceivableOpenCents += invoice.openCents;
  }

  const eligible: EligibleCounterpartyCandidate[] = [];
  for (const bucket of buckets.values()) {
    if (
      bucket.totalReceivableOpenCents > 0 &&
      bucket.totalPayableOpenCents > 0
    ) {
      eligible.push({
        key: bucket.key,
        counterpartyName: bucket.counterpartyName,
        counterpartyTaxId: bucket.counterpartyTaxId,
        currency: bucket.currency,
        totalReceivableOpenCents: bucket.totalReceivableOpenCents,
        totalPayableOpenCents: bucket.totalPayableOpenCents,
        maxOffsettableCents: Math.min(
          bucket.totalReceivableOpenCents,
          bucket.totalPayableOpenCents,
        ),
        receivables: bucket.receivables,
        payables: bucket.payables,
      });
    }
  }

  return eligible.toSorted(
    (a, b) =>
      b.maxOffsettableCents - a.maxOffsettableCents ||
      a.counterpartyName.localeCompare(b.counterpartyName) ||
      a.currency.localeCompare(b.currency),
  );
}

/**
 * Generates a deterministic draft bilateral netting notice payload + Markdown
 * document suitable for review, archival, and download.
 */
export function buildDraftNettingNotice(params: {
  offsetNumber: string;
  status: MutualOffsetStatus;
  offsetDate: string;
  companyName: string;
  counterpartyName: string;
  counterpartyTaxId: string | null;
  currency: string;
  totalOffsetCents: number;
  writtenNoticeReference: string | null;
  allocations: readonly NettingNoticeAllocationLine[];
}): DraftNettingNotice {
  const totalOffsetFormatted = formatCentsDecimal(params.totalOffsetCents);
  const receivables = params.allocations
    .filter((line) => line.side === "RECEIVABLE")
    .map((line) => ({
      documentNumber: line.documentNumber,
      openBeforeFormatted: formatCentsDecimal(line.openBeforeCents),
      allocatedFormatted: formatCentsDecimal(line.allocatedCents),
    }));
  const payables = params.allocations
    .filter((line) => line.side === "PAYABLE")
    .map((line) => ({
      documentNumber: line.documentNumber,
      openBeforeFormatted: formatCentsDecimal(line.openBeforeCents),
      allocatedFormatted: formatCentsDecimal(line.allocatedCents),
    }));

  const lines: string[] = [
    `# Draft Bilateral Netting Notice — ${params.offsetNumber}`,
    "",
    `- **Status:** ${params.status}`,
    `- **Offset Date:** ${params.offsetDate}`,
    `- **Company:** ${params.companyName}`,
    `- **Counterparty:** ${params.counterpartyName}${params.counterpartyTaxId ? ` (Tax/VAT ID: ${params.counterpartyTaxId})` : ""}`,
    `- **Currency:** ${params.currency}`,
    `- **Total Mutual Offset Amount:** ${totalOffsetFormatted} ${params.currency}`,
  ];

  if (params.writtenNoticeReference) {
    lines.push(
      `- **Written Notice Reference:** ${params.writtenNoticeReference}`,
    );
  }

  lines.push(
    "",
    "## Offset Receivables (Customer Invoices — AR)",
    "| Document | Open Before | Offset Amount |",
    "| --- | ---: | ---: |",
    ...receivables.map(
      (row) =>
        `| ${row.documentNumber} | ${row.openBeforeFormatted} ${params.currency} | ${row.allocatedFormatted} ${params.currency} |`,
    ),
    "",
    "## Offset Payables (Supplier Bills — AP)",
    "| Document | Open Before | Offset Amount |",
    "| --- | ---: | ---: |",
    ...payables.map(
      (row) =>
        `| ${row.documentNumber} | ${row.openBeforeFormatted} ${params.currency} | ${row.allocatedFormatted} ${params.currency} |`,
    ),
    "",
    `> ${NETTING_NOTICE_DISCLAIMER}`,
  );

  return {
    offsetNumber: params.offsetNumber,
    status: params.status,
    offsetDate: params.offsetDate,
    companyName: params.companyName,
    counterpartyName: params.counterpartyName,
    counterpartyTaxId: params.counterpartyTaxId,
    currency: params.currency,
    totalOffsetCents: params.totalOffsetCents,
    totalOffsetFormatted,
    writtenNoticeReference: params.writtenNoticeReference,
    disclaimer: NETTING_NOTICE_DISCLAIMER,
    receivables,
    payables,
    markdownText: lines.join("\n"),
  };
}
