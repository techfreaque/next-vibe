"use client";

import { CurrenciesArr } from "next-vibe/core/i18n/core/config";
import { SenseDashboardWidget } from "next-vibe/dataflow/dashboard/widget/dashboard";
import { AnalyticsSegmented } from "next-vibe/ui/components/analytics";
import { Button } from "next-vibe/ui/components/button";
import { DatePicker } from "next-vibe/ui/components/date-picker";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { Label } from "next-vibe/ui/components/label";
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
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetOnSubmit,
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

import { AccountingRecordsPager } from "../../figures/records-pager";
import { ReportMenu } from "../balance-sheet/report-controls";
import type definition from "./definition";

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
  const submit = useWidgetOnSubmit();
  const overdueOnly = !form.watch("includeCurrent");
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
  const denomination = data?.reportCurrency;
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
            {showInputs && (
              <AnalyticsSegmented<"overdue" | "all">
                label={t("receivablesAging.title")}
                value={overdueOnly ? "overdue" : "all"}
                onSelect={(next) => {
                  form.setValue("recordsPage", 1, { shouldDirty: true });
                  form.setValue("includeCurrent", next === "all", {
                    shouldDirty: true,
                  });
                  submit?.();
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
          {data.view && (
            <SenseDashboardWidget
              inline
              footer={
                showInputs ? (
                  <AccountingRecordsPager
                    view={data.view}
                    figures={["receivablesByCustomer"]}
                    page={form.watch("recordsPage") ?? 1}
                    onPage={(page) => {
                      form.setValue("recordsPage", page, { shouldDirty: true });
                      submit?.();
                    }}
                  />
                ) : undefined
              }
            />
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
