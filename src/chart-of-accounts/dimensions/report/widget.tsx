"use client";

import { SenseDashboardWidget } from "next-vibe/dataflow/dashboard/widget/dashboard";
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
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { type JSX, useMemo } from "react";

import { DocumentTextExportButton } from "@/finance/document-text-export";
import { ReportRangeControl } from "@/finance/report-period-control";

import { AccountingRecordsPager } from "../../figures/records-pager";
import {
  ReportCompanyPicker,
  ReportReadState,
} from "../../reports/balance-sheet/report-controls";
import { formatAccountingDateInput } from "../../shared/calendar-date";
import { DIMENSION_TYPES, type DimensionType } from "../enum";
import { buildDimensionReportCsv } from "../model";
import type definition from "./definition";

const ALL_TYPES = "__all__";

function isDimensionType(value: string): value is DimensionType {
  return DIMENSION_TYPES.some((item) => item === value);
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
        (dimensionType ?? null) === data?.dimensionTypeFilter &&
        (!from || from === formatAccountingDateInput(data?.fromResponse)) &&
        (!to || to === formatAccountingDateInput(data?.toResponse)) &&
        (!requestedCurrency || data?.reportCurrency === requestedCurrency)));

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

          {data.view && (
            <SenseDashboardWidget
              inline
              footer={
                showInputs ? (
                  <AccountingRecordsPager
                    view={data.view}
                    figures={["resultByDimension"]}
                    page={form.watch("recordsPage") ?? 1}
                    onPage={(page) =>
                      form.setValue("recordsPage", page, { shouldDirty: true })
                    }
                  />
                ) : undefined
              }
            />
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
