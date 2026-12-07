/**
 * Vendor Price Update Repository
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
import { authorizePrice, clearOtherPreferred, validWindow } from "../../shared";
import { vendorPriceSummary } from "../../summary";
import type {
  VendorPriceUpdateRequestOutput,
  VendorPriceUpdateResponseOutput,
} from "./definition";

export class VendorPriceUpdateRepository {
  static async updatePrice(
    priceId: string,
    userId: string,
    data: Omit<VendorPriceUpdateRequestOutput, "priceId">,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<VendorPriceUpdateResponseOutput>> {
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
      const { companyId } = access.data;
      return await db.transaction(async (tx) => {
        const [current] = await tx
          .select()
          .from(purchasingVendorPrices)
          .where(
            and(
              eq(purchasingVendorPrices.id, priceId),
              eq(purchasingVendorPrices.companyId, companyId),
            ),
          )
          .for("update");
        if (!current) {
          return fail({
            message: t("errors.notFound.description"),
            errorType: ErrorResponseTypes.NOT_FOUND,
          });
        }
        const validFrom =
          data.validFrom === undefined ? current.validFrom : data.validFrom;
        const validTo =
          data.validTo === undefined ? current.validTo : data.validTo;
        if (!validWindow(validFrom, validTo)) {
          return fail({
            message: t("errors.invalidValidity"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
        if (data.isPreferred === true && !current.isActive) {
          return fail({
            message: t("errors.conflict.description"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }
        const [updated] = await tx
          .update(purchasingVendorPrices)
          .set({
            vendorProductCode:
              data.vendorProductCode === undefined
                ? current.vendorProductCode
                : data.vendorProductCode || null,
            vendorProductName:
              data.vendorProductName === undefined
                ? current.vendorProductName
                : data.vendorProductName || null,
            currency: data.currency ?? current.currency,
            price: data.price ?? current.price,
            minQuantity: data.minQuantity ?? current.minQuantity,
            leadTimeDays: data.leadTimeDays ?? current.leadTimeDays,
            isPreferred: data.isPreferred ?? current.isPreferred,
            validFrom,
            validTo,
            updatedAt: new Date(),
          })
          .where(eq(purchasingVendorPrices.id, priceId))
          .returning();
        if (!updated) {
          return fail({
            message: t("errors.server.description"),
            errorType: ErrorResponseTypes.INTERNAL_ERROR,
          });
        }
        if (updated.isPreferred) {
          await clearOtherPreferred(
            tx,
            companyId,
            updated.productId,
            updated.id,
          );
        }
        return success({ vendorPrice: vendorPriceSummary(updated) });
      });
    } catch (error) {
      logger.error("Failed to update vendor price", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
