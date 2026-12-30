"use client";

import { SenseDashboardWidget } from "next-vibe/dataflow/dashboard/widget/dashboard";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "next-vibe/ui/components/alert";
import { Button } from "next-vibe/ui/components/button";
import { DatePicker } from "next-vibe/ui/components/date-picker";
import { Div } from "next-vibe/ui/components/div";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "next-vibe/ui/components/dropdown-menu";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { Label } from "next-vibe/ui/components/label";
import { Span } from "next-vibe/ui/components/span";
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
import { ReportControls } from "next-vibe/unified-ui/templates/report/controls";
import { CurrencySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/currency-select-field/widget";
import {
  pickerDateFromUtcDay,
  utcDayFromPickerDate,
} from "next-vibe/unified-ui/widgets/form-fields/date-field/calendar-date";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { type JSX, useId, useMemo } from "react";

import { DocumentTextExportButton } from "@/finance/document-text-export";
import { ReportRangeControl } from "@/finance/report-period-control";

import { AccountingRecordsPager } from "../../figures/records-pager";
import { formatAccountingDateInput } from "../../shared/calendar-date";
import {
  ReportCompanyPicker,
  ReportReadState,
} from "../balance-sheet/report-controls";
import type definition from "./definition";
import type { FinancialAnalysisResponseOutput } from "./definition";
import { formatNumberLocale } from "./format";
import { buildFinancialAnalysisCsv } from "./model";

interface FinancialAnalysisWidgetProps {
  field: (typeof definition.GET)["fields"];
}

export function FinancialAnalysisWidget({
  field: { children },
}: FinancialAnalysisWidgetProps): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const navigation = useWidgetNavigation();
  const form = useWidgetForm<typeof definition.GET>();
  const locale = useWidgetLocale();
  const response = useWidgetResponse();
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const showInputs = interactive && !responseOnly;

  const compareFromId = useId();
  const compareToId = useId();

  const companyId = form.watch("companyId");
  const hasCompany = Boolean(companyId || data?.reportCompanyId);
  const requestedCurrency = form.watch("currency")?.trim().toUpperCase();
  const from = formatAccountingDateInput(form.watch("from"));
  const to = formatAccountingDateInput(form.watch("to"));
  const compareFrom = formatAccountingDateInput(form.watch("compareFrom"));
  const compareTo = formatAccountingDateInput(form.watch("compareTo"));

  const ready =
    response?.success !== false &&
    (!showInputs ||
      ((!companyId || data?.reportCompanyId === companyId) &&
        (!from || from === formatAccountingDateInput(data?.fromResponse)) &&
        (!to || to === formatAccountingDateInput(data?.toResponse)) &&
        (!compareFrom ||
          compareFrom ===
            formatAccountingDateInput(data?.compareFromResponse)) &&
        (!compareTo ||
          compareTo === formatAccountingDateInput(data?.compareToResponse)) &&
        (!requestedCurrency || data?.reportCurrency === requestedCurrency)));

  const activeCompanyId = companyId || data?.reportCompanyId;

  const handleOpenProfitLoss = (): void => {
    void (async (): Promise<void> => {
      const def = await import("../profit-loss/definition");
      const startDay = formatAccountingDateInput(data?.fromResponse) ?? from;
      const endDay = formatAccountingDateInput(data?.toResponse) ?? to;
      navigation.push(def.default.GET, {
        data: {
          companyId: activeCompanyId,
          currency: requestedCurrency || undefined,
          from: startDay ? new Date(`${startDay}T00:00:00.000Z`) : undefined,
          to: endDay ? new Date(`${endDay}T00:00:00.000Z`) : undefined,
        },
      });
    })();
  };

  const handleOpenBalanceSheet = (): void => {
    void import("../balance-sheet/definition").then((mod) =>
      navigation.push(mod.default.GET, {
        data: { companyId: activeCompanyId },
      }),
    );
  };

  const handleOpenCashFlow = (): void => {
    void (async (): Promise<void> => {
      const def = await import("../cash-flow/definition");
      const startDay = formatAccountingDateInput(data?.fromResponse) ?? from;
      const endDay = formatAccountingDateInput(data?.toResponse) ?? to;
      navigation.push(def.default.GET, {
        data: {
          companyId: activeCompanyId,
          currency: requestedCurrency || undefined,
          from: startDay ? new Date(`${startDay}T00:00:00.000Z`) : undefined,
          to: endDay ? new Date(`${endDay}T00:00:00.000Z`) : undefined,
        },
      });
    })();
  };

  const handleOpenTrialBalance = (): void => {
    void import("../trial-balance/definition").then((mod) =>
      navigation.push(mod.default.GET, {
        data: { companyId: activeCompanyId },
      }),
    );
  };

  const handleOpenPostingReview = (): void => {
    void import("../posting-review/definition").then((mod) =>
      navigation.push(mod.default.GET, {
        data: { companyId: activeCompanyId },
      }),
    );
  };

  const csvExport = useMemo(() => {
    if (!ready || !data || !data.liquidity) {
      return null;
    }
    const reportData: FinancialAnalysisResponseOutput = data;
    const fromDay =
      formatAccountingDateInput(reportData.fromResponse) ?? "start";
    const toDay = formatAccountingDateInput(reportData.toResponse) ?? "end";
    const compareFromDay =
      formatAccountingDateInput(reportData.compareFromResponse) ??
      "prior-start";
    const compareToDay =
      formatAccountingDateInput(reportData.compareToResponse) ?? "prior-end";

    return buildFinancialAnalysisCsv({
      companyName: reportData.reportCompanyName,
      fromDate: fromDay,
      toDate: toDay,
      compareFromDate: compareFromDay,
      compareToDate: compareToDay,
      currency: reportData.reportCurrency,
      headers: {
        company: t("companyId.label"),
        from: t("from.label"),
        to: t("to.label"),
        compareFrom: t("compareFrom.label"),
        compareTo: t("compareTo.label"),
        currency: t("currency.label"),
        section: t("widget.sectionCol"),
        metric: t("widget.colMetric"),
        unit: t("widget.csvUnitCol"),
        current: t("widget.colCurrent"),
        prior: t("widget.colPrior"),
        delta: t("widget.colDelta"),
      },
      units: {
        ratio: t("widget.csvUnitRatio"),
        percent: t("widget.csvUnitPercent"),
        currency: t("widget.csvUnitCurrency"),
        days: t("widget.csvUnitDays"),
        score: t("widget.csvUnitScore"),
      },
      sections: {
        liquidity: t("widget.sectionLiquidity"),
        profitability: t("widget.sectionProfitability"),
        debt: t("widget.sectionDebt"),
        efficiency: t("widget.sectionEfficiency"),
        dupont: t("widget.sectionDupont"),
        verticalPnl: t("widget.sectionVerticalPnl"),
        verticalBs: t("widget.sectionVerticalBs"),
        riskScores: t("widget.sectionRiskScores"),
      },
      metrics: {
        cashRatio: t("response.cashRatio"),
        quickRatio: t("response.quickRatio"),
        currentRatio: t("response.currentRatio"),
        netWorkingCapital: t("response.netWorkingCapital"),
        operatingWorkingCapital: t("response.operatingWorkingCapital"),
        grossMargin: t("response.grossMargin"),
        operatingMargin: t("response.operatingMargin"),
        ebit: t("response.ebit"),
        ebitda: t("response.ebitda"),
        ebitdaMargin: t("response.ebitdaMargin"),
        netMargin: t("response.netMargin"),
        roa: t("response.roa"),
        roe: t("response.roe"),
        roce: t("response.roce"),
        debtRatio: t("response.debtRatio"),
        equityRatio: t("response.equityRatio"),
        debtToEquity: t("response.debtToEquity"),
        netDebt: t("response.netDebt"),
        debtToEbitda: t("response.debtToEbitda"),
        interestCoverage: t("response.interestCoverage"),
        assetTurnover: t("response.assetTurnover"),
        inventoryTurnover: t("response.inventoryTurnover"),
        receivablesTurnover: t("response.receivablesTurnover"),
        payablesTurnover: t("response.payablesTurnover"),
        dso: t("response.dso"),
        dio: t("response.dio"),
        dpo: t("response.dpo"),
        cashConversionCycle: t("response.cashConversionCycle"),
        netProfitMargin: t("response.netProfitMargin"),
        equityMultiplier: t("response.equityMultiplier"),
        reconstructedRoe: t("response.reconstructedRoe"),
        altmanZPrime: t("response.altmanZPrime"),
        in05: t("response.in05"),
        taffler: t("response.taffler"),
      },
      report: reportData,
    });
  }, [data, ready, t]);

  const reportActions = interactive ? (
    <Div className="flex flex-wrap items-center gap-2">
      {csvExport && (
        <DocumentTextExportButton
          variant="outline"
          filename={csvExport.filename}
          content={csvExport.content}
          mimeType="text/csv;charset=utf-8"
          downloadLabel={t("widget.downloadCsv")}
          copyLabel={t("widget.copyCsv")}
          copiedLabel={t("widget.copiedCsv")}
          copyErrorLabel={t("widget.copyFailed")}
        />
      )}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button type="button" variant="outline" size="sm">
            {t("widget.switchReport")}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onSelect={handleOpenProfitLoss}>
            {t("widget.navProfitLoss")}
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={handleOpenBalanceSheet}>
            {t("widget.navBalanceSheet")}
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={handleOpenCashFlow}>
            {t("widget.navCashFlow")}
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={handleOpenTrialBalance}>
            {t("widget.navTrialBalance")}
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={handleOpenPostingReview}>
            {t("widget.navPostingReview")}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </Div>
  ) : undefined;

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("title")}
        subtitle={t("description")}
        backButton={
          interactive && navigation.canGoBack ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => navigation.pop()}
            >
              <ChevronLeft className="h-4 w-4" />
              {t("widget.back")}
            </Button>
          ) : undefined
        }
        actions={reportActions}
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
          <Div className="w-40">
            <CurrencySelectFieldWidget
              emptyIsCompanyCurrency
              fieldName="currency"
              field={{
                ...children.currency,
                description: undefined,
                placeholder: "currency.placeholder",
              }}
            />
          </Div>
          <ReportRangeControl
            fromLabel={t("from.label")}
            toLabel={t("to.label")}
            from={from ?? formatAccountingDateInput(data?.fromResponse)}
            to={to ?? formatAccountingDateInput(data?.toResponse)}
            defaultPreset="yearToDate"
            onChange={({ from: start, to: end }) => {
              form.setValue("from", start, { shouldDirty: true });
              form.setValue("to", end, { shouldDirty: true });
            }}
          />
          <Div className="flex flex-wrap items-end gap-2">
            <Div className="flex min-w-0 flex-col gap-1.5 @sm:w-44">
              <Label htmlFor={compareFromId}>{t("compareFrom.label")}</Label>
              <DatePicker
                id={compareFromId}
                locale={locale}
                value={pickerDateFromUtcDay(
                  compareFrom ??
                    formatAccountingDateInput(data?.compareFromResponse),
                )}
                onChange={(date) =>
                  form.setValue("compareFrom", utcDayFromPickerDate(date), {
                    shouldDirty: true,
                  })
                }
              />
            </Div>
            <Div className="flex min-w-0 flex-col gap-1.5 @sm:w-44">
              <Label htmlFor={compareToId}>{t("compareTo.label")}</Label>
              <DatePicker
                id={compareToId}
                locale={locale}
                value={pickerDateFromUtcDay(
                  compareTo ??
                    formatAccountingDateInput(data?.compareToResponse),
                )}
                onChange={(date) =>
                  form.setValue("compareTo", utcDayFromPickerDate(date), {
                    shouldDirty: true,
                  })
                }
              />
            </Div>
          </Div>
        </ReportControls>
      )}

      {hasCompany && response?.success !== false && (
        <FormAlertWidget field={{}} />
      )}

      {ready && data && data.liquidity ? (
        <Div className="flex flex-col gap-5">
          {/* Period metadata banner */}
          <Div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
            <Div className="flex flex-wrap items-center gap-3">
              {data.reportCompanyName && (
                <Span className="font-medium text-foreground">
                  {data.reportCompanyName}
                </Span>
              )}
              {data.fromResponse && data.toResponse && (
                <Span>
                  {t("widget.periodRange", {
                    from: formatDocDate(data.fromResponse, locale),
                    to: formatDocDate(data.toResponse, locale),
                  })}
                </Span>
              )}
              {data.compareFromResponse && data.compareToResponse && (
                <Span className="text-xs">
                  {t("widget.comparePeriodRange", {
                    from: formatDocDate(data.compareFromResponse, locale),
                    to: formatDocDate(data.compareToResponse, locale),
                  })}
                </Span>
              )}
              {data.reportCurrency && (
                <Span className="font-mono text-xs">{data.reportCurrency}</Span>
              )}
            </Div>
          </Div>

          {/* Quick ratio alert banner (L2 < 1.0) */}
          {data.liquidity.quickRatioAlert &&
            data.liquidity.quickRatio.current !== null && (
              <Alert variant="destructive">
                <AlertTitle>{t("widget.quickRatioAlertTitle")}</AlertTitle>
                <AlertDescription>
                  {t("widget.quickRatioAlertBody", {
                    value: formatNumberLocale(
                      data.liquidity.quickRatio.current,
                      locale,
                      2,
                    ),
                  })}
                </AlertDescription>
              </Alert>
            )}

          {data.view && (
            <SenseDashboardWidget
              inline
              footer={
                showInputs ? (
                  <AccountingRecordsPager
                    view={data.view}
                    figures={[
                      "financialVerticalPnl",
                      "financialVerticalBalance",
                    ]}
                    page={form.watch("recordsPage") ?? 1}
                    onPage={(page) =>
                      form.setValue("recordsPage", page, { shouldDirty: true })
                    }
                  />
                ) : undefined
              }
            />
          )}

          {/* Management report notice */}
          <Alert>
            <AlertTitle>{t("widget.managementNoticeTitle")}</AlertTitle>
            <AlertDescription>
              {t("widget.managementNoticeBody")}
            </AlertDescription>
          </Alert>
        </Div>
      ) : (
        <ReportReadState
          hasCompany={hasCompany}
          companyPrompt={t("widget.selectCompany")}
        />
      )}
    </WidgetShell>
  );
}
