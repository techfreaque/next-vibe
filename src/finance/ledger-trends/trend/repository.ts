/**
 * Revenue and expense trends from the company ledger: the requested windowMonths
 * plus the twelve months before it for year-over-year change.
 */

import "server-only";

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

import { scopedTranslation } from "../i18n";
import {
  computeTrend,
  fillMonths,
  monthKey,
  monthRange,
  monthStart,
} from "../model";
import { loadLedgerMonthSeries } from "../series";
import type {
  LedgerTrendDashboardResponse,
  LedgerTrendRequest,
  LedgerTrendResponse,
} from "./definition";
import { ledgerTrendDashboard } from "./layout";

const DEFAULT_MONTHS = 12;

export class LedgerTrendRepository {
  static async openDashboard(
    data: LedgerTrendRequest,
    user: JwtPrivatePayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<LedgerTrendDashboardResponse>> {
    const report = await this.calculate(data, user.id, logger, locale);
    if (!report.success) {
      return report;
    }
    const access = await getDocumentAccess(user.id, {
      companyId: data.companyId,
    });
    const dashboard = await SenseDashboardRepository.open({
      actor: { user, locale },
      shipped: ledgerTrendDashboard,
      title: scopedTranslation.scopedT(locale).t("trend.title"),
      companyId: data.companyId,
      canShare: access?.canManage === true,
      defaultRange: {
        from: monthStart(report.data.fromMonth),
        to: monthStart(report.data.toMonth, 1),
      },
      sourceParams: {
        ...(data.currency ? { ledgerTrendCurrency: data.currency } : {}),
        ...(data.dimensionId ? { ledgerTrendDimension: data.dimensionId } : {}),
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
    data: LedgerTrendRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
    today: Date = new Date(),
  ): Promise<ResponseType<LedgerTrendResponse>> {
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
      const currentMonth = monthKey(today);
      const endMonth = data.endMonth
        ? monthKey(new Date(data.endMonth))
        : currentMonth;
      const count = data.months ?? DEFAULT_MONTHS;
      const windowMonths = monthRange(endMonth, count);
      const priorWindow = monthRange(
        monthKey(monthStart(endMonth, -12)),
        count,
      );
      const from = monthStart(priorWindow[0]);
      const until = monthStart(endMonth, 1);

      const series = await db.transaction(
        async (tx) =>
          loadLedgerMonthSeries(
            tx,
            company,
            from,
            until,
            data.currency,
            data.dimensionId,
          ),
        { isolationLevel: "repeatable read", accessMode: "read only" },
      );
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

      // Year-over-year only where the books already ran a year earlier.
      const firstBooked = series.firstBookedMonth;
      const prior = fillMonths(priorWindow, series.byMonth).map((row) =>
        firstBooked && row.month >= firstBooked ? row : null,
      );
      const result = computeTrend(
        fillMonths(windowMonths, series.byMonth),
        prior,
        series.byAccount,
        10,
        firstBooked,
      );
      return success({
        reportCompanyName: company.name,
        reportCurrency: series.reportCurrency,
        fromMonth: windowMonths[0],
        toMonth: endMonth,
        partialLastMonth: endMonth >= currentMonth,
        revenue: result.revenue,
        expenses: result.expenses,
        result: result.result,
        monthRows: result.months,
        movers: result.movers,
      });
    } catch (error) {
      logger.error("Ledger trend failed", parseError(error), {
        companyId: data.companyId,
      });
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
