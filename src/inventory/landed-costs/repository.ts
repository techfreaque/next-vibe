import "server-only";

import {
  and,
  asc,
  count,
  desc,
  eq,
  gt,
  gte,
  inArray,
  or,
  sql,
} from "drizzle-orm";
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

import { accountNodes, journalEntries } from "@/chart-of-accounts/db";
import { companies } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { paymentBills } from "@/payment/db";
import { catalogProducts } from "@/products/db";

import { warehouses } from "../db";
import { inventoryCostLots } from "../lots/db";
import type { LandedCostRecordResponse } from "./[landedCostId]/definition";
import { inventoryLandedCostLines, inventoryLandedCosts } from "./db";
import type { LandedCostsRequest, LandedCostsResponse } from "./definition";
import { scopedTranslation } from "./i18n";

/** Lots received in the last 180 days, or still on hand, can take a cost. */
const OPEN_LOT_DAYS = 180;

function canManageLandedCosts(role: string): boolean {
  return (
    role === CompanyMemberRole.OWNER ||
    role === CompanyMemberRole.ADMIN ||
    role === CompanyMemberRole.ACCOUNTANT
  );
}

const costFields = {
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
};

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

      const match = and(
        eq(inventoryLandedCosts.companyId, data.companyId),
        data.search
          ? sql`position(lower(${data.search}) in lower(concat_ws(' ', ${inventoryLandedCosts.reference}, ${paymentBills.billNumber}, ${paymentBills.supplierName}))) > 0`
          : undefined,
      );
      const pageSize = data.pageSize ?? 200;
      const [pageTotal] = await db
        .select({ total: count() })
        .from(inventoryLandedCosts)
        .leftJoin(
          paymentBills,
          eq(paymentBills.id, inventoryLandedCosts.billId),
        )
        .where(match);
      const total = pageTotal?.total ?? 0;
      const page = Math.min(
        data.page ?? 1,
        Math.max(1, Math.ceil(total / pageSize)),
      );
      const costs = await db
        .select(costFields)
        .from(inventoryLandedCosts)
        .leftJoin(
          paymentBills,
          eq(paymentBills.id, inventoryLandedCosts.billId),
        )
        .where(match)
        .orderBy(
          desc(inventoryLandedCosts.allocationDate),
          desc(inventoryLandedCosts.createdAt),
          desc(inventoryLandedCosts.id),
        )
        .limit(pageSize)
        .offset((page - 1) * pageSize);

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
        total,
        appliedPage: page,
        appliedPageSize: pageSize,
        rows: costs,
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

  static async get(
    landedCostId: string,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<LandedCostRecordResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const [record] = await db
        .select({
          cost: costFields,
          companyId: inventoryLandedCosts.companyId,
          note: inventoryLandedCosts.note,
          accountCode: accountNodes.code,
          accountName: accountNodes.name,
          journalNumber: journalEntries.entryNumber,
        })
        .from(inventoryLandedCosts)
        .leftJoin(
          paymentBills,
          eq(paymentBills.id, inventoryLandedCosts.billId),
        )
        .leftJoin(
          accountNodes,
          eq(accountNodes.id, inventoryLandedCosts.counterAccountId),
        )
        .leftJoin(
          journalEntries,
          eq(journalEntries.id, inventoryLandedCosts.journalEntryId),
        )
        .where(eq(inventoryLandedCosts.id, landedCostId));
      if (!record) {
        return fail({
          message: t("errors.notFound.description"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const member = await CompanyAuthRepository.requireMember(
        userId,
        record.companyId,
        CompanyMemberRole.VIEWER,
        logger,
        locale,
      );
      if (!member.success) {
        return member;
      }
      const lines = await db
        .select({
          lotId: inventoryLandedCostLines.lotId,
          lotNumber: inventoryCostLots.lotNumber,
          productName: catalogProducts.name,
          receivedQty: inventoryLandedCostLines.receivedQty,
          onHandQty: inventoryLandedCostLines.onHandQty,
          basis: inventoryLandedCostLines.basis,
          amount: inventoryLandedCostLines.amount,
          inventoryAmount: inventoryLandedCostLines.inventoryAmount,
          cogsAmount: inventoryLandedCostLines.cogsAmount,
          unitCostBefore: inventoryLandedCostLines.unitCostBefore,
          unitCostAfter: inventoryLandedCostLines.unitCostAfter,
        })
        .from(inventoryLandedCostLines)
        .innerJoin(
          inventoryCostLots,
          eq(inventoryCostLots.id, inventoryLandedCostLines.lotId),
        )
        .innerJoin(
          catalogProducts,
          eq(catalogProducts.id, inventoryLandedCostLines.productId),
        )
        .where(eq(inventoryLandedCostLines.landedCostId, landedCostId))
        .orderBy(asc(inventoryCostLots.receivedAt), asc(inventoryCostLots.id));
      const { cost, note, journalNumber, accountCode, accountName } = record;
      return success({
        ...cost,
        note,
        journalNumber,
        counterAccountName: [accountCode, accountName]
          .filter(Boolean)
          .join(" "),
        lines: lines.map((line) => ({
          ...line,
          receivedQty: Number(line.receivedQty),
          onHandQty: Number(line.onHandQty),
          basis: Number(line.basis),
        })),
      });
    } catch (error) {
      logger.error("Failed to load landed cost", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
