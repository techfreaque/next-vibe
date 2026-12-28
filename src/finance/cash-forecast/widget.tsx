"use client";

import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "next-vibe/ui/components/alert";
import { Badge } from "next-vibe/ui/components/badge";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { Input } from "next-vibe/ui/components/input";
import { Label } from "next-vibe/ui/components/label";
import { Span } from "next-vibe/ui/components/span";
import {
  StatusPill,
  type StatusPillVariant,
} from "next-vibe/ui/components/status-pill";
import { Switch } from "next-vibe/ui/components/switch";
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
import { type JSX, useId, useMemo, useState } from "react";

import {
  ReportCompanyPicker,
  ReportReadState,
} from "@/chart-of-accounts/reports/balance-sheet/report-controls";
import { reportAmountClass } from "@/chart-of-accounts/reports/report-amount-class";
import { DocumentTextExportButton } from "@/finance/document-text-export";

import type definition from "./definition";
import {
  buildCashForecastCsv,
  type CashForecastBucket,
  type CashForecastConfidence,
  type CashForecastDirection,
  type CashForecastHorizonSummary,
  type CashForecastItem,
  type CashForecastItemKind,
} from "./model";

interface CashForecastWidgetProps {
  field: (typeof definition.GET)["fields"];
}

type DirectionFilter = "all" | "inflow" | "outflow";

function signedClass(value: number): string {
  if (Math.abs(value) < 0.005) {
    return "tabular-nums text-muted-foreground";
  }
  return value > 0
    ? "tabular-nums text-success"
    : "tabular-nums text-destructive";
}

function confidenceVariant(
  confidence: CashForecastConfidence,
): StatusPillVariant {
  if (confidence === "committed") {
    return "success";
  }
  if (confidence === "scheduled") {
    return "info";
  }
  return "warning";
}

function HorizonCard({
  title,
  horizon,
  formatAmount,
  minLabel,
  netLabel,
  warningLabel,
}: {
  title: string;
  horizon: CashForecastHorizonSummary;
  formatAmount: (value: number) => string;
  minLabel: string;
  netLabel: string;
  warningLabel: string;
}): JSX.Element {
  return (
    <Div
      className={`rounded-md border bg-card px-3.5 py-2.5 flex flex-col gap-1 ${
        horizon.lowCashWarning ? "border-destructive/60" : ""
      }`}
    >
      <Div className="flex items-center justify-between gap-2">
        <Span className="text-xs font-medium text-muted-foreground">
          {title}
        </Span>
        {horizon.lowCashWarning && (
          <StatusPill status="warning" variant="danger" label={warningLabel} />
        )}
      </Div>
      <Span
        className={`text-base font-semibold tabular-nums ${
          horizon.projectedClosingCash < 0
            ? "text-destructive"
            : "text-foreground"
        }`}
      >
        {formatAmount(horizon.projectedClosingCash)}
      </Span>
      <Div className="flex flex-wrap items-center justify-between gap-1 text-xs text-muted-foreground tabular-nums">
        <Span>{netLabel}</Span>
        <Span
          className={
            horizon.minimumProjectedCash < 0
              ? "text-destructive font-medium"
              : ""
          }
        >
          {minLabel}
        </Span>
      </Div>
    </Div>
  );
}

export function CashForecastWidget({
  field: { children },
}: CashForecastWidgetProps): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const navigation = useWidgetNavigation();
  const form = useWidgetForm<typeof definition.GET>();
  const locale = useWidgetLocale();
  const response = useWidgetResponse();
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const showInputs = interactive && !responseOnly;

  const [directionFilter, setDirectionFilter] =
    useState<DirectionFilter>("all");
  const dateInputId = useId();
  const delaySwitchId = useId();

  const companyId = form.watch("companyId");
  const watchedAsOf = form.watch("asOfDate");
  const watchedCurrency = form.watch("currency")?.trim().toUpperCase();
  const watchedDelay = form.watch("usePaymentDelayAdjustment");

  const activeCompanyId = companyId || data?.reportCompanyId;
  const hasCompany = Boolean(activeCompanyId);
  const delayAdjustmentChecked =
    typeof watchedDelay === "boolean"
      ? watchedDelay
      : (data?.usePaymentDelayAdjustmentResponse ?? true);

  const ready =
    response?.success !== false &&
    data !== undefined &&
    (!showInputs ||
      ((!companyId || data.reportCompanyId === companyId) &&
        (!watchedAsOf || data.asOfDateResponse === watchedAsOf) &&
        (!watchedCurrency || data.reportCurrency === watchedCurrency)));

  const formatAmount = (value: number): string =>
    formatMoney(value, data?.reportCurrency, locale);

  const bucketLabels: Record<CashForecastBucket, string> = useMemo(
    () => ({
      overdue: t("buckets.overdue"),
      days_0_30: t("buckets.days_0_30"),
      days_31_60: t("buckets.days_31_60"),
      days_61_90: t("buckets.days_61_90"),
      beyond_90: t("buckets.beyond_90"),
    }),
    [t],
  );

  const kindLabels: Record<CashForecastItemKind, string> = useMemo(
    () => ({
      AR_INVOICE: t("kinds.AR_INVOICE"),
      RECURRING_INVOICE: t("kinds.RECURRING_INVOICE"),
      AP_BILL: t("kinds.AP_BILL"),
      TAX_VAT_ESTIMATE: t("kinds.TAX_VAT_ESTIMATE"),
    }),
    [t],
  );

  const directionLabels: Record<CashForecastDirection, string> = useMemo(
    () => ({
      inflow: t("directions.inflow"),
      outflow: t("directions.outflow"),
    }),
    [t],
  );

  const confidenceLabels: Record<CashForecastConfidence, string> = useMemo(
    () => ({
      committed: t("confidences.committed"),
      scheduled: t("confidences.scheduled"),
      estimated: t("confidences.estimated"),
    }),
    [t],
  );

  const allItems = data?.items ?? [];
  const filteredItems =
    directionFilter === "all"
      ? allItems
      : allItems.filter((item) => item.direction === directionFilter);

  const inflowCount = allItems.filter((i) => i.direction === "inflow").length;
  const outflowCount = allItems.filter((i) => i.direction === "outflow").length;

  const handleOpenSource = (item: CashForecastItem): (() => void) => {
    return (): void => {
      void (async (): Promise<void> => {
        if (item.kind === "AR_INVOICE") {
          const mod =
            await import("@/payment/invoice/[invoiceId]/get/definition");
          navigation.push(mod.default.GET, {
            urlPathParams: { invoiceId: item.sourceId },
          });
          return;
        }
        if (item.kind === "AP_BILL") {
          const mod = await import("@/payment/bill/[billId]/get/definition");
          navigation.push(mod.default.GET, {
            urlPathParams: { billId: item.sourceId },
          });
          return;
        }
        if (item.kind === "RECURRING_INVOICE") {
          const mod =
            await import("@/payment/invoice/recurring/list/definition");
          navigation.push(mod.default.GET, {
            data: { companyId: activeCompanyId },
          });
          return;
        }
        const mod = await import("@/tax/vat-return/definition");
        navigation.push(mod.default.GET, {
          data: { companyId: activeCompanyId },
        });
      })();
    };
  };

  const handleOpenTaxCalendar = (): void => {
    void import("@/tax/calendar/definition").then((mod) =>
      navigation.push(mod.default.GET, {
        data: { companyId: activeCompanyId },
      }),
    );
  };

  const csvExport = useMemo(() => {
    if (!ready || !data) {
      return null;
    }
    return buildCashForecastCsv({
      companyName: data.reportCompanyName,
      currency: data.reportCurrency,
      asOfDate: data.asOfDateResponse,
      headers: {
        company: t("response.company"),
        currency: t("response.currency"),
        kind: t("response.kind"),
        direction: t("response.direction"),
        reference: t("response.reference"),
        counterparty: t("response.counterparty"),
        dueDate: t("response.dueDate"),
        expectedDate: t("response.expectedDate"),
        delayDays: t("response.appliedDelayDays"),
        bucket: t("response.bucket"),
        confidence: t("response.confidence"),
        amount: t("response.amount"),
      },
      kindLabels,
      directionLabels,
      bucketLabels,
      confidenceLabels,
      items: data.items,
    });
  }, [
    bucketLabels,
    confidenceLabels,
    data,
    directionLabels,
    kindLabels,
    ready,
    t,
  ]);

  const anyLowCash =
    data !== undefined &&
    (data.horizon30.lowCashWarning ||
      data.horizon60.lowCashWarning ||
      data.horizon90.lowCashWarning);

  const lowestCash90 = data
    ? Math.min(
        data.horizon30.minimumProjectedCash,
        data.horizon60.minimumProjectedCash,
        data.horizon90.minimumProjectedCash,
      )
    : 0;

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
                onClick={handleOpenTaxCalendar}
              >
                {t("widget.openTaxCalendar")}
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
          <Div className="flex flex-col gap-1.5">
            <Label htmlFor={dateInputId} className="text-xs">
              {t("asOfDate.label")}
            </Label>
            <Input
              id={dateInputId}
              type="date"
              value={watchedAsOf ?? data?.asOfDateResponse ?? ""}
              onChange={(event) => {
                const next = event.target.value;
                form.setValue("asOfDate", next || undefined, {
                  shouldDirty: true,
                });
              }}
              className="h-9 w-40"
            />
          </Div>
          <Div className="w-36">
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
          <Div className="flex items-center gap-2 pt-4">
            <Switch
              id={delaySwitchId}
              checked={delayAdjustmentChecked}
              onCheckedChange={(checked) =>
                form.setValue("usePaymentDelayAdjustment", checked, {
                  shouldDirty: true,
                })
              }
            />
            <Label htmlFor={delaySwitchId} className="text-xs cursor-pointer">
              {t("usePaymentDelayAdjustment.label")}
            </Label>
          </Div>
        </ReportControls>
      )}

      {hasCompany && response?.success !== false && (
        <FormAlertWidget field={{}} />
      )}

      {ready && data ? (
        <Div className="flex flex-col gap-4">
          {/* Metadata strip */}
          <Div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
            <Div className="flex flex-wrap items-center gap-2">
              <Span className="font-medium text-foreground">
                {data.reportCompanyName}
              </Span>
              <Badge variant="outline" className="font-mono">
                {data.reportCurrency}
              </Badge>
              <Span className="text-xs tabular-nums">
                {formatDocDate(data.asOfDateResponse, locale)}
              </Span>
            </Div>
            <Span className="text-xs">
              {data.usePaymentDelayAdjustmentResponse
                ? t("widget.delayAppliedNote", {
                    count: data.customerDelaysAppliedCount,
                  })
                : t("widget.delayDisabledNote")}
            </Span>
          </Div>

          {/* Negative cash warning banner */}
          {anyLowCash && (
            <Alert variant="destructive">
              <AlertTitle>{t("widget.lowCashAlertTitle")}</AlertTitle>
              <AlertDescription>
                {t("widget.lowCashAlertBody", {
                  amount: formatAmount(lowestCash90),
                })}
              </AlertDescription>
            </Alert>
          )}

          {/* Multi-currency isolation transparency banner */}
          {data.excludedOtherCurrencies.length > 0 && (
            <Alert>
              <AlertTitle>{t("widget.excludedCurrencyTitle")}</AlertTitle>
              <AlertDescription>
                {t("widget.excludedCurrencyBody", {
                  currency: data.reportCurrency,
                  details: data.excludedOtherCurrencies
                    .map((entry) =>
                      t("widget.excludedCurrencyItem", {
                        currency: entry.currency,
                        invoices: entry.openInvoicesCount,
                        bills: entry.openBillsCount,
                        schedules: entry.recurringSchedulesCount,
                        glLines: entry.glLinesCount,
                      }),
                    )
                    .join("; "),
                })}
              </AlertDescription>
            </Alert>
          )}

          {/* Starting Cash + 30 / 60 / 90-Day Summary Cards */}
          <Div className="grid grid-cols-1 gap-3 @md:grid-cols-2 @2xl:grid-cols-4">
            <Div className="rounded-md border bg-card px-3.5 py-2.5 flex flex-col gap-1">
              <Span className="text-xs font-medium text-muted-foreground">
                {t("response.startingCash")}
              </Span>
              <Span
                className={`text-base font-semibold ${reportAmountClass(data.startingCash)}`}
              >
                {formatAmount(data.startingCash)}
              </Span>
              {data.estimatedNetVatPayable > 0 && (
                <Span className="text-xs text-muted-foreground tabular-nums">
                  {t("response.estimatedNetVatPayable")}:{" "}
                  {formatAmount(data.estimatedNetVatPayable)}
                </Span>
              )}
            </Div>

            <HorizonCard
              title={t("widget.horizonCardTitle", { days: 30 })}
              horizon={data.horizon30}
              formatAmount={formatAmount}
              netLabel={t("widget.horizonNetLabel", {
                amount: formatAmount(data.horizon30.netFlow),
              })}
              minLabel={t("widget.horizonMinLabel", {
                amount: formatAmount(data.horizon30.minimumProjectedCash),
              })}
              warningLabel={t("response.lowCashWarning")}
            />

            <HorizonCard
              title={t("widget.horizonCardTitle", { days: 60 })}
              horizon={data.horizon60}
              formatAmount={formatAmount}
              netLabel={t("widget.horizonNetLabel", {
                amount: formatAmount(data.horizon60.netFlow),
              })}
              minLabel={t("widget.horizonMinLabel", {
                amount: formatAmount(data.horizon60.minimumProjectedCash),
              })}
              warningLabel={t("response.lowCashWarning")}
            />

            <HorizonCard
              title={t("widget.horizonCardTitle", { days: 90 })}
              horizon={data.horizon90}
              formatAmount={formatAmount}
              netLabel={t("widget.horizonNetLabel", {
                amount: formatAmount(data.horizon90.netFlow),
              })}
              minLabel={t("widget.horizonMinLabel", {
                amount: formatAmount(data.horizon90.minimumProjectedCash),
              })}
              warningLabel={t("response.lowCashWarning")}
            />
          </Div>

          {/* Bucket Table */}
          <Div className="rounded-md border overflow-hidden">
            <Div className="px-4 py-2.5 bg-muted/50 border-b">
              <Span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                {t("widget.bucketTableTitle")}
              </Span>
            </Div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("widget.colBucket")}</TableHead>
                  <TableHead className="text-right">
                    {t("widget.colInflows")}
                  </TableHead>
                  <TableHead className="text-right">
                    {t("widget.colOutflows")}
                  </TableHead>
                  <TableHead className="text-right">
                    {t("widget.colNetFlow")}
                  </TableHead>
                  <TableHead className="text-right">
                    {t("widget.colCount")}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.buckets.map((row) => (
                  <TableRow key={row.bucket} className="hover:bg-muted/20">
                    <TableCell className="py-2 font-medium">
                      {bucketLabels[row.bucket]}
                    </TableCell>
                    <TableCell className="py-2 text-right tabular-nums text-success">
                      {formatAmount(row.inflows)}
                    </TableCell>
                    <TableCell className="py-2 text-right tabular-nums text-destructive">
                      {formatAmount(row.outflows)}
                    </TableCell>
                    <TableCell
                      className={`py-2 text-right font-medium ${signedClass(row.netFlow)}`}
                    >
                      {formatAmount(row.netFlow)}
                    </TableCell>
                    <TableCell className="py-2 text-right tabular-nums text-muted-foreground">
                      {row.itemCount}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Div>

          {/* Itemized Cash Events */}
          <Div className="flex flex-col gap-2">
            <Div className="flex flex-wrap items-center justify-between gap-2">
              <Span className="text-sm font-semibold">
                {t("widget.itemsTableTitle")}
              </Span>
              <Div className="flex flex-wrap items-center gap-1.5">
                <Button
                  type="button"
                  size="sm"
                  variant={directionFilter === "all" ? "default" : "outline"}
                  onClick={() => setDirectionFilter("all")}
                >
                  {t("widget.filterAll", { count: data.items.length })}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={directionFilter === "inflow" ? "default" : "outline"}
                  onClick={() => setDirectionFilter("inflow")}
                >
                  {t("widget.filterInflows", { count: inflowCount })}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={
                    directionFilter === "outflow" ? "default" : "outline"
                  }
                  onClick={() => setDirectionFilter("outflow")}
                >
                  {t("widget.filterOutflows", { count: outflowCount })}
                </Button>
              </Div>
            </Div>

            <Div className="rounded-md border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("widget.colSource")}</TableHead>
                    <TableHead>{t("widget.colReference")}</TableHead>
                    <TableHead className="hidden @md:table-cell">
                      {t("widget.colCounterparty")}
                    </TableHead>
                    <TableHead className="hidden @lg:table-cell">
                      {t("widget.colDueDate")}
                    </TableHead>
                    <TableHead>{t("widget.colExpectedDate")}</TableHead>
                    <TableHead className="hidden @md:table-cell">
                      {t("widget.colConfidence")}
                    </TableHead>
                    <TableHead className="text-right">
                      {t("widget.colAmount")}
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredItems.length > 0 ? (
                    filteredItems.map((item) => {
                      const signedAmount =
                        item.direction === "inflow"
                          ? item.amount
                          : -item.amount;
                      return (
                        <TableRow key={item.id} className="hover:bg-muted/20">
                          <TableCell className="py-2">
                            <Badge variant="outline">
                              {kindLabels[item.kind]}
                            </Badge>
                          </TableCell>
                          <TableCell className="py-2">
                            {interactive ? (
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={handleOpenSource(item)}
                                className="h-auto p-0 font-mono text-xs hover:underline cursor-pointer"
                              >
                                {item.reference}
                              </Button>
                            ) : (
                              <Span className="font-mono text-xs">
                                {item.reference}
                              </Span>
                            )}
                          </TableCell>
                          <TableCell className="hidden py-2 text-sm @md:table-cell">
                            {item.counterparty}
                          </TableCell>
                          <TableCell className="hidden py-2 text-xs tabular-nums text-muted-foreground @lg:table-cell">
                            {formatDocDate(item.dueDate, locale)}
                          </TableCell>
                          <TableCell className="py-2">
                            <Div className="flex flex-wrap items-center gap-1.5">
                              <Span className="text-xs font-medium tabular-nums">
                                {formatDocDate(item.expectedDate, locale)}
                              </Span>
                              {item.appliedDelayDays > 0 && (
                                <Badge
                                  variant="secondary"
                                  className="text-xs px-1.5 py-0"
                                >
                                  {t("widget.delayBadge", {
                                    days: item.appliedDelayDays,
                                  })}
                                </Badge>
                              )}
                            </Div>
                          </TableCell>
                          <TableCell className="hidden py-2 @md:table-cell">
                            <StatusPill
                              status={item.confidence}
                              variant={confidenceVariant(item.confidence)}
                              label={confidenceLabels[item.confidence]}
                            />
                          </TableCell>
                          <TableCell
                            className={`py-2 text-right font-medium ${signedClass(signedAmount)}`}
                          >
                            {formatAmount(signedAmount)}
                          </TableCell>
                        </TableRow>
                      );
                    })
                  ) : (
                    <TableRow>
                      <TableCell
                        colSpan={7}
                        className="py-6 text-center text-sm text-muted-foreground"
                      >
                        {t("widget.emptyItems")}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </Div>
          </Div>
        </Div>
      ) : (
        <ReportReadState
          hasCompany={hasCompany}
          companyPrompt={t("widget.selectCompany")}
          companyHint={t("widget.selectCompanyHint")}
        />
      )}
    </WidgetShell>
  );
}
