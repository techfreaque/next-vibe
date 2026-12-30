/**
 * Catalog Product Bulk Update Repository
 * Runs the normal product update once per selected product, so every
 * product gets its own ownership and company permission check.
 */

import "server-only";

import { and, eq, isNull, sql } from "drizzle-orm";
import { runBulkEdit } from "next-vibe/core/definition/custom-columns";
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
import { CompanyAuthRepository } from "@/companies/repository";
import { categoryInScope } from "@/products/category/shared/scope";

import { catalogProducts } from "../../db";
import { CatalogUpdateRepository } from "../[productId]/update/repository";
import type {
  ProductBulkUpdateRequestOutput,
  ProductBulkUpdateResponseOutput,
} from "./definition";
import { scopedTranslation } from "./i18n";

export class ProductBulkUpdateRepository {
  static async bulkUpdate(
    userId: string,
    data: ProductBulkUpdateRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<ProductBulkUpdateResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const { ids, priceGroup, ...change } = data;
      const fields = Object.fromEntries(
        Object.entries(change).filter(([, value]) => value !== undefined),
      );
      if (priceGroup && ids.length === 0 && Object.keys(fields).length === 0) {
        const { categoryId, companyId, rate } = priceGroup;
        if (rate === undefined || rate === 0) {
          return fail({
            message: t("group.percentError"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
        if (companyId) {
          const access = await CompanyAuthRepository.requireMember(
            userId,
            companyId,
            CompanyMemberRole.ADMIN,
            logger,
            locale,
          );
          if (!access.success) {
            return access;
          }
        }
        const invalidGroup = fail({
          message: t("group.categoryError"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
        if (
          !categoryId ||
          !(await categoryInScope(categoryId, companyId, userId))
        ) {
          return invalidGroup;
        }
        const scope = companyId
          ? eq(catalogProducts.companyId, companyId)
          : and(
              eq(catalogProducts.ownerUserId, userId),
              isNull(catalogProducts.companyId),
            );
        const price = catalogProducts.basePrice;
        const rows = await db
          .update(catalogProducts)
          .set({
            basePrice: sql`round(${price} * (1 + ${rate}::numeric), greatest(2, scale(trim_scale(${price}))))`,
            updatedAt: new Date(),
          })
          .where(and(scope, eq(catalogProducts.categoryId, categoryId)))
          .returning({ id: catalogProducts.id });

        if (rows.length === 0) {
          return invalidGroup;
        }
        return success({
          updated: rows.length,
          failed: 0,
          results: rows.map(({ id }) => ({ id, ok: true, message: null })),
        });
      }
      if (priceGroup || ids.length === 0 || Object.keys(fields).length === 0) {
        return fail({
          message: t("errors.noChange"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      const results = await runBulkEdit(ids, async (id) => {
        const updated = await CatalogUpdateRepository.updateProduct(
          id,
          userId,
          { fields: change },
          logger,
          locale,
        );
        return updated.success
          ? { success: true }
          : { success: false, message: updated.message };
      });
      const updated = results.filter((result) => result.ok).length;
      logger.info("Products bulk updated", {
        fields: Object.keys(fields).join(","),
        updated,
        failed: results.length - updated,
      });
      return success({ updated, failed: results.length - updated, results });
    } catch (error) {
      logger.error("Failed to bulk update products", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
