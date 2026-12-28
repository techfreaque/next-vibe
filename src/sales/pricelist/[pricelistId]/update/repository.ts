/**
 * Pricelist Update Repository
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

import { companies } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";

import { salesPricelists } from "../../../db";
import { scopedTranslation } from "../../i18n";
import {
  authorizePricelist,
  clearOtherDefaults,
  pricelistSummary,
} from "../../shared/access";
import type {
  PricelistUpdateRequestOutput,
  PricelistUpdateResponseOutput,
} from "./definition";

export class PricelistUpdateRepository {
  static async updatePricelist(
    userId: string,
    pricelistId: string,
    data: PricelistUpdateRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<PricelistUpdateResponseOutput>> {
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
      const { pricelist } = access.data;
      if (!pricelist.isActive) {
        return fail({
          message: t("errors.archived"),
          errorType: ErrorResponseTypes.CONFLICT,
        });
      }
      const row = await db.transaction(async (tx) => {
        await tx
          .select({ id: companies.id })
          .from(companies)
          .where(eq(companies.id, pricelist.companyId))
          .for("update");
        const [updated] = await tx
          .update(salesPricelists)
          .set({
            ...(data.name ? { name: data.name.trim() } : {}),
            ...(data.isDefault !== undefined
              ? { isDefault: data.isDefault }
              : {}),
            updatedAt: new Date(),
          })
          .where(eq(salesPricelists.id, pricelist.id))
          .returning();
        if (updated?.isDefault) {
          await clearOtherDefaults(
            tx,
            updated.companyId,
            updated.currency,
            updated.id,
          );
        }
        return updated ?? null;
      });
      if (!row) {
        return fail({
          message: t("errors.pricelistNotFound"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      logger.info("Pricelist updated", { pricelistId: row.id });
      return success({ pricelist: pricelistSummary(row) });
    } catch (error) {
      logger.error("Failed to update pricelist", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
