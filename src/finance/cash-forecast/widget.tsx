"use client";

import { SenseDashboardWidget } from "next-vibe/dataflow/dashboard/widget/dashboard";
import { Badge } from "next-vibe/ui/components/badge";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { Label } from "next-vibe/ui/components/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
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
import { DocumentTextExportButton } from "@/finance/document-text-export";
import { reportDay } from "@/finance/report-period";
import { ReportDateFilter } from "@/finance/report-period-control";

import type definition from "./definition";
import {
  buildCashForecastCsv,
  CASH_FORECAST_BUCKETS,
  type CashForecastBucket,
  type CashForecastConfidence,
  type CashForecastDirection,
  type CashForecastItem,
  type CashForecastItemKind,
  filterForecastItems,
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
  const [bucket, setBucket] = useState<CashForecastBucket | "all">("all");
  const delaySwitchId = useId();
  const bucketFilterId = useId();

  const companyId = form.watch("companyId");
  const watchedAsOf = form.watch("asOfDate");
  const watchedCurrency = form.watch("currency")?.trim().toUpperCase();
  const watchedDelay = form.watch("usePaymentDelayAdjustment");
  const period = form.watch("period");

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
        (data.view?.period ?? undefined) === period &&
        (period || !watchedAsOf || data.asOfDateResponse === watchedAsOf) &&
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
  const bucketItems = filterForecastItems(allItems, bucket);
  const filteredItems =
    directionFilter === "all"
      ? bucketItems
      : bucketItems.filter((item) => item.direction === directionFilter);

  const inflowCount = bucketItems.filter(
    (i) => i.direction === "inflow",
  ).length;
  const outflowCount = bucketItems.filter(
    (i) => i.direction === "outflow",
  ).length;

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
          <ReportDateFilter
            label={t("asOfDate.label")}
            day={
              (period ? data?.asOfDateResponse : watchedAsOf) ??
              data?.asOfDateResponse
            }
            onChange={(day) => {
              form.setValue("period", undefined, { shouldDirty: true });
              form.setValue("asOfDate", day ? reportDay(day) : undefined, {
                shouldDirty: true,
              });
            }}
          />
          <Div className="w-full max-w-56">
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

          {data.view && <SenseDashboardWidget inline />}

          {/* Itemized Cash Events */}
          <Div className="flex flex-col gap-2">
            <Div className="flex flex-wrap items-center justify-between gap-2">
              <Span className="text-sm font-semibold">
                {t("widget.itemsTableTitle")}
              </Span>
              <Div className="flex flex-wrap items-center gap-1.5">
                <Div className="flex flex-col gap-1">
                  <Label htmlFor={bucketFilterId} className="text-xs">
                    {t("widget.colBucket")}
                  </Label>
                  <Select
                    value={bucket}
                    onValueChange={(value) =>
                      setBucket(
                        CASH_FORECAST_BUCKETS.find((item) => item === value) ??
                          "all",
                      )
                    }
                  >
                    <SelectTrigger id={bucketFilterId}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">
                        {t("widget.filterAll", { count: allItems.length })}
                      </SelectItem>
                      {CASH_FORECAST_BUCKETS.map((item) => (
                        <SelectItem key={item} value={item}>
                          {bucketLabels[item]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Div>
                <Button
                  type="button"
                  size="sm"
                  variant={directionFilter === "all" ? "default" : "outline"}
                  onClick={() => setDirectionFilter("all")}
                >
                  {t("widget.filterAll", { count: bucketItems.length })}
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
                <TableHeader className="hidden @md:table-header-group">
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
                      const reference =
                        item.kind === "TAX_VAT_ESTIMATE"
                          ? kindLabels[item.kind]
                          : item.reference;
                      return (
                        <TableRow
                          key={item.id}
                          className="grid grid-cols-2 items-start gap-x-2 px-2 py-2 hover:bg-muted/20 @md:table-row"
                        >
                          <TableCell className="col-start-1 row-start-2 min-w-0 px-1 py-1 @md:px-2 @md:py-2">
                            <Badge variant="outline">
                              {kindLabels[item.kind]}
                            </Badge>
                          </TableCell>
                          <TableCell className="col-start-1 row-start-1 min-w-0 px-1 py-1 @md:px-2 @md:py-2">
                            {interactive ? (
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={handleOpenSource(item)}
                                className="h-auto max-w-full whitespace-normal break-all p-0 text-start text-sm hover:underline"
                              >
                                {reference}
                              </Button>
                            ) : (
                              <Span className="font-mono text-xs">
                                {reference}
                              </Span>
                            )}
                          </TableCell>
                          <TableCell className="col-start-1 row-start-3 min-w-0 break-words px-1 py-1 text-sm @md:px-2 @md:py-2">
                            {item.counterparty}
                          </TableCell>
                          <TableCell className="col-start-2 row-start-3 px-1 py-1 text-end text-xs tabular-nums text-muted-foreground @md:hidden @lg:table-cell @lg:px-2 @lg:py-2 @lg:text-start">
                            <Span className="block @lg:hidden">
                              {t("widget.colDueDate")}
                            </Span>
                            {formatDocDate(item.dueDate, locale)}
                          </TableCell>
                          <TableCell className="col-start-2 row-start-2 px-1 py-1 text-end @md:px-2 @md:py-2 @md:text-start">
                            <Span className="block text-xs text-muted-foreground @md:hidden">
                              {t("widget.colExpectedDate")}
                            </Span>
                            <Div className="flex flex-wrap items-center justify-end gap-1.5 @md:justify-start">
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
                          <TableCell className="col-span-2 row-start-4 px-1 py-1 @md:px-2 @md:py-2">
                            <StatusPill
                              status={item.confidence}
                              variant={confidenceVariant(item.confidence)}
                              label={confidenceLabels[item.confidence]}
                            />
                          </TableCell>
                          <TableCell
                            className={`col-start-2 row-start-1 px-1 py-1 text-end font-medium @md:px-2 @md:py-2 ${signedClass(signedAmount)}`}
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
