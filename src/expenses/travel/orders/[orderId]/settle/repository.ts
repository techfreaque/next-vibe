/**
 * Settles an approved trip: recalculates the allowance with the real return
 * time, km and meals, then opens an ordinary expense report (DRAFT) with a
 * daily-allowance line and a mileage line. Approval, posting and payback run
 * through the Expenses app; hotel and ticket receipts are added there.
 */

import "server-only";

import { and, eq, inArray } from "drizzle-orm";
import {
  type CountryLanguage,
  CurrenciesArr,
} from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { accountNodes } from "@/chart-of-accounts/db";
import { companies } from "@/companies/db";
import { expenseReports } from "@/expenses/db";
import { ExpensePaidBy, ExpenseReportStatus } from "@/expenses/enum";
import {
  appendExpenseLine,
  type ExpensesTransaction,
  fromCents,
  nextReportNumber,
  refreshReportTotals,
} from "@/expenses/shared/report";

import { type TravelOrder, travelOrders } from "../../../db";
import { TravelOrderStatus } from "../../../enum";
import { scopedTranslation } from "../../../i18n";
import { travelFail, type TravelReader } from "../../../shared/company";
import {
  calculateOrder,
  loadOrderAccess,
  toOrderView,
} from "../../shared/order";
import type {
  TravelOrderSettleRequest,
  TravelOrderSettleResponse,
  TravelOrderSettleUrlParams,
} from "./definition";

async function companyAccount(
  reader: TravelReader,
  companyId: string,
  accountId: string | undefined,
): Promise<string | null | false> {
  if (!accountId) {
    return null;
  }
  const [row] = await reader
    .select({ id: accountNodes.id })
    .from(accountNodes)
    .where(
      and(
        eq(accountNodes.id, accountId),
        eq(accountNodes.companyId, companyId),
      ),
    )
    .limit(1);
  return row ? row.id : false;
}

interface TripReport {
  id: string;
  reportNumber: string;
}

/** The report that already holds this trip's receipts, while it may change. */
async function openReceiptReport(
  tx: ExpensesTransaction,
  order: TravelOrder,
): Promise<TripReport | undefined> {
  if (!order.expenseReportId) {
    return undefined;
  }
  const [report] = await tx
    .select({
      id: expenseReports.id,
      reportNumber: expenseReports.reportNumber,
      currency: expenseReports.currency,
    })
    .from(expenseReports)
    .where(
      and(
        eq(expenseReports.id, order.expenseReportId),
        inArray(expenseReports.status, [
          ExpenseReportStatus.DRAFT,
          ExpenseReportStatus.REFUSED,
        ]),
      ),
    )
    .for("update");
  return report?.currency === order.currency ? report : undefined;
}

async function openReport(
  tx: ExpensesTransaction,
  order: TravelOrder,
  returnAt: Date,
  userId: string,
): Promise<TripReport | undefined> {
  const reportNumber = await nextReportNumber(
    tx,
    order.companyId,
    returnAt.getUTCFullYear(),
  );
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
  return report;
}

export class TravelOrderSettleRepository {
  static async settle(
    data: TravelOrderSettleRequest,
    urlPathParams: TravelOrderSettleUrlParams,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<TravelOrderSettleResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      return await db.transaction(async (tx) => {
        await tx
          .select({ id: travelOrders.id })
          .from(travelOrders)
          .where(eq(travelOrders.id, urlPathParams.orderId))
          .for("update");
        const access = await loadOrderAccess(
          tx,
          urlPathParams.orderId,
          userId,
          logger,
          locale,
        );
        if (!access.success) {
          return access;
        }
        const { order, company } = access.data;
        if (!access.data.own && !access.data.isFinance) {
          return travelFail(
            locale,
            "errors.forbidden.description",
            ErrorResponseTypes.FORBIDDEN,
          );
        }
        if (order.status !== TravelOrderStatus.APPROVED) {
          return travelFail(
            locale,
            "errors.wrongStatus",
            ErrorResponseTypes.CONFLICT,
            {
              status: t(order.status),
            },
          );
        }
        const perDiemAccountId = await companyAccount(
          tx,
          order.companyId,
          data.perDiemAccountId,
        );
        const mileageAccountId = await companyAccount(
          tx,
          order.companyId,
          data.mileageAccountId,
        );
        if (perDiemAccountId === false || mileageAccountId === false) {
          return travelFail(
            locale,
            "errors.accountInvalid",
            ErrorResponseTypes.VALIDATION_ERROR,
          );
        }

        const returnAt = data.returnAt ?? order.returnAt;
        const distanceKm = data.distanceKm ?? order.distanceKm;
        const breakfasts = data.breakfasts ?? order.breakfasts;
        const lunches = data.lunches ?? order.lunches;
        const dinners = data.dinners ?? order.dinners;
        const calculation = calculateOrder(company, {
          destinationCountry: order.destinationCountry,
          departAt: order.departAt,
          returnAt,
          transport: order.transport,
          distanceKm,
          breakfasts,
          lunches,
          dinners,
          foreignDailyRateCents: order.foreignDailyRateCents,
        });
        if (!calculation.ok) {
          return travelFail(
            locale,
            calculation.key,
            ErrorResponseTypes.VALIDATION_ERROR,
            calculation.params,
          );
        }

        await tx
          .select({ id: companies.id })
          .from(companies)
          .where(eq(companies.id, order.companyId))
          .for("update");
        const report =
          (await openReceiptReport(tx, order)) ??
          (await openReport(tx, order, returnAt, userId));
        if (!report) {
          return travelFail(
            locale,
            "errors.server.description",
            ErrorResponseTypes.INTERNAL_ERROR,
          );
        }
        const returnDay = returnAt.toISOString().slice(0, 10);
        const firstDay = order.departAt.toISOString().slice(0, 10);
        if (calculation.perDiem.totalCents > 0) {
          await appendExpenseLine(tx, report.id, {
            expenseDate: returnDay,
            description: `${order.orderNumber} ${firstDay}/${returnDay} ${order.destinationCountry}`,
            accountId: perDiemAccountId ?? undefined,
            amount: fromCents(calculation.perDiem.totalCents),
            taxRate: 0,
            paidBy: ExpensePaidBy.EMPLOYEE,
          });
        }
        if (calculation.mileageCents > 0) {
          await appendExpenseLine(tx, report.id, {
            expenseDate: returnDay,
            description: `${order.orderNumber} ${distanceKm} km`,
            accountId: mileageAccountId ?? undefined,
            amount: fromCents(calculation.mileageCents),
            taxRate: 0,
            paidBy: ExpensePaidBy.EMPLOYEE,
          });
        }
        const totals = await refreshReportTotals(tx, report.id);

        const now = new Date();
        const [updated] = await tx
          .update(travelOrders)
          .set({
            returnAt,
            distanceKm,
            breakfasts,
            lunches,
            dinners,
            perDiemCents: calculation.perDiem.totalCents,
            mileageCents: calculation.mileageCents,
            status: TravelOrderStatus.SETTLED,
            expenseReportId: report.id,
            settledAt: now,
            updatedAt: now,
          })
          .where(eq(travelOrders.id, order.id))
          .returning();
        if (!updated) {
          return travelFail(
            locale,
            "errors.server.description",
            ErrorResponseTypes.INTERNAL_ERROR,
          );
        }
        logger.info("Travel order settled", {
          orderId: order.id,
          reportId: report.id,
          reportNumber: report.reportNumber,
        });
        return success({
          order: toOrderView(
            updated,
            access.data.employeeName,
            company.country,
          ),
          days: calculation.perDiem.days,
          expenseReportId: report.id,
          reportNumber: report.reportNumber,
          totalCents: totals.reimbursableCents,
          netDueCents: totals.reimbursableCents - updated.advanceCents,
        });
      });
    } catch (error) {
      logger.error("Travel order settlement failed", parseError(error));
      return travelFail(
        locale,
        "errors.server.description",
        ErrorResponseTypes.INTERNAL_ERROR,
      );
    }
  }
}
