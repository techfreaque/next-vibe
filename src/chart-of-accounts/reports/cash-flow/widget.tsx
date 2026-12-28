"use client";

import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "next-vibe/ui/components/alert";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "next-vibe/ui/components/dropdown-menu";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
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
import { isValidEnumValue } from "next-vibe/unified-ui/_shared/enum";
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

import { AccountSubtype } from "../../enum";
import { scopedTranslation as coaTranslation } from "../../i18n";
import { formatAccountingDateInput } from "../../shared/calendar-date";
import {
  ReportCompanyPicker,
  ReportReadState,
} from "../balance-sheet/report-controls";
import { reportAmountClass } from "../report-amount-class";
import type definition from "./definition";
import type { CashFlowResponseOutput } from "./definition";
import { buildCashFlowCsv, type CashFlowLine } from "./model";

interface CashFlowWidgetProps {
  field: (typeof definition.GET)["fields"];
}

function signedAmountClass(value: number, emphasize = false): string {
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

function SummaryMetricCard({
  label,
  amount,
  formatAmount,
  emphasize = false,
}: {
  label: string;
  amount: number;
  formatAmount: (value: number) => string;
  emphasize?: boolean;
}): JSX.Element {
  return (
    <Div className="rounded-md border bg-card px-3.5 py-2.5 flex flex-col gap-1">
      <Span className="text-xs text-muted-foreground">{label}</Span>
      <Span
        className={`text-base font-semibold ${signedAmountClass(amount, emphasize)}`}
      >
        {formatAmount(amount)}
      </Span>
    </Div>
  );
}

function CashFlowAccountRow({
  item,
  subtypeLabel,
  formatAmount,
  onDrill,
}: {
  item: CashFlowLine;
  subtypeLabel?: string;
  formatAmount: (value: number) => string;
  onDrill: (accountId: string) => () => void;
}): JSX.Element {
  return (
    <TableRow className="hover:bg-muted/20">
      <TableCell className="py-1.5">
        <Div className="flex items-center gap-2 min-w-0">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onDrill(item.accountId)}
            className="h-auto w-16 shrink-0 justify-start p-0 text-left font-mono text-xs text-muted-foreground hover:underline cursor-pointer"
          >
            {item.code}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onDrill(item.accountId)}
            className="h-auto min-w-0 flex-1 justify-start truncate p-0 text-left font-normal hover:underline cursor-pointer"
            title={item.name}
          >
            {item.name}
          </Button>
        </Div>
      </TableCell>
      <TableCell className="hidden py-1.5 text-xs text-muted-foreground @md:table-cell">
        {subtypeLabel ?? ""}
      </TableCell>
      <TableCell
        className={`hidden py-1.5 text-right text-xs @lg:table-cell ${reportAmountClass(item.openingBalance)}`}
      >
        {formatAmount(item.openingBalance)}
      </TableCell>
      <TableCell
        className={`hidden py-1.5 text-right text-xs @lg:table-cell ${reportAmountClass(item.closingBalance)}`}
      >
        {formatAmount(item.closingBalance)}
      </TableCell>
      <TableCell
        className={`py-1.5 text-right font-medium ${reportAmountClass(item.amount)}`}
      >
        {formatAmount(item.amount)}
      </TableCell>
    </TableRow>
  );
}

function ActivitySection({
  title,
  lines,
  totalLabel,
  totalAmount,
  emptyLabel,
  colLabels,
  formatAmount,
  getSubtypeLabel,
  onDrill,
  headerNote,
}: {
  title: string;
  lines: readonly CashFlowLine[];
  totalLabel: string;
  totalAmount: number;
  emptyLabel: string;
  colLabels: {
    account: string;
    subtype: string;
    opening: string;
    closing: string;
    effect: string;
  };
  formatAmount: (value: number) => string;
  getSubtypeLabel: (subtype: string) => string | undefined;
  onDrill: (accountId: string) => () => void;
  headerNote?: string;
}): JSX.Element {
  return (
    <Div className="rounded-md border overflow-hidden">
      <Div className="px-4 py-2.5 bg-muted/50 border-b flex flex-col gap-0.5">
        <Span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          {title}
        </Span>
        {headerNote && (
          <Span className="text-xs text-muted-foreground">{headerNote}</Span>
        )}
      </Div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{colLabels.account}</TableHead>
            <TableHead className="hidden @md:table-cell">
              {colLabels.subtype}
            </TableHead>
            <TableHead className="hidden text-right @lg:table-cell">
              {colLabels.opening}
            </TableHead>
            <TableHead className="hidden text-right @lg:table-cell">
              {colLabels.closing}
            </TableHead>
            <TableHead className="text-right">{colLabels.effect}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {lines.length > 0 ? (
            lines.map((item) => (
              <CashFlowAccountRow
                key={item.accountId}
                item={item}
                subtypeLabel={getSubtypeLabel(item.subtype)}
                formatAmount={formatAmount}
                onDrill={onDrill}
              />
            ))
          ) : (
            <TableRow>
              <TableCell
                colSpan={5}
                className="py-3 text-sm text-muted-foreground italic"
              >
                {emptyLabel}
              </TableCell>
            </TableRow>
          )}
          <TableRow className="bg-muted/30 font-semibold">
            <TableCell colSpan={4}>{totalLabel}</TableCell>
            <TableCell
              className={`text-right ${signedAmountClass(totalAmount)}`}
            >
              {formatAmount(totalAmount)}
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </Div>
  );
}

export function CashFlowWidget({
  field: { children },
}: CashFlowWidgetProps): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const navigation = useWidgetNavigation();
  const form = useWidgetForm<typeof definition.GET>();
  const locale = useWidgetLocale();
  const response = useWidgetResponse();
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const showInputs = interactive && !responseOnly;

  const { t: coaT } = coaTranslation.scopedT(locale);
  const companyId = form.watch("companyId");
  const hasCompany = Boolean(companyId || data?.reportCompanyId);
  const requestedCurrency = form.watch("currency")?.trim().toUpperCase();
  const from = formatAccountingDateInput(form.watch("from"));
  const to = formatAccountingDateInput(form.watch("to"));

  const ready =
    response?.success !== false &&
    (!showInputs ||
      ((!companyId || data?.reportCompanyId === companyId) &&
        (!from || from === formatAccountingDateInput(data?.fromResponse)) &&
        (!to || to === formatAccountingDateInput(data?.toResponse)) &&
        (!requestedCurrency || data?.reportCurrency === requestedCurrency)));

  const formatAmount = (value: number): string =>
    formatMoney(value, data?.reportCurrency, locale);

  const getSubtypeLabel = (subtype: string): string | undefined =>
    isValidEnumValue(AccountSubtype, subtype) ? coaT(subtype) : undefined;

  const activeCompanyId = companyId || data?.reportCompanyId;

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
    if (!ready || !data || data.operatingCashFlow === undefined) {
      return null;
    }
    const reportData: CashFlowResponseOutput = data;
    const fromDay =
      formatAccountingDateInput(reportData.fromResponse) ?? "start";
    const toDay = formatAccountingDateInput(reportData.toResponse) ?? "end";
    return buildCashFlowCsv({
      companyName: reportData.reportCompanyName,
      fromDate: fromDay,
      toDate: toDay,
      currency: reportData.reportCurrency,
      headers: {
        company: t("companyId.label"),
        from: t("from.label"),
        to: t("to.label"),
        currency: t("currency.label"),
        section: t("widget.sectionCol"),
        code: t("response.code"),
        account: t("response.name"),
        openingBalance: t("response.openingBalance"),
        closingBalance: t("response.closingBalance"),
        amount: t("response.amount"),
      },
      labels: {
        operating: t("widget.operatingSection"),
        netIncome: t("response.netIncome"),
        operatingNonCash: t("response.operatingNonCash"),
        totalNonCash: t("response.totalNonCashAdjustments"),
        operatingWorkingCapital: t("response.operatingWorkingCapital"),
        totalWorkingCapital: t("response.totalWorkingCapitalChanges"),
        operatingTotal: t("response.operatingCashFlow"),
        investing: t("response.investing"),
        investingTotal: t("response.investingCashFlow"),
        financing: t("response.financing"),
        financingTotal: t("response.financingCashFlow"),
        unclassified: t("response.unclassified"),
        unclassifiedTotal: t("response.unclassifiedCashFlow"),
        cashSummary: t("response.cashSummary"),
        summarySection: t("widget.summarySection"),
        openingCash: t("response.openingCash"),
        netChangeInCash: t("response.netChangeInCash"),
        computedClosingCash: t("response.computedClosingCash"),
        closingCash: t("response.closingCash"),
        difference: t("response.difference"),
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

  const isReconciled =
    data !== undefined &&
    data.reconciles &&
    Math.abs((data.computedClosingCash ?? 0) - (data.closingCash ?? 0)) < 0.005;

  const colLabels = {
    account: t("widget.colAccount"),
    subtype: t("widget.colSubtype"),
    opening: t("widget.colOpening"),
    closing: t("widget.colClosing"),
    effect: t("widget.colCashEffect"),
  };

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
        </ReportControls>
      )}

      {hasCompany && response?.success !== false && (
        <FormAlertWidget field={{}} />
      )}

      {ready && data && data.operatingCashFlow !== undefined ? (
        <Div className="flex flex-col gap-4">
          {/* Period metadata & reconciliation status banner */}
          <Div className="flex flex-wrap items-center justify-between gap-2">
            <Div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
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
              {data.reportCurrency && (
                <Span className="font-mono text-xs">{data.reportCurrency}</Span>
              )}
            </Div>
            <Div className="flex flex-wrap items-center gap-2">
              <StatusPill
                status={isReconciled ? "reconciled" : "discrepancy"}
                variant={isReconciled ? "success" : "danger"}
                label={
                  isReconciled
                    ? t("widget.reconciled")
                    : t("widget.discrepancy", {
                        amount: formatAmount(data.difference ?? 0),
                      })
                }
              />
              {!isReconciled && showInputs && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={handleOpenPostingReview}
                >
                  {t("widget.navPostingReview")}
                </Button>
              )}
            </Div>
          </Div>

          {!isReconciled && (
            <Alert variant="destructive">
              <AlertTitle>
                {t("widget.discrepancy", {
                  amount: formatAmount(data.difference ?? 0),
                })}
              </AlertTitle>
              <AlertDescription>
                {t("widget.discrepancyDetail", {
                  amount: formatAmount(data.difference ?? 0),
                })}
              </AlertDescription>
            </Alert>
          )}

          {/* Executive Cash Flow Summary Strip */}
          <Div className="grid grid-cols-2 gap-3 @2xl:grid-cols-5">
            <SummaryMetricCard
              label={t("response.openingCash")}
              amount={data.openingCash}
              formatAmount={formatAmount}
            />
            <SummaryMetricCard
              label={t("response.operatingCashFlow")}
              amount={data.operatingCashFlow}
              formatAmount={formatAmount}
              emphasize
            />
            <SummaryMetricCard
              label={t("response.investingCashFlow")}
              amount={data.investingCashFlow}
              formatAmount={formatAmount}
              emphasize
            />
            <SummaryMetricCard
              label={t("response.financingCashFlow")}
              amount={data.financingCashFlow}
              formatAmount={formatAmount}
              emphasize
            />
            <SummaryMetricCard
              label={t("response.closingCash")}
              amount={data.closingCash}
              formatAmount={formatAmount}
            />
          </Div>

          <Span className="text-xs text-muted-foreground">
            {t("widget.drillHint")}
          </Span>

          {/* Operating Activities (Indirect Method) */}
          <Div className="rounded-md border overflow-hidden">
            <Div className="px-4 py-2.5 bg-muted/50 border-b">
              <Span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                {t("widget.operatingSection")}
              </Span>
            </Div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{colLabels.account}</TableHead>
                  <TableHead className="hidden @md:table-cell">
                    {colLabels.subtype}
                  </TableHead>
                  <TableHead className="hidden text-right @lg:table-cell">
                    {colLabels.opening}
                  </TableHead>
                  <TableHead className="hidden text-right @lg:table-cell">
                    {colLabels.closing}
                  </TableHead>
                  <TableHead className="text-right">
                    {colLabels.effect}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow className="bg-muted/15 font-medium">
                  <TableCell colSpan={4}>
                    {interactive ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={handleOpenProfitLoss}
                        className="h-auto p-0 font-medium hover:underline cursor-pointer"
                      >
                        {t("response.netIncome")}
                      </Button>
                    ) : (
                      <Span>{t("response.netIncome")}</Span>
                    )}
                  </TableCell>
                  <TableCell
                    className={`text-right ${reportAmountClass(data.netIncome)}`}
                  >
                    {formatAmount(data.netIncome)}
                  </TableCell>
                </TableRow>

                {data.operatingNonCash.length > 0 && (
                  <>
                    <TableRow className="bg-muted/25">
                      <TableCell
                        colSpan={5}
                        className="py-1.5 text-xs font-semibold text-muted-foreground"
                      >
                        {t("widget.nonCashSubheading")}
                      </TableCell>
                    </TableRow>
                    {data.operatingNonCash.map((item) => (
                      <CashFlowAccountRow
                        key={item.accountId}
                        item={item}
                        subtypeLabel={getSubtypeLabel(item.subtype)}
                        formatAmount={formatAmount}
                        onDrill={handleAccountDrill}
                      />
                    ))}
                    <TableRow className="bg-muted/10 text-sm font-medium">
                      <TableCell colSpan={4}>
                        {t("response.totalNonCashAdjustments")}
                      </TableCell>
                      <TableCell
                        className={`text-right ${reportAmountClass(data.totalNonCashAdjustments)}`}
                      >
                        {formatAmount(data.totalNonCashAdjustments)}
                      </TableCell>
                    </TableRow>
                  </>
                )}

                {data.operatingWorkingCapital.length > 0 && (
                  <>
                    <TableRow className="bg-muted/25">
                      <TableCell
                        colSpan={5}
                        className="py-1.5 text-xs font-semibold text-muted-foreground"
                      >
                        {t("widget.workingCapitalSubheading")}
                      </TableCell>
                    </TableRow>
                    {data.operatingWorkingCapital.map((item) => (
                      <CashFlowAccountRow
                        key={item.accountId}
                        item={item}
                        subtypeLabel={getSubtypeLabel(item.subtype)}
                        formatAmount={formatAmount}
                        onDrill={handleAccountDrill}
                      />
                    ))}
                    <TableRow className="bg-muted/10 text-sm font-medium">
                      <TableCell colSpan={4}>
                        {t("response.totalWorkingCapitalChanges")}
                      </TableCell>
                      <TableCell
                        className={`text-right ${reportAmountClass(data.totalWorkingCapitalChanges)}`}
                      >
                        {formatAmount(data.totalWorkingCapitalChanges)}
                      </TableCell>
                    </TableRow>
                  </>
                )}

                <TableRow className="bg-muted/30 font-semibold">
                  <TableCell colSpan={4}>
                    {t("response.operatingCashFlow")}
                  </TableCell>
                  <TableCell
                    className={`text-right ${signedAmountClass(data.operatingCashFlow)}`}
                  >
                    {formatAmount(data.operatingCashFlow)}
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </Div>

          {/* Investing Activities */}
          <ActivitySection
            title={t("widget.investingSection")}
            lines={data.investing}
            totalLabel={t("response.investingCashFlow")}
            totalAmount={data.investingCashFlow}
            emptyLabel={t("widget.noMovements")}
            colLabels={colLabels}
            formatAmount={formatAmount}
            getSubtypeLabel={getSubtypeLabel}
            onDrill={handleAccountDrill}
          />

          {/* Financing Activities */}
          <ActivitySection
            title={t("widget.financingSection")}
            lines={data.financing}
            totalLabel={t("response.financingCashFlow")}
            totalAmount={data.financingCashFlow}
            emptyLabel={t("widget.noMovements")}
            colLabels={colLabels}
            formatAmount={formatAmount}
            getSubtypeLabel={getSubtypeLabel}
            onDrill={handleAccountDrill}
          />

          {/* Unclassified Balance Sheet Movements (explicit transparency) */}
          {data.unclassified.length > 0 && (
            <ActivitySection
              title={t("widget.unclassifiedSection")}
              headerNote={t("widget.unclassifiedHint", {
                count: data.unclassified.length,
              })}
              lines={data.unclassified}
              totalLabel={t("response.unclassifiedCashFlow")}
              totalAmount={data.unclassifiedCashFlow}
              emptyLabel={t("widget.noMovements")}
              colLabels={colLabels}
              formatAmount={formatAmount}
              getSubtypeLabel={getSubtypeLabel}
              onDrill={handleAccountDrill}
            />
          )}

          {/* Cash & Cash Equivalents Summary & Tie-Out */}
          <Div className="rounded-md border overflow-hidden">
            <Div className="px-4 py-2.5 bg-muted/50 border-b">
              <Span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                {t("widget.cashSummarySection")}
              </Span>
            </Div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{colLabels.account}</TableHead>
                  <TableHead className="hidden @md:table-cell">
                    {colLabels.subtype}
                  </TableHead>
                  <TableHead className="hidden text-right @lg:table-cell">
                    {colLabels.opening}
                  </TableHead>
                  <TableHead className="hidden text-right @lg:table-cell">
                    {colLabels.closing}
                  </TableHead>
                  <TableHead className="text-right">
                    {t("widget.colPeriodChange")}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.cashSummary.length > 0 ? (
                  data.cashSummary.map((item) => (
                    <CashFlowAccountRow
                      key={item.accountId}
                      item={item}
                      subtypeLabel={getSubtypeLabel(item.subtype)}
                      formatAmount={formatAmount}
                      onDrill={handleAccountDrill}
                    />
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      className="py-3 text-sm text-muted-foreground italic"
                    >
                      {t("widget.noCashAccounts")}
                    </TableCell>
                  </TableRow>
                )}
                <TableRow className="bg-muted/15 text-sm">
                  <TableCell colSpan={4}>{t("response.openingCash")}</TableCell>
                  <TableCell
                    className={`text-right ${reportAmountClass(data.openingCash)}`}
                  >
                    {formatAmount(data.openingCash)}
                  </TableCell>
                </TableRow>
                <TableRow className="bg-muted/15 text-sm">
                  <TableCell colSpan={4}>
                    {t("response.netChangeInCash")}
                  </TableCell>
                  <TableCell
                    className={`text-right ${signedAmountClass(data.netChangeInCash, true)}`}
                  >
                    {formatAmount(data.netChangeInCash)}
                  </TableCell>
                </TableRow>
                <TableRow className="bg-muted/15 text-sm">
                  <TableCell colSpan={4}>
                    {t("response.computedClosingCash")}
                  </TableCell>
                  <TableCell
                    className={`text-right ${reportAmountClass(data.computedClosingCash)}`}
                  >
                    {formatAmount(data.computedClosingCash)}
                  </TableCell>
                </TableRow>
                <TableRow className="bg-primary/10 font-semibold">
                  <TableCell colSpan={4}>{t("response.closingCash")}</TableCell>
                  <TableCell
                    className={`text-right ${reportAmountClass(data.closingCash)}`}
                  >
                    {formatAmount(data.closingCash)}
                  </TableCell>
                </TableRow>
                {!isReconciled && (
                  <TableRow className="bg-destructive/10 font-semibold text-destructive">
                    <TableCell colSpan={4}>
                      {t("response.difference")}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {formatAmount(data.difference)}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </Div>

          {/* Management report disclaimer */}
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
