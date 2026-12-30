import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  context,
  dateColumn,
  moneyUnit,
  numberColumn,
  textColumn,
} from "next-vibe/dataflow/dashboard/figures";
import type { SenseResult } from "next-vibe/dataflow/views/contracts/schema";

import { OVERDUE_INVOICE_FILTER } from "@/payment/invoice/list/filters";

import { accountingRecordsPage } from "../../figures/records-page";
import { scopedTranslation } from "../../i18n";
import type { ReceivablesAgingResponseOutput } from "./definition";

type Records = Extract<SenseResult, { kind: "records" }>;
type Invoice = ReceivablesAgingResponseOutput["bucketsCurrentItems"][number];

export function receivablesCustomers(
  report: ReceivablesAgingResponseOutput,
  currency: string,
  includeCurrent: boolean,
  locale: CountryLanguage,
  companyId: string,
  page: number,
  range?: { from: Date; to: Date },
): Records {
  const { t } = scopedTranslation.scopedT(locale);
  const unit = moneyUnit(currency);
  const bands = [
    ...(includeCurrent
      ? [
          {
            key: "current",
            items: report.bucketsCurrentItems,
            total: report.totalsCurrent,
          } as const,
        ]
      : []),
    {
      key: "days1to30",
      items: report.bucketsDays1to30Items,
      total: report.totalsDays1to30,
    },
    {
      key: "days31to60",
      items: report.bucketsDays31to60Items,
      total: report.totalsDays31to60,
    },
    {
      key: "days61to90",
      items: report.bucketsDays61to90Items,
      total: report.totalsDays61to90,
    },
    {
      key: "over90",
      items: report.bucketsOver90Items,
      total: report.totalsOver90,
    },
  ] as const;
  const customers = new Map<
    string,
    {
      key: string;
      name: string;
      cents: number;
      amounts: Record<string, number>;
      invoices: Invoice[];
    }
  >();
  for (const { key: band, items } of bands) {
    for (const invoice of items) {
      const key =
        invoice.customerKey ?? invoice.customerId ?? invoice.invoiceId;
      const customer = customers.get(key) ?? {
        key,
        name:
          invoice.customerName ??
          invoice.invoiceNumber ??
          t("receivablesAging.response.invoiceId"),
        cents: 0,
        amounts: {},
        invoices: [],
      };
      const cents = Math.round(invoice.amount * 100);
      customer.cents += cents;
      customer.amounts[band] = (customer.amounts[band] ?? 0) + cents;
      customer.invoices.push(invoice);
      customers.set(key, customer);
    }
  }

  const customerCount = customers.size;
  const { start, end, currentPage } = accountingRecordsPage(
    customerCount,
    page,
  );
  const evidenceColumns = [
    textColumn("invoice", t("receivablesAging.response.invoiceId")),
    dateColumn("due", t("receivablesAging.response.dueDate")),
    numberColumn("amount", t("receivablesAging.response.amount"), unit),
  ];
  const customerLabel = t("receivablesAging.response.customerId");
  return {
    kind: "records",
    columns: [
      textColumn("customer", customerLabel),
      ...bands.map(({ key }) =>
        numberColumn(key, t(`receivablesAging.response.${key}`), unit),
      ),
      numberColumn("total", t("receivablesAging.response.total"), unit),
    ],
    rows: [...customers.values()]
      .toSorted(
        (a, b) => b.cents - a.cents || a.name.localeCompare(b.name, locale),
      )
      .slice(start, end)
      .map((customer) => ({
        key: customer.key,
        cells: {
          customer: customer.name,
          ...Object.fromEntries(
            bands.map(({ key }) => [key, (customer.amounts[key] ?? 0) / 100]),
          ),
          total: customer.cents / 100,
        },
        detail: {
          label: `${customerLabel} · ${customer.name}`,
          columns: evidenceColumns,
          rows: customer.invoices.map((item, index) => ({
            key: `${item.invoiceId}:${index}`,
            cells: {
              invoice:
                item.invoiceNumber ?? t("receivablesAging.response.invoiceId"),
              due: item.dueDate ? new Date(item.dueDate).toISOString() : null,
              amount: item.amount,
            },
            link: {
              tool: "payment-invoice-get",
              urlPathParams: { invoiceId: item.invoiceId },
            },
          })),
        },
      })),
    footer: {
      customer: t("receivablesAging.widget.totalRow"),
      ...Object.fromEntries(bands.map(({ key, total }) => [key, total])),
      total:
        bands.reduce((cents, { total }) => cents + Math.round(total * 100), 0) /
        100,
    },
    filteredTotal: customerCount,
    nextCursor: end < customerCount ? String(currentPage + 1) : null,
    ...context({
      range,
      note:
        customerCount === 0
          ? t(
              includeCurrent
                ? "receivablesAging.widget.noData"
                : "receivablesAging.widget.empty",
            )
          : undefined,
      link: {
        tool: "payment-invoice-list",
        label: t("receivablesAging.widget.viewInvoices"),
        data: {
          companyId,
          ...(includeCurrent ? {} : { status: OVERDUE_INVOICE_FILTER }),
        },
      },
    }),
  };
}
