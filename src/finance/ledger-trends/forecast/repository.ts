/**
 * Revenue and expense forecast from the company ledger. History ends with
 * the last complete month; enabled recurring invoice schedules in the report
 * currency add contracted revenue (company-wide only, not per dimension).
 */

import "server-only";

import { and, eq, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { SenseDashboardRepository } from "next-vibe/dataflow/dashboard/repository";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { findLedgerReportCompany } from "@/chart-of-accounts/shared/report-currency";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { getDocumentAccess } from "@/finance/document-company-scope";
import { recurringInvoiceSchedules } from "@/payment/db";

import { scopedTranslation } from "../i18n";
import {
  computeForecast,
  fillMonths,
  monthRange,
  monthStart,
  nextMonths,
  recurringRunAmount,
  scheduleRunsByMonth,
} from "../model";
import { lastCompleteMonth, loadLedgerMonthSeries } from "../series";
import type {
  LedgerForecastDashboardResponse,
  LedgerForecastRequest,
  LedgerForecastResponse,
} from "./definition";
import { ledgerForecastDashboard } from "./layout";

const DEFAULT_HISTORY = 24;
const DEFAULT_HORIZON = 6;

export class LedgerForecastRepository {
  static async openDashboard(
    data: LedgerForecastRequest,
    user: JwtPrivatePayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<LedgerForecastDashboardResponse>> {
    const report = await this.calculate(data, user.id, logger, locale);
    if (!report.success) {
      return report;
    }
    const access = await getDocumentAccess(user.id, {
      companyId: data.companyId,
    });
    const dashboard = await SenseDashboardRepository.open({
      actor: { user, locale },
      shipped: ledgerForecastDashboard,
      title: scopedTranslation.scopedT(locale).t("forecast.title"),
      companyId: data.companyId,
      canShare: access?.canManage === true,
      sourceParams: {
        ...(data.historyMonths
          ? { ledgerForecastHistoryMonths: data.historyMonths }
          : {}),
        ...(data.horizonMonths
          ? { ledgerForecastHorizonMonths: data.horizonMonths }
          : {}),
        ...(data.currency ? { ledgerForecastCurrency: data.currency } : {}),
        ...(data.dimensionId
          ? { ledgerForecastDimension: data.dimensionId }
          : {}),
      },
      period: data.period,
      editing: data.editing,
      logger,
    });
    return dashboard.success
      ? success({ ...report.data, ...dashboard.data })
      : dashboard;
  }

  static async calculate(
    data: LedgerForecastRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
    today: Date = new Date(),
  ): Promise<ResponseType<LedgerForecastResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    const auth = await CompanyAuthRepository.requireMember(
      userId,
      data.companyId,
      CompanyMemberRole.VIEWER,
      logger,
      locale,
    );
    if (!auth.success) {
      return auth;
    }

    try {
      const company = await findLedgerReportCompany(userId, data.companyId);
      if (!company) {
        return fail({
          message: t("errors.selectCompany"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const historyTo = lastCompleteMonth(today);
      const historyMonths = monthRange(
        historyTo,
        data.historyMonths ?? DEFAULT_HISTORY,
      );
      const horizon = data.horizonMonths ?? DEFAULT_HORIZON;
      const futureMonths = nextMonths(historyTo, horizon);

      const loaded = await db.transaction(
        async (tx) => {
          const series = await loadLedgerMonthSeries(
            tx,
            company,
            monthStart(historyMonths[0]),
            monthStart(historyTo, 1),
            data.currency,
            data.dimensionId,
          );
          if (typeof series === "string" || data.dimensionId) {
            return { series, schedules: [] };
          }
          const schedules = await tx
            .select({
              frequency: recurringInvoiceSchedules.frequency,
              nextRunDate: recurringInvoiceSchedules.nextRunDate,
              endDate: recurringInvoiceSchedules.endDate,
              lineTemplates: recurringInvoiceSchedules.lineTemplates,
            })
            .from(recurringInvoiceSchedules)
            .where(
              and(
                eq(recurringInvoiceSchedules.companyId, company.id),
                eq(recurringInvoiceSchedules.isEnabled, true),
                sql`${recurringInvoiceSchedules.currency} = ${series.reportCurrency}`,
              ),
            );
          return { series, schedules };
        },
        { isolationLevel: "repeatable read", accessMode: "read only" },
      );
      const { series } = loaded;
      if (series === "dimension") {
        return fail({
          message: t("errors.notFound.description"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      if (series === "currency") {
        return fail({
          message: t("errors.conflict.description"),
          errorType: ErrorResponseTypes.CONFLICT,
        });
      }

      const contracted = new Map<string, number>();
      for (const schedule of loaded.schedules) {
        scheduleRunsByMonth(
          {
            frequency: schedule.frequency,
            nextRunDate: schedule.nextRunDate,
            endDate: schedule.endDate,
            amount: recurringRunAmount(schedule.lineTemplates),
          },
          futureMonths,
          contracted,
        );
      }
      // Months before the books started are not zero sales: leave them out.
      const firstBooked = series.firstBookedMonth;
      const history = fillMonths(historyMonths, series.byMonth).filter(
        (m) => firstBooked !== null && m.month >= firstBooked,
      );
      const result = computeForecast(
        history.length ? history : fillMonths([historyTo], []),
        horizon,
        contracted,
      );
      return success({
        reportCompanyName: company.name,
        reportCurrency: series.reportCurrency,
        historyFrom: history[0]?.month ?? historyTo,
        historyTo,
        bookedHistoryMonths: history.filter(
          (m) => m.revenue !== 0 || m.expenses !== 0,
        ).length,
        revenueMethod: result.revenueMethod,
        expensesMethod: result.expensesMethod,
        revenueBacktestErrorPercent: result.revenueBacktestErrorPercent,
        expensesBacktestErrorPercent: result.expensesBacktestErrorPercent,
        historyAverageRevenue: result.historyAverageRevenue,
        historyAverageExpenses: result.historyAverageExpenses,
        totalRevenue: result.totalRevenue,
        totalExpenses: result.totalExpenses,
        totalResult: result.totalResult,
        contractedFloorMonths: result.contractedFloorMonths,
        contractedIncluded: !data.dimensionId,
        forecastMonths: result.months,
      });
    } catch (error) {
      logger.error("Ledger forecast failed", parseError(error), {
        companyId: data.companyId,
      });
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
