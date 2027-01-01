/**
 * The expense report of a trip: its receipts come first, the allowances join
 * them when the trip is settled. Lines have no type of their own, so the two
 * allowance lines are known by their text, which is written only here.
 */

import "server-only";

import { asc, eq } from "drizzle-orm";
import { CurrenciesArr } from "next-vibe/core/i18n/core/config";

import {
  expenseLines,
  type ExpenseReport,
  expenseReports,
} from "@/expenses/db";
import { ExpensePaidBy, ExpenseReportStatus } from "@/expenses/enum";
import { EDITABLE_REPORT_STATUSES } from "@/expenses/shared/access";
import {
  type ExpensesTransaction,
  nextReportNumber,
  toCents,
} from "@/expenses/shared/report";

import { type TravelOrder, travelOrders } from "../../db";
import { TravelOrderStatus } from "../../enum";
import type { TravelReader } from "../../shared/company";
import type { TripReceipt } from "./price";

/** What the trip needs to know about its report. */
export type TripReport = Pick<ExpenseReport, "status" | "paidAt"> & {
  reimbursableTotal: string;
};

export const TRIP_REPORT_COLUMNS = {
  status: expenseReports.status,
  paidAt: expenseReports.paidAt,
  reimbursableTotal: expenseReports.reimbursableTotal,
};

/** No report yet, or one that still takes lines. */
export function takesReceipts(report: TripReport | null): boolean {
  return report === null || EDITABLE_REPORT_STATUSES.includes(report.status);
}

type AllowanceFacts = Pick<
  TravelOrder,
  "orderNumber" | "departAt" | "returnAt" | "destinationCountry" | "distanceKm"
>;

const isoDay = (date: Date): string => date.toISOString().slice(0, 10);

/** The texts of the allowance lines. */
export function allowanceLineTexts(order: AllowanceFacts): {
  perDiem: string;
  mileage: string;
} {
  return {
    perDiem: `${order.orderNumber} ${isoDay(order.departAt)}/${isoDay(order.returnAt)} ${order.destinationCountry}`,
    mileage: `${order.orderNumber} ${order.distanceKm} km`,
  };
}

/** Which allowance a line is, or null for a receipt. */
export function allowanceOf(
  order: AllowanceFacts & Pick<TravelOrder, "status">,
  description: string,
): "perDiem" | "mileage" | null {
  if (order.status !== TravelOrderStatus.SETTLED) {
    return null;
  }
  const texts = allowanceLineTexts(order);
  return description === texts.perDiem
    ? "perDiem"
    : description === texts.mileage
      ? "mileage"
      : null;
}

/** The receipts of the trip, without the allowances. */
export async function readTripReceipts(
  reader: TravelReader,
  order: TravelOrder,
): Promise<TripReceipt[]> {
  if (!order.expenseReportId) {
    return [];
  }
  const lines = await reader
    .select({
      id: expenseLines.id,
      description: expenseLines.description,
      expenseDate: expenseLines.expenseDate,
      amount: expenseLines.amount,
      paidBy: expenseLines.paidBy,
    })
    .from(expenseLines)
    .where(eq(expenseLines.reportId, order.expenseReportId))
    .orderBy(asc(expenseLines.expenseDate), asc(expenseLines.sortOrder));
  return lines
    .filter(({ description }) => allowanceOf(order, description) === null)
    .map(({ amount, paidBy, ...line }) => ({
      ...line,
      amountCents: toCents(amount),
      companyPaid: paidBy === ExpensePaidBy.COMPANY,
    }));
}

/** The trip a report belongs to. */
export async function tripOfReport(
  reader: TravelReader,
  reportId: string,
): Promise<TravelOrder | undefined> {
  const [order] = await reader
    .select()
    .from(travelOrders)
    .where(eq(travelOrders.expenseReportId, reportId))
    .limit(1);
  return order;
}

/** Opens the report of a trip and links it. The caller holds the company lock. */
export async function openTripReport(
  tx: ExpensesTransaction,
  order: TravelOrder,
  year: number,
  userId: string,
): Promise<{ id: string; reportNumber: string } | undefined> {
  const reportNumber = await nextReportNumber(tx, order.companyId, year);
  const [report] = await tx
    .insert(expenseReports)
    .values({
      companyId: order.companyId,
      employeeId: order.employeeId,
      reportNumber,
      title: `${order.orderNumber} ${order.destination}`,
      status: ExpenseReportStatus.DRAFT,
      currency: CurrenciesArr.find((code) => code === order.currency) ?? "EUR",
      createdByUserId: userId,
    })
    .returning({
      id: expenseReports.id,
      reportNumber: expenseReports.reportNumber,
    });
  if (report) {
    await tx
      .update(travelOrders)
      .set({ expenseReportId: report.id, updatedAt: new Date() })
      .where(eq(travelOrders.id, order.id));
  }
  return report;
}
