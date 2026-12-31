/**
 * Reads the figures from the books of one company. Each theme has its own
 * file. Only what is asked for is read, so a dashboard pays for what it shows.
 */

import "server-only";

import { eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { wantsFigure } from "next-vibe/dataflow/dashboard/figures";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { companies } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";

import { nextAccountingDay } from "../shared/journal-validation";
import { breakEvenReader } from "./break-even";
import { cashReaders } from "./cash";
import { creditLiabilityReader } from "./credit-liabilities";
import type { AccountingFiguresRequestOutput } from "./definition";
import { scopedTranslation } from "./i18n";
import { openItemReaders } from "./open-items";
import { ratioHistoryReader } from "./ratio-history";
import { ratioReaders } from "./ratios";
import { bookedResultReaders, resultReaders } from "./result";
import { reviewReaders } from "./review";
import type { FigureReader, Figures, Scope } from "./shared";
import { ledgerTrendReader } from "./trend";

const READERS: readonly FigureReader[] = [
  ...cashReaders,
  creditLiabilityReader,
  ...resultReaders,
  breakEvenReader,
  ledgerTrendReader,
  ...openItemReaders,
  ...ratioReaders,
  ratioHistoryReader,
  ...reviewReaders,
];

export class AccountingFiguresRepository {
  static async read(
    user: JwtPrivatePayloadType,
    data: AccountingFiguresRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<Figures>> {
    const { t } = scopedTranslation.scopedT(locale);
    const access = await CompanyAuthRepository.openBooksCompany(
      user.id,
      data.companyId,
      logger,
      locale,
    );
    if (!access.success) {
      return access;
    }
    if (!access.data) {
      return success({});
    }
    const { companyId, role } = access.data;
    try {
      const [company] = await db
        .select({ currency: companies.currency })
        .from(companies)
        .where(eq(companies.id, companyId))
        .limit(1);
      const now = new Date();
      const scope: Scope = {
        companyId,
        currency: company?.currency ?? "EUR",
        role,
        asked: data.range,
        aging: {
          currency: data.agingCurrency,
          date: data.agingDate,
          asOf: data.agingAsOf,
          usePeriod: data.agingUsePeriod,
          includeCurrent: data.receivablesIncludeCurrent,
        },
        dimensions: {
          type: data.dimensionReportType,
          currency: data.dimensionReportCurrency,
          detail: data.dimensionReportDetail,
          exactRange: data.dimensionReportExactRange,
        },
        analysis: {
          currency: data.financialAnalysisCurrency,
          compareFrom: data.financialAnalysisCompareFrom,
          compareTo: data.financialAnalysisCompareTo,
          exactRange: data.financialAnalysisExactRange,
        },
        statement: {
          currency: data.statementCurrency,
          exactRange: data.statementExactRange,
        },
        recordsPage: data.recordsPage,
        cashDeskId: data.cashDeskId,
        forecastAsOfDate: data.forecastAsOfDate,
        forecastCurrency: data.forecastCurrency,
        forecastAdjustDelay: data.forecastAdjustDelay,
        ledgerForecast: {
          historyMonths: data.ledgerForecastHistoryMonths,
          horizonMonths: data.ledgerForecastHorizonMonths,
          currency: data.ledgerForecastCurrency,
          dimensionId: data.ledgerForecastDimension,
        },
        budgetVarianceId: data.budgetVarianceId,
        ratioHistory: {
          kind: data.ratioHistoryKind,
          periods: data.ratioHistoryPeriods,
          reportRange: data.ratioHistoryReportRange,
        },
        breakEven: {
          currency: data.breakEvenCurrency,
          dimensionId: data.breakEvenDimension,
          unitsSold: data.breakEvenUnitsSold,
          reportRange: data.breakEvenReportRange,
        },
        ledgerTrend: {
          currency: data.ledgerTrendCurrency,
          dimensionId: data.ledgerTrendDimension,
        },
        now,
        tomorrow: nextAccountingDay(now),
        user,
        logger,
        locale,
        t,
      };
      const readers =
        role === CompanyMemberRole.BOOKS_VIEWER ? bookedResultReaders : READERS;
      const answers = await Promise.all(
        readers
          .filter(({ figures }) => wantsFigure(data.figures, ...figures))
          .map(({ read }) => read(scope, data.figures)),
      );
      let found: Figures = {};
      for (const answer of answers) {
        if (!answer.success) {
          return answer;
        }
        found = { ...found, ...answer.data };
      }
      return success(found);
    } catch (error) {
      logger.error("Failed to read accounting figures", parseError(error));
      return fail({
        message: t("get.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
