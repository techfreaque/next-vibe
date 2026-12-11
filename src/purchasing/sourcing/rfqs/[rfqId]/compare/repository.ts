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
import type { EndpointLogger } from "next-vibe/logger/types";

import { CompanyMemberRole } from "@/companies/enum";

import { RfqStatus } from "../../../enum";
import { scopedTranslation } from "../../../i18n";
import { sourcingCompany } from "../../../server";
import { buildComparison } from "../../comparison";
import { findRfq } from "../../server";
import type { RfqCompareRequest, RfqCompareResponse } from "./definition";

export class RfqCompareRepository {
  static async compare(
    rfqId: string,
    data: RfqCompareRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<RfqCompareResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const rfq = await findRfq(db, rfqId, false);
      if (!rfq) {
        return fail({
          message: t("errors.notFound.description"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const company = await sourcingCompany(
        userId,
        rfq.companyId,
        CompanyMemberRole.VIEWER,
        logger,
        locale,
      );
      if (!company.success) {
        return company;
      }
      if (
        (data.priceWeight ?? 1) +
          (data.leadTimeWeight ?? 1) +
          (data.performanceWeight ?? 1) ===
        0
      ) {
        return fail({
          message: t("errors.weightsZero"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      const comparison = await buildComparison(db, rfq, {
        price: data.priceWeight,
        leadTime: data.leadTimeWeight,
        performance: data.performanceWeight,
      });
      return success({
        rfqNumber: rfq.rfqNumber,
        title: rfq.title,
        status: rfq.status,
        currency: rfq.currency,
        weights: comparison.weights,
        rankings: comparison.rankings,
        lines: comparison.lines,
        recommendedVendorId: comparison.recommendedVendorId,
        canAward:
          company.data.canBuy &&
          rfq.status === RfqStatus.OPEN &&
          comparison.rankings.some((ranking) => ranking.complete),
      });
    } catch (error) {
      logger.error("Failed to compare supplier quotes", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
