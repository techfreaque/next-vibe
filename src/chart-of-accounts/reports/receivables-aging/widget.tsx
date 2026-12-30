"use client";

import { CurrenciesArr } from "next-vibe/core/i18n/core/config";
import { AnalyticsSegmented } from "next-vibe/ui/components/analytics";
import { Button } from "next-vibe/ui/components/button";
import { DatePicker } from "next-vibe/ui/components/date-picker";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { Label } from "next-vibe/ui/components/label";
import { ListItem } from "next-vibe/ui/components/list-item";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import { Span } from "next-vibe/ui/components/span";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetResponse,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { currencyDisplayNames } from "next-vibe/unified-ui/widgets/form-fields/currency-select-field/currencies";
import {
  pickerDateFromUtcDay,
  utcDayFromPickerDate,
} from "next-vibe/unified-ui/widgets/form-fields/date-field/calendar-date";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useState } from "react";

import { useToolCompanyId } from "@/companies/_shared/workspace-company-context";
import { DocumentScopePicker } from "@/finance/document-list-ui";
import { reportDay } from "@/finance/report-period";
import { ReportAsOfControl } from "@/finance/report-period-control";
import { OVERDUE_INVOICE_FILTER } from "@/payment/invoice/list/filters";

import { ReportMenu } from "../balance-sheet/report-controls";
import type definition from "./definition";
import type { ReceivablesAgingResponseOutput } from "./definition";

export function ReceivablesAgingWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const response = useWidgetResponse();
  const locale = useWidgetLocale();
  const currencyNames = currencyDisplayNames(locale);
  const navigation = useWidgetNavigation();
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const showInputs = interactive && !responseOnly;
  const toolCompanyId = useToolCompanyId();
  const companyId = form.watch("companyId");
  const reportCompanyId = companyId || data?.reportCompanyId || undefined;
  const isActiveCompany = Boolean(
    reportCompanyId && toolCompanyId === reportCompanyId,
  );
  const currency = form.watch("currency");
  const currencyValue = currency || data?.reportCurrency || undefined;
  const date = form.watch("asOfDate");
  const asOf = form.watch("asOf");
  const [expanded, setExpanded] = useState<string>();
  const [view, setView] = useState<"overdue" | "all">("overdue");
  const overdueOnly = showInputs && view === "overdue";
  const reportDate = data?.asOfDateResponse
    ? new Date(data.asOfDateResponse)
    : null;
  const ready =
    response?.success !== false &&
    data?.reportCurrency &&
    (!showInputs ||
      ((!companyId || data.reportCompanyId === companyId) &&
        (!currency || currency === data.reportCurrency) &&
        (asOf
          ? asOf === data.balancesAsOf
          : !data.balancesAsOf &&
            (!date || date === reportDate?.toISOString().slice(0, 10)))));
  const bands = [
    {
      key: "current",
      items: data?.bucketsCurrentItems ?? [],
      total: data?.totalsCurrent ?? 0,
    },
    {
      key: "days1to30",
      items: data?.bucketsDays1to30Items ?? [],
      total: data?.totalsDays1to30 ?? 0,
    },
    {
      key: "days31to60",
      items: data?.bucketsDays31to60Items ?? [],
      total: data?.totalsDays31to60 ?? 0,
    },
    {
      key: "days61to90",
      items: data?.bucketsDays61to90Items ?? [],
      total: data?.totalsDays61to90 ?? 0,
    },
    {
      key: "over90",
      items: data?.bucketsOver90Items ?? [],
      total: data?.totalsOver90 ?? 0,
    },
  ] as const;
  type Item = ReceivablesAgingResponseOutput["bucketsCurrentItems"][number];
  const customers = new Map<
    string,
    { id: string; name: string; bands: number[]; total: number; items: Item[] }
  >();
  for (const [index, band] of bands.entries()) {
    if (overdueOnly && index === 0) {
      continue;
    }
    for (const item of band.items) {
      const id = item.customerKey ?? item.customerId ?? item.invoiceId;
      const customer = customers.get(id) ?? {
        id,
        name:
          item.customerName ??
          item.invoiceNumber ??
          t("receivablesAging.response.invoiceId"),
        bands: [0, 0, 0, 0, 0],
        total: 0,
        items: [],
      };
      const cents = Math.round(item.amount * 100);
      customer.bands[index] += cents;
      customer.total += cents;
      customer.items.push(item);
      customers.set(id, customer);
    }
  }
  const ordered = [...customers.values()].toSorted(
    (a, b) => b.total - a.total || a.name.localeCompare(b.name, locale),
  );

  const denomination = data?.reportCurrency;
  const money = (amount: number): string =>
    denomination ? formatMoney(amount, denomination, locale) : "";
  const openInvoice = (id: string): void => {
    void import("@/payment/invoice/[invoiceId]/get/definition").then((mod) =>
      navigation.push(mod.default.GET, { urlPathParams: { invoiceId: id } }),
    );
  };
  const openInvoices = (): void => {
    void import("@/payment/invoice/list/definition").then((mod) =>
      navigation.push(mod.default.GET, {
        data: {
          companyId: reportCompanyId,
          status: overdueOnly ? OVERDUE_INVOICE_FILTER : undefined,
        },
      }),
    );
  };
  const toggleCustomer = (id: string): void =>
    setExpanded((previous) => (previous === id ? undefined : id));
  const invoices = (items: Item[]): JSX.Element => (
    <Div className="flex flex-col gap-1">
      {items.map((item, index) => (
        <ListItem
          key={`${item.invoiceId}:${index}`}
          className="border-0"
          wrapTitle
          wrapSubtitle
          title={item.invoiceNumber ?? t("receivablesAging.response.invoiceId")}
          subtitle={
            item.dueDate
              ? `${t("receivablesAging.response.dueDate")} ${formatDocDate(item.dueDate, locale)}`
              : undefined
          }
          meta={<Span className="tabular-nums">{money(item.amount)}</Span>}
          onClick={interactive ? () => openInvoice(item.invoiceId) : undefined}
        />
      ))}
    </Div>
  );
  const [today] = useState(() => new Date().toISOString().slice(0, 10));
  const visibleDate = date || reportDate?.toISOString().slice(0, 10) || today;
  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("receivablesAging.title")}
        subtitle={t("receivablesAging.description")}
        backButton={
          interactive && navigation.canGoBack ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => navigation.pop()}
            >
              <ChevronLeft className="h-4 w-4" />
              {t("journalList.widget.back")}
            </Button>
          ) : undefined
        }
        actions={
          interactive && (
            <>
              <Button type="button" size="sm" onClick={openInvoices}>
                {t("receivablesAging.widget.viewInvoices")}
              </Button>
              <ReportMenu
                current="receivables"
                companyId={reportCompanyId}
                through={asOf ?? visibleDate}
                currency={currency ?? denomination ?? undefined}
                balancesAsOf={asOf}
              />
            </>
          )
        }
      />
      {showInputs && (
        <SectionGroup
          title={t("receivablesAging.widget.options")}
          collapsible={Boolean(reportCompanyId)}
          defaultOpen={false}
        >
          <Div className="flex flex-wrap items-end gap-3">
            {!isActiveCompany && (
              <Div className="flex min-w-40 flex-col gap-1">
                <Span className="text-sm font-medium">
                  {t("receivablesAging.companyId.label")}
                </Span>
                <DocumentScopePicker
                  kind="company"
                  required
                  value={reportCompanyId}
                  appliedLabel={
                    data?.reportCompanyId === reportCompanyId
                      ? data?.reportCompanyName
                      : undefined
                  }
                  onSelect={(id) =>
                    form.setValue("companyId", id, { shouldDirty: true })
                  }
                />
              </Div>
            )}
            <Div className="min-w-28">
              <Label htmlFor="aging-currency">
                {t("receivablesAging.response.currency")}
              </Label>
              <Select
                value={currency || denomination || ""}
                onValueChange={(value: string) => {
                  const code = CurrenciesArr.find(
                    (candidate) => candidate === value,
                  );
                  if (code) {
                    form.setValue("currency", code, { shouldDirty: true });
                  }
                }}
              >
                <SelectTrigger id="aging-currency">
                  <SelectValue
                    placeholder={t("receivablesAging.response.currency")}
                  >
                    {currencyValue
                      ? currencyNames.of(currencyValue)
                      : undefined}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {CurrenciesArr.map((code) => (
                    <SelectItem key={code} value={code}>
                      {currencyNames.of(code)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Div>
            {!asOf && (
              <ReportAsOfControl
                label={t("receivablesAging.asOfDate.label")}
                day={visibleDate}
                onChange={(day) =>
                  form.setValue("asOfDate", reportDay(day), {
                    shouldDirty: true,
                  })
                }
              />
            )}
            <Div className="flex min-w-0 flex-col gap-1.5 @sm:w-44">
              <Label htmlFor="aging-balances-as-of">
                {t("receivablesAging.widget.past")}
              </Label>
              <DatePicker
                id="aging-balances-as-of"
                locale={locale}
                value={pickerDateFromUtcDay(asOf)}
                onChange={(picked) => {
                  const day = utcDayFromPickerDate(picked);
                  form.setValue("asOf", day ? reportDay(day) : undefined, {
                    shouldDirty: true,
                  });
                }}
              />
              <Span className="text-xs text-muted-foreground">
                {t("receivablesAging.widget.pastHint")}
              </Span>
            </Div>
            <SubmitButtonWidget<typeof definition.GET>
              label={t("receivablesAging.widget.update")}
              field={{
                text: "reports.widget.run",
                loadingText: "reports.widget.running",
                size: "sm",
                className: "w-auto",
              }}
            />
          </Div>
        </SectionGroup>
      )}
      <FormAlertWidget field={{}} />
      {ready && data && denomination && (
        <>
          <Div className="flex flex-wrap items-end justify-between gap-3">
            <Div className="flex flex-col gap-1">
              <Span className="text-sm text-muted-foreground">
                {overdueOnly
                  ? t("receivablesAging.widget.overdueAmount")
                  : t("receivablesAging.title")}
              </Span>
              <Span className="text-3xl font-semibold tabular-nums">
                {money(
                  overdueOnly
                    ? data.totalsTotal - data.totalsCurrent
                    : data.totalsTotal,
                )}
              </Span>
            </Div>
            {showInputs && (
              <AnalyticsSegmented<"overdue" | "all">
                label={t("receivablesAging.title")}
                value={view}
                onSelect={(next) => {
                  setExpanded(undefined);
                  setView(next);
                }}
                options={[
                  {
                    value: "overdue",
                    label: t("receivablesAging.widget.overdue"),
                  },
                  { value: "all", label: t("receivablesAging.widget.allOpen") },
                ]}
              />
            )}
          </Div>
          {ordered.length === 0 ? (
            <EmptyBlock
              size="compact"
              className="rounded-md border border-dashed"
              title={
                overdueOnly
                  ? t("receivablesAging.widget.empty")
                  : t("receivablesAging.widget.noData")
              }
              action={
                showInputs
                  ? {
                      label: t("receivablesAging.widget.viewInvoices"),
                      onClick: openInvoices,
                      variant: "outline",
                    }
                  : undefined
              }
            />
          ) : (
            <>
              <RecordTable
                label={t("receivablesAging.title")}
                columns={[
                  {
                    id: "customer",
                    label: t("receivablesAging.response.customerId"),
                  },
                  ...bands
                    .filter((band) => !overdueOnly || band.key !== "current")
                    .map((band) => ({
                      id: band.key,
                      label: t(`receivablesAging.response.${band.key}`),
                      numeric: true,
                    })),
                  {
                    id: "total",
                    label: t("receivablesAging.response.total"),
                    numeric: true,
                  },
                ]}
                rows={ordered.map((customer) => {
                  const name = (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      aria-expanded={expanded === customer.id}
                      className="h-auto min-h-8 whitespace-normal text-start"
                      onClick={() => toggleCustomer(customer.id)}
                    >
                      {customer.name}
                    </Button>
                  );
                  const amounts = Object.fromEntries(
                    bands.map((band, i) => [
                      band.key,
                      money(customer.bands[i] / 100),
                    ]),
                  );
                  return {
                    id: customer.id,
                    cells: {
                      customer: name,
                      ...amounts,
                      total: money(customer.total / 100),
                    },
                    expanded:
                      expanded === customer.id
                        ? invoices(customer.items)
                        : undefined,
                  };
                })}
                footer={{
                  customer: t("receivablesAging.widget.totalRow"),
                  ...Object.fromEntries(
                    bands.map((band) => [band.key, money(band.total)]),
                  ),
                  total: money(
                    overdueOnly
                      ? data.totalsTotal - data.totalsCurrent
                      : data.totalsTotal,
                  ),
                }}
                compact={
                  <Div className="flex flex-col divide-y rounded-lg border bg-card">
                    {ordered.map((customer) => (
                      <Div key={customer.id}>
                        <ListItem
                          title={customer.name}
                          wrapTitle
                          wrapSubtitle
                          selected={expanded === customer.id}
                          trailing={
                            <Span className="font-medium tabular-nums">
                              {money(customer.total / 100)}
                            </Span>
                          }
                          subtitle={bands
                            .flatMap((band, i) =>
                              customer.bands[i]
                                ? [
                                    `${t(`receivablesAging.response.${band.key}`)} · ${money(customer.bands[i] / 100)}`,
                                  ]
                                : [],
                            )
                            .join(" / ")}
                          onClick={() => toggleCustomer(customer.id)}
                        />
                        {(!interactive || expanded === customer.id) &&
                          invoices(customer.items)}
                      </Div>
                    ))}
                  </Div>
                }
              />
            </>
          )}
        </>
      )}
      {!ready &&
        response?.success !== false &&
        !reportCompanyId &&
        showInputs && (
          <EmptyBlock title={t("receivablesAging.widget.selectCompany")} />
        )}
    </WidgetShell>
  );
}
