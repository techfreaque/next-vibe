/**
 * Reads the inventory figures of one company. Only the figures asked for are
 * queried, so a dashboard pays for what it shows.
 */

import "server-only";

import { and, asc, count, eq, isNull, or, type SQL, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import {
  countFigure,
  moneyColumns,
  moneyFigure,
  numberColumn,
  textColumn,
  wantsFigure,
} from "next-vibe/dataflow/dashboard/figures";
import type { SenseLink } from "next-vibe/dataflow/views/contracts/schema";
import type { SenseColumn } from "next-vibe/dataflow/views/contracts/schema";
import type { EndpointLogger } from "next-vibe/logger/types";

import { companies } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { catalogProducts } from "@/products/db";

import { stockLevels, warehouses, warehouseTransfers } from "../db";
import { StockStatus, TransferStatus } from "../enum";
import { openOrderQuantities, reorderPosition } from "../replenishment/compute";
import { INVENTORY_REPLENISHMENT_ALIAS } from "../replenishment/constants";
import { INVENTORY_STOCK_ALIAS } from "../stock/list/constants";
import { DEFAULT_LOW_STOCK_THRESHOLD } from "../stock/list/threshold";
import { INVENTORY_TRANSFERS_ALIAS } from "../transfer/list/constants";
import { INVENTORY_VALUATION_ALIAS } from "../valuation/constants";
import { scopedTranslation as valuationTranslation } from "../valuation/i18n";
import { InventoryValuationRepository } from "../valuation/repository";
import { INVENTORY_WAREHOUSES_ALIAS } from "../warehouse/list/constants";
import type {
  InventoryFiguresRequestOutput,
  InventoryFiguresResponseOutput,
} from "./definition";
import { type InventoryFiguresT, scopedTranslation } from "./i18n";
import { PREPAID_FIGURES, readPrepaid } from "./prepaid";

const WATCH_LIMIT = 8;
const VALUE_FIGURES = [
  "stockCurrencyTotals",
  "stockProductValues",
  "stockValue",
  "expiringValue",
  "expiredValue",
  "stockByAge",
] as const;

interface Scope {
  companyId: string;
  userId: string;
  canWrite: boolean;
  t: InventoryFiguresT;
}

type Figures = InventoryFiguresResponseOutput;

/** What can still be sold from one warehouse. */
const available = sql`${stockLevels.quantityOnHand} - ${stockLevels.quantityReserved}`;
/** At its reorder point, or below the usual minimum when it has none. */
const isLow = sql`(case when ${stockLevels.reorderPoint} is null then ${available} < ${DEFAULT_LOW_STOCK_THRESHOLD} else ${available} <= ${stockLevels.reorderPoint} end)`;

export class InventoryFiguresRepository {
  static async read(
    userId: string,
    data: InventoryFiguresRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<Figures>> {
    const { t } = scopedTranslation.scopedT(locale);
    const access = await CompanyAuthRepository.openCompany(
      userId,
      data.companyId,
      logger,
      locale,
    );
    if (!access.success) {
      return access;
    }
    if (!access.data) {
      return success({});
    }
    const { companyId, role } = access.data;
    const wants = (...names: (keyof Figures)[]): boolean =>
      wantsFigure(data.figures, ...names);
    const scope: Scope = {
      companyId,
      userId,
      canWrite: role !== CompanyMemberRole.VIEWER,
      t,
    };
    try {
      const [
        products,
        transfersInTransit,
        warehouseCount,
        stockToWatch,
        valuation,
        prepaid,
      ] = await Promise.all([
        wants("productsInStock", "productsOutOfStock", "productsLowOnStock")
          ? readProducts(scope)
          : {},
        wants("transfersInTransit") ? readTransfers(scope) : undefined,
        wants("warehouses") ? readWarehouses(scope) : undefined,
        wants("stockToWatch") ? readStockToWatch(scope) : undefined,
        wants(...VALUE_FIGURES)
          ? readValuation(scope, data, logger, locale)
          : undefined,
        wants(...PREPAID_FIGURES)
          ? readPrepaid(scope, logger, locale, data)
          : success({}),
      ]);
      if (!prepaid.success) {
        return prepaid;
      }
      if (valuation && !valuation.success) {
        return valuation;
      }
      const values = valuation?.data;
      return success({
        ...products,
        ...prepaid.data,
        transfersInTransit,
        warehouses: warehouseCount,
        stockToWatch,
        stockCurrencyTotals: wants("stockCurrencyTotals")
          ? values?.stockCurrencyTotals
          : undefined,
        stockProductValues: wants("stockProductValues")
          ? values?.stockProductValues
          : undefined,
        stockValue: wants("stockValue") ? values?.stockValue : undefined,
        expiringValue: wants("expiringValue")
          ? values?.expiringValue
          : undefined,
        expiredValue: wants("expiredValue") ? values?.expiredValue : undefined,
        stockByAge: wants("stockByAge") ? values?.stockByAge : undefined,
      });
    } catch (error) {
      logger.error("Failed to read inventory figures", parseError(error));
      return fail({
        message: t("get.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}

function activeWarehouses(companyId: string): SQL | undefined {
  return and(
    eq(warehouses.companyId, companyId),
    eq(warehouses.isActive, true),
  );
}

function stockLink({ companyId, t }: Scope, status: string): SenseLink {
  return {
    tool: INVENTORY_STOCK_ALIAS,
    label: t("get.links.stock"),
    data: { companyId, status },
  };
}

/** Counts a product once, however many warehouses hold it. */
async function readProducts(
  scope: Scope,
): Promise<
  Pick<Figures, "productsInStock" | "productsOutOfStock" | "productsLowOnStock">
> {
  const products = db
    .select({
      available: sql<string>`sum(${available})`.as("available"),
      low: sql<boolean>`bool_or(${isLow})`.as("low"),
    })
    .from(stockLevels)
    .innerJoin(warehouses, eq(warehouses.id, stockLevels.warehouseId))
    .where(activeWarehouses(scope.companyId))
    .groupBy(stockLevels.productId)
    .as("product_totals");
  const [row] = await db
    .select({
      inStock: sql`count(*) filter (where ${products.available} > 0)`.mapWith(
        Number,
      ),
      out: sql`count(*) filter (where ${products.available} <= 0)`.mapWith(
        Number,
      ),
      low: sql`count(*) filter (where ${products.available} > 0 and ${products.low})`.mapWith(
        Number,
      ),
    })
    .from(products);
  return {
    productsInStock: countFigure(row?.inStock ?? 0, {
      link: stockLink(scope, StockStatus.IN_STOCK),
    }),
    productsOutOfStock: countFigure(row?.out ?? 0, {
      link: stockLink(scope, StockStatus.OUT),
    }),
    productsLowOnStock: countFigure(row?.low ?? 0, {
      link: stockLink(scope, StockStatus.LOW),
    }),
  };
}

async function readTransfers({
  companyId,
  t,
}: Scope): Promise<Figures["transfersInTransit"]> {
  const [row] = await db
    .select({ count: count() })
    .from(warehouseTransfers)
    .where(
      and(
        eq(warehouseTransfers.companyId, companyId),
        eq(warehouseTransfers.status, TransferStatus.IN_TRANSIT),
      ),
    );
  return countFigure(row?.count ?? 0, {
    link: {
      tool: INVENTORY_TRANSFERS_ALIAS,
      label: t("get.links.transfers"),
      data: { companyId, status: TransferStatus.IN_TRANSIT },
    },
  });
}

async function readWarehouses({
  companyId,
  t,
}: Scope): Promise<Figures["warehouses"]> {
  const [row] = await db
    .select({ count: count() })
    .from(warehouses)
    .where(activeWarehouses(companyId));
  return countFigure(row?.count ?? 0, {
    link: {
      tool: INVENTORY_WAREHOUSES_ALIAS,
      label: t("get.links.warehouses"),
      data: { companyId },
    },
  });
}

/** Sold out or low per warehouse, the emptiest first. */
async function readStockToWatch({
  companyId,
  userId,
  canWrite,
  t,
}: Scope): Promise<Figures["stockToWatch"]> {
  const rows = await db
    .select({
      id: stockLevels.id,
      warehouseId: warehouses.id,
      warehouse: warehouses.name,
      productId: stockLevels.productId,
      product: catalogProducts.name,
      productActive: catalogProducts.isActive,
      reorderPoint: stockLevels.reorderPoint,
      available: sql`${available}`.mapWith(Number),
      total: sql`count(*) over ()`.mapWith(Number),
    })
    .from(stockLevels)
    .innerJoin(warehouses, eq(warehouses.id, stockLevels.warehouseId))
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
    .where(and(activeWarehouses(companyId), or(sql`${available} <= 0`, isLow)))
    .orderBy(asc(available), asc(catalogProducts.name), asc(stockLevels.id))
    .limit(WATCH_LIMIT);
  const incoming = rows.some(
    (row) => row.productActive && row.reorderPoint !== null,
  )
    ? await openOrderQuantities(db, companyId)
    : new Map<string, number>();
  return {
    kind: "records",
    columns: [
      textColumn("product", t("get.columns.product")),
      textColumn("warehouse", t("get.columns.warehouse")),
      {
        id: "available",
        type: "number",
        nullable: true,
        label: t("get.columns.available"),
      },
      textColumn("reorder", t("get.columns.reorder")),
    ],
    filteredTotal: rows[0]?.total ?? 0,
    nextCursor: null,
    link: {
      tool: INVENTORY_REPLENISHMENT_ALIAS,
      label: t("get.links.reorder"),
      data: { companyId },
    },
    rows: rows.map((row) => ({
      key: row.id,
      cells: {
        product: row.product ?? t("get.unnamedProduct"),
        warehouse: row.warehouse,
        available: row.available,
        reorder: !row.productActive
          ? t("get.reorder.inactive")
          : row.reorderPoint === null
            ? t("get.reorder.noRule")
            : reorderPosition(
                  row.available,
                  incoming.get(`${row.warehouseId}:${row.productId}`) ?? 0,
                  row.reorderPoint,
                ).belowMinimum
              ? t("get.reorder.needed")
              : t("get.reorder.covered"),
      },
      ...(canWrite
        ? {
            actions: [
              {
                tool: "purchasing_order_create_POST",
                label: t("get.actions.newOrder"),
                data: {
                  companyId,
                  deliveryWarehouseId: row.warehouseId,
                  ...(row.product
                    ? {
                        lines: [
                          {
                            productId: row.productId,
                            description: row.product,
                            quantity: 1,
                          },
                        ],
                      }
                    : {}),
                },
              },
            ],
          }
        : {}),
    })),
  };
}

function valuationAmountColumn(id: string, label: string): SenseColumn {
  return {
    ...numberColumn(id, label),
    currencyColumn: "currency",
  };
}

/** The valuation report as figures, so both always show the same amounts. */
async function readValuation(
  { companyId, userId, t }: Scope,
  data: InventoryFiguresRequestOutput,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<ResponseType<Pick<Figures, (typeof VALUE_FIGURES)[number]>>> {
  const [report, [company]] = await Promise.all([
    InventoryValuationRepository.getValuation(
      {
        companyId,
        warehouseId: data.warehouseId,
        productId: data.productId,
        expiringWithinDays: data.expiringWithinDays,
        asOfDate:
          data.asOfDate ??
          (data.valuationView && data.range
            ? new Date(Math.min(Date.now(), data.range.to.getTime() - 1))
                .toISOString()
                .slice(0, 10)
            : undefined),
      },
      userId,
      logger,
      locale,
    ),
    db
      .select({ currency: companies.currency })
      .from(companies)
      .where(eq(companies.id, companyId))
      .limit(1),
  ]);
  if (!report.success) {
    return report;
  }
  const { currencySummaries, productSummaries } = report.data;
  const { t: valuationT } = valuationTranslation.scopedT(locale);
  const link = data.valuationView
    ? undefined
    : {
        tool: INVENTORY_VALUATION_ALIAS,
        label: t("get.links.valuation"),
        data: { companyId },
      };
  const total = (
    cents: "totalValueCents" | "expiringSoonValueCents" | "expiredValueCents",
  ): Figures["stockValue"] =>
    moneyFigure(
      currencySummaries.map((row) => ({
        currency: row.currency,
        amount: row[cents] / 100,
      })),
      company?.currency ?? "EUR",
      { link },
    );
  const ages = currencySummaries.flatMap(
    ({ currency, totalValueCents, ageingBuckets }) =>
      ageingBuckets
        .filter(({ lotCount }) => data.valuationView || lotCount > 0)
        .map((row) => ({
          key: `${currency}-${row.bucket}`,
          cells: {
            age: valuationT(`buckets.${row.bucket}`),
            value: row.valueCents / 100,
            currency,
            quantity: row.quantity,
            lotCount: row.lotCount,
            share:
              totalValueCents > 0
                ? Math.round((row.valueCents * 100) / totalValueCents) / 100
                : 0,
          },
        })),
  );
  const currencyColumn = textColumn("currency", valuationT("fields.currency"));
  const totals = currencySummaries.map((row) => ({
    key: row.currency,
    cells: {
      currency: row.currency,
      value: row.totalValueCents / 100,
      quantity: row.totalQuantity,
      expiringLots: row.expiringSoonLotCount,
      expiringValue: row.expiringSoonValueCents / 100,
      expiredLots: row.expiredLotCount,
      expiredValue: row.expiredValueCents / 100,
    },
  }));
  const products = productSummaries.map((row) => ({
    key: `${row.productId}:${row.warehouseId}:${row.currency}`,
    cells: {
      product: row.productSku
        ? `${row.productName} (${row.productSku})`
        : row.productName,
      warehouse: row.warehouseName,
      lotCount: row.lotCount,
      quantity: row.totalQuantity,
      unitCost: row.weightedUnitCostCents / 100,
      value: row.totalValueCents / 100,
      currency: row.currency,
    },
  }));
  return success({
    stockCurrencyTotals: {
      kind: "groups",
      columns: [
        currencyColumn,
        valuationAmountColumn("value", valuationT("fields.value")),
        numberColumn("quantity", valuationT("fields.quantity")),
        numberColumn(
          "expiringLots",
          valuationT("report.expiringSoonLabel", {
            days: String(report.data.expiringWithinDaysOut),
          }),
        ),
        valuationAmountColumn(
          "expiringValue",
          t("get.figures.expiringValue.label"),
        ),
        numberColumn("expiredLots", valuationT("report.expiredLabel")),
        valuationAmountColumn(
          "expiredValue",
          t("get.figures.expiredValue.label"),
        ),
      ],
      rows: totals,
      filteredTotal: totals.length,
      nextCursor: null,
    },
    stockProductValues: {
      kind: "groups",
      columns: [
        textColumn("product", valuationT("fields.productName")),
        textColumn("warehouse", valuationT("fields.warehouseName")),
        numberColumn("lotCount", valuationT("fields.lotCount")),
        numberColumn("quantity", valuationT("fields.quantity")),
        valuationAmountColumn(
          "unitCost",
          valuationT("fields.weightedUnitCost"),
        ),
        valuationAmountColumn("value", valuationT("fields.value")),
        currencyColumn,
      ],
      rows: products,
      filteredTotal: products.length,
      nextCursor: null,
    },
    stockValue: total("totalValueCents"),
    expiringValue: total("expiringSoonValueCents"),
    expiredValue: total("expiredValueCents"),
    stockByAge: {
      kind: "groups",
      columns: [
        textColumn("age", t("get.columns.age")),
        ...moneyColumns("value", t("get.columns.value")),
        ...(data.valuationView
          ? [
              numberColumn("lotCount", valuationT("fields.lotCount")),
              numberColumn("share", valuationT("fields.share"), {
                kind: "ratio",
              }),
            ]
          : []),
        {
          id: "quantity",
          type: "number",
          nullable: false,
          label: t("get.columns.quantity"),
        },
      ],
      rows: ages,
      filteredTotal: ages.length,
      nextCursor: null,
      link,
    },
  });
}
