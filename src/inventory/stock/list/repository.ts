/**
 * Inventory Stock List Repository
 */

import { and, asc, eq, ilike, isNull, or, sql } from "drizzle-orm";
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
import { numberColumn, textColumn } from "next-vibe/dataflow/dashboard/figures";
import { SenseDashboardRepository } from "next-vibe/dataflow/dashboard/repository";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { collectionAmounts } from "next-vibe/unified-ui/templates/collection/model";

import {
  activeCompanyOperationsMembership,
  companies,
  companyMembers,
} from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { documentAmountMatch } from "@/finance/document-list";
import { catalogProducts } from "@/products/db";

import { stockLevels, warehouses } from "../../db";
import { StockStatus, type StockStatusValue } from "../../enum";
import { scopedTranslation } from "../../i18n";
import type {
  InventoryStockListGetRequestOutput,
  InventoryStockListGetResponseOutput,
} from "./definition";
import { stockListDashboard } from "./layout";
import { DEFAULT_LOW_STOCK_THRESHOLD } from "./threshold";

function escapeLike(value: string): string {
  return value.replaceAll(/[\\%_]/gu, (match) => `\\${match}`);
}

/** Out when nothing is available, low at or below the minimum, else in stock. */
function stockStatusOf(row: {
  quantityAvailable: number;
  isLowStock: boolean;
}): typeof StockStatusValue {
  if (row.quantityAvailable <= 0) {
    return StockStatus.OUT;
  }
  return row.isLowStock ? StockStatus.LOW : StockStatus.IN_STOCK;
}

export class InventoryStockListRepository {
  static async openDashboard(
    data: InventoryStockListGetRequestOutput,
    user: JwtPrivatePayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<InventoryStockListGetResponseOutput>> {
    const report = await this.listStock(data, user.id, logger, locale);
    if (!report.success) {
      return report;
    }
    const { t } = scopedTranslation.scopedT(locale);
    if (data.figures?.length) {
      const { valueTotals } = report.data;
      const currency = valueTotals[0]?.currency;
      return success({
        ...report.data,
        stockValueByCurrency: {
          kind: "records",
          columns: [
            textColumn("code", t("stockList.get.response.currency")),
            {
              ...numberColumn(
                "value",
                t("stockList.get.widget.stockValue"),
                currency
                  ? { kind: "money", currency, precision: 4, scale: "decimal" }
                  : undefined,
              ),
              currencyColumn: "currency",
            },
            textColumn("currency", t("stockList.get.response.currency")),
          ],
          rows: valueTotals.map((row) => ({
            key: row.currency,
            cells: {
              code: row.currency,
              currency: row.currency,
              value: row.amount,
            },
          })),
          filteredTotal: valueTotals.length,
          nextCursor: null,
        },
      });
    }
    const { status, search, productId, warehouseId } = data;
    const opened = await SenseDashboardRepository.open({
      shipped: stockListDashboard,
      title: t("stockList.get.title"),
      actor: { user, locale },
      companyId: report.data.selectedCompanyId,
      canShare: report.data.canWrite ?? false,
      period: data.period,
      editing: data.editing,
      sourceParams: {
        ...(status ? { status } : {}),
        ...(search ? { search } : {}),
        ...(productId ? { productId } : {}),
        ...(warehouseId ? { warehouseId } : {}),
      },
      logger,
    });
    return opened.success
      ? success({ ...report.data, ...opened.data })
      : opened;
  }

  static async listStock(
    data: InventoryStockListGetRequestOutput,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<InventoryStockListGetResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);

    try {
      let companyId = data.companyId;
      let canWrite = false;
      if (data.warehouseId) {
        const [warehouse] = await db
          .select({ companyId: warehouses.companyId })
          .from(warehouses)
          .where(eq(warehouses.id, data.warehouseId));
        if (!warehouse || (companyId && companyId !== warehouse.companyId)) {
          return fail({
            message: t("stockList.get.errors.notFound.title"),
            errorType: ErrorResponseTypes.NOT_FOUND,
          });
        }
        companyId = warehouse.companyId;
      }
      if (companyId) {
        const access = await CompanyAuthRepository.requireMember(
          userId,
          companyId,
          CompanyMemberRole.VIEWER,
          logger,
          locale,
        );
        if (!access.success) {
          return access;
        }
        canWrite =
          access.data.role === CompanyMemberRole.ADMIN ||
          access.data.role === CompanyMemberRole.OWNER;
      }
      const term = data.search ? `%${escapeLike(data.search)}%` : undefined;
      const available = sql`${stockLevels.quantityOnHand}-${stockLevels.quantityReserved}`;
      const rows = await db
        .select({
          id: stockLevels.id,
          warehouseId: warehouses.id,
          warehouseName: warehouses.name,
          productId: stockLevels.productId,
          productName: catalogProducts.name,
          sku: catalogProducts.sku,
          companyId: companies.id,
          currency: companies.currency,
          quantityOnHand: stockLevels.quantityOnHand,
          quantityReserved: stockLevels.quantityReserved,
          quantityOnOrder: stockLevels.quantityOnOrder,
          quantityAvailable: sql<number>`${available}`.mapWith(Number),
          reorderPoint: stockLevels.reorderPoint,
          unitCost: stockLevels.unitCost,
          stockValue: sql<
            number | null
          >`round(${stockLevels.quantityOnHand} * ${stockLevels.unitCost}, 4)`.mapWith(
            Number,
          ),
          isLowStock: sql<boolean>`case when ${stockLevels.reorderPoint} is not null
           then ${available} <= ${stockLevels.reorderPoint} else ${available} < ${DEFAULT_LOW_STOCK_THRESHOLD} end`,
          updatedAt: stockLevels.updatedAt,
        })
        .from(stockLevels)
        .innerJoin(warehouses, eq(warehouses.id, stockLevels.warehouseId))
        .innerJoin(companies, eq(companies.id, warehouses.companyId))
        .innerJoin(
          companyMembers,
          and(
            eq(companyMembers.companyId, companies.id),
            eq(companyMembers.userId, userId),
            activeCompanyOperationsMembership(),
          ),
        )
        .leftJoin(
          catalogProducts,
          and(
            eq(catalogProducts.id, stockLevels.productId),
            or(
              eq(catalogProducts.companyId, warehouses.companyId),
              and(
                isNull(catalogProducts.companyId),
                eq(catalogProducts.ownerUserId, userId),
              ),
            ),
          ),
        )
        .where(
          and(
            eq(companies.isActive, true),
            companyId ? eq(companies.id, companyId) : undefined,
            data.warehouseId ? eq(warehouses.id, data.warehouseId) : undefined,
            data.productId
              ? eq(stockLevels.productId, data.productId)
              : undefined,
            term
              ? or(
                  ilike(catalogProducts.name, term),
                  ilike(catalogProducts.sku, term),
                  ilike(warehouses.name, term),
                  documentAmountMatch(
                    stockLevels.unitCost,
                    data.search,
                    locale,
                    2,
                  ),
                )
              : undefined,
          ),
        )
        .orderBy(
          asc(catalogProducts.name),
          asc(warehouses.name),
          asc(stockLevels.id),
        )
        .limit(2000);
      const all = rows.map((row) => ({
        ...row,
        stockStatus: stockStatusOf(row),
      }));
      const statusCounts: Record<string, number> = {};
      for (const row of all) {
        statusCounts[row.stockStatus] =
          (statusCounts[row.stockStatus] ?? 0) + 1;
      }
      const shown = data.status
        ? all.filter((row) => row.stockStatus === data.status)
        : all;
      return success({
        selectedCompanyId: companyId ?? null,
        canWrite,
        valueTotals: collectionAmounts(
          shown.flatMap(({ currency, stockValue }) =>
            currency && typeof stockValue === "number"
              ? [{ currency, amount: stockValue.toFixed(4) }]
              : [],
          ),
        ),
        statusCounts,
        stockLevels: shown,
      });
    } catch (error) {
      logger.error("Error listing stock levels", parseError(error));
      return fail({
        message: t("stockList.get.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
