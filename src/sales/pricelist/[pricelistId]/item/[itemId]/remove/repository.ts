/**
 * Pricelist Item Remove Repository
 */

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

import { CompanyMemberRole } from "@/companies/enum";

import { salesPricelistItems } from "../../../../../db";
import { scopedTranslation } from "../../../../i18n";
import { authorizePricelist } from "../../../../shared/access";
import type { PricelistItemRemoveResponseOutput } from "./definition";

export class PricelistItemRemoveRepository {
  static async removeItem(
    userId: string,
    pricelistId: string,
    itemId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<PricelistItemRemoveResponseOutput>> {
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
      if (!access.data.pricelist.isActive) {
        return fail({
          message: t("errors.archived"),
          errorType: ErrorResponseTypes.CONFLICT,
        });
      }
      const [removed] = await db
        .delete(salesPricelistItems)
        .where(
          and(
            eq(salesPricelistItems.id, itemId),
            eq(salesPricelistItems.pricelistId, access.data.pricelist.id),
          ),
        )
        .returning({ id: salesPricelistItems.id });
      if (!removed) {
        return fail({
          message: t("errors.itemNotFound"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      logger.info("Pricelist item removed", { pricelistId, itemId });
      return success({ removedItemId: removed.id });
    } catch (error) {
      logger.error("Failed to remove pricelist item", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
