/**
 * Reorder Rule List Repository
 * Stock levels of the company that carry a minimum stock.
 */

import "server-only";

import { and, asc, eq, ilike, isNotNull, isNull, or } from "drizzle-orm";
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
import { catalogProducts } from "@/products/db";

import { stockLevels, warehouses } from "../../db";
import {
  canWriteReplenishment,
  resolveReplenishmentCompany,
} from "../../replenishment/access";
import { scopedTranslation } from "../../replenishment/i18n";
import type {
  ReorderRuleListRequestOutput,
  ReorderRuleListResponseOutput,
} from "./definition";

function escapeLike(value: string): string {
  return value.replaceAll(/[\\%_]/gu, (match) => `\\${match}`);
}

export class ReorderRuleListRepository {
  static async listRules(
    userId: string,
    data: ReorderRuleListRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<ReorderRuleListResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const access = await resolveReplenishmentCompany(
        userId,
        data.companyId,
        CompanyMemberRole.VIEWER,
        logger,
        locale,
      );
      if (!access.success) {
        return access;
      }
      if (!access.data) {
        return success({ selectedCompanyId: null, canWrite: false, rules: [] });
      }
      const { companyId, role } = access.data;
      const term = data.search ? `%${escapeLike(data.search)}%` : undefined;
      const rows = await db
        .select({
          id: stockLevels.id,
          warehouseId: warehouses.id,
          warehouseName: warehouses.name,
          productId: stockLevels.productId,
          productName: catalogProducts.name,
          sku: catalogProducts.sku,
          onHand: stockLevels.quantityOnHand,
          reserved: stockLevels.quantityReserved,
          reorderPoint: stockLevels.reorderPoint,
          reorderQuantity: stockLevels.reorderQuantity,
        })
        .from(stockLevels)
        .innerJoin(warehouses, eq(warehouses.id, stockLevels.warehouseId))
        .innerJoin(
          catalogProducts,
          and(
            eq(catalogProducts.id, stockLevels.productId),
            or(
              eq(catalogProducts.companyId, companyId),
              and(
                isNull(catalogProducts.companyId),
                eq(catalogProducts.ownerUserId, userId),
              ),
            ),
          ),
        )
        .where(
          and(
            eq(warehouses.companyId, companyId),
            isNotNull(stockLevels.reorderPoint),
            data.warehouseId ? eq(warehouses.id, data.warehouseId) : undefined,
            data.productId
              ? eq(stockLevels.productId, data.productId)
              : undefined,
            term
              ? or(
                  ilike(catalogProducts.name, term),
                  ilike(catalogProducts.sku, term),
                  ilike(warehouses.name, term),
                )
              : undefined,
          ),
        )
        .orderBy(asc(catalogProducts.name), asc(warehouses.name))
        .limit(2000);
      return success({
        selectedCompanyId: companyId,
        canWrite: canWriteReplenishment(role),
        rules: rows.map((row) => {
          const reorderPoint = row.reorderPoint ?? 0;
          return {
            ...row,
            reorderPoint,
            belowMinimum: row.onHand - row.reserved < reorderPoint,
          };
        }),
      });
    } catch (error) {
      logger.error("Failed to list reorder rules", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
