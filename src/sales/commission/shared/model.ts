/**
 * Sales commission model (pure).
 *
 * Each invoice and credit note carries its salesperson (from the CRM
 * opportunity owner, else the sales order's creator). The salesperson's plan
 * (own, else the company default) gives a rate and a basis: INVOICED counts
 * an invoice in the period of its invoice date, PAID in the period it was
 * paid in full. Credit notes always count on their own date against the
 * salesperson of the original invoice, so returns reduce commission in the
 * period they happen. Amounts are net of VAT, per currency, in cents.
 */

import {
  AttributionSource,
  type AttributionSourceType,
  CommissionBasis,
  type CommissionBasisType,
} from "../enum";

export interface CommissionDocument {
  invoiceId: string;
  invoiceNumber: string | null;
  /** "YYYY-MM-DD" */
  invoiceDate: string;
  /** "YYYY-MM-DD" when paid in full, else null. */
  paidDate: string | null;
  currency: string;
  /** Net amount (excl. VAT); negative for credit notes. */
  netCents: number;
  isCreditNote: boolean;
  salespersonUserId: string | null;
  salespersonName: string | null;
  source: AttributionSourceType;
}

export interface CommissionPlanInput {
  ratePercent: number;
  basis: CommissionBasisType;
}

export interface CommissionDocumentLine {
  invoiceId: string;
  invoiceNumber: string | null;
  invoiceDate: string;
  paidDate: string | null;
  currency: string;
  net: number;
  isCreditNote: boolean;
  salespersonUserId: string | null;
  salespersonName: string | null;
  source: AttributionSourceType;
  commission: number;
}

export interface SalespersonCommission {
  salespersonUserId: string | null;
  salespersonName: string | null;
  currency: string;
  invoiceCount: number;
  creditNoteCount: number;
  invoicedNet: number;
  creditedNet: number;
  commissionBase: number;
  ratePercent: number | null;
  basis: CommissionBasisType | null;
  planIsDefault: boolean;
  commission: number;
}

export interface CommissionResult {
  salespeople: SalespersonCommission[];
  documents: CommissionDocumentLine[];
  totalsByCurrency: { currency: string; base: number; commission: number }[];
  unattributedCount: number;
  withoutPlanCount: number;
}

function inPeriod(day: string | null, from: string, to: string): boolean {
  return day !== null && day >= from && day <= to;
}

/** Does this document earn (or reduce) commission in the period? */
export function countsInPeriod(
  doc: CommissionDocument,
  basis: CommissionBasisType,
  from: string,
  to: string,
): boolean {
  if (doc.isCreditNote || basis === CommissionBasis.INVOICED) {
    return inPeriod(doc.invoiceDate, from, to);
  }
  return inPeriod(doc.paidDate, from, to);
}

export function computeCommissions(
  documents: readonly CommissionDocument[],
  plans: ReadonlyMap<string, CommissionPlanInput>,
  defaultPlan: CommissionPlanInput | null,
  from: string,
  to: string,
): CommissionResult {
  const groups = new Map<
    string,
    SalespersonCommission & { baseCents: number }
  >();
  const lines: CommissionDocumentLine[] = [];
  let unattributedCount = 0;
  const withoutPlan = new Set<string>();

  for (const doc of documents) {
    const own = doc.salespersonUserId
      ? plans.get(doc.salespersonUserId)
      : undefined;
    const plan = doc.salespersonUserId ? (own ?? defaultPlan) : null;
    // Without a plan the period follows the invoice date.
    const basis = plan?.basis ?? CommissionBasis.INVOICED;
    if (!countsInPeriod(doc, basis, from, to)) {
      continue;
    }
    if (doc.source === AttributionSource.NONE) {
      unattributedCount += 1;
    } else if (!plan && doc.salespersonUserId) {
      withoutPlan.add(doc.salespersonUserId);
    }
    const key = `${doc.salespersonUserId ?? "-"}|${doc.currency}`;
    const group = groups.get(key) ?? {
      salespersonUserId: doc.salespersonUserId,
      salespersonName: doc.salespersonName,
      currency: doc.currency,
      invoiceCount: 0,
      creditNoteCount: 0,
      invoicedNet: 0,
      creditedNet: 0,
      commissionBase: 0,
      ratePercent: plan ? plan.ratePercent : null,
      basis: plan ? plan.basis : null,
      planIsDefault: plan !== null && own === undefined,
      commission: 0,
      baseCents: 0,
    };
    if (doc.isCreditNote) {
      group.creditNoteCount += 1;
      group.creditedNet += doc.netCents;
    } else {
      group.invoiceCount += 1;
      group.invoicedNet += doc.netCents;
    }
    group.baseCents += doc.netCents;
    groups.set(key, group);
    lines.push({
      invoiceId: doc.invoiceId,
      invoiceNumber: doc.invoiceNumber,
      invoiceDate: doc.invoiceDate,
      paidDate: doc.paidDate,
      currency: doc.currency,
      net: doc.netCents / 100,
      isCreditNote: doc.isCreditNote,
      salespersonUserId: doc.salespersonUserId,
      salespersonName: doc.salespersonName,
      source: doc.source,
      commission: plan
        ? Math.round((doc.netCents * plan.ratePercent) / 100) / 100
        : 0,
    });
  }

  const salespeople = [...groups.values()]
    .map(({ baseCents, ...group }): SalespersonCommission => {
      const commissionCents =
        group.ratePercent === null
          ? 0
          : Math.round((baseCents * group.ratePercent) / 100);
      return {
        ...group,
        invoicedNet: group.invoicedNet / 100,
        creditedNet: group.creditedNet / 100,
        commissionBase: baseCents / 100,
        commission: commissionCents / 100,
      };
    })
    .toSorted(
      (a, b) =>
        Number(a.salespersonUserId === null) -
          Number(b.salespersonUserId === null) ||
        (a.salespersonName ?? "").localeCompare(b.salespersonName ?? "") ||
        a.currency.localeCompare(b.currency),
    );

  const totals = new Map<string, { base: number; commission: number }>();
  for (const person of salespeople) {
    const total = totals.get(person.currency) ?? { base: 0, commission: 0 };
    total.base = Math.round((total.base + person.commissionBase) * 100) / 100;
    total.commission =
      Math.round((total.commission + person.commission) * 100) / 100;
    totals.set(person.currency, total);
  }

  return {
    salespeople,
    documents: lines.toSorted(
      (a, b) =>
        a.invoiceDate.localeCompare(b.invoiceDate) ||
        (a.invoiceNumber ?? "").localeCompare(b.invoiceNumber ?? ""),
    ),
    totalsByCurrency: [...totals.entries()]
      .map(([currency, total]) => ({ currency, ...total }))
      .toSorted((a, b) => a.currency.localeCompare(b.currency)),
    unattributedCount,
    withoutPlanCount: withoutPlan.size,
  };
}
