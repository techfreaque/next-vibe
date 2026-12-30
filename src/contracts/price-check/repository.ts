import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { SenseDashboardRepository } from "next-vibe/dataflow/dashboard/repository";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { CompanyMemberRole } from "@/companies/enum";
import { money } from "@/projects/shared/billing";

import { ContractKind, PriceDeviation } from "../enum";
import { scopedTranslation } from "../i18n";
import type { PriceDifferenceRow } from "../shared/fields";
import {
  contractCompany,
  contractFail,
  priceDifferences,
} from "../shared/server";
import type {
  PriceCheckDashboardResponse,
  PriceCheckRequest,
  PriceCheckResponse,
} from "./definition";
import { priceCheckDashboard } from "./layout";

export function priceImpact(
  rows: readonly PriceDifferenceRow[],
): Pick<PriceCheckResponse, "overpaid" | "underbilled"> {
  let overpaid = 0;
  let underbilled = 0;
  for (const row of rows) {
    if (
      row.kind === ContractKind.VENDOR &&
      row.deviation === PriceDeviation.ABOVE
    ) {
      overpaid += row.impact;
    }
    if (
      row.kind === ContractKind.CUSTOMER &&
      row.deviation === PriceDeviation.BELOW
    ) {
      underbilled -= row.impact;
    }
  }
  return { overpaid: money(overpaid), underbilled: money(underbilled) };
}

export class PriceCheckRepository {
  static async openDashboard(
    data: PriceCheckRequest,
    user: JwtPrivatePayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<PriceCheckDashboardResponse>> {
    const report = await this.check(data, user.id, logger, locale);
    if (!report.success) {
      return report;
    }
    const company = await contractCompany(
      user.id,
      data.companyId,
      CompanyMemberRole.MEMBER,
      logger,
      locale,
    );
    if (!company.success) {
      return company;
    }
    const dashboard = await SenseDashboardRepository.open({
      actor: { user, locale },
      shipped: priceCheckDashboard,
      title: scopedTranslation.scopedT(locale).t("priceCheck.title"),
      companyId: data.companyId,
      canShare: company.data.canSign,
      sourceParams: { ...(data.kind ? { priceCheckKind: data.kind } : {}) },
      defaultSourceParams: {
        priceCheckReportDates: true,
        ...(data.from ? { priceCheckFrom: data.from } : {}),
        ...(data.to ? { priceCheckTo: data.to } : {}),
      },
      period: data.period,
      editing: data.editing,
      logger,
    });
    return dashboard.success
      ? success({ ...report.data, ...dashboard.data })
      : dashboard;
  }

  static async check(
    data: PriceCheckRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<PriceCheckResponse>> {
    try {
      const company = await contractCompany(
        userId,
        data.companyId,
        CompanyMemberRole.MEMBER,
        logger,
        locale,
      );
      if (!company.success) {
        return company;
      }
      if (data.from && data.to && data.to < data.from) {
        return contractFail(
          locale,
          "errors.endBeforeStart",
          ErrorResponseTypes.VALIDATION_ERROR,
        );
      }
      const differences = await priceDifferences(db, data.companyId, {
        kind: data.kind,
        from: data.from,
        to: data.to,
      });
      return success({ ...priceImpact(differences), differences });
    } catch (error) {
      logger.error("Failed to check contract prices", parseError(error));
      return contractFail(
        locale,
        "errors.server.description",
        ErrorResponseTypes.INTERNAL_ERROR,
      );
    }
  }
}
