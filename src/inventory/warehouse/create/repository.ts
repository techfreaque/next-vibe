/**
 * Inventory Warehouse Create Repository
 */

import { and, eq, ne } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";

import { warehouses } from "../../db";
import type { NegativeStockPolicyDbValue } from "../../enum";
import { scopedTranslation } from "../../i18n";
import type { InventoryWarehouseCreateRequestOutput } from "./definition";

export class InventoryWarehouseCreateRepository {
  static async createWarehouse(
    data: InventoryWarehouseCreateRequestOutput,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<
    ResponseType<{
      result: {
        id: string;
        companyId: string;
        name: string;
        code: string;
        isActive: boolean;
        isDefault: boolean;
        negativeStockPolicy: NegativeStockPolicyDbValue;
      };
    }>
  > {
    const { t } = scopedTranslation.scopedT(locale);

    try {
      const authResult = await CompanyAuthRepository.requireMember(
        userId,
        data.companyId,
        CompanyMemberRole.ADMIN,
        logger,
        locale,
      );
      if (!authResult.success) {
        return authResult;
      }

      const code =
        data.code || crypto.randomUUID().replaceAll("-", "").slice(0, 20);
      const created = await db.transaction(async (tx) => {
        const [warehouse] = await tx
          .insert(warehouses)
          .values({
            companyId: data.companyId,
            name: data.name,
            code,
            address: data.address ?? null,
            isActive: data.isActive ?? true,
            isDefault: data.isDefault ?? false,
            negativeStockPolicy: data.negativeStockPolicy ?? "BLOCK",
          })
          .onConflictDoNothing({
            target: [warehouses.companyId, warehouses.code],
          })
          .returning();

        if (warehouse?.isDefault) {
          await tx
            .update(warehouses)
            .set({ isDefault: false, updatedAt: new Date() })
            .where(
              and(
                eq(warehouses.companyId, warehouse.companyId),
                ne(warehouses.id, warehouse.id),
                eq(warehouses.isDefault, true),
              ),
            );
        }
        return warehouse;
      });
      if (!created) {
        return fail({
          message: t("warehouseCreate.post.errors.conflict.description"),
          errorType: ErrorResponseTypes.CONFLICT,
        });
      }

      return success({
        result: {
          id: created.id,
          companyId: created.companyId,
          name: created.name,
          code: created.code,
          isActive: created.isActive,
          isDefault: created.isDefault,
          negativeStockPolicy: created.negativeStockPolicy,
        },
      });
    } catch (error) {
      logger.error("Error creating warehouse", parseError(error));
      return fail({
        message: t("warehouseCreate.post.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
