import "server-only";

import { and, asc, eq, lte, sql } from "drizzle-orm";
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

import { companies, companyMembers } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { catalogProducts } from "@/products/db";

import { warehouseBins } from "../../bins/db";
import { warehouses } from "../../db";
import { inventoryCostLots } from "../db";
import { classifyExpiryStatus, parseIsoDateUtc, toIsoDateUtc } from "../fifo";
import { scopedTranslation } from "../i18n";
import type {
  InventoryLotsListRequest,
  InventoryLotsListResponse,
} from "./definition";

const DEFAULT_EXPIRY_WARNING_DAYS = 30;

function canWriteInventoryRole(role: string): boolean {
  return (
    role === CompanyMemberRole.OWNER ||
    role === CompanyMemberRole.ADMIN ||
    role === CompanyMemberRole.ACCOUNTANT
  );
}

export class InventoryLotsListRepository {
  static async listLots(
    data: InventoryLotsListRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<InventoryLotsListResponse>> {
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

      if (data.binId) {
        const [bin] = await db
          .select({
            companyId: warehouseBins.companyId,
            warehouseId: warehouseBins.warehouseId,
          })
          .from(warehouseBins)
          .where(eq(warehouseBins.id, data.binId));

        if (
          !bin ||
          (scopedCompanyId && scopedCompanyId !== bin.companyId) ||
          (data.warehouseId && data.warehouseId !== bin.warehouseId)
        ) {
          return fail({
            message: t("errors.notFound.description"),
            errorType: ErrorResponseTypes.NOT_FOUND,
          });
        }
        scopedCompanyId = bin.companyId;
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
        canWrite = canWriteInventoryRole(auth.data.role);
      }

      const asOfDateIso = data.asOfDate ?? toIsoDateUtc(new Date());
      const asOfUtc = parseIsoDateUtc(asOfDateIso);
      if (!asOfUtc) {
        return fail({
          message: t("errors.invalidDate"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      const warningWindow =
        data.expiringWithinDays ?? DEFAULT_EXPIRY_WARNING_DAYS;

      let expiryCutoffIso: string | undefined;
      if (data.expiringWithinDays !== undefined) {
        const cutoffDate = new Date(
          asOfUtc.getTime() + data.expiringWithinDays * 86_400_000,
        );
        expiryCutoffIso = toIsoDateUtc(cutoffDate);
      }

      const rows = await db
        .select({
          id: inventoryCostLots.id,
          companyId: inventoryCostLots.companyId,
          warehouseId: inventoryCostLots.warehouseId,
          warehouseName: warehouses.name,
          productId: inventoryCostLots.productId,
          productName: catalogProducts.name,
          productSku: catalogProducts.sku,
          binId: inventoryCostLots.binId,
          binCode: warehouseBins.code,
          trackingType: inventoryCostLots.trackingType,
          lotNumber: inventoryCostLots.lotNumber,
          serialNumber: inventoryCostLots.serialNumber,
          receivedAt: inventoryCostLots.receivedAt,
          expiresAt: inventoryCostLots.expiresAt,
          initialQty: inventoryCostLots.initialQty,
          remainingQty: inventoryCostLots.remainingQty,
          unitCostCents: inventoryCostLots.unitCostCents,
          currency: inventoryCostLots.currency,
          sourceReference: inventoryCostLots.sourceReference,
          status: inventoryCostLots.status,
          createdAt: inventoryCostLots.createdAt,
          memberRole: companyMembers.role,
        })
        .from(inventoryCostLots)
        .innerJoin(warehouses, eq(warehouses.id, inventoryCostLots.warehouseId))
        .innerJoin(
          catalogProducts,
          eq(catalogProducts.id, inventoryCostLots.productId),
        )
        .innerJoin(companies, eq(companies.id, inventoryCostLots.companyId))
        .innerJoin(
          companyMembers,
          and(
            eq(companyMembers.companyId, companies.id),
            eq(companyMembers.userId, userId),
            eq(companyMembers.isActive, true),
          ),
        )
        .leftJoin(warehouseBins, eq(warehouseBins.id, inventoryCostLots.binId))
        .where(
          and(
            eq(companies.isActive, true),
            scopedCompanyId
              ? eq(inventoryCostLots.companyId, scopedCompanyId)
              : undefined,
            data.warehouseId
              ? eq(inventoryCostLots.warehouseId, data.warehouseId)
              : undefined,
            data.productId
              ? eq(inventoryCostLots.productId, data.productId)
              : undefined,
            data.binId ? eq(inventoryCostLots.binId, data.binId) : undefined,
            data.status ? eq(inventoryCostLots.status, data.status) : undefined,
            data.trackingType
              ? eq(inventoryCostLots.trackingType, data.trackingType)
              : undefined,
            expiryCutoffIso
              ? and(
                  sql`${inventoryCostLots.expiresAt} IS NOT NULL`,
                  lte(inventoryCostLots.expiresAt, expiryCutoffIso),
                )
              : undefined,
          ),
        )
        .orderBy(
          asc(inventoryCostLots.receivedAt),
          asc(inventoryCostLots.createdAt),
          asc(inventoryCostLots.id),
        );

      if (!scopedCompanyId) {
        canWrite = rows.some((row) => canWriteInventoryRole(row.memberRole));
      }

      return success({
        scopeCompanyId: scopedCompanyId,
        canWrite,
        asOfDateOut: asOfDateIso,
        total: rows.length,
        lots: rows.map((row) => {
          const { expiryStatus, daysUntilExpiry } = classifyExpiryStatus(
            row.expiresAt,
            asOfDateIso,
            warningWindow,
            row.status,
          );
          return {
            id: row.id,
            companyId: row.companyId,
            warehouseId: row.warehouseId,
            warehouseName: row.warehouseName,
            productId: row.productId,
            productName: row.productName,
            productSku: row.productSku,
            binId: row.binId,
            binCode: row.binCode,
            trackingType: row.trackingType,
            lotNumber: row.lotNumber,
            serialNumber: row.serialNumber,
            receivedAt: row.receivedAt.toISOString(),
            expiresAt: row.expiresAt,
            initialQty: row.initialQty,
            remainingQty: row.remainingQty,
            unitCostCents: row.unitCostCents,
            totalValueCents: Math.round(row.remainingQty * row.unitCostCents),
            currency: row.currency,
            sourceReference: row.sourceReference,
            status: row.status,
            expiryStatus,
            daysUntilExpiry,
            createdAt: row.createdAt.toISOString(),
          };
        }),
      });
    } catch (error) {
      logger.error("Error listing inventory lots", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
