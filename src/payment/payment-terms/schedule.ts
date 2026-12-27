/**
 * Payment schedule from payment terms
 * Splits a document total into instalments (share of the total due after N
 * days, or at the end of the month reached after N days) with an optional
 * early-payment discount per instalment. Pure: no database, no locale.
 */

import { z } from "zod";

import type { DocumentMetadata } from "@/tax/compliance/legal-snapshot";

/** Days to pay when neither the document nor its customer names terms. */
export const DEFAULT_PAYMENT_DAYS = 30;

export interface PaymentTermLineInput {
  percent: number;
  days: number;
  endOfMonth: boolean;
  discountPercent: number | null;
  discountDays: number | null;
}

export interface PaymentInstalment {
  dueDate: Date;
  amount: number;
  /** Early-payment discount on this instalment, if any. */
  discountAmount?: number;
  /** Last day the discount applies. */
  discountUntil?: Date;
  discountPercent?: number;
}

/** Percent as integer millionths of the total (4 decimals of a percent). */
const PERCENT_UNITS = 10_000;
const FULL_SHARE = 100 * PERCENT_UNITS;

export function percentUnits(percent: number): number {
  return Math.round(percent * PERCENT_UNITS);
}

/** Shares add up to exactly 100 %. */
export function linesSumToHundred(
  lines: readonly Pick<PaymentTermLineInput, "percent">[],
): boolean {
  return (
    lines.length > 0 &&
    lines.reduce((sum, line) => sum + percentUnits(line.percent), 0) ===
      FULL_SHARE
  );
}

function startOfUtcDay(date: Date): Date {
  return new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
  );
}

function addDays(date: Date, days: number): Date {
  const next = startOfUtcDay(date);
  next.setUTCDate(next.getUTCDate() + days);
  return next;
}

/** Due date of one line: `days` after the document date, or that month's end. */
export function instalmentDueDate(
  documentDate: Date,
  line: Pick<PaymentTermLineInput, "days" | "endOfMonth">,
): Date {
  const due = addDays(documentDate, line.days);
  if (!line.endOfMonth) {
    return due;
  }
  return new Date(Date.UTC(due.getUTCFullYear(), due.getUTCMonth() + 1, 0));
}

/**
 * Instalments for `total` (in the document currency, two decimals). Every
 * instalment but the last is cut down to the cent; the last takes the
 * remainder, so the instalments always add up to the total.
 */
export function computeSchedule(
  term: { lines: readonly PaymentTermLineInput[] },
  documentDate: Date,
  total: number,
): PaymentInstalment[] {
  const totalCents = BigInt(Math.round(total * 100));
  let allocated = BigInt(0);
  return term.lines.map((line, index) => {
    const isLast = index === term.lines.length - 1;
    // BigInt division truncates toward zero: the remainder stays for the last.
    const cents = isLast
      ? totalCents - allocated
      : (totalCents * BigInt(percentUnits(line.percent))) / BigInt(FULL_SHARE);
    allocated += cents;
    const amount = Number(cents) / 100;
    const instalment: PaymentInstalment = {
      dueDate: instalmentDueDate(documentDate, line),
      amount,
    };
    if (
      line.discountPercent !== null &&
      line.discountPercent > 0 &&
      line.discountDays !== null
    ) {
      instalment.discountAmount =
        Math.round((Number(cents) * line.discountPercent) / 100) / 100;
      instalment.discountUntil = addDays(documentDate, line.discountDays);
      instalment.discountPercent = line.discountPercent;
    }
    return instalment;
  });
}

/** Last due date of the terms: the document's due date. */
export function scheduleDueDate(
  term: { lines: readonly PaymentTermLineInput[] },
  documentDate: Date,
): Date | null {
  const dates = term.lines.map((line) =>
    instalmentDueDate(documentDate, line).getTime(),
  );
  return dates.length ? new Date(Math.max(...dates)) : null;
}

/** Instalments as stored on the invoice record (`metadata.paymentSchedule`). */
export const storedInstalmentSchema = z.object({
  dueDate: z.string(),
  amount: z.number(),
  discountAmount: z.number().optional(),
  discountUntil: z.string().optional(),
  discountPercent: z.number().optional(),
});

export type StoredInstalment = z.infer<typeof storedInstalmentSchema>;

export const storedScheduleSchema = z.array(storedInstalmentSchema);

function isoDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function storeSchedule(
  instalments: readonly PaymentInstalment[],
): StoredInstalment[] {
  return instalments.map((instalment) => ({
    dueDate: isoDay(instalment.dueDate),
    amount: instalment.amount,
    ...(instalment.discountAmount !== undefined && instalment.discountUntil
      ? {
          discountAmount: instalment.discountAmount,
          discountUntil: isoDay(instalment.discountUntil),
          discountPercent: instalment.discountPercent,
        }
      : {}),
  }));
}

/** The stored schedule of an invoice, or null when it has none. */
export function readStoredSchedule(
  metadata: DocumentMetadata,
): StoredInstalment[] | null {
  const parsed = z
    .object({ paymentSchedule: storedScheduleSchema })
    .safeParse(metadata);
  return parsed.success && parsed.data.paymentSchedule.length
    ? parsed.data.paymentSchedule
    : null;
}

/**
 * Instalments still open when `openAmount` of `total` is unpaid. Payments
 * settle the earliest instalments first, so the open balance sits on the
 * latest ones. Without a schedule the whole balance is due on `dueDate`.
 */
export function openInstalments(
  schedule: readonly Pick<StoredInstalment, "dueDate" | "amount">[] | null,
  total: number,
  openAmount: number,
  dueDate: string | null,
): { dueDate: string | null; amount: number }[] {
  const openCents = Math.round(openAmount * 100);
  if (openCents <= 0) {
    return [];
  }
  if (!schedule?.length) {
    return [{ dueDate, amount: openCents / 100 }];
  }
  let paidCents = Math.max(0, Math.round(total * 100) - openCents);
  const open: { dueDate: string | null; amount: number }[] = [];
  let remaining = openCents;
  for (const instalment of [...schedule].toSorted((a, b) =>
    a.dueDate.localeCompare(b.dueDate),
  )) {
    const cents = Math.round(instalment.amount * 100);
    const settled = Math.min(cents, paidCents);
    paidCents -= settled;
    const left = Math.min(cents - settled, remaining);
    if (left > 0) {
      open.push({ dueDate: instalment.dueDate, amount: left / 100 });
      remaining -= left;
    }
  }
  // A schedule that no longer adds up (edited total): the rest is due last.
  if (remaining > 0) {
    const last = open.at(-1);
    if (last) {
      last.amount = (Math.round(last.amount * 100) + remaining) / 100;
    } else {
      open.push({ dueDate, amount: remaining / 100 });
    }
  }
  return open;
}
