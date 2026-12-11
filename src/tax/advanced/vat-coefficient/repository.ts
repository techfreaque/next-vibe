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

import { computeCoefficient } from "../calculator";
import { loadAdvancedTaxProfile } from "../company";
import { scopedTranslation } from "../i18n";
import type {
  VatCoefficientRequest,
  VatCoefficientResponse,
} from "./definition";

export class VatCoefficientRepository {
  static async calculate(
    data: VatCoefficientRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<VatCoefficientResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const profile = await loadAdvancedTaxProfile(
        userId,
        data.companyId,
        logger,
        locale,
      );
      if (!profile.success) {
        return profile;
      }
      const result = computeCoefficient(profile.data.coefficient, data);
      if (result === null) {
        return fail({
          message: t("errors.noSupplies"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      return success({
        profileId: profile.data.id,
        legalBasis: profile.data.coefficient.legalBasis,
        currency: profile.data.currency,
        rawPercent: result.rawPercent,
        finalPercent: result.finalPercent,
        provisionalDeduction: result.provisionalDeduction,
        finalDeduction: result.finalDeduction,
        adjustment: result.adjustment,
      });
    } catch (error) {
      logger.error("VAT coefficient calculation failed", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
