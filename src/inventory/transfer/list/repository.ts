/**
 * Inventory Transfer List Repository
 */

import "server-only";

import { and, count, desc, eq, ilike, inArray, or, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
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

import { warehouses, warehouseTransfers } from "../../db";
import { scopedTranslation } from "../../i18n";
import type {
  InventoryTransferListGetRequestOutput,
  InventoryTransferListGetResponseOutput,
} from "./definition";

export class InventoryTransferListRepository {
  static async listTransfers(
    data: InventoryTransferListGetRequestOutput,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<InventoryTransferListGetResponseOutput>> {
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
        // Transfers of every company the user belongs to
        const memberRows = await db
          .select({ companyId: companyMembers.companyId })
          .from(companyMembers)
          .where(
            and(
              eq(companyMembers.userId, userId),
              activeCompanyOperationsMembership(),
            ),
          );
        companyIds = memberRows.map((r) => r.companyId);
      }
      if (companyIds.length === 0) {
        return success({
          selectedCompanyId: null,
          statusCounts: {},
          transfers: [],
        });
      }

      const source = alias(warehouses, "source_warehouse");
      const destination = alias(warehouses, "destination_warehouse");
      const sourceLink = eq(source.id, warehouseTransfers.fromWarehouseId);
      const destinationLink = eq(
        destination.id,
        warehouseTransfers.toWarehouseId,
      );
      const search = data.search?.trim();
      const term = search ? documentSearchPattern(search) : undefined;
      const scope = and(
        inArray(warehouseTransfers.companyId, companyIds),
        data.eligibleStatuses
          ? inArray(warehouseTransfers.status, data.eligibleStatuses)
          : undefined,
        term
          ? or(
              ilike(
                sql`concat_ws(' ', coalesce(${warehouseTransfers.reference}, ''), ${source.name}, ${destination.name})`,
                term,
              ),
              ilike(source.code, term),
              ilike(destination.code, term),
            )
          : undefined,
      );
      const rows = await db
        .select({
          id: warehouseTransfers.id,
          fromWarehouseId: warehouseTransfers.fromWarehouseId,
          fromWarehouseName: source.name,
          toWarehouseId: warehouseTransfers.toWarehouseId,
          toWarehouseName: destination.name,
          status: warehouseTransfers.status,
          reference: warehouseTransfers.reference,
          createdAt: warehouseTransfers.createdAt,
          completedAt: warehouseTransfers.completedAt,
        })
        .from(warehouseTransfers)
        .innerJoin(source, sourceLink)
        .innerJoin(destination, destinationLink)
        .where(
          and(
            scope,
            data.status
              ? eq(warehouseTransfers.status, data.status)
              : undefined,
          ),
        )
        .orderBy(
          desc(warehouseTransfers.createdAt),
          desc(warehouseTransfers.id),
        );
      const statusCounts: Record<string, number> = {};
      if (data.status) {
        const groups = await db
          .select({ status: warehouseTransfers.status, count: count() })
          .from(warehouseTransfers)
          .innerJoin(source, sourceLink)
          .innerJoin(destination, destinationLink)
          .where(scope)
          .groupBy(warehouseTransfers.status);
        for (const group of groups) {
          statusCounts[group.status] = group.count;
        }
      } else {
        for (const row of rows) {
          statusCounts[row.status] = (statusCounts[row.status] ?? 0) + 1;
        }
      }

      return success({
        selectedCompanyId: data.companyId ?? null,
        statusCounts,
        transfers: rows,
      });
    } catch (error) {
      logger.error("Error listing transfers", parseError(error));
      return fail({
        message: t("transferList.get.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
