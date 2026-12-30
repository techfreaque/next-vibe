/** What customers owe and what is owed to suppliers, by age. */

import "server-only";

import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import {
  moneyColumns,
  moneyFigure,
  moneyUnit,
  numberColumn,
  textColumn,
} from "next-vibe/dataflow/dashboard/figures";
import type {
  SenseLink,
  SenseResult,
} from "next-vibe/dataflow/views/contracts/schema";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";

import { scopedTranslation as receivablesTranslation } from "../i18n";
import type { PayablesAgingResponse } from "../reports/payables-aging/definition";
import { scopedTranslation as payablesTranslation } from "../reports/payables-aging/i18n";
import { agingBuckets } from "../reports/payables-aging/model";
import { PayablesAgingRepository } from "../reports/payables-aging/repository";
import { receivablesCustomers } from "../reports/receivables-aging/figures";
import { ReceivablesAgingRepository } from "../reports/receivables-aging/repository";
import { nextAccountingDay } from "../shared/journal-validation";
import { accountingRecordsPage } from "./records-page";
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
    figures: [
      "receivablesByAge",
      "receivablesAgingTotal",
      "receivablesByCustomer",
    ],
    read: readReceivablesByAge,
  },
  {
    figures: [
      "payablesByAge",
      "approvedPayables",
      "receivedPayables",
      "disputedPayables",
    ],
    read: readPayablesByAge,
  },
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
    receivablesByCustomer: receivablesCustomers(
      data,
      currency,
      includeCurrent,
      locale,
      companyId,
      scope.recordsPage ?? 1,
      range,
    ),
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
  const { companyId, user, logger, locale, aging } = scope;
  const asOf = agingSnapshot(scope);
  const report = await PayablesAgingRepository.getPayablesAging(
    { companyId, currency: aging?.currency, agingDate: aging?.date, asOf },
    logger,
    user.id,
    locale,
  );
  if (!report.success) {
    return report;
  }
  const { approved, received, disputed, reportCurrency, reportDate } =
    report.data;
  const currency = reportCurrency ?? scope.currency;
  const amount = (age: keyof AgeTotals): number => approved.totals[age] / 100;
  const { t } = payablesTranslation.scopedT(locale);
  const link = {
    tool: "coa-payables-aging",
    label: t("title"),
    data: {
      companyId,
      currency,
      ...(aging?.date ? { agingDate: aging.date } : {}),
      ...(asOf ? { asOf } : {}),
    },
  };
  const day = new Date(reportDate);
  const range = aging?.usePeriod
    ? { from: day, to: nextAccountingDay(day) }
    : undefined;
  return success({
    payablesByAge: {
      ...byAge(
        scope,
        currency,
        Object.fromEntries(AGES.map((age) => [age, amount(age)])),
        link,
      ),
      ...(range ? { range: interval(range) } : {}),
    },
    approvedPayables: payablesTable(
      scope,
      "approved",
      approved,
      currency,
      range,
    ),
    receivedPayables: payablesTable(
      scope,
      "received",
      received,
      currency,
      range,
    ),
    ...(disputed.suppliers.length
      ? {
          disputedPayables: payablesTable(
            scope,
            "disputed",
            disputed,
            currency,
            range,
          ),
        }
      : {}),
  });
}

function payablesTable(
  { locale, recordsPage }: Scope,
  kind: "approved" | "received" | "disputed",
  section: PayablesAgingResponse["approved"],
  currency: string,
  range: { from: Date; to: Date } | undefined,
): Extract<SenseResult, { kind: "records" }> {
  const { start, end, currentPage } = accountingRecordsPage(
    section.suppliers.length,
    recordsPage ?? 1,
  );
  const { t } = payablesTranslation.scopedT(locale);
  const unit = moneyUnit(currency);
  const totalColumns = [...agingBuckets, "total"] as const;
  const amounts = (totals: AgeTotals): Record<string, number> =>
    Object.fromEntries(totalColumns.map((key) => [key, totals[key] / 100]));
  const evidenceColumns = [
    textColumn("bill", t("columns.billNumber")),
    textColumn("due", t("columns.dueDate")),
    numberColumn("amount", t("columns.total"), unit),
  ];
  return {
    kind: "records",
    columns: [
      textColumn("supplier", t("columns.supplier")),
      ...totalColumns.map((key) =>
        numberColumn(key, t(`columns.${key}`), unit),
      ),
    ],
    rows: section.suppliers.slice(start, end).map((supplier) => {
      const name = supplier.supplier || t("widget.unknownSupplier");
      return {
        key: supplier.key,
        cells: {
          supplier: supplier.supplierVat
            ? `${name} · ${supplier.supplierVat}`
            : name,
          ...amounts(supplier.totals),
        },
        tone: kind === "disputed" ? "critical" : undefined,
        detail: {
          label: t("widget.details", { supplier: name }),
          columns: evidenceColumns,
          rows: supplier.bills.map((bill) => ({
            key: bill.id,
            cells: {
              bill:
                bill.billNumber ||
                t("widget.datedBill", {
                  date: formatDocDate(bill.billDate, locale),
                }),
              due: bill.dueDate
                ? t("widget.due", { date: formatDocDate(bill.dueDate, locale) })
                : t("columns.undated"),
              amount: bill.amountCents / 100,
            },
            link: {
              tool: "payment-bill-get",
              urlPathParams: { billId: bill.id },
            },
          })),
        },
      };
    }),
    footer: { supplier: t("columns.total"), ...amounts(section.totals) },
    filteredTotal: section.suppliers.length,
    nextCursor: end < section.suppliers.length ? String(currentPage + 1) : null,
    ...(range ? { range: interval(range) } : {}),
    ...(section.suppliers.length === 0
      ? { note: `${t(`${kind}.empty`)}. ${t(`${kind}.emptyDescription`)}` }
      : {}),
  };
}
