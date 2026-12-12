import "server-only";

import { and, eq } from "drizzle-orm";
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

import { fixedAssets } from "@/assets/db";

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
      let acquisitionYear = data.acquisitionYear;
      let asset: CapitalGoodsResponse["asset"];
      if (data.assetId) {
        const [registered] = await db
          .select({
            id: fixedAssets.id,
            companyId: fixedAssets.companyId,
            name: fixedAssets.name,
            inventoryNumber: fixedAssets.inventoryNumber,
            acquiredOn: fixedAssets.acquiredOn,
            commissionedOn: fixedAssets.commissionedOn,
          })
          .from(fixedAssets)
          .where(
            and(
              eq(fixedAssets.id, data.assetId),
              eq(fixedAssets.companyId, data.companyId),
            ),
          )
          .limit(1);
        if (!registered) {
          return fail({
            message: t("errors.assetNotFound"),
            errorType: ErrorResponseTypes.NOT_FOUND,
          });
        }
        const { commissionedOn } = registered;
        if (!commissionedOn) {
          return fail({
            message: t("errors.assetFirstUseRequired"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
        acquisitionYear = Number(commissionedOn.slice(0, 4));
        asset = { ...registered, commissionedOn };
      }
      if (acquisitionYear === undefined) {
        return fail({
          message: t("errors.firstUseYearRequired"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      const result = computeCapitalGoodAdjustment(profile.data.capitalGoods, {
        kind: data.kind === CapitalGoodKind.MOVABLE ? "MOVABLE" : "IMMOVABLE",
        acquisitionYear,
        initialInputVat: data.initialInputVat,
        initialDeductionPercent: data.initialDeductionPercent,
        adjustmentYear: data.adjustmentYear,
        currentDeductionPercent: data.currentDeductionPercent,
      });
      return success({
        ...(asset ? { asset } : {}),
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
