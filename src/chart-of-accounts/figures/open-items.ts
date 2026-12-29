/** What customers owe and what is owed to suppliers, by age. */

import "server-only";

import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { moneyColumns } from "next-vibe/dataflow/dashboard/figures";
import type { SenseLink } from "next-vibe/dataflow/views/contracts/schema";

import type { PayablesAgingResponse } from "../reports/payables-aging/definition";
import { scopedTranslation as payablesTranslation } from "../reports/payables-aging/i18n";
import { PayablesAgingRepository } from "../reports/payables-aging/repository";
import { ReceivablesAgingRepository } from "../reports/receivables-aging/repository";
import {
  type FigureReader,
  type Figures,
  type Groups,
  groupsFigure,
  type Scope,
} from "./shared";

export const openItemReaders: readonly FigureReader[] = [
  { figures: ["receivablesByAge"], read: readReceivablesByAge },
  { figures: ["payablesByAge"], read: readPayablesByAge },
];

type AgeTotals = PayablesAgingResponse["approved"]["totals"];

const AGES = [
  "current",
  "days1to30",
  "days31to60",
  "days61to90",
  "over90",
  "undated",
] as const;

function byAge(
  { locale, t }: Scope,
  currency: string,
  amounts: Partial<Record<(typeof AGES)[number], number>>,
  link: SenseLink,
): Groups {
  const { t: agingT } = payablesTranslation.scopedT(locale);
  const rows = AGES.flatMap((age) => {
    const amount = amounts[age];
    return amount
      ? [
          {
            key: age,
            cells: { name: agingT(`columns.${age}`), amount, currency },
          },
        ]
      : [];
  });
  return groupsFigure(
    t("get.figures.receivablesByAge.age"),
    moneyColumns("amount", t("get.figures.receivablesByAge.amount")),
    rows,
    link,
  );
}

async function readReceivablesByAge(
  scope: Scope,
): Promise<ResponseType<Figures>> {
  const { companyId, user, logger, locale, t } = scope;
  const report = await ReceivablesAgingRepository.getReceivablesAging(
    { companyId },
    logger,
    user,
    locale,
  );
  if (!report.success) {
    return report;
  }
  const { data } = report;
  return success({
    receivablesByAge: byAge(
      scope,
      data.reportCurrency ?? scope.currency,
      {
        current: data.totalsCurrent,
        days1to30: data.totalsDays1to30,
        days31to60: data.totalsDays31to60,
        days61to90: data.totalsDays61to90,
        over90: data.totalsOver90,
      },
      {
        tool: "coa-receivables-aging",
        label: t("get.figures.receivablesByAge.label"),
        data: { companyId },
      },
    ),
  });
}

async function readPayablesByAge(scope: Scope): Promise<ResponseType<Figures>> {
  const { companyId, user, logger, locale, t } = scope;
  const report = await PayablesAgingRepository.getPayablesAging(
    { companyId },
    logger,
    user.id,
    locale,
  );
  if (!report.success) {
    return report;
  }
  const { approved, reportCurrency } = report.data;
  const euros = (age: keyof AgeTotals): number => approved.totals[age] / 100;
  return success({
    payablesByAge: byAge(
      scope,
      reportCurrency ?? scope.currency,
      Object.fromEntries(AGES.map((age) => [age, euros(age)])),
      {
        tool: "coa-payables-aging",
        label: t("get.figures.payablesByAge.label"),
        data: { companyId },
      },
    ),
  });
}
