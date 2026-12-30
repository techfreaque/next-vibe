"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { SenseDashboardWidget } from "next-vibe/dataflow/dashboard/widget/dashboard";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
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
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { type JSX, useMemo } from "react";

import {
  ReportCompanyPicker,
  ReportReadState,
} from "@/chart-of-accounts/reports/balance-sheet/report-controls";
import { DocumentTextExportButton } from "@/finance/document-text-export";

import { buildBudgetVarianceCsv } from "../model";
import type definition from "./definition";

const MONTHS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;

export function BudgetVarianceWidget(): JSX.Element {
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
  const budgetId = form.watch("budgetId");
  const fromMonth = form.watch("fromMonth") ?? data?.fromMonthOut ?? 1;
  const toMonth = form.watch("toMonth") ?? data?.toMonthOut ?? 12;

  const activeCompanyId = companyId || data?.reportCompanyId;
  const hasCompany = Boolean(activeCompanyId);
  const ready =
    response?.success !== false &&
    Boolean(data?.reportCompanyId) &&
    (!companyId || data?.reportCompanyId === companyId);

  const monthName = (month: number): string =>
    new Intl.DateTimeFormat(toIntlLocale(locale), {
      month: "long",
      timeZone: "UTC",
    }).format(new Date(Date.UTC(2026, month - 1, 1)));

  const openBudget = (id?: string): void => {
    void import("../manage/definition").then((mod) =>
      navigation.push(mod.default.POST, {
        data: { companyId: activeCompanyId, budgetId: id },
      }),
    );
  };

  const handleOpenManage = (): void => {
    void import("../manage/definition").then((mod) =>
      navigation.push(mod.default.GET, {
        data: activeCompanyId ? { companyId: activeCompanyId } : undefined,
      }),
    );
  };

  const csvExport = useMemo(() => {
    if (
      !ready ||
      !data ||
      !data.budgetIdOut ||
      !data.budgetName ||
      !data.fiscalYear
    ) {
      return null;
    }
    const dimLabel = data.dimensionCode
      ? `${data.dimensionCode} ${data.dimensionName ?? ""}`
      : t("widget.companyWide");
    return buildBudgetVarianceCsv({
      companyName: data.reportCompanyName,
      budgetName: data.budgetName,
      fiscalYear: data.fiscalYear,
      fromMonth: data.fromMonthOut,
      toMonth: data.toMonthOut,
      currency: data.reportCurrency,
      dimensionLabel: dimLabel,
      headers: {
        company: t("fields.companyId"),
        budget: t("fields.budgetId"),
        fiscalYear: t("fields.fiscalYear"),
        months: t("widget.colMonth"),
        currency: t("fields.currency"),
        dimension: t("fields.dimensionId"),
        type: t("fields.status"),
        code: t("widget.colAccount"),
        account: t("widget.colName"),
        budgetAmount: t("widget.colBudget"),
        actualAmount: t("widget.colActual"),
        variance: t("widget.colVariance"),
        variancePercent: t("widget.colVariancePct"),
        status: t("widget.colAlert"),
      },
      labels: {
        revenue: t("accountType.REVENUE"),
        expense: t("accountType.EXPENSE"),
        overBudget: t("widget.overBudgetBadge"),
        underTarget: t("widget.underTargetBadge"),
        favorable: t("widget.favorableBadge"),
        unfavorable: t("widget.unfavorableBadge"),
        totalRevenue: t("widget.totalRevenueRow"),
        totalExpenses: t("widget.totalExpensesRow"),
        netProfit: t("widget.netProfitRow"),
      },
      report: {
        totalBudgetRevenue: data.totalBudgetRevenue,
        totalActualRevenue: data.totalActualRevenue,
        revenueVariance: data.revenueVariance,
        revenueVariancePercent: data.revenueVariancePercent,
        totalBudgetExpenses: data.totalBudgetExpenses,
        totalActualExpenses: data.totalActualExpenses,
        expenseVariance: data.expenseVariance,
        expenseVariancePercent: data.expenseVariancePercent,
        budgetNetProfit: data.budgetNetProfit,
        actualNetProfit: data.actualNetProfit,
        netProfitVariance: data.netProfitVariance,
        netProfitVariancePercent: data.netProfitVariancePercent,
        overBudgetCount: data.overBudgetCount,
        underTargetCount: data.underTargetCount,
        lines: data.lines,
        monthlyTotals: data.monthlyTotals,
      },
    });
  }, [data, ready, t]);

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("variance.title")}
        subtitle={t("variance.description")}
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
              {data?.budgetIdOut && (
                <Button
                  type="button"
                  size="sm"
                  onClick={() => openBudget(data.budgetIdOut ?? undefined)}
                >
                  {t("plan.editTitle")}
                </Button>
              )}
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
            onChange={(id) => {
              form.setValue("companyId", id, { shouldDirty: true });
              form.setValue("budgetId", undefined, { shouldDirty: true });
            }}
          />
          {data && data.availableBudgets.length > 0 && (
            <Div className="w-60">
              <Select
                value={budgetId ?? data.budgetIdOut ?? ""}
                onValueChange={(value) =>
                  form.setValue("budgetId", value, { shouldDirty: true })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder={t("placeholders.budgetId")} />
                </SelectTrigger>
                <SelectContent>
                  {data.availableBudgets.map((b) => (
                    <SelectItem key={b.id} value={b.id}>
                      {`${b.name} (${b.fiscalYear} ${b.currency})`}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Div>
          )}
          <Div className="w-32">
            <Select
              value={String(fromMonth)}
              onValueChange={(value) =>
                form.setValue("fromMonth", Number.parseInt(value, 10), {
                  shouldDirty: true,
                })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {MONTHS.map((m) => (
                  <SelectItem key={`from-${m}`} value={String(m)}>
                    {monthName(m)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Div>
          <Div className="w-32">
            <Select
              value={String(toMonth)}
              onValueChange={(value) =>
                form.setValue("toMonth", Number.parseInt(value, 10), {
                  shouldDirty: true,
                })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {MONTHS.map((m) => (
                  <SelectItem key={`to-${m}`} value={String(m)}>
                    {monthName(m)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Div>
        </ReportControls>
      )}

      {hasCompany && response?.success !== false && (
        <FormAlertWidget field={{}} />
      )}

      {ready && data ? (
        !data.budgetIdOut || !data.budgetName || !data.fiscalYear ? (
          <Div className="rounded-md border p-8">
            <EmptyBlock
              title={t("widget.noVarianceData")}
              message={t("plan.emptyHint")}
              action={
                showInputs
                  ? {
                      label: t("manage.saveTitle"),
                      onClick: () => openBudget(),
                    }
                  : undefined
              }
            />
          </Div>
        ) : (
          <Div className="flex flex-col gap-4">
            <Div className="flex flex-wrap items-center justify-between gap-2">
              <Div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                <Span className="font-medium text-foreground">
                  {data.budgetName}
                </Span>
                <Span>
                  {t("widget.periodLabel", {
                    year: data.fiscalYear,
                    from: monthName(data.fromMonthOut),
                    to: monthName(data.toMonthOut),
                  })}
                </Span>
                <Span className="font-mono text-xs">{data.reportCurrency}</Span>
                <Span className="text-xs">
                  {data.dimensionCode
                    ? `${data.dimensionCode} ${data.dimensionName ?? ""}`
                    : t("widget.companyWide")}
                </Span>
              </Div>
              {data.budgetStatus && (
                <StatusPill
                  status={data.budgetStatus}
                  variant={data.budgetStatus === "ACTIVE" ? "success" : "info"}
                  label={t(`status.${data.budgetStatus}`)}
                />
              )}
            </Div>

            {data.view && <SenseDashboardWidget inline />}
          </Div>
        )
      ) : (
        <ReportReadState
          hasCompany={hasCompany}
          companyPrompt={t("widget.selectCompany")}
        />
      )}
    </WidgetShell>
  );
}
