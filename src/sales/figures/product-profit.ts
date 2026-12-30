import "server-only";

import {
  and,
  asc,
  desc,
  eq,
  exists,
  gt,
  isNotNull,
  lt,
  or,
  sql,
} from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { db } from "next-vibe/database";
import {
  coveredDays,
  moneyColumns,
  numberColumn,
  statusColumn,
  textColumn,
} from "next-vibe/dataflow/dashboard/figures";

import { stockMovements, warehouses } from "@/inventory/db";
import { catalogProducts } from "@/products/db";

import type { SalesFiguresResponseOutput } from "./definition";
import type { SalesFiguresT } from "./i18n";
import { productSalesLines } from "./product-revenue";

interface ProductProfitScope {
  companyId: string;
  currency: string;
  canEditPurchasePrice: boolean;
  range: { from: Date; to: Date };
  t: SalesFiguresT;
}

export async function readProductProfit({
  companyId,
  currency,
  canEditPurchasePrice,
  range,
  t,
}: ProductProfitScope): Promise<SalesFiguresResponseOutput["productProfit"]> {
  const lines = productSalesLines(companyId, range);
  // Till movements identify a document and SKU, including orders with repeated SKU lines.
  const sales = db
    .select({
      productId: lines.productId,
      currency: lines.currency,
      documentId: lines.documentId,
      orderId: lines.orderId,
      source: lines.costSource,
      revenue: sql<string>`sum(${lines.amount})`.as("net_sales"),
      units: sql<string | null>`sum(${lines.quantity})`.as("sold_units"),
    })
    .from(lines)
    .where(isNotNull(lines.productId))
    .groupBy(
      lines.productId,
      lines.currency,
      lines.documentId,
      lines.orderId,
      lines.costSource,
    )
    .as("sales_document_products");

  const issue = alias(stockMovements, "original_till_issue");
  const sameOriginalCost = exists(
    db
      .select({ match: sql<number>`1` })
      .from(issue)
      .where(
        and(
          eq(issue.sourceId, sales.orderId),
          eq(issue.sourceType, "POS_ORDER"),
          eq(issue.type, "ISSUE"),
          eq(issue.productId, stockMovements.productId),
          eq(issue.warehouseId, stockMovements.warehouseId),
          eq(issue.unitCost, stockMovements.unitCost),
        ),
      ),
  );
  const recordedCosts = db
    .select({
      units: sql<string | null>`sum(abs(${stockMovements.quantity}))`.as(
        "matched_units",
      ),
      amount: sql<
        string | null
      >`sum(round(-${stockMovements.quantity} * ${stockMovements.unitCost}, 4))`.as(
        "recorded_cost",
      ),
      allCosted:
        sql<boolean>`bool_and(${stockMovements.unitCost} is not null)`.as(
          "all_units_costed",
        ),
    })
    .from(stockMovements)
    .innerJoin(
      warehouses,
      and(
        eq(warehouses.id, stockMovements.warehouseId),
        eq(warehouses.companyId, companyId),
      ),
    )
    .where(
      and(
        eq(stockMovements.productId, sales.productId),
        eq(stockMovements.sourceId, sales.documentId),
        eq(stockMovements.sourceType, sales.source),
        // Stock cost is in company currency. The movement has no transaction currency.
        eq(sales.currency, currency.toUpperCase()),
        or(
          and(
            eq(stockMovements.type, "ISSUE"),
            eq(sales.source, "POS_ORDER"),
            lt(stockMovements.quantity, 0),
          ),
          and(
            eq(stockMovements.type, "RETURN"),
            eq(sales.source, "POS_REFUND"),
            gt(stockMovements.quantity, 0),
            sameOriginalCost,
          ),
        ),
      ),
    )
    .as("matched_stock");
  const recorded = sql`coalesce(${recordedCosts.allCosted} and ${recordedCosts.units} = abs(${sales.units}), false)`;
  const sameCurrency = eq(catalogProducts.currency, sales.currency);
  const canEstimate = and(
    sameCurrency,
    isNotNull(catalogProducts.purchasePrice),
  );
  const costAmount = sql`case
    when ${recorded} then ${recordedCosts.amount}
    when ${canEstimate} then round(${sales.units} * ${catalogProducts.purchasePrice}, 4)
    end`;
  const totals = db
    .select({
      id: catalogProducts.id,
      name: catalogProducts.name,
      currency: sales.currency,
      productCurrency: catalogProducts.currency,
      purchasePrice: catalogProducts.purchasePrice,
      sales: sql<string>`sum(${sales.revenue})`.as("product_net_sales"),
      knownCost: sql<
        string | null
      >`sum(${recordedCosts.amount}) filter (where ${recorded})`.as(
        "known_cost",
      ),
      grossProfit: sql<
        string | null
      >`case when bool_and((${costAmount}) is not null) then
        sum(${sales.revenue}) - sum(${costAmount}) end`.as("gross_profit"),
      missing: sql`count(*) filter (where (${costAmount}) is null)`
        .mapWith(Number)
        .as("missing_cost"),
      estimated:
        sql<boolean>`bool_or(not ${recorded} and (${costAmount}) is not null)`.as(
          "estimated",
        ),
    })
    .from(sales)
    .innerJoin(
      catalogProducts,
      and(
        eq(catalogProducts.id, sales.productId),
        eq(catalogProducts.companyId, companyId),
      ),
    )
    .leftJoinLateral(recordedCosts, sql`true`)
    .groupBy(catalogProducts.id, catalogProducts.name, sales.currency)
    .as("product_profit_totals");

  const order = sql`${totals.grossProfit} desc nulls last`;
  const rows = await db
    .select({
      id: totals.id,
      name: totals.name,
      currency: totals.currency,
      productCurrency: totals.productCurrency,
      purchasePrice: totals.purchasePrice,
      estimated: totals.estimated,
      sales: totals.sales,
      knownCost: totals.knownCost,
      grossProfit: totals.grossProfit,
      missing: totals.missing,
      rank: sql`row_number() over (
        partition by ${totals.currency} order by ${order}, ${totals.name}, ${totals.id}
      )`.mapWith(Number),
      total: sql`count(*) over ()`.mapWith(Number),
      costed: sql`count(${totals.grossProfit}) over ()`.mapWith(Number),
    })
    .from(totals)
    .orderBy(
      desc(isNotNull(totals.grossProfit)),
      asc(totals.currency),
      order,
      asc(totals.name),
      asc(totals.id),
    )
    .limit(1000);

  const [revenue] = moneyColumns("sales", t("get.figures.productProfit.sales"));
  const [cost] = moneyColumns("knownCost", t("get.figures.productProfit.cost"));
  return {
    kind: "records",
    note: t(
      rows[0]?.costed === 0
        ? "get.figures.productProfit.unknown"
        : "get.figures.productProfit.description",
    ),
    range: coveredDays(range),
    columns: [
      textColumn("product", t("get.figures.productRevenue.product")),
      numberColumn("rank", t("get.figures.productRevenue.rank")),
      ...moneyColumns("grossProfit", t("get.figures.productProfit.amount")),
      statusColumn("basis", t("get.figures.productProfit.basis")),
      revenue,
      cost,
    ],
    filteredTotal: rows[0]?.total ?? 0,
    nextCursor: null,
    rows: rows.map(
      ({
        id,
        name,
        currency: code,
        sales: revenueAmount,
        knownCost,
        grossProfit,
        missing,
        productCurrency,
        purchasePrice,
        estimated,
        rank,
      }) => ({
        key: `${code}:${id}`,
        cells: {
          product: name,
          currency: code,
          sales: revenueAmount,
          knownCost,
          grossProfit,
          missing,
          rank: grossProfit === null ? null : rank,
          basis: t(
            grossProfit !== null
              ? estimated
                ? "get.figures.productProfit.estimated"
                : "get.figures.productProfit.recorded"
              : code !== productCurrency
                ? "get.figures.productProfit.foreignCurrency"
                : "get.figures.productProfit.missing",
          ),
        },
        ...(canEditPurchasePrice &&
        code === productCurrency &&
        (missing > 0 || estimated)
          ? {
              actions: [
                {
                  tool: "catalog-product-update",
                  label: t(
                    purchasePrice === null
                      ? "get.figures.productProfit.addPrice"
                      : "get.figures.productProfit.editPrice",
                  ),
                  data: {
                    purchasePriceProduct: name,
                    purchasePriceCurrency: productCurrency,
                    ...(purchasePrice === null ? {} : { purchasePrice }),
                  },
                  urlPathParams: { productId: id },
                },
              ],
            }
          : {}),
        link: { tool: "catalog-product-get", urlPathParams: { productId: id } },
      }),
    ),
  };
}
