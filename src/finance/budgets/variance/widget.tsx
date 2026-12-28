"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "next-vibe/ui/components/alert";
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
import {
  StatusPill,
  type StatusPillVariant,
} from "next-vibe/ui/components/status-pill";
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
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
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
import { reportAmountClass } from "@/chart-of-accounts/reports/report-amount-class";
import { DocumentTextExportButton } from "@/finance/document-text-export";

import { type BudgetVarianceLine, buildBudgetVarianceCsv } from "../model";
import type definition from "./definition";

const MONTHS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;

function varianceClass(value: number, isFavorable: boolean): string {
  if (Math.abs(value) < 0.005) {
    return "tabular-nums text-muted-foreground";
  }
  return isFavorable
    ? "tabular-nums text-success"
    : "tabular-nums text-destructive";
}

function formatVariancePercent(pct: number | null): string {
  if (pct === null) {
    return "";
  }
  const sign = pct > 0 ? "+" : "";
  return `${sign}${pct.toFixed(1)}%`;
}

function lineStatusBadge(
  line: BudgetVarianceLine,
  labels: {
    overBudget: string;
    underTarget: string;
    favorable: string;
    onTrack: string;
  },
): { variant: StatusPillVariant; label: string; status: string } {
  if (line.overBudgetAlert) {
    return {
      variant: "danger",
      label: labels.overBudget,
      status: "over-budget",
    };
  }
  if (line.underTargetAlert) {
    return {
      variant: "warning",
      label: labels.underTarget,
      status: "under-target",
    };
  }
  if (Math.abs(line.variance) < 0.005) {
    return { variant: "muted", label: labels.onTrack, status: "on-track" };
  }
  return {
    variant: "success",
    label: labels.favorable,
    status: "favorable",
  };
}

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

  const formatAmount = (value: number): string =>
    formatMoney(value, data?.reportCurrency, locale);

  const handleAccountDrill = (accountId: string): (() => void) => {
    return (): void => {
      void (async (): Promise<void> => {
        const def =
          await import("@/chart-of-accounts/ledger/[accountId]/definition");
        navigation.push(def.default.GET, {
          urlPathParams: { accountId },
          data:
            data?.fromDate && data?.toDate
              ? {
                  dateFrom: new Date(`${data.fromDate}T00:00:00.000Z`),
                  dateTo: new Date(`${data.toDate}T00:00:00.000Z`),
                }
              : undefined,
        });
      })();
    };
  };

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

  const revenueLines = (data?.lines ?? []).filter(
    (item) => item.accountType === "REVENUE",
  );
  const expenseLines = (data?.lines ?? []).filter(
    (item) => item.accountType === "EXPENSE",
  );

  const badgeLabels = {
    overBudget: t("widget.overBudgetBadge"),
    underTarget: t("widget.underTargetBadge"),
    favorable: t("widget.favorableBadge"),
    onTrack: t("widget.onTrackBadge"),
  };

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

            {(data.overBudgetCount > 0 || data.underTargetCount > 0) && (
              <Alert variant="destructive">
                <AlertTitle>
                  {t("widget.alertsBannerTitle", {
                    over: data.overBudgetCount,
                    under: data.underTargetCount,
                  })}
                </AlertTitle>
              </Alert>
            )}

            {data.excludedOtherCurrencyLinesCount > 0 && (
              <Alert>
                <AlertDescription>
                  {t("widget.excludedOtherCurrencies", {
                    count: data.excludedOtherCurrencyLinesCount,
                    currency: data.reportCurrency,
                  })}
                </AlertDescription>
              </Alert>
            )}

            <Div className="grid grid-cols-1 gap-3 @md:grid-cols-3">
              <Div className="rounded-md border bg-card px-3.5 py-2.5 flex flex-col gap-1">
                <Span className="text-xs text-muted-foreground">
                  {t("fields.revenueVariance")}
                </Span>
                <Span
                  className={`text-base font-semibold ${varianceClass(data.revenueVariance, data.revenueVariance >= 0)}`}
                >
                  {`${formatAmount(data.revenueVariance)} (${formatVariancePercent(data.revenueVariancePercent)})`}
                </Span>
                <Span className="text-xs text-muted-foreground tabular-nums">
                  {`${t("widget.colActual")}: ${formatAmount(data.totalActualRevenue)} / ${t("widget.colBudget")}: ${formatAmount(data.totalBudgetRevenue)}`}
                </Span>
              </Div>
              <Div className="rounded-md border bg-card px-3.5 py-2.5 flex flex-col gap-1">
                <Span className="text-xs text-muted-foreground">
                  {t("fields.expenseVariance")}
                </Span>
                <Span
                  className={`text-base font-semibold ${varianceClass(data.expenseVariance, data.expenseVariance <= 0)}`}
                >
                  {`${formatAmount(data.expenseVariance)} (${formatVariancePercent(data.expenseVariancePercent)})`}
                </Span>
                <Span className="text-xs text-muted-foreground tabular-nums">
                  {`${t("widget.colActual")}: ${formatAmount(data.totalActualExpenses)} / ${t("widget.colBudget")}: ${formatAmount(data.totalBudgetExpenses)}`}
                </Span>
              </Div>
              <Div className="rounded-md border bg-card px-3.5 py-2.5 flex flex-col gap-1">
                <Span className="text-xs text-muted-foreground">
                  {t("fields.netProfitVariance")}
                </Span>
                <Span
                  className={`text-base font-semibold ${varianceClass(data.netProfitVariance, data.netProfitVariance >= 0)}`}
                >
                  {`${formatAmount(data.netProfitVariance)} (${formatVariancePercent(data.netProfitVariancePercent)})`}
                </Span>
                <Span className="text-xs text-muted-foreground tabular-nums">
                  {`${t("widget.colActual")}: ${formatAmount(data.actualNetProfit)} / ${t("widget.colBudget")}: ${formatAmount(data.budgetNetProfit)}`}
                </Span>
              </Div>
            </Div>

            <Span className="text-xs text-muted-foreground">
              {t("widget.drillHint")}
            </Span>

            <Div className="rounded-md border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("widget.colAccount")}</TableHead>
                    <TableHead className="text-right">
                      {t("widget.colBudget")}
                    </TableHead>
                    <TableHead className="text-right">
                      {t("widget.colActual")}
                    </TableHead>
                    <TableHead className="text-right">
                      {t("widget.colVariance")}
                    </TableHead>
                    <TableHead className="text-right">
                      {t("widget.colVariancePct")}
                    </TableHead>
                    <TableHead className="text-right">
                      {t("widget.colAlert")}
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {revenueLines.length > 0 && (
                    <>
                      <TableRow className="bg-muted/30">
                        <TableCell
                          colSpan={6}
                          className="py-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground"
                        >
                          {t("widget.revenueSection")}
                        </TableCell>
                      </TableRow>
                      {revenueLines.map((line) => {
                        const badge = lineStatusBadge(line, badgeLabels);
                        return (
                          <TableRow key={line.accountId}>
                            <TableCell>
                              <Div className="flex items-center gap-2">
                                <Span className="font-mono text-xs text-muted-foreground w-16 shrink-0">
                                  {line.code}
                                </Span>
                                {interactive ? (
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={handleAccountDrill(line.accountId)}
                                    className="h-auto p-0 font-normal hover:underline cursor-pointer"
                                  >
                                    {line.name}
                                  </Button>
                                ) : (
                                  <Span>{line.name}</Span>
                                )}
                              </Div>
                            </TableCell>
                            <TableCell
                              className={`text-right ${reportAmountClass(line.budgetAmount)}`}
                            >
                              {formatAmount(line.budgetAmount)}
                            </TableCell>
                            <TableCell
                              className={`text-right ${reportAmountClass(line.actualAmount)}`}
                            >
                              {formatAmount(line.actualAmount)}
                            </TableCell>
                            <TableCell
                              className={`text-right font-medium ${varianceClass(line.variance, line.isFavorable)}`}
                            >
                              {formatAmount(line.variance)}
                            </TableCell>
                            <TableCell className="text-right text-xs tabular-nums">
                              {formatVariancePercent(line.variancePercent)}
                            </TableCell>
                            <TableCell className="text-right">
                              <StatusPill
                                status={badge.status}
                                variant={badge.variant}
                                label={badge.label}
                              />
                            </TableCell>
                          </TableRow>
                        );
                      })}
                      <TableRow className="bg-muted/20 font-semibold">
                        <TableCell>{t("widget.totalRevenueRow")}</TableCell>
                        <TableCell className="text-right tabular-nums">
                          {formatAmount(data.totalBudgetRevenue)}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {formatAmount(data.totalActualRevenue)}
                        </TableCell>
                        <TableCell
                          className={`text-right ${varianceClass(data.revenueVariance, data.revenueVariance >= 0)}`}
                        >
                          {formatAmount(data.revenueVariance)}
                        </TableCell>
                        <TableCell className="text-right text-xs tabular-nums">
                          {formatVariancePercent(data.revenueVariancePercent)}
                        </TableCell>
                        <TableCell />
                      </TableRow>
                    </>
                  )}

                  {expenseLines.length > 0 && (
                    <>
                      <TableRow className="bg-muted/30">
                        <TableCell
                          colSpan={6}
                          className="py-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground"
                        >
                          {t("widget.expensesSection")}
                        </TableCell>
                      </TableRow>
                      {expenseLines.map((line) => {
                        const badge = lineStatusBadge(line, badgeLabels);
                        return (
                          <TableRow key={line.accountId}>
                            <TableCell>
                              <Div className="flex items-center gap-2">
                                <Span className="font-mono text-xs text-muted-foreground w-16 shrink-0">
                                  {line.code}
                                </Span>
                                {interactive ? (
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={handleAccountDrill(line.accountId)}
                                    className="h-auto p-0 font-normal hover:underline cursor-pointer"
                                  >
                                    {line.name}
                                  </Button>
                                ) : (
                                  <Span>{line.name}</Span>
                                )}
                              </Div>
                            </TableCell>
                            <TableCell
                              className={`text-right ${reportAmountClass(line.budgetAmount)}`}
                            >
                              {formatAmount(line.budgetAmount)}
                            </TableCell>
                            <TableCell
                              className={`text-right ${reportAmountClass(line.actualAmount)}`}
                            >
                              {formatAmount(line.actualAmount)}
                            </TableCell>
                            <TableCell
                              className={`text-right font-medium ${varianceClass(line.variance, line.isFavorable)}`}
                            >
                              {formatAmount(line.variance)}
                            </TableCell>
                            <TableCell className="text-right text-xs tabular-nums">
                              {formatVariancePercent(line.variancePercent)}
                            </TableCell>
                            <TableCell className="text-right">
                              <StatusPill
                                status={badge.status}
                                variant={badge.variant}
                                label={badge.label}
                              />
                            </TableCell>
                          </TableRow>
                        );
                      })}
                      <TableRow className="bg-muted/20 font-semibold">
                        <TableCell>{t("widget.totalExpensesRow")}</TableCell>
                        <TableCell className="text-right tabular-nums">
                          {formatAmount(data.totalBudgetExpenses)}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {formatAmount(data.totalActualExpenses)}
                        </TableCell>
                        <TableCell
                          className={`text-right ${varianceClass(data.expenseVariance, data.expenseVariance <= 0)}`}
                        >
                          {formatAmount(data.expenseVariance)}
                        </TableCell>
                        <TableCell className="text-right text-xs tabular-nums">
                          {formatVariancePercent(data.expenseVariancePercent)}
                        </TableCell>
                        <TableCell />
                      </TableRow>
                    </>
                  )}

                  <TableRow className="bg-muted/40 font-semibold">
                    <TableCell>{t("widget.netProfitRow")}</TableCell>
                    <TableCell className="text-right tabular-nums">
                      {formatAmount(data.budgetNetProfit)}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {formatAmount(data.actualNetProfit)}
                    </TableCell>
                    <TableCell
                      className={`text-right ${varianceClass(data.netProfitVariance, data.netProfitVariance >= 0)}`}
                    >
                      {formatAmount(data.netProfitVariance)}
                    </TableCell>
                    <TableCell className="text-right text-xs tabular-nums">
                      {formatVariancePercent(data.netProfitVariancePercent)}
                    </TableCell>
                    <TableCell />
                  </TableRow>
                </TableBody>
              </Table>
            </Div>

            {data.monthlyTotals.length > 0 && (
              <Div className="rounded-md border overflow-hidden">
                <Div className="px-4 py-2.5 bg-muted/50 border-b">
                  <Span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    {t("widget.monthlySection")}
                  </Span>
                </Div>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t("widget.colMonth")}</TableHead>
                      <TableHead className="text-right">
                        {t("widget.colNetBudget")}
                      </TableHead>
                      <TableHead className="text-right">
                        {t("widget.colNetActual")}
                      </TableHead>
                      <TableHead className="text-right">
                        {t("widget.colVariance")}
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.monthlyTotals.map((row) => (
                      <TableRow key={row.month}>
                        <TableCell className="text-xs">
                          {monthName(row.month)}
                        </TableCell>
                        <TableCell className="text-right tabular-nums text-xs">
                          {formatAmount(row.budgetNetProfit)}
                        </TableCell>
                        <TableCell className="text-right tabular-nums text-xs">
                          {formatAmount(row.actualNetProfit)}
                        </TableCell>
                        <TableCell
                          className={`text-right text-xs font-medium ${varianceClass(row.netProfitVariance, row.netProfitVariance >= 0)}`}
                        >
                          {formatAmount(row.netProfitVariance)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Div>
            )}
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
