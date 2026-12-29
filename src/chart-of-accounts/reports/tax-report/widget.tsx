"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { Span } from "next-vibe/ui/components/span";
import { H2 } from "next-vibe/ui/components/typography";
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
import { ReportControls } from "next-vibe/unified-ui/templates/report/controls";
import { CurrencySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/currency-select-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import type { JSX } from "react";

import { ReportRangeControl } from "@/finance/report-period-control";
import { exactVatPeriod } from "@/tax/vat-return/period";

import { formatAccountingDateInput } from "../../shared/calendar-date";
import {
  ReportCompanyPicker,
  ReportMenu,
  ReportReadState,
} from "../balance-sheet/report-controls";
import { reportAmountClass } from "../report-amount-class";
import { buildPeriodReportCsv } from "../report-csv";
import { AccountingReportCsvButton } from "../report-csv-button";
import type definition from "./definition";
import type { TaxReportResponseOutput } from "./definition";

interface TaxReportWidgetProps {
  field: (typeof definition.GET)["fields"];
}

type TaxLine = NonNullable<TaxReportResponseOutput["lines"]>[number];

function TaxLineRow({
  line,
  direction,
  formatAmount,
}: {
  line: TaxLine;
  direction: string;
  formatAmount: (value: number) => string;
}): JSX.Element {
  return (
    <Div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b px-3 py-2 last:border-b-0">
      <Div className="flex min-w-0 flex-col gap-0.5">
        <Span className="break-words text-sm">
          {line.taxRateCode} {line.taxRateName}
        </Span>
        <Span className="text-xs text-muted-foreground">{direction}</Span>
      </Div>
      <Span
        className={`text-right text-sm ${reportAmountClass(line.taxAmount)}`}
      >
        {formatAmount(line.taxAmount)}
      </Span>
    </Div>
  );
}

export function TaxReportWidget({
  field: { children },
}: TaxReportWidgetProps): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const navigation = useWidgetNavigation();
  const locale = useWidgetLocale();
  const response = useWidgetResponse();
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const showInputs = interactive && !responseOnly;
  const companyId = form.watch("companyId");
  const hasCompany = Boolean(companyId || data?.reportCompanyId);
  const requestedCurrency = form.watch("currency")?.trim().toUpperCase();
  const from = formatAccountingDateInput(form.watch("from"));
  const to = formatAccountingDateInput(form.watch("to"));
  const reportFrom = formatAccountingDateInput(data?.fromResponse);
  const reportTo = formatAccountingDateInput(data?.toResponse);
  const ready =
    response?.success !== false &&
    (!showInputs ||
      ((!companyId || data?.reportCompanyId === companyId) &&
        (!from || from === reportFrom) &&
        (!to || to === reportTo) &&
        (!requestedCurrency || data?.reportCurrency === requestedCurrency)));
  const formatAmount = (value: number): string =>
    formatMoney(value, data?.reportCurrency, locale);

  const vatLabel = (direction: TaxLine["direction"]): string =>
    t(
      direction === "output"
        ? "taxReport.response.vatCollected"
        : "taxReport.response.vatReclaimable",
    );
  const csvExport =
    ready &&
    data?.vatCollected !== undefined &&
    data.reportCurrency &&
    reportFrom &&
    reportTo
      ? buildPeriodReportCsv({
          report: "ledger-tax",
          companyName: data.reportCompanyName,
          fromDate: reportFrom,
          toDate: reportTo,
          currency: data.reportCurrency,
          headers: {
            company: t("taxReport.companyId.label"),
            from: t("taxReport.from.label"),
            to: t("taxReport.to.label"),
            currency: t("reports.currency"),
            section: t("reports.widget.section"),
            code: t("taxReport.response.taxRateCode"),
            account: t("taxReport.response.taxRateName"),
            amount: t("taxReport.response.taxAmount"),
          },
          sections: [
            ...(["output", "input"] as const).map((direction) => ({
              label: vatLabel(direction),
              rows: (data.lines ?? [])
                .filter((line) => line.direction === direction)
                .map((line) => ({
                  code: line.taxRateCode,
                  label: line.taxRateName,
                  amount: line.taxAmount,
                })),
            })),
            {
              label: t("reports.widget.summary"),
              rows: [
                { label: vatLabel("output"), amount: data.vatCollected },
                { label: vatLabel("input"), amount: data.vatReclaimable ?? 0 },
                {
                  label: t("taxReport.response.netVatPayable"),
                  amount: data.netVatPayable ?? 0,
                },
              ],
            },
          ],
        })
      : null;

  const handleOpenVatReturn = (): void => {
    void import("@/tax/vat-return/definition").then((mod) =>
      navigation.push(mod.default.GET, {
        data: {
          companyId: companyId || data?.reportCompanyId,
          period:
            reportFrom && reportTo
              ? exactVatPeriod(reportFrom, reportTo)
              : undefined,
        },
      }),
    );
  };

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("taxReport.title")}
        subtitle={t("taxReport.description")}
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
              <AccountingReportCsvButton report={csvExport} />
              <ReportMenu
                current="taxReport"
                companyId={companyId || data?.reportCompanyId}
                from={reportFrom}
                through={reportTo}
                currency={requestedCurrency || undefined}
              />
            </>
          )
        }
      />
      {showInputs && (
        <ReportControls collapsible={false}>
          <ReportCompanyPicker
            selectedId={companyId}
            reportId={data?.reportCompanyId}
            reportName={data?.reportCompanyName}
            onChange={(id) =>
              form.setValue("companyId", id, { shouldDirty: true })
            }
          />
          {hasCompany && (
            <>
              <ReportRangeControl
                fromLabel={t("taxReport.from.label")}
                toLabel={t("taxReport.to.label")}
                from={from ?? reportFrom}
                to={to ?? reportTo}
                defaultPreset="yearToDate"
                onChange={({ from: start, to: end }) => {
                  form.setValue("from", start, { shouldDirty: true });
                  form.setValue("to", end, { shouldDirty: true });
                }}
              />
              <Div className="w-52 max-w-full">
                <CurrencySelectFieldWidget
                  emptyIsCompanyCurrency
                  fieldName="currency"
                  field={{
                    ...children.currency,
                    description: undefined,
                    placeholder: "reports.widget.autoCurrency",
                  }}
                />
              </Div>
            </>
          )}
        </ReportControls>
      )}
      {hasCompany && response?.success !== false && (
        <FormAlertWidget field={{}} />
      )}
      {ready && data?.vatCollected !== undefined ? (
        <Div className="flex flex-col gap-4">
          <Div className="flex flex-col gap-3 rounded-lg border bg-card p-4">
            <Span className="break-words text-sm font-medium">
              {data.reportCompanyName}
            </Span>
            <Div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-foreground">
              {data.fromResponse && data.toResponse && (
                <Span>
                  {t("taxReport.widget.window", {
                    from: formatDocDate(data.fromResponse, locale),
                    to: formatDocDate(data.toResponse, locale),
                  })}
                </Span>
              )}
              {data.reportCurrency && (
                <Span>
                  {t("reports.currency")} {data.reportCurrency}
                </Span>
              )}
            </Div>
            <Div className="flex flex-col gap-1">
              <H2 className="text-sm font-medium text-muted-foreground">
                {t("taxReport.response.netVatPayable")}
              </H2>
              <Span
                className={`text-2xl font-semibold ${reportAmountClass(data.netVatPayable ?? 0)}`}
              >
                {formatAmount(data.netVatPayable ?? 0)}
              </Span>
            </Div>
            <Div className="grid max-w-xl grid-cols-2 gap-4 border-t pt-3">
              <Div className="flex min-w-0 flex-col justify-between gap-1">
                <Span className="text-xs text-muted-foreground">
                  {t("taxReport.response.vatCollected")}
                </Span>
                <Span
                  className={`font-medium ${reportAmountClass(data.vatCollected)}`}
                >
                  {formatAmount(data.vatCollected)}
                </Span>
              </Div>
              <Div className="flex min-w-0 flex-col justify-between gap-1">
                <Span className="text-xs text-muted-foreground">
                  {t("taxReport.response.vatReclaimable")}
                </Span>
                <Span
                  className={`font-medium ${reportAmountClass(data.vatReclaimable)}`}
                >
                  {formatAmount(data.vatReclaimable)}
                </Span>
              </Div>
            </Div>
          </Div>

          {showInputs && (
            <Div className="flex flex-wrap items-center gap-2">
              <Span className="text-sm text-muted-foreground">
                {t("taxReport.widget.vatReturnHint")}
              </Span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleOpenVatReturn}
              >
                {t("reports.nav.vatReturn")}
              </Button>
            </Div>
          )}
          {data.lines?.length ? (
            <Div className="max-w-4xl overflow-hidden rounded-md border">
              <H2 className="border-b bg-muted/50 px-3 py-2 text-sm font-semibold">
                {t("taxReport.widget.detailSection")}
              </H2>
              {data.lines.map((line) => (
                <TaxLineRow
                  key={line.accountId}
                  line={line}
                  direction={vatLabel(line.direction)}
                  formatAmount={formatAmount}
                />
              ))}
            </Div>
          ) : (
            <EmptyBlock
              size="compact"
              className="rounded-md border border-dashed"
              title={t("taxReport.widget.noData")}
            />
          )}
        </Div>
      ) : (
        <ReportReadState
          hasCompany={hasCompany}
          companyPrompt={t("taxReport.widget.selectCompany")}
          companyHint={t("taxReport.widget.scopeHint")}
        />
      )}
    </WidgetShell>
  );
}
