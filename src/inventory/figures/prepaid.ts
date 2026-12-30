/** Provider wallets and digital products from the digital stock report. */

import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import {
  countFigure,
  dateColumn,
  moneyColumns,
  moneyFigure,
  numberColumn,
  statusColumn,
  textColumn,
  wantsFigure,
} from "next-vibe/dataflow/dashboard/figures";
import type { EndpointLogger } from "next-vibe/logger/types";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";

import { scopedTranslation as stockTranslation } from "../digital-stock/i18n";
import {
  DIGITAL_PRODUCT_PAGE_SIZE,
  DIGITAL_STOCK_ALIAS,
  digitalProductPage,
} from "../digital-stock/layout";
import { DigitalStockRepository } from "../digital-stock/repository";
import type {
  InventoryFiguresRequestOutput,
  InventoryFiguresResponseOutput,
} from "./definition";
import type { InventoryFiguresT } from "./i18n";

export const PREPAID_FIGURES = [
  "prepaidValue",
  "prepaidLow",
  "prepaidBalances",
  "prepaidLedger",
  "prepaidDifference",
  "prepaidMovements",
  "digitalProducts",
] as const;

type PrepaidKey = (typeof PREPAID_FIGURES)[number];
type PrepaidFigures = Pick<InventoryFiguresResponseOutput, PrepaidKey>;
type Scope = Pick<
  InventoryFiguresRequestOutput,
  | "figures"
  | "digitalStockYear"
  | "digitalStockProvider"
  | "digitalStockProductPage"
  | "range"
>;

export async function readPrepaid(
  {
    companyId,
    userId,
    t,
  }: { companyId: string; userId: string; t: InventoryFiguresT },
  logger: EndpointLogger,
  locale: CountryLanguage,
  scope: Scope = {},
): Promise<ResponseType<PrepaidFigures>> {
  const wants = (key: PrepaidKey): boolean => wantsFigure(scope.figures, key);
  const year = scope.digitalStockYear ?? scope.range?.from.getUTCFullYear();
  const report = await DigitalStockRepository.getDigitalStock(
    { companyId, year },
    userId,
    logger,
    locale,
  );
  if (!report.success) {
    return report;
  }
  const { currency, yearOut, walletValue, lowCount, wallets } = report.data;
  const { t: digitalT } = stockTranslation.scopedT(locale);
  const date = new Intl.DateTimeFormat(stableIntlLocale(locale), {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
  const link = {
    tool: DIGITAL_STOCK_ALIAS,
    label: digitalT("get.title"),
    data: { companyId, ...(year ? { year } : {}) },
  };
  const money = (
    value: number,
    note?: string,
  ): ReturnType<typeof moneyFigure> =>
    moneyFigure([{ currency, amount: value }], currency, { link, note });
  const unitTitle = (unit: string): string =>
    unit === "usd" ? "USD" : digitalT("get.creditsUnit");
  const figures: PrepaidFigures = {};
  if (wallets.length > 0) {
    if (wants("prepaidValue")) {
      figures.prepaidValue = money(walletValue);
    }
    if (wants("prepaidLow")) {
      figures.prepaidLow = countFigure(lowCount, { better: "lower", link });
    }
    if (wants("prepaidLedger")) {
      figures.prepaidLedger = money(report.data.prepaidLedgerBalance);
    }
    if (wants("prepaidDifference")) {
      const value = report.data.unbookedPrepaid;
      figures.prepaidDifference = money(
        value,
        Math.abs(value) >= 0.01
          ? digitalT("get.tieHint")
          : digitalT("get.tieOk"),
      );
    }
    if (wants("prepaidBalances")) {
      const rows = wallets
        .toSorted((a, b) => (b.value ?? 0) - (a.value ?? 0))
        .map((wallet) => ({
          key: wallet.source,
          cells: {
            supplier: wallet.label,
            supplierDetails: [
              wallet.label,
              ...(wallet.unit ? [unitTitle(wallet.unit)] : []),
              ...(wallet.autoTopUp ? [digitalT("get.autoTopUp")] : []),
              ...(wallet.unitCost === null ? [digitalT("get.noValue")] : []),
            ].join(" · "),
            balance: wallet.balance,
            value: wallet.value,
            currency,
            reorderPoint: wallet.reorderPoint,
            status: digitalT(`status.${wallet.status}`),
            reading: wallet.lastReadingAt,
          },
          tone:
            wallet.status === "out"
              ? ("critical" as const)
              : wallet.status === "low"
                ? ("warning" as const)
                : undefined,
          link: { ...link, data: { ...link.data, provider: wallet.source } },
        }));
      figures.prepaidBalances = {
        kind: "groups",
        note: digitalT("get.walletsHint"),
        columns: [
          textColumn("supplierDetails", t("get.columns.supplier")),
          numberColumn("balance", digitalT("fields.balance")),
          ...moneyColumns("value", t("get.columns.value")),
          numberColumn("reorderPoint", digitalT("fields.reorderPoint")),
          statusColumn("status", digitalT("fields.status")),
          dateColumn("reading", digitalT("fields.lastReading")),
        ],
        rows,
        filteredTotal: rows.length,
        nextCursor: null,
        link,
      };
    }
    if (wants("prepaidMovements")) {
      const wallet =
        wallets.find(({ source }) => source === scope.digitalStockProvider) ??
        wallets[0];
      const rows = (report.data.movements ?? [])
        .filter(({ source }) => source === wallet?.source)
        .map((month) => ({
          key: `${month.source}:${month.month}`,
          tone:
            month.basis === "measured" ? ("good" as const) : ("quiet" as const),
          cells: {
            month: date.format(new Date(`${month.month}-01T00:00:00Z`)),
            opening: month.opening,
            receipts: month.receipts,
            issues: month.issues,
            adjustments: month.adjustments || null,
            closing: month.closing,
            value: month.closingValue,
            currency,
            basis: digitalT(`basis.${month.basis}`),
          },
        }));
      figures.prepaidMovements = {
        kind: "records",
        note: [
          wallet?.label,
          wallet && unitTitle(wallet.unit),
          String(yearOut),
          digitalT("get.movementsHint"),
        ]
          .filter(Boolean)
          .join(" · "),
        columns: [
          textColumn("month", digitalT("fields.month")),
          numberColumn("opening", digitalT("fields.opening")),
          numberColumn("receipts", digitalT("fields.receipts")),
          numberColumn("issues", digitalT("fields.issues")),
          numberColumn("adjustments", digitalT("fields.adjustments")),
          numberColumn("closing", digitalT("fields.closing")),
          ...moneyColumns("value", digitalT("fields.closingValue")),
          statusColumn("basis", digitalT("fields.basis")),
        ],
        rows,
        filteredTotal: rows.length,
        nextCursor: null,
      };
    }
  }
  const products = report.data.products ?? [];
  if (
    wants("digitalProducts") &&
    (products.length > 0 || scope.figures?.includes("digitalProducts"))
  ) {
    const start =
      (digitalProductPage(products.length, scope.digitalStockProductPage ?? 1) -
        1) *
      DIGITAL_PRODUCT_PAGE_SIZE;
    const amounts = (values: { currency: string; amount: number }[]): string =>
      values
        .map(({ currency: code, amount }) => formatMoney(amount, code, locale))
        .join(" · ");
    const rows = products
      .slice(start, start + DIGITAL_PRODUCT_PAGE_SIZE)
      .map((product) => ({
        key: product.productId,
        cells: {
          product: product.name,
          sku: product.sku,
          interval:
            product.billingInterval === "MONTHLY"
              ? digitalT("interval.MONTHLY")
              : product.billingInterval === "YEARLY"
                ? digitalT("interval.YEARLY")
                : digitalT("interval.oneTime"),
          prices: amounts(product.prices) || null,
          unitsSold: product.unitsSold,
          revenue: amounts(product.revenue) || null,
          lastSold: product.lastSoldOn
            ? formatDocDate(product.lastSoldOn, locale)
            : null,
          status: product.isActive ? null : digitalT("get.retired"),
        },
      }));
    figures.digitalProducts = {
      kind: "records",
      note: products.length
        ? digitalT("get.productsHint")
        : digitalT("get.productsEmpty"),
      columns: [
        textColumn("product", digitalT("fields.product")),
        textColumn("sku", digitalT("fields.sku")),
        textColumn("interval", digitalT("fields.interval")),
        {
          ...textColumn("prices", digitalT("fields.prices")),
          compactLabel: true,
        },
        numberColumn("unitsSold", digitalT("fields.unitsSold")),
        {
          ...textColumn("revenue", digitalT("fields.revenue")),
          compactLabel: true,
        },
        {
          ...textColumn("lastSold", digitalT("fields.lastSold")),
          compactLabel: true,
        },
        statusColumn("status", digitalT("fields.status")),
      ],
      rows,
      filteredTotal: products.length,
      nextCursor: null,
    };
  }
  return success(figures);
}
