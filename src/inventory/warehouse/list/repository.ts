/**
 * Inventory Warehouse List Repository
 */

import "server-only";

import { and, asc, eq, ilike, inArray, ne, or } from "drizzle-orm";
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

import {
  activeCompanyOperationsMembership,
  companyMembers,
} from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { documentSearchPattern } from "@/finance/document-list";

import { warehouses } from "../../db";
import { scopedTranslation } from "../../i18n";
import { WAREHOUSE_LIST_MAX } from "./constants";
import type { InventoryWarehouseListGetRequestOutput } from "./definition";

export class InventoryWarehouseListRepository {
  static async listWarehouses(
    data: InventoryWarehouseListGetRequestOutput,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<
    ResponseType<{
      warehouses: {
        id: string;
        name: string;
        code: string;
        address: string | null;
        isActive: boolean;
        isDefault: boolean;
        createdAt: Date;
      }[];
    }>
  > {
    const { t } = scopedTranslation.scopedT(locale);

    try {
      let companyIds: string[];
      if (data.companyId) {
        const authResult = await CompanyAuthRepository.requireMember(
          userId,
          data.companyId,
          CompanyMemberRole.VIEWER,
          logger,
          locale,
        );
        if (!authResult.success) {
          return authResult;
        }
        companyIds = [data.companyId];
      } else {
        const members = await db
          .select({ companyId: companyMembers.companyId })
          .from(companyMembers)
          .where(
            and(
              eq(companyMembers.userId, userId),
              activeCompanyOperationsMembership(),
            ),
          );
        companyIds = members.map(({ companyId }) => companyId);
      }
      if (!companyIds.length) {
        return success({ warehouses: [] });
      }
      const search = data.search?.trim();
      const term = search ? documentSearchPattern(search) : undefined;
      const rows = await db
        .select({
          id: warehouses.id,
          name: warehouses.name,
          code: warehouses.code,
          address: warehouses.address,
          isActive: warehouses.isActive,
          isDefault: warehouses.isDefault,
          createdAt: warehouses.createdAt,
        })
        .from(warehouses)
        .where(
          and(
            inArray(warehouses.companyId, companyIds),
            data.activeOnly ? eq(warehouses.isActive, true) : undefined,
            data.excludeWarehouseId
              ? ne(warehouses.id, data.excludeWarehouseId)
              : undefined,
            term
              ? or(
                  ilike(warehouses.name, term),
                  ilike(warehouses.code, term),
                  ilike(warehouses.address, term),
                )
              : undefined,
          ),
        )
        .orderBy(asc(warehouses.name), asc(warehouses.code), asc(warehouses.id))
        .limit(WAREHOUSE_LIST_MAX);

      return success({ warehouses: rows });
    } catch (error) {
      logger.error("Error listing warehouses", parseError(error));
      return fail({
        message: t("warehouseList.get.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
