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

import { computeCapitalGoodAdjustment } from "../calculator";
import { loadAdvancedTaxProfile } from "../company";
import { CapitalGoodKind } from "../enum";
import { scopedTranslation } from "../i18n";
import type { CapitalGoodsRequest, CapitalGoodsResponse } from "./definition";

export class CapitalGoodsRepository {
  static async calculate(
    data: CapitalGoodsRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<CapitalGoodsResponse>> {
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
      const result = computeCapitalGoodAdjustment(profile.data.capitalGoods, {
        kind: data.kind === CapitalGoodKind.MOVABLE ? "MOVABLE" : "IMMOVABLE",
        acquisitionYear: data.acquisitionYear,
        initialInputVat: data.initialInputVat,
        initialDeductionPercent: data.initialDeductionPercent,
        adjustmentYear: data.adjustmentYear,
        currentDeductionPercent: data.currentDeductionPercent,
      });
      return success({
        profileId: profile.data.id,
        legalBasis: profile.data.capitalGoods.legalBasis,
        currency: profile.data.currency,
        year: data.adjustmentYear,
        ...result,
      });
    } catch (error) {
      logger.error("Capital goods VAT adjustment failed", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
