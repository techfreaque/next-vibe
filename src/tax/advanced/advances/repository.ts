import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { EndpointLogger } from "next-vibe/logger/types";

import { computeAdvanceSchedule } from "../calculator";
import { loadAdvancedTaxProfile } from "../company";
import { AdvanceFrequency } from "../enum";
import { scopedTranslation } from "../i18n";
import type { TaxAdvancesRequest, TaxAdvancesResponse } from "./definition";

export class TaxAdvancesRepository {
  static async calculate(
    data: TaxAdvancesRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<TaxAdvancesResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const baseYear = data.baseYear ?? data.taxYear - 1;
      if (baseYear >= data.taxYear) {
        return fail({
          message: t("errors.baseYearAfterTaxYear"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      const profile = await loadAdvancedTaxProfile(
        userId,
        data.companyId,
        logger,
        locale,
      );
      if (!profile.success) {
        return profile;
      }
      const schedule = computeAdvanceSchedule(profile.data.advances, {
        taxYear: data.taxYear,
        baseYear,
        baseTax: data.baseTax,
      });
      return success({
        profileId: profile.data.id,
        legalBasis: profile.data.advances.legalBasis,
        currency: profile.data.currency,
        frequency: AdvanceFrequency[schedule.frequency],
        upliftPercent: schedule.upliftPercent,
        annualAdvance: schedule.annualAdvance,
        instalments: schedule.instalments,
      });
    } catch (error) {
      logger.error("Tax advance schedule failed", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
