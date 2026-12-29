/** Balances paid in advance to suppliers, such as AI providers. */

import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import {
  countFigure,
  moneyColumns,
  moneyFigure,
  textColumn,
} from "next-vibe/dataflow/dashboard/figures";
import type { EndpointLogger } from "next-vibe/logger/types";

import { scopedTranslation as stockTranslation } from "../digital-stock/i18n";
import { DigitalStockRepository } from "../digital-stock/repository";
import type { InventoryFiguresResponseOutput } from "./definition";
import type { InventoryFiguresT } from "./i18n";

export const PREPAID_FIGURES = [
  "prepaidValue",
  "prepaidLow",
  "prepaidBalances",
] as const;

/** Left out for a company that holds no such balance: 0 would read as empty. */
export async function readPrepaid(
  {
    companyId,
    userId,
    t,
  }: {
    companyId: string;
    userId: string;
    t: InventoryFiguresT;
  },
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<
  ResponseType<
    Pick<InventoryFiguresResponseOutput, (typeof PREPAID_FIGURES)[number]>
  >
> {
  const report = await DigitalStockRepository.getDigitalStock(
    { companyId },
    userId,
    logger,
    locale,
  );
  if (!report.success) {
    return report;
  }
  const { currency, walletValue, lowCount, wallets } = report.data;
  if (wallets.length === 0) {
    return success({});
  }
  const link = {
    tool: "inventory-digital-stock",
    label: stockTranslation.scopedT(locale).t("get.title"),
    data: { companyId },
  };
  const rows = wallets
    .toSorted((a, b) => (b.value ?? 0) - (a.value ?? 0))
    .map((wallet) => ({
      key: wallet.source,
      cells: { supplier: wallet.label, value: wallet.value, currency },
      tone:
        wallet.status === "low" || wallet.status === "out"
          ? ("warning" as const)
          : undefined,
    }));
  return success({
    prepaidValue: moneyFigure([{ currency, amount: walletValue }], currency, {
      link,
    }),
    prepaidLow: countFigure(lowCount, { better: "lower", link }),
    prepaidBalances: {
      kind: "groups",
      columns: [
        textColumn("supplier", t("get.columns.supplier")),
        ...moneyColumns("value", t("get.columns.value")),
      ],
      rows,
      filteredTotal: rows.length,
      nextCursor: null,
      link,
    },
  });
}
