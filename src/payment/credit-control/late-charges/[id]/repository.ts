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
import type { EndpointLogger } from "next-vibe/logger/types";

import { invoiceLateChargeDrafts } from "../../db";
import { scopedTranslation } from "../../i18n";
import { CreditControlLateChargesRepository } from "../repository";
import type definition from "./definition";

export class LateChargeRecordRepository {
  static async get(
    userId: string,
    id: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<typeof definition.GET.types.ResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    const missing = fail({
      message: t("errors.notFound.description"),
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
    try {
      const [scope] = await db
        .select({ companyId: invoiceLateChargeDrafts.companyId })
        .from(invoiceLateChargeDrafts)
        .where(eq(invoiceLateChargeDrafts.id, id))
        .limit(1);
      if (!scope) {
        return missing;
      }
      const result = await CreditControlLateChargesRepository.readDrafts(
        userId,
        { companyId: scope.companyId },
        logger,
        locale,
        id,
      );
      if (!result.success) {
        return result.errorType.errorKey ===
          ErrorResponseTypes.FORBIDDEN.errorKey
          ? missing
          : result;
      }
      const [draft] = result.data.drafts;
      return draft
        ? success({
            companyId: scope.companyId,
            canManage: result.data.canManage,
            draft,
            disclaimer: result.data.disclaimer,
          })
        : missing;
    } catch (error) {
      logger.error("Failed to load late-charge draft", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
