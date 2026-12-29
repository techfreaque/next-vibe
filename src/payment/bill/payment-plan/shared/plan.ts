/**
 * Pay-date choice for one supplier bill. Pure: no database, no locale.
 *
 * Order: a date set by hand wins; else the last day of an early-payment
 * discount that is still reachable; else the due date (from the bill, else
 * from the supplier's terms); else the bill date.
 */

import type { PaymentTermLineInput } from "@/payment/payment-terms/schedule";
import {
  computeSchedule,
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

  // Discount only for single-instalment terms on a bill nobody paid yet:
  // a part payment already broke the discount condition.
  let discountCents: number | null = null;
  let discountUntil: string | null = null;
  if (input.termLines && input.termLines.length === 1) {
    const totalCents = Math.round(input.total * 100);
    const [instalment] = computeSchedule(
      { lines: input.termLines },
      input.billDate,
      input.total,
    );
    if (
      instalment?.discountUntil &&
      instalment.discountAmount !== undefined &&
      instalment.discountAmount > 0 &&
      input.openCents === totalCents &&
      isoDay(instalment.discountUntil) >= input.today
    ) {
      discountCents = Math.round(instalment.discountAmount * 100);
      discountUntil = isoDay(instalment.discountUntil);
    }
  }

  if (input.manualDate) {
    return {
      plannedDate: input.manualDate,
      source: PlanDateSource.MANUAL,
      dueDate,
      discountCents:
        discountUntil && input.manualDate <= discountUntil
          ? discountCents
          : null,
      discountUntil,
    };
  }
  if (discountUntil) {
    return {
      plannedDate: discountUntil,
      source: PlanDateSource.DISCOUNT,
      dueDate,
      discountCents,
      discountUntil,
    };
  }
  if (dueDate) {
    return {
      plannedDate: dueDate,
      source: PlanDateSource.DUE_DATE,
      dueDate,
      discountCents: null,
      discountUntil: null,
    };
  }
  return {
    plannedDate: isoDay(input.billDate),
    source: PlanDateSource.BILL_DATE,
    dueDate: null,
    discountCents: null,
    discountUntil: null,
  };
}

export function planStatus(input: {
  inBatch: boolean;
  onHold: boolean;
  plannedDate: string;
  today: string;
}): PlanStatusValue {
  if (input.inBatch) {
    return PlanStatus.IN_BATCH;
  }
  if (input.onHold) {
    return PlanStatus.HELD;
  }
  return input.plannedDate < input.today
    ? PlanStatus.OVERDUE
    : PlanStatus.PLANNED;
}
