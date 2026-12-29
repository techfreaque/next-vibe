/** Commission of the period, in total and per salesperson. */

import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import {
  moneyColumns,
  moneyFigure,
  textColumn,
} from "next-vibe/dataflow/dashboard/figures";
import type { EndpointLogger } from "next-vibe/logger/types";

import { scopedTranslation as commissionTranslation } from "../commission/i18n";
import { CommissionReportRepository } from "../commission/report/repository";
import type { SalesFiguresResponseOutput } from "./definition";
import type { SalesFiguresT } from "./i18n";

export async function readCommission(
  {
    companyId,
    currency,
    range,
    locale,
    t,
  }: {
    companyId: string;
    currency: string;
    range: { from: Date; to: Date };
    locale: CountryLanguage;
    t: SalesFiguresT;
  },
  userId: string,
  logger: EndpointLogger,
): Promise<
  ResponseType<
    Pick<SalesFiguresResponseOutput, "commission" | "commissionByPerson">
  >
> {
  const days = {
    from: range.from.toISOString().slice(0, 10),
    to: new Date(range.to.getTime() - 1).toISOString().slice(0, 10),
  };
  const report = await CommissionReportRepository.calculate(
    { companyId, from: new Date(days.from), to: new Date(days.to) },
    userId,
    logger,
    locale,
  );
  if (!report.success) {
    return report;
  }
  const { salespeople, totalsByCurrency } = report.data;
  const link = {
    tool: "sales-commissions",
    label: commissionTranslation.scopedT(locale).t("report.title"),
    data: { companyId, ...days },
  };
  // Sales nobody made earn nobody a commission.
  const rows = salespeople.flatMap((person) =>
    person.salespersonUserId
      ? [
          {
            key: `${person.salespersonUserId}:${person.currency}`,
            cells: {
              name: person.salespersonName,
              base: person.commissionBase,
              commission: person.commission,
              currency: person.currency,
            },
          },
        ]
      : [],
  );
  return success({
    commission: moneyFigure(
      totalsByCurrency.map((row) => ({
        currency: row.currency,
        amount: row.commission,
      })),
      currency,
      { range, link },
    ),
    commissionByPerson: {
      kind: "groups",
      columns: [
        textColumn("name", t("get.columns.salesperson")),
        {
          id: "base",
          type: "number",
          nullable: true,
          label: t("get.columns.sales"),
          currencyColumn: "currency",
        },
        ...moneyColumns("commission", t("get.figures.commission.label")),
      ],
      rows,
      filteredTotal: rows.length,
      nextCursor: null,
      range: { from: range.from.toISOString(), to: range.to.toISOString() },
      link,
    },
  });
}
