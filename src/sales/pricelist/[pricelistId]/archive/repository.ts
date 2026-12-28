/**
 * Pricelist Archive Repository
 * Archiving also drops the default flag, so the currency has no stale default.
 */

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

import { CompanyMemberRole } from "@/companies/enum";

import { salesPricelists } from "../../../db";
import { scopedTranslation } from "../../i18n";
import { authorizePricelist, pricelistSummary } from "../../shared/access";
import type { PricelistArchiveResponseOutput } from "./definition";

export class PricelistArchiveRepository {
  static async archivePricelist(
    userId: string,
    pricelistId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<PricelistArchiveResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const access = await authorizePricelist(
        pricelistId,
        userId,
        CompanyMemberRole.MEMBER,
        logger,
        locale,
      );
      if (!access.success) {
        return access;
      }
      const [row] = await db
        .update(salesPricelists)
        .set({ isActive: false, isDefault: false, updatedAt: new Date() })
        .where(eq(salesPricelists.id, access.data.pricelist.id))
        .returning();
      if (!row) {
        return fail({
          message: t("errors.pricelistNotFound"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      logger.info("Pricelist archived", { pricelistId: row.id });
      return success({ pricelist: pricelistSummary(row) });
    } catch (error) {
      logger.error("Failed to archive pricelist", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
