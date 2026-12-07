/**
 * Vendor Price Archive Repository
 * Deactivates the price and drops its preferred flag. Idempotent.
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

import { purchasingVendorPrices } from "../../../db";
import { scopedTranslation } from "../../i18n";
import { authorizePrice } from "../../shared";
import { vendorPriceSummary } from "../../summary";
import type { VendorPriceArchiveResponseOutput } from "./definition";

export class VendorPriceArchiveRepository {
  static async archivePrice(
    priceId: string,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<VendorPriceArchiveResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const access = await authorizePrice(
        priceId,
        userId,
        CompanyMemberRole.MEMBER,
        logger,
        locale,
      );
      if (!access.success) {
        return access;
      }
      const [archived] = await db
        .update(purchasingVendorPrices)
        .set({ isActive: false, isPreferred: false, updatedAt: new Date() })
        .where(
          and(
            eq(purchasingVendorPrices.id, priceId),
            eq(purchasingVendorPrices.companyId, access.data.companyId),
          ),
        )
        .returning();
      if (!archived) {
        return fail({
          message: t("errors.notFound.description"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      return success({ vendorPrice: vendorPriceSummary(archived) });
    } catch (error) {
      logger.error("Failed to archive vendor price", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
