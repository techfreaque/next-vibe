/**
 * Vendor Price Create Repository
 * Stores a vendor price; a preferred one unsets the product's previous
 * preferred vendor in the same transaction.
 */

import "server-only";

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

import { purchasingVendorPrices } from "../../db";
import { scopedTranslation } from "../i18n";
import {
  clearOtherPreferred,
  companyVendor,
  isCompanyProduct,
  resolveCompany,
  validWindow,
} from "../shared";
import { vendorPriceSummary } from "../summary";
import type {
  VendorPriceCreateRequestOutput,
  VendorPriceCreateResponseOutput,
} from "./definition";

export class VendorPriceCreateRepository {
  static async createPrice(
    userId: string,
    data: VendorPriceCreateRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<VendorPriceCreateResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const access = await resolveCompany(
        userId,
        data.companyId,
        CompanyMemberRole.MEMBER,
        logger,
        locale,
      );
      if (!access.success) {
        return access;
      }
      if (!access.data) {
        return fail({
          message: t("errors.noCompany"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const { companyId } = access.data;
      if (!validWindow(data.validFrom, data.validTo)) {
        return fail({
          message: t("errors.invalidValidity"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      return await db.transaction(async (tx) => {
        const vendor = await companyVendor(tx, companyId, data.vendorId);
        if (!vendor) {
          return fail({
            message: t("errors.vendorNotFound"),
            errorType: ErrorResponseTypes.NOT_FOUND,
          });
        }
        if (!(await isCompanyProduct(tx, companyId, data.productId, userId))) {
          return fail({
            message: t("errors.productNotFound"),
            errorType: ErrorResponseTypes.NOT_FOUND,
          });
        }
        const [created] = await tx
          .insert(purchasingVendorPrices)
          .values({
            companyId,
            vendorId: data.vendorId,
            productId: data.productId,
            vendorProductCode: data.vendorProductCode || null,
            vendorProductName: data.vendorProductName || null,
            currency: data.currency ?? vendor.defaultCurrency,
            price: data.price,
            minQuantity: data.minQuantity ?? 1,
            leadTimeDays: data.leadTimeDays ?? 0,
            isPreferred: data.isPreferred ?? false,
            validFrom: data.validFrom ?? null,
            validTo: data.validTo ?? null,
          })
          .returning();
        if (!created) {
          return fail({
            message: t("errors.server.description"),
            errorType: ErrorResponseTypes.INTERNAL_ERROR,
          });
        }
        if (created.isPreferred) {
          await clearOtherPreferred(
            tx,
            companyId,
            created.productId,
            created.id,
          );
        }
        logger.info("Vendor price created", {
          priceId: created.id,
          vendorId: created.vendorId,
          productId: created.productId,
        });
        return success({ vendorPrice: vendorPriceSummary(created) });
      });
    } catch (error) {
      logger.error("Failed to create vendor price", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
