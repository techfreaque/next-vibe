import "server-only";

import { and, asc, eq } from "drizzle-orm";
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

import {
  activeCompanyOperationsMembership,
  companies,
  companyMembers,
} from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";

import { canWriteInventory } from "../../_shared/can-write";
import { warehouses } from "../../db";
import { warehouseBins } from "../db";
import { scopedTranslation } from "../i18n";
import type {
  InventoryBinsListRequest,
  InventoryBinsListResponse,
} from "./definition";

export class InventoryBinsListRepository {
  static async listBins(
    data: InventoryBinsListRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<InventoryBinsListResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      let scopedCompanyId = data.companyId ?? null;

      if (data.warehouseId) {
        const [warehouse] = await db
          .select({ companyId: warehouses.companyId })
          .from(warehouses)
          .where(eq(warehouses.id, data.warehouseId));

        if (
          !warehouse ||
          (scopedCompanyId && scopedCompanyId !== warehouse.companyId)
        ) {
          return fail({
            message: t("errors.notFound.description"),
            errorType: ErrorResponseTypes.NOT_FOUND,
          });
        }
        scopedCompanyId = warehouse.companyId;
      }

      let canWrite = false;
      if (scopedCompanyId) {
        const auth = await CompanyAuthRepository.requireMember(
          userId,
          scopedCompanyId,
          CompanyMemberRole.VIEWER,
          logger,
          locale,
        );
        if (!auth.success) {
          return auth;
        }
        canWrite = canWriteInventory(auth.data.role);
      }

      const rows = await db
        .select({
          id: warehouseBins.id,
          companyId: warehouseBins.companyId,
          warehouseId: warehouseBins.warehouseId,
          warehouseName: warehouses.name,
          warehouseCode: warehouses.code,
          code: warehouseBins.code,
          zone: warehouseBins.zone,
          aisle: warehouseBins.aisle,
          shelf: warehouseBins.shelf,
          isActive: warehouseBins.isActive,
          createdAt: warehouseBins.createdAt,
          updatedAt: warehouseBins.updatedAt,
          memberRole: companyMembers.role,
        })
        .from(warehouseBins)
        .innerJoin(warehouses, eq(warehouses.id, warehouseBins.warehouseId))
        .innerJoin(companies, eq(companies.id, warehouseBins.companyId))
        .innerJoin(
          companyMembers,
          and(
            eq(companyMembers.companyId, companies.id),
            eq(companyMembers.userId, userId),
            activeCompanyOperationsMembership(),
          ),
        )
        .where(
          and(
            eq(companies.isActive, true),
            scopedCompanyId
              ? eq(warehouseBins.companyId, scopedCompanyId)
              : undefined,
            data.warehouseId
              ? eq(warehouseBins.warehouseId, data.warehouseId)
              : undefined,
            data.isActive !== undefined
              ? eq(warehouseBins.isActive, data.isActive)
              : undefined,
          ),
        )
        .orderBy(
          asc(warehouses.code),
          asc(warehouseBins.zone),
          asc(warehouseBins.code),
          asc(warehouseBins.id),
        );

      if (!scopedCompanyId) {
        canWrite = rows.some((row) => canWriteInventory(row.memberRole));
      }

      const words = data.search?.toLocaleLowerCase();
      const found = words
        ? rows.filter((row) =>
            [row.code, row.zone, row.aisle, row.shelf, row.warehouseName]
              .join(" ")
              .toLocaleLowerCase()
              .includes(words),
          )
        : rows;

      return success({
        scopeCompanyId: scopedCompanyId,
        canWrite,
        total: found.length,
        bins: found.map((row) => ({
          id: row.id,
          companyId: row.companyId,
          warehouseId: row.warehouseId,
          warehouseName: row.warehouseName,
          warehouseCode: row.warehouseCode,
          code: row.code,
          zone: row.zone,
          aisle: row.aisle,
          shelf: row.shelf,
          isActive: row.isActive,
          createdAt: row.createdAt.toISOString(),
          updatedAt: row.updatedAt.toISOString(),
        })),
      });
    } catch (error) {
      logger.error("Error listing warehouse bins", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
