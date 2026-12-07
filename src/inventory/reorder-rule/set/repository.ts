/**
 * Reorder Rule Set Repository
 * Writes reorder_point / reorder_quantity on the warehouse's stock level row.
 * Locks the warehouse like stock movements do, so the first rule for a
 * product creates exactly one stock level row (quantity 0).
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
import { isCompanyProduct } from "@/purchasing/vendor-price/shared";

import { stockLevels, warehouses } from "../../db";
import { resolveReplenishmentCompany } from "../../replenishment/access";
import { scopedTranslation } from "../../replenishment/i18n";
import type {
  ReorderRuleSetRequestOutput,
  ReorderRuleSetResponseOutput,
} from "./definition";

export class ReorderRuleSetRepository {
  static async setRule(
    userId: string,
    data: ReorderRuleSetRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<ReorderRuleSetResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const [owner] = await db
        .select({ companyId: warehouses.companyId })
        .from(warehouses)
        .where(eq(warehouses.id, data.warehouseId));
      if (!owner) {
        return fail({
          message: t("errors.warehouseNotFound"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const access = await resolveReplenishmentCompany(
        userId,
        owner.companyId,
        CompanyMemberRole.MEMBER,
        logger,
        locale,
      );
      if (!access.success) {
        return access;
      }
      const reorderPoint = data.reorderPoint ?? null;
      const reorderQuantity =
        reorderPoint === null ? null : (data.reorderQuantity ?? null);
      if (reorderPoint === null && (data.reorderQuantity ?? null) !== null) {
        return fail({
          message: t("errors.invalidRule"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      const companyId = owner.companyId;
      return await db.transaction(async (tx) => {
        const [warehouse] = await tx
          .select({ id: warehouses.id })
          .from(warehouses)
          .where(
            and(
              eq(warehouses.id, data.warehouseId),
              eq(warehouses.companyId, companyId),
              eq(warehouses.isActive, true),
            ),
          )
          .for("update");
        if (!warehouse) {
          return fail({
            message: t("errors.warehouseNotFound"),
            errorType: ErrorResponseTypes.NOT_FOUND,
          });
        }
        if (!(await isCompanyProduct(tx, companyId, data.productId, userId))) {
          return fail({
            message: t("errors.productNotFound"),
            errorType: ErrorResponseTypes.NOT_FOUND,
          });
        }
        const [saved] = await tx
          .insert(stockLevels)
          .values({
            warehouseId: data.warehouseId,
            productId: data.productId,
            quantityOnHand: 0,
            reorderPoint,
            reorderQuantity,
          })
          .onConflictDoUpdate({
            target: [stockLevels.warehouseId, stockLevels.productId],
            set: { reorderPoint, reorderQuantity, updatedAt: new Date() },
          })
          .returning({
            id: stockLevels.id,
            warehouseId: stockLevels.warehouseId,
            productId: stockLevels.productId,
            onHand: stockLevels.quantityOnHand,
            reorderPoint: stockLevels.reorderPoint,
            reorderQuantity: stockLevels.reorderQuantity,
          });
        if (!saved) {
          return fail({
            message: t("errors.server.description"),
            errorType: ErrorResponseTypes.INTERNAL_ERROR,
          });
        }
        logger.info("Reorder rule set", {
          warehouseId: saved.warehouseId,
          productId: saved.productId,
          reorderPoint,
          reorderQuantity,
        });
        return success({ rule: saved });
      });
    } catch (error) {
      logger.error("Failed to set reorder rule", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
