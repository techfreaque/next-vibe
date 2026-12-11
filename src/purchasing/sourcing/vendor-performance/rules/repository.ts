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

import { purchasingVendorScoreRules } from "../../db";
import { scopedTranslation } from "../../i18n";
import type { ScoreRules } from "../../scoring";
import { sourcingCompany } from "../../server";
import type { ScoreRulesRequest, ScoreRulesResponse } from "./definition";

export class ScoreRulesRepository {
  /** Company scoring rules for supplier ratings and quote comparison. */
  static async save(
    data: ScoreRulesRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<ScoreRulesResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const company = await sourcingCompany(
        userId,
        data.companyId,
        CompanyMemberRole.ADMIN,
        logger,
        locale,
      );
      if (!company.success) {
        return company;
      }
      const rules: ScoreRules = {
        onTimeWeight: data.onTimeWeight,
        fillRateWeight: data.fillRateWeight,
        billAccuracyWeight: data.billAccuracyWeight,
        responseWeight: data.responseWeight,
        atRiskBelow: data.atRiskBelow,
        watchBelow: data.watchBelow,
        quotePriceWeight: data.quotePriceWeight,
        quoteLeadTimeWeight: data.quoteLeadTimeWeight,
        quotePerformanceWeight: data.quotePerformanceWeight,
      };
      if (
        rules.onTimeWeight +
          rules.fillRateWeight +
          rules.billAccuracyWeight +
          rules.responseWeight ===
          0 ||
        rules.quotePriceWeight +
          rules.quoteLeadTimeWeight +
          rules.quotePerformanceWeight ===
          0
      ) {
        return fail({
          message: t("errors.weightsZero"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      if (rules.atRiskBelow > rules.watchBelow) {
        return fail({
          message: t("errors.thresholdOrder"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      await db
        .insert(purchasingVendorScoreRules)
        .values({
          companyId: data.companyId,
          ...rules,
          updatedByUserId: userId,
        })
        .onConflictDoUpdate({
          target: purchasingVendorScoreRules.companyId,
          set: { ...rules, updatedByUserId: userId, updatedAt: new Date() },
        });
      logger.info("Supplier scoring rules saved", {
        companyId: data.companyId,
      });
      return success({ saved: rules });
    } catch (error) {
      logger.error("Failed to save supplier scoring rules", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
