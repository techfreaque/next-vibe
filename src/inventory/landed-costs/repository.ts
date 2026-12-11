import "server-only";

import { and, desc, eq, gt, gte, inArray, or, sql } from "drizzle-orm";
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

import { companies } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { paymentBills } from "@/payment/db";
import { catalogProducts } from "@/products/db";

import { warehouses } from "../db";
import { inventoryCostLots } from "../lots/db";
import { inventoryLandedCostLines, inventoryLandedCosts } from "./db";
import type { LandedCostsRequest, LandedCostsResponse } from "./definition";
import { scopedTranslation } from "./i18n";

/** Lots received in the last 180 days, or still on hand, can take a cost. */
const OPEN_LOT_DAYS = 180;

export function canManageLandedCosts(role: string): boolean {
  return (
    role === CompanyMemberRole.OWNER ||
    role === CompanyMemberRole.ADMIN ||
    role === CompanyMemberRole.ACCOUNTANT
  );
}

export class LandedCostsRepository {
  static async list(
    data: LandedCostsRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<LandedCostsResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const member = await CompanyAuthRepository.requireMember(
        userId,
        data.companyId,
        CompanyMemberRole.VIEWER,
        logger,
        locale,
      );
      if (!member.success) {
        return member;
      }
      const [company] = await db
        .select({ currency: companies.currency })
        .from(companies)
        .where(eq(companies.id, data.companyId))
        .limit(1);
      const currency = (company?.currency ?? "EUR").toUpperCase();

      const costs = await db
        .select({
          id: inventoryLandedCosts.id,
          reference: inventoryLandedCosts.reference,
          billNumber: paymentBills.billNumber,
          supplierName: paymentBills.supplierName,
          method: inventoryLandedCosts.method,
          allocationDate: inventoryLandedCosts.allocationDate,
          currency: inventoryLandedCosts.currency,
          amount: inventoryLandedCosts.amount,
          inventoryAmount: inventoryLandedCosts.inventoryAmount,
          cogsAmount: inventoryLandedCosts.cogsAmount,
          journalEntryId: inventoryLandedCosts.journalEntryId,
          skipReason: inventoryLandedCosts.skipReason,
          lots: sql<number>`(select count(*) from ${inventoryLandedCostLines} where ${inventoryLandedCostLines.landedCostId} = ${inventoryLandedCosts.id})`.mapWith(
            Number,
          ),
        })
        .from(inventoryLandedCosts)
        .leftJoin(
          paymentBills,
          eq(paymentBills.id, inventoryLandedCosts.billId),
        )
        .where(eq(inventoryLandedCosts.companyId, data.companyId))
        .orderBy(
          desc(inventoryLandedCosts.allocationDate),
          desc(inventoryLandedCosts.createdAt),
        )
        .limit(200);

      const since = new Date();
      since.setUTCDate(since.getUTCDate() - OPEN_LOT_DAYS);
      const lots = await db
        .select({
          lotId: inventoryCostLots.id,
          lotNumber: inventoryCostLots.lotNumber,
          productName: catalogProducts.name,
          warehouseName: warehouses.name,
          receivedAt: inventoryCostLots.receivedAt,
          receivedQty: inventoryCostLots.initialQty,
          onHandQty: inventoryCostLots.remainingQty,
          unitCost: inventoryCostLots.functionalUnitCost,
          sourceReference: inventoryCostLots.sourceReference,
        })
        .from(inventoryCostLots)
        .innerJoin(
          catalogProducts,
          eq(catalogProducts.id, inventoryCostLots.productId),
        )
        .innerJoin(warehouses, eq(warehouses.id, inventoryCostLots.warehouseId))
        .where(
          and(
            eq(inventoryCostLots.companyId, data.companyId),
            or(
              gt(inventoryCostLots.remainingQty, 0),
              gte(inventoryCostLots.receivedAt, since),
            ),
          ),
        )
        .orderBy(desc(inventoryCostLots.receivedAt))
        .limit(100);
      const lotIds = lots.map((lot) => lot.lotId);
      const landed =
        lotIds.length > 0
          ? await db
              .select({
                lotId: inventoryLandedCostLines.lotId,
                total: sql<string>`sum(${inventoryLandedCostLines.amount})`,
              })
              .from(inventoryLandedCostLines)
              .where(inArray(inventoryLandedCostLines.lotId, lotIds))
              .groupBy(inventoryLandedCostLines.lotId)
          : [];
      const landedByLot = new Map(landed.map((row) => [row.lotId, row.total]));

      return success({
        currency,
        canManage: canManageLandedCosts(member.data.role),
        rows: costs.map((row) => ({
          ...row,
          billNumber: row.billNumber ?? null,
          supplierName: row.supplierName ?? null,
        })),
        lots: lots.map((lot) => ({
          ...lot,
          receivedAt: lot.receivedAt.toISOString().slice(0, 10),
          landedSoFar: Number(landedByLot.get(lot.lotId) ?? "0").toFixed(2),
        })),
      });
    } catch (error) {
      logger.error("Failed to list landed costs", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
