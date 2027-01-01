/**
 * Pay-date choice for one supplier bill. Pure: no database, no locale.
 *
 * Order: a date set by hand wins; else the last day of an early-payment
 * discount that is still reachable; else the due date (from the bill, else
 * from the supplier's terms); else the bill date.
 */

import {
  type EarlyDiscount,
  earlyDiscount,
  lastDiscountDay,
} from "@/payment/payment-terms/early-discount";
import {
  type PaymentTermLineInput,
  scheduleDueDate,
} from "@/payment/payment-terms/schedule";

import {
  PlanDateSource,
  type PlanDateSourceValue,
  PlanStatus,
  type PlanStatusValue,
} from "../enum";

export function isoDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export interface PlanDateInput {
  billDate: Date;
  dueDate: Date | null;
  /** Bill total in the bill currency. */
  total: number;
  /** Open amount in cents. */
  openCents: number;
  /** What supplier credit notes settled, in cents. */
  creditedCents: number;
  /** Supplier payment terms lines, null when the supplier has none. */
  termLines: readonly PaymentTermLineInput[] | null;
  manualDate: string | null;
  today: string;
}

export interface PlanDate {
  plannedDate: string;
  source: PlanDateSourceValue;
  dueDate: string | null;
  /** Discount in cents if the bill is paid by `discountUntil`. */
  discountCents: number | null;
  discountUntil: string | null;
  /** What the terms give, whatever day is planned. */
  discount: EarlyDiscount | null;
}

export function choosePlanDate(input: PlanDateInput): PlanDate {
  const termDue =
    input.termLines && input.termLines.length > 0
      ? scheduleDueDate({ lines: input.termLines }, input.billDate)
      : null;
  const dueDate = input.dueDate
    ? isoDay(input.dueDate)
    : termDue
      ? isoDay(termDue)
      : null;

  const discount = earlyDiscount({
    termLines: input.termLines,
    date: input.billDate,
    totalCents: Math.round(input.total * 100),
    creditedCents: input.creditedCents,
    openCents: input.openCents,
  });
  const lastDay = discount ? lastDiscountDay(discount.until) : "";
  const reachable = lastDay >= input.today ? discount : null;
  const discountCents = reachable?.cents ?? null;
  const discountUntil = reachable?.until ?? null;

  if (input.manualDate) {
    return {
      plannedDate: input.manualDate,
      source: PlanDateSource.MANUAL,
      dueDate,
      discountCents: input.manualDate <= lastDay ? discountCents : null,
      discountUntil,
      discount,
    };
  }
  if (discountUntil) {
    return {
      // A deadline on a weekend runs to Monday: after it, pay today.
      plannedDate: discountUntil < input.today ? input.today : discountUntil,
      source: PlanDateSource.DISCOUNT,
      dueDate,
      discountCents,
      discountUntil,
      discount,
    };
  }
  if (dueDate) {
    return {
      plannedDate: dueDate,
      source: PlanDateSource.DUE_DATE,
      dueDate,
      discountCents: null,
      discountUntil: null,
      discount,
    };
  }
  return {
    plannedDate: isoDay(input.billDate),
    source: PlanDateSource.BILL_DATE,
    dueDate: null,
    discountCents: null,
    discountUntil: null,
    discount,
  };
}

export function planStatus(input: {
  inBatch: boolean;
  supplierPaid: boolean;
  onHold: boolean;
}): PlanStatusValue {
  if (input.inBatch) {
    return PlanStatus.IN_BATCH;
  }
  if (input.supplierPaid) {
    return PlanStatus.AWAITING_BANK;
  }
  return input.onHold ? PlanStatus.HELD : PlanStatus.PLANNED;
}
