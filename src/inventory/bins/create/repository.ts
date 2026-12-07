import "server-only";

import { and, eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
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

import { warehouses } from "../../db";
import { warehouseBins } from "../db";
import { scopedTranslation } from "../i18n";
import type {
  InventoryBinCreateRequest,
  InventoryBinCreateResponse,
} from "./definition";

export class InventoryBinCreateRepository {
  static async createBin(
    data: InventoryBinCreateRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<InventoryBinCreateResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const [warehouse] = await db
        .select({
          id: warehouses.id,
          companyId: warehouses.companyId,
          name: warehouses.name,
          isActive: warehouses.isActive,
        })
        .from(warehouses)
        .where(eq(warehouses.id, data.warehouseId));

      if (!warehouse || !warehouse.isActive) {
        return fail({
          message: t("errors.notFound.description"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }

      const auth = await CompanyAuthRepository.requireMember(
        userId,
        warehouse.companyId,
        CompanyMemberRole.ACCOUNTANT,
        logger,
        locale,
      );
      if (!auth.success) {
        return auth;
      }

      const normalizedCode = data.code.trim();
      const [existing] = await db
        .select({ id: warehouseBins.id })
        .from(warehouseBins)
        .where(
          and(
            eq(warehouseBins.warehouseId, warehouse.id),
            eq(warehouseBins.code, normalizedCode),
          ),
        );

      if (existing) {
        return fail({
          message: t("errors.conflict.description"),
          errorType: ErrorResponseTypes.CONFLICT,
        });
      }

      const zone =
        data.zone && data.zone.trim().length > 0 ? data.zone.trim() : null;
      const aisle =
        data.aisle && data.aisle.trim().length > 0 ? data.aisle.trim() : null;
      const shelf =
        data.shelf && data.shelf.trim().length > 0 ? data.shelf.trim() : null;

      const [created] = await db
        .insert(warehouseBins)
        .values({
          companyId: warehouse.companyId,
          warehouseId: warehouse.id,
          code: normalizedCode,
          zone,
          aisle,
          shelf,
          isActive: data.isActive ?? true,
        })
        .returning();

      if (!created) {
        return fail({
          message: t("errors.server.description"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
      }

      return success({
        id: created.id,
        companyId: created.companyId,
        warehouseIdOut: created.warehouseId,
        warehouseName: warehouse.name,
        codeOut: created.code,
        zoneOut: created.zone,
        aisleOut: created.aisle,
        shelfOut: created.shelf,
        isActiveOut: created.isActive,
        createdAt: created.createdAt.toISOString(),
      });
    } catch (error) {
      logger.error("Error creating warehouse bin", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
