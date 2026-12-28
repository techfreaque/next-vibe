"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "next-vibe/ui/components/table";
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
import { type JSX, useMemo } from "react";

import { DocumentTextExportButton } from "@/finance/document-text-export";
import { ReportRangeControl } from "@/finance/report-period-control";

import {
  ReportCompanyPicker,
  ReportReadState,
} from "../../reports/balance-sheet/report-controls";
import { reportAmountClass } from "../../reports/report-amount-class";
import { formatAccountingDateInput } from "../../shared/calendar-date";
import { DIMENSION_TYPES, type DimensionType } from "../enum";
import { buildDimensionReportCsv } from "../model";
import type definition from "./definition";

const ALL_TYPES = "__all__";

function isDimensionType(value: string): value is DimensionType {
  return DIMENSION_TYPES.some((item) => item === value);
}

function signedClass(value: number, emphasize = false): string {
  if (Math.abs(value) < 0.005) {
    return "tabular-nums text-muted-foreground";
  }
  if (!emphasize) {
    return reportAmountClass(value);
  }
  return value > 0
    ? "tabular-nums text-success"
    : "tabular-nums text-destructive";
}

interface DimensionReportWidgetProps {
  field: (typeof definition.GET)["fields"];
}

export function DimensionReportWidget({
  field: { children },
}: DimensionReportWidgetProps): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const locale = useWidgetLocale();
  const navigation = useWidgetNavigation();
  const response = useWidgetResponse();
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const showInputs = interactive && !responseOnly;

  const companyId = form.watch("companyId");
  const dimensionType = form.watch("dimensionType");
  const requestedCurrency = form.watch("currency")?.trim().toUpperCase();
  const from = formatAccountingDateInput(form.watch("from"));
  const to = formatAccountingDateInput(form.watch("to"));
  const activeCompanyId = companyId || data?.reportCompanyId;
  const hasCompany = Boolean(activeCompanyId);

  const ready =
    response?.success !== false &&
    Boolean(data?.reportCompanyId) &&
    (!showInputs ||
      ((!companyId || data?.reportCompanyId === companyId) &&
        (!from || from === formatAccountingDateInput(data?.fromResponse)) &&
        (!to || to === formatAccountingDateInput(data?.toResponse)) &&
        (!requestedCurrency || data?.reportCurrency === requestedCurrency)));

  const formatAmount = (value: number): string =>
    formatMoney(value, data?.reportCurrency, locale);

  const handleAccountDrill = (accountId: string): (() => void) => {
    return (): void => {
      void (async (): Promise<void> => {
        const def =
          await import("@/chart-of-accounts/ledger/[accountId]/definition");
        const startDay = formatAccountingDateInput(data?.fromResponse) ?? from;
        const endDay = formatAccountingDateInput(data?.toResponse) ?? to;
        navigation.push(def.default.GET, {
          urlPathParams: { accountId },
          data:
            startDay && endDay
              ? {
                  dateFrom: new Date(`${startDay}T00:00:00.000Z`),
                  dateTo: new Date(`${endDay}T00:00:00.000Z`),
                }
              : undefined,
        });
      })();
    };
  };

  const handleOpenManage = (): void => {
    void import("../manage/definition").then((mod) =>
      navigation.push(mod.default.GET, {
        data: activeCompanyId ? { companyId: activeCompanyId } : undefined,
      }),
    );
  };

  const handleOpenProfitLoss = (): void => {
    void import("../../reports/profit-loss/definition").then((mod) =>
      navigation.push(mod.default.GET, {
        data: activeCompanyId ? { companyId: activeCompanyId } : undefined,
      }),
    );
  };

  const csvExport = useMemo(() => {
    if (!ready || !data) {
      return null;
    }
    const fromDay = formatAccountingDateInput(data.fromResponse) ?? "start";
    const toDay = formatAccountingDateInput(data.toResponse) ?? "end";
    return buildDimensionReportCsv({
      companyName: data.reportCompanyName,
      fromDate: fromDay,
      toDate: toDay,
      currency: data.reportCurrency,
      headers: {
        company: t("fields.companyId"),
        from: t("fields.from"),
        to: t("fields.to"),
        currency: t("fields.currency"),
        dimensionType: t("widget.colType"),
        code: t("widget.colCode"),
        name: t("widget.colName"),
        revenue: t("widget.colRevenue"),
        expenses: t("widget.colExpenses"),
        netResult: t("widget.colNetResult"),
      },
      unallocatedLabel: t("widget.unallocatedBucket"),
      totalLabel: t("widget.companyTotal"),
      report: {
        dimensions: data.dimensions,
        unallocated: data.unallocated,
        totalRevenue: data.totalRevenue,
        totalExpenses: data.totalExpenses,
        netProfit: data.netProfit,
        reconciles: data.reconciles,
      },
    });
  }, [data, ready, t]);

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("report.title")}
        subtitle={t("report.description")}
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
        actions={
          interactive ? (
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
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleOpenManage}
              >
                {t("widget.openManage")}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleOpenProfitLoss}
              >
                {t("widget.openProfitLoss")}
              </Button>
            </Div>
          ) : undefined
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
          <Div className="w-44">
            <Select
              value={dimensionType ?? ALL_TYPES}
              onValueChange={(value) => {
                if (value === ALL_TYPES) {
                  form.setValue("dimensionType", undefined, {
                    shouldDirty: true,
                  });
                } else if (isDimensionType(value)) {
                  form.setValue("dimensionType", value, { shouldDirty: true });
                }
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder={t("widget.allTypes")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL_TYPES}>
                  {t("widget.allTypes")}
                </SelectItem>
                {DIMENSION_TYPES.map((item) => (
                  <SelectItem key={item} value={item}>
                    {t(`dimensionType.${item}`)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Div>
          <Div className="w-36">
            <CurrencySelectFieldWidget
              emptyIsCompanyCurrency
              fieldName="currency"
              field={{
                ...children.currency,
                description: undefined,
                placeholder: "placeholders.currency",
              }}
            />
          </Div>
          <ReportRangeControl
            fromLabel={t("fields.from")}
            toLabel={t("fields.to")}
            from={from ?? formatAccountingDateInput(data?.fromResponse)}
            to={to ?? formatAccountingDateInput(data?.toResponse)}
            defaultPreset="yearToDate"
            onChange={({ from: start, to: end }) => {
              form.setValue("from", start, { shouldDirty: true });
              form.setValue("to", end, { shouldDirty: true });
            }}
          />
        </ReportControls>
      )}

      {hasCompany && response?.success !== false && (
        <FormAlertWidget field={{}} />
      )}

      {ready && data ? (
        <Div className="flex flex-col gap-4">
          <Div className="flex flex-wrap items-center justify-between gap-2">
            <Div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
              <Span className="font-medium text-foreground">
                {data.reportCompanyName}
              </Span>
              <Span>
                {t("widget.periodRange", {
                  from: formatDocDate(data.fromResponse, locale),
                  to: formatDocDate(data.toResponse, locale),
                })}
              </Span>
              <Span className="font-mono text-xs">{data.reportCurrency}</Span>
            </Div>
            <StatusPill
              status={data.reconciles ? "reconciled" : "discrepancy"}
              variant={data.reconciles ? "success" : "danger"}
              label={
                data.reconciles
                  ? t("widget.reconciled")
                  : t("widget.discrepancy")
              }
            />
          </Div>

          <Div className="grid grid-cols-1 gap-3 @md:grid-cols-3">
            <Div className="rounded-md border bg-card px-3.5 py-2.5 flex flex-col gap-1">
              <Span className="text-xs text-muted-foreground">
                {t("fields.totalRevenue")}
              </Span>
              <Span
                className={`text-base font-semibold ${signedClass(data.totalRevenue)}`}
              >
                {formatAmount(data.totalRevenue)}
              </Span>
            </Div>
            <Div className="rounded-md border bg-card px-3.5 py-2.5 flex flex-col gap-1">
              <Span className="text-xs text-muted-foreground">
                {t("fields.totalExpenses")}
              </Span>
              <Span
                className={`text-base font-semibold ${signedClass(data.totalExpenses)}`}
              >
                {formatAmount(data.totalExpenses)}
              </Span>
            </Div>
            <Div className="rounded-md border bg-card px-3.5 py-2.5 flex flex-col gap-1">
              <Span className="text-xs text-muted-foreground">
                {t("fields.netProfit")}
              </Span>
              <Span
                className={`text-base font-semibold ${signedClass(data.netProfit, true)}`}
              >
                {formatAmount(data.netProfit)}
              </Span>
            </Div>
          </Div>

          <Div className="rounded-md border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("widget.colCode")}</TableHead>
                  <TableHead>{t("widget.colName")}</TableHead>
                  <TableHead>{t("widget.colType")}</TableHead>
                  <TableHead className="text-right">
                    {t("widget.colRevenue")}
                  </TableHead>
                  <TableHead className="text-right">
                    {t("widget.colExpenses")}
                  </TableHead>
                  <TableHead className="text-right">
                    {t("widget.colNetResult")}
                  </TableHead>
                  <TableHead className="hidden text-right @md:table-cell">
                    {t("widget.colShare")}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.dimensions.map((dim) => (
                  <TableRow key={dim.dimensionId}>
                    <TableCell className="font-mono text-xs font-medium">
                      {dim.code}
                    </TableCell>
                    <TableCell className="font-medium">{dim.name}</TableCell>
                    <TableCell>
                      <StatusPill
                        status={dim.dimensionType}
                        variant="info"
                        label={t(`dimensionType.${dim.dimensionType}`)}
                      />
                    </TableCell>
                    <TableCell
                      className={`text-right ${signedClass(dim.revenue)}`}
                    >
                      {formatAmount(dim.revenue)}
                    </TableCell>
                    <TableCell
                      className={`text-right ${signedClass(dim.expenses)}`}
                    >
                      {formatAmount(dim.expenses)}
                    </TableCell>
                    <TableCell
                      className={`text-right font-medium ${signedClass(dim.netResult, true)}`}
                    >
                      {formatAmount(dim.netResult)}
                    </TableCell>
                    <TableCell className="hidden text-right text-xs text-muted-foreground tabular-nums @md:table-cell">
                      {dim.shareOfExpensesPercent !== null
                        ? `${dim.shareOfExpensesPercent.toFixed(1)}%`
                        : "—"}
                    </TableCell>
                  </TableRow>
                ))}
                <TableRow className="bg-muted/15">
                  <TableCell className="font-mono text-xs text-muted-foreground">
                    —
                  </TableCell>
                  <TableCell className="italic text-muted-foreground">
                    {t("widget.unallocatedBucket")}
                  </TableCell>
                  <TableCell />
                  <TableCell
                    className={`text-right ${signedClass(data.unallocated.revenue)}`}
                  >
                    {formatAmount(data.unallocated.revenue)}
                  </TableCell>
                  <TableCell
                    className={`text-right ${signedClass(data.unallocated.expenses)}`}
                  >
                    {formatAmount(data.unallocated.expenses)}
                  </TableCell>
                  <TableCell
                    className={`text-right font-medium ${signedClass(data.unallocated.netResult, true)}`}
                  >
                    {formatAmount(data.unallocated.netResult)}
                  </TableCell>
                  <TableCell className="hidden text-right text-xs text-muted-foreground tabular-nums @md:table-cell">
                    {data.unallocated.shareOfExpensesPercent !== null
                      ? `${data.unallocated.shareOfExpensesPercent.toFixed(1)}%`
                      : "—"}
                  </TableCell>
                </TableRow>
                <TableRow className="bg-muted/40 font-semibold">
                  <TableCell colSpan={3}>{t("widget.companyTotal")}</TableCell>
                  <TableCell
                    className={`text-right ${signedClass(data.totalRevenue)}`}
                  >
                    {formatAmount(data.totalRevenue)}
                  </TableCell>
                  <TableCell
                    className={`text-right ${signedClass(data.totalExpenses)}`}
                  >
                    {formatAmount(data.totalExpenses)}
                  </TableCell>
                  <TableCell
                    className={`text-right ${signedClass(data.netProfit, true)}`}
                  >
                    {formatAmount(data.netProfit)}
                  </TableCell>
                  <TableCell className="hidden text-right text-xs tabular-nums @md:table-cell">
                    100.0%
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </Div>

          {(data.dimensions.some((dim) => dim.accounts.length > 0) ||
            data.unallocated.accounts.length > 0) && (
            <Div className="flex flex-col gap-3">
              <Span className="text-xs text-muted-foreground">
                {t("widget.drillHint")}
              </Span>
              {data.dimensions
                .filter((dim) => dim.accounts.length > 0)
                .map((dim) => (
                  <Div
                    key={`acct-${dim.dimensionId}`}
                    className="rounded-md border overflow-hidden"
                  >
                    <Div className="px-4 py-2 bg-muted/40 border-b flex items-center justify-between">
                      <Span className="text-xs font-semibold">
                        {`${dim.code} — ${dim.name}`}
                      </Span>
                      <Span
                        className={`text-xs font-semibold ${signedClass(dim.netResult, true)}`}
                      >
                        {formatAmount(dim.netResult)}
                      </Span>
                    </Div>
                    <Table>
                      <TableBody>
                        {dim.accounts.map((acct) => (
                          <TableRow
                            key={`${dim.dimensionId}-${acct.accountId}`}
                          >
                            <TableCell className="py-1.5 w-24 font-mono text-xs text-muted-foreground">
                              {acct.code}
                            </TableCell>
                            <TableCell className="py-1.5">
                              {interactive ? (
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  onClick={handleAccountDrill(acct.accountId)}
                                  className="h-auto p-0 font-normal hover:underline cursor-pointer"
                                >
                                  {acct.name}
                                </Button>
                              ) : (
                                <Span>{acct.name}</Span>
                              )}
                            </TableCell>
                            <TableCell
                              className={`py-1.5 text-right font-medium ${reportAmountClass(acct.amount)}`}
                            >
                              {formatAmount(acct.amount)}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </Div>
                ))}
            </Div>
          )}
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
