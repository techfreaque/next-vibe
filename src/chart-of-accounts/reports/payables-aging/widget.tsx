"use client";

import { CurrenciesArr } from "next-vibe/core/i18n/core/config";
import { SenseDashboardWidget } from "next-vibe/dataflow/dashboard/widget/dashboard";
import { Button } from "next-vibe/ui/components/button";
import { DatePicker } from "next-vibe/ui/components/date-picker";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { Label } from "next-vibe/ui/components/label";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import { P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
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
import {
  pickerDateFromUtcDay,
  utcDayFromPickerDate,
} from "next-vibe/unified-ui/widgets/form-fields/date-field/calendar-date";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { type JSX, useState } from "react";

import { useToolCompanyId } from "@/companies/_shared/workspace-company-context";
import { DocumentScopePicker } from "@/finance/document-list-ui";
import { reportDay } from "@/finance/report-period";
import { ReportAsOfControl } from "@/finance/report-period-control";

import { AccountingRecordsPager } from "../../figures/records-pager";
import { ReportMenu } from "../balance-sheet/report-controls";
import type definition from "./definition";
import { PAYABLES_RECORD_FIGURES } from "./layout";

export function PayablesAgingWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const response = useWidgetResponse();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const form = useWidgetForm<typeof definition.GET>();
  const toolCompanyId = useToolCompanyId();
  const { pop, canGoBack } = useWidgetNavigation();
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const showInputs = interactive && !responseOnly;
  const companyId = form.watch("companyId");
  const reportCompanyId = companyId || data?.reportCompanyId || undefined;
  const isActiveCompany = Boolean(
    reportCompanyId && toolCompanyId === reportCompanyId,
  );
  const currency = form.watch("currency");
  const agingDate = form.watch("agingDate");
  const asOf = form.watch("asOf");
  const [today] = useState(() => new Date().toISOString().slice(0, 10));
  const visibleDate = agingDate ?? data?.reportDate ?? today;
  const reportCurrency = data?.reportCurrency;
  const ready =
    data &&
    reportCurrency &&
    (!showInputs ||
      ((!companyId || data.reportCompanyId === companyId) &&
        (!currency || currency === reportCurrency) &&
        (asOf
          ? asOf === data.balancesAsOf
          : !data.balancesAsOf &&
            (!agingDate || agingDate === data.reportDate))));
  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("title")}
        subtitle={t("description")}
        backButton={
          canGoBack && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => pop()}
              aria-label={t("widget.back")}
            >
              <ChevronLeft className="size-4" />
            </Button>
          )
        }
        actions={
          interactive && (
            <ReportMenu
              current="payables"
              companyId={reportCompanyId}
              through={asOf ?? visibleDate}
              currency={currency ?? reportCurrency ?? undefined}
              balancesAsOf={asOf}
            />
          )
        }
      />
      {showInputs && (
        <Div className="flex flex-wrap items-end gap-3">
          {!isActiveCompany && (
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
          )}
          <Div className="flex min-w-36 flex-col gap-1.5">
            <Label htmlFor="payables-currency">{t("currency.label")}</Label>
            <Select<string>
              value={currency ?? "default"}
              onValueChange={(value) =>
                form.setValue(
                  "currency",
                  CurrenciesArr.find((code) => code === value),
                  { shouldDirty: true },
                )
              }
            >
              <SelectTrigger id="payables-currency">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="default">{t("currency.default")}</SelectItem>
                {CurrenciesArr.map((code) => (
                  <SelectItem key={code} value={code}>
                    {t(`currency.codes.${code}`)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Div>
          {!asOf && (
            <ReportAsOfControl
              label={t("agingDate.label")}
              day={visibleDate}
              onChange={(day) =>
                form.setValue("agingDate", reportDay(day), {
                  shouldDirty: true,
                })
              }
            />
          )}
          <Div className="flex min-w-0 flex-col gap-1.5 @sm:w-44">
            <Label htmlFor="payables-balances-as-of">{t("asOf.label")}</Label>
            <DatePicker
              id="payables-balances-as-of"
              locale={locale}
              value={pickerDateFromUtcDay(asOf)}
              onChange={(picked) => {
                const day = utcDayFromPickerDate(picked);
                form.setValue("asOf", day ? reportDay(day) : undefined, {
                  shouldDirty: true,
                });
              }}
            />
          </Div>
        </Div>
      )}
      <FormAlertWidget field={{}} />
      {response?.success === false ? null : ready ? (
        <>
          <P className="text-sm text-muted-foreground">
            {t("widget.asOf", { date: formatDocDate(data.reportDate, locale) })}
          </P>
          {data.view && (
            <SenseDashboardWidget
              inline
              visibleBlock={({ id, source }) =>
                source.figure !== "disputedPayables" ||
                Boolean(
                  data.view?.blocks.some(
                    (block) =>
                      block.id === id && (block.result || block.problem),
                  ),
                )
              }
              footer={
                showInputs ? (
                  <AccountingRecordsPager
                    view={data.view}
                    figures={PAYABLES_RECORD_FIGURES}
                    page={form.watch("recordsPage") ?? 1}
                    onPage={(page) =>
                      form.setValue("recordsPage", page, { shouldDirty: true })
                    }
                  />
                ) : undefined
              }
            />
          )}
        </>
      ) : data && !reportCompanyId ? (
        <EmptyBlock title={t("company.choose")} message={t("company.empty")} />
      ) : (
        <LoadingBlock message={t("widget.loading")} />
      )}
    </WidgetShell>
  );
}
