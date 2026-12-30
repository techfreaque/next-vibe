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

import { CompanyMemberRole } from "@/companies/enum";

import { scopedTranslation } from "../i18n";
import { loadVendorPerformance } from "../performance";
import { scoreRulesFor, sourcingCompany, todayIso } from "../server";
import type {
  VendorPerformanceDashboardResponse,
  VendorPerformanceRequest,
  VendorPerformanceResponse,
} from "./definition";
import { vendorPerformanceDashboard } from "./layout";

/** Default window: the last twelve months up to today. */
function yearAgo(today: string): string {
  const date = new Date(`${today}T00:00:00.000Z`);
  date.setUTCFullYear(date.getUTCFullYear() - 1);
  date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().slice(0, 10);
}

export class VendorPerformanceRepository {
  static async openDashboard(
    data: VendorPerformanceRequest,
    user: JwtPrivatePayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<VendorPerformanceDashboardResponse>> {
    const report = await this.evaluate(data, user.id, logger, locale);
    if (!report.success) {
      return report;
    }
    const dashboard = await SenseDashboardRepository.open({
      actor: { user, locale },
      shipped: vendorPerformanceDashboard,
      title: scopedTranslation.scopedT(locale).t("performance.title"),
      companyId: data.companyId,
      canShare: report.data.canEditRules,
      defaultRange: {
        from: new Date(report.data.fromOut),
        to: new Date(Date.parse(report.data.toOut) + 86_400_000),
      },
      sourceParams: data.vendorId
        ? { supplierPerformanceVendor: data.vendorId }
        : undefined,
      period: data.period,
      editing: data.editing,
      logger,
    });
    return dashboard.success
      ? success({ ...report.data, ...dashboard.data })
      : dashboard;
  }

  static async evaluate(
    data: VendorPerformanceRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<VendorPerformanceResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const company = await sourcingCompany(
        userId,
        data.companyId,
        CompanyMemberRole.VIEWER,
        logger,
        locale,
      );
      if (!company.success) {
        return company;
      }
      const today = todayIso();
      const to = data.to ?? today;
      const from = data.from ?? yearAgo(to);
      if (from > to) {
        return fail({
          message: t("errors.rangeInvalid"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      const { rules, saved } = await scoreRulesFor(db, data.companyId);
      const result = await loadVendorPerformance(
        db,
        data.companyId,
        { from, to, today },
        rules,
        data.vendorId ? [data.vendorId] : undefined,
      );
      return success({
        fromOut: from,
        toOut: to,
        vendors: result.vendors,
        series: result.series,
        rules,
        rulesSaved: saved,
        canEditRules: company.data.canApprove,
      });
    } catch (error) {
      logger.error(
        "Failed to evaluate supplier performance",
        parseError(error),
      );
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
