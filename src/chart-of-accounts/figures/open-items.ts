/** What customers owe and what is owed to suppliers, by age. */

import "server-only";

import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import {
  moneyColumns,
  moneyFigure,
} from "next-vibe/dataflow/dashboard/figures";
import type { SenseLink } from "next-vibe/dataflow/views/contracts/schema";

import { scopedTranslation as receivablesTranslation } from "../i18n";
import type { PayablesAgingResponse } from "../reports/payables-aging/definition";
import { scopedTranslation as payablesTranslation } from "../reports/payables-aging/i18n";
import { PayablesAgingRepository } from "../reports/payables-aging/repository";
import { ReceivablesAgingRepository } from "../reports/receivables-aging/repository";
import { nextAccountingDay } from "../shared/journal-validation";
import {
  type FigureReader,
  type Figures,
  type Groups,
  groupsFigure,
  interval,
  isoDay,
  reportDays,
  type Scope,
} from "./shared";

export const openItemReaders: readonly FigureReader[] = [
  {
    figures: ["receivablesByAge", "receivablesAgingTotal"],
    read: readReceivablesByAge,
  },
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

function agingSnapshot({ aging, asked, now }: Scope): string | undefined {
  return (
    aging?.asOf ??
    (aging?.usePeriod && !aging.date && asked
      ? isoDay(reportDays(asked, now).to)
      : undefined)
  );
}

async function readReceivablesByAge(
  scope: Scope,
): Promise<ResponseType<Figures>> {
  const { companyId, user, logger, locale, aging } = scope;
  const asOf = agingSnapshot(scope);
  const report = await ReceivablesAgingRepository.getReceivablesAging(
    { companyId, currency: aging?.currency, asOfDate: aging?.date, asOf },
    logger,
    user,
    locale,
  );
  if (!report.success) {
    return report;
  }
  const { data } = report;
  const currency = data.reportCurrency ?? scope.currency;
  const { t } = receivablesTranslation.scopedT(locale);
  const includeCurrent = aging?.includeCurrent ?? true;
  const link = {
    tool: "coa-receivables-aging",
    label: t("receivablesAging.title"),
    data: {
      companyId,
      currency,
      includeCurrent,
      ...(aging?.date ? { asOfDate: aging.date } : {}),
      ...(asOf ? { asOf } : {}),
    },
  };
  const day = data.asOfDateResponse;
  const range = aging?.usePeriod
    ? { from: day, to: nextAccountingDay(day) }
    : undefined;
  const amount = includeCurrent
    ? data.totalsTotal
    : (Math.round(data.totalsTotal * 100) -
        Math.round(data.totalsCurrent * 100)) /
      100;
  return success({
    receivablesAgingTotal: moneyFigure([{ currency, amount }], currency, {
      link,
      range,
      note: includeCurrent
        ? t("receivablesAging.widget.allOpen")
        : t("receivablesAging.widget.overdueAmount"),
    }),
    receivablesByAge: {
      ...byAge(
        scope,
        currency,
        {
          ...(includeCurrent ? { current: data.totalsCurrent } : {}),
          days1to30: data.totalsDays1to30,
          days31to60: data.totalsDays31to60,
          days61to90: data.totalsDays61to90,
          over90: data.totalsOver90,
        },
        link,
      ),
      ...(range ? { range: interval(range) } : {}),
    },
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
