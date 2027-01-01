import "server-only";

import { and, eq, inArray, isNull, sql } from "drizzle-orm";
import { db } from "next-vibe/database";

import type { LedgerTransaction } from "@/chart-of-accounts/shared/ledger-write";
import { companies } from "@/companies/db";
import { contactPartners } from "@/contacts/db";
import { supplierPaymentReceipt } from "@/finance/supplier-evidence/awaiting-bank";
import { paymentBills } from "@/payment/db";
import { BillStatus, type BillStatusDBType } from "@/payment/enum";
import { loadTerms } from "@/payment/payment-terms/shared";

import { paymentBatches, paymentBatchItems } from "../../payment-batch/db";
import {
  ACTIVE_PAYMENT_BATCH_STATUSES,
  type PaymentBatchStatusValue,
} from "../../payment-batch/enum";
import {
  loadBillOpenSnapshots,
  resolveCompanyDebtorBank,
} from "../../payment-batch/model";
import { overdueBill } from "../../shared/overdue";
import { paymentBillSchedules } from "../db";
import type { PlanDateSourceValue, PlanStatusValue } from "../enum";
import type { PlanRowOut } from "./endpoint-basics";
import { choosePlanDate, planStatus } from "./plan";

/** Bills the plan covers: received or approved and not fully paid. */
export const PLANNABLE_BILL_STATUSES = [
  BillStatus.RECEIVED,
  BillStatus.APPROVED,
] as const;

/** A bill in one of these batches is already on its way to the bank. */
const BATCH_LOCK_STATUSES = [
  ...ACTIVE_PAYMENT_BATCH_STATUSES,
  "EXPORTED",
] as const satisfies readonly PaymentBatchStatusValue[];

export interface PlanRow {
  billId: string;
  billNumber: string | null;
  supplierName: string;
  vendorId: string | null;
  billStatus: BillStatusDBType;
  approved: boolean;
  currency: string;
  dueDate: string | null;
  openCents: number;
  /** What the plan pays: the override, else open minus a reachable discount. */
  plannedCents: number;
  plannedDate: string;
  dateSource: PlanDateSourceValue;
  discountCents: number | null;
  discountUntil: string | null;
  status: PlanStatusValue;
  /** Past its due date, whatever its place in the plan. */
  overdue: boolean;
  onHold: boolean;
  holdReason: string | null;
  note: string | null;
  manualAmount: boolean;
  batchId: string | null;
  batchNumber: string | null;
  hasIban: boolean;
  isOwnAccount: boolean;
  accountSharedWith: string | null;
}

/**
 * The payment plan of a company: every open received or approved bill with
 * its pay date, amount and state. Runs inside a transaction because the
 * open amounts come from the shared bill snapshot (row-share locks).
 */
export async function loadPaymentPlan(
  tx: LedgerTransaction,
  companyId: string,
  today: string,
): Promise<PlanRow[]> {
  const bills = await tx
    .select({
      id: paymentBills.id,
      vendorId: paymentBills.vendorId,
      billDate: paymentBills.billDate,
      dueDate: paymentBills.dueDate,
      total: paymentBills.total,
      overdue: overdueBill(today),
      supplierPaid: supplierPaymentReceipt(),
    })
    .from(paymentBills)
    .where(
      and(
        eq(paymentBills.companyId, companyId),
        inArray(paymentBills.status, [...PLANNABLE_BILL_STATUSES]),
        isNull(paymentBills.paidAt),
      ),
    );
  if (bills.length === 0) {
    return [];
  }
  const billIds = bills.map((bill) => bill.id);
  const snapshots = await loadBillOpenSnapshots(tx, companyId, billIds);

  const ownIban = (await resolveCompanyDebtorBank(tx, companyId))?.debtorIban;
  const ibans = [...snapshots.values()].flatMap(
    ({ bankDetails }) => bankDetails.iban ?? [],
  );
  const contactIban = sql<string>`upper(regexp_replace(${contactPartners.iban}, '\\s', '', 'g'))`;
  const sameAccount =
    ibans.length > 0
      ? await tx
          .select({
            id: contactPartners.id,
            name: contactPartners.name,
            iban: contactIban,
          })
          .from(contactPartners)
          .where(
            and(
              eq(contactPartners.companyId, companyId),
              inArray(contactIban, [...new Set(ibans)]),
            ),
          )
      : [];

  const schedules = await tx
    .select()
    .from(paymentBillSchedules)
    .where(
      and(
        eq(paymentBillSchedules.companyId, companyId),
        inArray(paymentBillSchedules.billId, billIds),
      ),
    );
  const scheduleByBill = new Map(schedules.map((row) => [row.billId, row]));

  const vendorIds = [
    ...new Set(
      bills
        .map((bill) => bill.vendorId)
        .filter((id): id is string => id !== null),
    ),
  ];
  const vendorTerms =
    vendorIds.length > 0
      ? await tx
          .select({
            id: contactPartners.id,
            termId: contactPartners.vendorPaymentTermsId,
          })
          .from(contactPartners)
          .where(
            and(
              eq(contactPartners.companyId, companyId),
              inArray(contactPartners.id, vendorIds),
            ),
          )
      : [];
  const termIds = [
    ...new Set(
      vendorTerms
        .map((row) => row.termId)
        .filter((id): id is string => id !== null),
    ),
  ];
  const terms =
    termIds.length > 0 ? await loadTerms(tx, companyId, termIds, false) : [];
  const linesByTerm = new Map(terms.map((term) => [term.term.id, term.lines]));
  const termLinesByVendor = new Map(
    vendorTerms.map((row) => [
      row.id,
      row.termId ? (linesByTerm.get(row.termId) ?? null) : null,
    ]),
  );

  const batched = await tx
    .select({
      billId: paymentBatchItems.billId,
      batchId: paymentBatches.id,
      batchNumber: paymentBatches.batchNumber,
    })
    .from(paymentBatchItems)
    .innerJoin(paymentBatches, eq(paymentBatches.id, paymentBatchItems.batchId))
    .where(
      and(
        eq(paymentBatchItems.companyId, companyId),
        inArray(paymentBatchItems.billId, billIds),
        inArray(paymentBatches.status, [...BATCH_LOCK_STATUSES]),
      ),
    );
  const batchByBill = new Map(batched.map((row) => [row.billId, row]));

  const rows: PlanRow[] = [];
  for (const bill of bills) {
    const snapshot = snapshots.get(bill.id);
    if (!snapshot || snapshot.openCents <= 0) {
      continue;
    }
    const { iban } = snapshot.bankDetails;
    const schedule = scheduleByBill.get(bill.id);
    const date = choosePlanDate({
      billDate: bill.billDate,
      dueDate: bill.dueDate,
      total: bill.total,
      openCents: snapshot.openCents,
      termLines: bill.vendorId
        ? (termLinesByVendor.get(bill.vendorId) ?? null)
        : null,
      manualDate: schedule?.plannedDate ?? null,
      today,
    });
    const manualCents =
      schedule?.plannedAmount !== null && schedule?.plannedAmount !== undefined
        ? Math.round(Number(schedule.plannedAmount) * 100)
        : null;
    const plannedCents = Math.min(
      snapshot.openCents,
      manualCents ??
        (date.discountCents !== null
          ? snapshot.openCents - date.discountCents
          : snapshot.openCents),
    );
    const batch = batchByBill.get(bill.id);
    const onHold = schedule?.onHold ?? false;
    rows.push({
      billId: bill.id,
      billNumber: snapshot.billNumber,
      supplierName: snapshot.supplierName,
      vendorId: bill.vendorId,
      billStatus: snapshot.status,
      approved: snapshot.status === BillStatus.APPROVED,
      currency: snapshot.currency.toUpperCase(),
      dueDate: date.dueDate,
      openCents: snapshot.openCents,
      plannedCents,
      plannedDate: date.plannedDate,
      dateSource: date.source,
      discountCents: date.discountCents,
      discountUntil: date.discountUntil,
      status: planStatus({
        inBatch: batch !== undefined,
        supplierPaid: bill.supplierPaid,
        onHold,
      }),
      overdue: bill.overdue,
      onHold,
      holdReason: schedule?.holdReason ?? null,
      note: schedule?.note ?? null,
      manualAmount: manualCents !== null,
      batchId: batch?.batchId ?? null,
      batchNumber: batch?.batchNumber ?? null,
      hasIban: Boolean(iban),
      isOwnAccount: iban !== null && iban === ownIban,
      accountSharedWith:
        sameAccount
          .filter(
            (contact) => contact.iban === iban && contact.id !== bill.vendorId,
          )
          .map((contact) => contact.name)
          .join(", ") || null,
    });
  }
  return rows.toSorted(
    (left, right) =>
      left.plannedDate.localeCompare(right.plannedDate) ||
      left.supplierName.localeCompare(right.supplierName),
  );
}

/** The currency a payment run uses unless someone picks another one. */
export async function loadCompanyCurrency(
  companyId: string,
  tx?: LedgerTransaction,
): Promise<string> {
  const [company] = await (tx ?? db)
    .select({ currency: companies.currency })
    .from(companies)
    .where(eq(companies.id, companyId))
    .limit(1);
  return (company?.currency ?? "EUR").toUpperCase();
}

export function centsToAmount(cents: number): string {
  return (cents / 100).toFixed(2);
}

export function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

/** The API shape of a plan row (decimal strings). */
export function planRowOut(row: PlanRow): PlanRowOut {
  return {
    billId: row.billId,
    billNumber: row.billNumber,
    supplierName: row.supplierName,
    vendorId: row.vendorId,
    approved: row.approved,
    currency: row.currency,
    dueDate: row.dueDate,
    openAmount: centsToAmount(row.openCents),
    plannedAmount: centsToAmount(row.plannedCents),
    plannedDate: row.plannedDate,
    dateSource: row.dateSource,
    discountAmount:
      row.discountCents === null ? null : centsToAmount(row.discountCents),
    discountUntil: row.discountUntil,
    status: row.status,
    overdue: row.overdue,
    holdReason: row.holdReason,
    note: row.note,
    manualAmount: row.manualAmount,
    batchId: row.batchId,
    batchNumber: row.batchNumber,
    hasIban: row.hasIban,
    isOwnAccount: row.isOwnAccount,
    accountSharedWith: row.accountSharedWith,
  };
}
