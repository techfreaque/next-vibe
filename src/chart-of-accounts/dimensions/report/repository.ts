import "server-only";

import { and, asc, eq, inArray } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { SenseDashboardRepository } from "next-vibe/dataflow/dashboard/repository";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { templateAccountLabel } from "@/chart-of-accounts/templates/labels";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";

import { accountNodes, journalEntries, journalEntryLines } from "../../db";
import {
  accountingDay,
  nextAccountingDay,
} from "../../shared/journal-validation";
import {
  findLedgerReportCompany,
  ledgerProfitLossConditions,
  resolveLedgerReportScope,
} from "../../shared/report-currency";
import {
  excludeAnnualClosingJournals,
  excludeAnnualOpeningBridgeLines,
} from "../../year-end/report-ledger";
import { accountingDimensions, journalLineDimensions } from "../db";
import { scopedTranslation } from "../i18n";
import { computeDimensionReport } from "../model";
import type {
  DimensionReportRequest,
  DimensionReportResponse,
} from "./definition";
import { dimensionsDashboard } from "./layout";

export class DimensionReportRepository {
  static async openDashboard(
    data: DimensionReportRequest,
    user: JwtPrivatePayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<DimensionReportResponse>> {
    const report = await this.getReport(data, user.id, logger, locale);
    if (!report.success) {
      return report;
    }
    const dashboard = await SenseDashboardRepository.open({
      shipped: dimensionsDashboard,
      title: scopedTranslation.scopedT(locale).t("report.title"),
      actor: { user, locale },
      companyId: report.data.reportCompanyId,
      canShare: await CompanyAuthRepository.managesCompany(
        user.id,
        report.data.reportCompanyId,
        logger,
        locale,
      ),
      defaultRange: {
        from: new Date(report.data.fromResponse),
        to: nextAccountingDay(new Date(report.data.toResponse)),
      },
      period: data.period,
      editing: data.editing,
      sourceParams: {
        dimensionReportDetail: true,
        ...(data.recordsPage ? { recordsPage: data.recordsPage } : {}),
        dimensionReportCurrency: report.data.reportCurrency,
        ...(data.dimensionType
          ? { dimensionReportType: data.dimensionType }
          : {}),
      },
      defaultSourceParams: { dimensionReportExactRange: true },
      logger,
    });
    return dashboard.success
      ? success({ ...report.data, ...dashboard.data })
      : dashboard;
  }

  static async getReport(
    data: DimensionReportRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<DimensionReportResponse>> {
    const { t } = scopedTranslation.scopedT(locale);

    if (data.companyId) {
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
    }

    try {
      const company = await findLedgerReportCompany(userId, data.companyId);
      if (!company) {
        return fail({
          message: t("widget.selectCompany"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      if (!data.companyId) {
        const auth = await CompanyAuthRepository.requireMember(
          userId,
          company.id,
          CompanyMemberRole.VIEWER,
          logger,
          locale,
        );
        if (!auth.success) {
          return auth;
        }
      }

      const today = new Date();
      const fromDate = accountingDay(
        data.from
          ? new Date(data.from)
          : new Date(Date.UTC(today.getUTCFullYear(), 0, 1)),
      );
      const toDate = accountingDay(data.to ? new Date(data.to) : today);

      if (toDate.getTime() < fromDate.getTime()) {
        return fail({
          message: t("validation.invalidDateRange"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      const entryConditions = [
        ...ledgerProfitLossConditions(
          company.id,
          fromDate,
          nextAccountingDay(toDate),
        ),
        excludeAnnualClosingJournals(),
        excludeAnnualOpeningBridgeLines(),
      ];

      const computed = await db.transaction(
        async (tx) => {
          const scope = await resolveLedgerReportScope(
            company.currency,
            entryConditions,
            data.currency,
            tx,
          );
          if (!scope) {
            return null;
          }

          const lineConditions = [
            ...entryConditions,
            ...(scope.filterCurrency
              ? [eq(journalEntryLines.currency, scope.filterCurrency)]
              : []),
          ];

          const lines = await tx
            .select({
              lineId: journalEntryLines.id,
              accountId: accountNodes.id,
              accountCode: accountNodes.code,
              accountName: accountNodes.name,
              accountType: accountNodes.type,
              lineType: journalEntryLines.type,
              amount: journalEntryLines.amount,
              functionalAmount: journalEntryLines.functionalAmount,
            })
            .from(journalEntryLines)
            .innerJoin(
              journalEntries,
              eq(journalEntryLines.journalEntryId, journalEntries.id),
            )
            .innerJoin(
              accountNodes,
              eq(journalEntryLines.accountId, accountNodes.id),
            )
            .where(and(...lineConditions))
            .orderBy(asc(accountNodes.code), asc(journalEntryLines.id));

          const lineIds = lines.map((line) => line.lineId);
          const allocations =
            lineIds.length === 0
              ? []
              : await tx
                  .select({
                    journalEntryLineId:
                      journalLineDimensions.journalEntryLineId,
                    dimensionId: accountingDimensions.id,
                    dimensionType: accountingDimensions.dimensionType,
                    dimensionCode: accountingDimensions.code,
                    dimensionName: accountingDimensions.name,
                    isActive: accountingDimensions.isActive,
                    amount: journalLineDimensions.amount,
                    percentage: journalLineDimensions.percentage,
                  })
                  .from(journalLineDimensions)
                  .innerJoin(
                    accountingDimensions,
                    eq(
                      journalLineDimensions.dimensionId,
                      accountingDimensions.id,
                    ),
                  )
                  .where(
                    and(
                      eq(journalLineDimensions.companyId, company.id),
                      eq(accountingDimensions.companyId, company.id),
                      inArray(
                        journalLineDimensions.journalEntryLineId,
                        lineIds,
                      ),
                      ...(data.dimensionType
                        ? [
                            eq(
                              accountingDimensions.dimensionType,
                              data.dimensionType,
                            ),
                          ]
                        : []),
                    ),
                  )
                  .orderBy(
                    asc(accountingDimensions.code),
                    asc(journalLineDimensions.id),
                  );

          const result = computeDimensionReport({
            lines: lines.map((line) => ({
              ...line,
              accountName: templateAccountLabel(
                company.country,
                line.accountCode,
                line.accountName,
                locale,
              ),
            })),
            allocations,
            useFunctionalAmount: scope.useFunctionalAmount,
          });

          return {
            reportCurrency: scope.reportCurrency,
            result,
          };
        },
        { isolationLevel: "repeatable read", accessMode: "read only" },
      );

      if (!computed) {
        return fail({
          message: t("validation.mixedCurrency"),
          errorType: ErrorResponseTypes.CONFLICT,
        });
      }

      return success({
        reportCompanyId: company.id,
        reportCompanyName: company.name,
        reportCurrency: computed.reportCurrency,
        fromResponse: fromDate,
        toResponse: toDate,
        dimensionTypeFilter: data.dimensionType ?? null,
        ...computed.result,
      });
    } catch (error) {
      logger.error("Error computing dimension P&L report", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
