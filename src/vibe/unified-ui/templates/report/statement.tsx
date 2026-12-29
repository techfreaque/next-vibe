"use client";

import { useQueryClient } from "@tanstack/react-query";
import { Badge } from "next-vibe/ui/components/badge";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ChevronRight } from "next-vibe/ui/components/icons/ChevronRight";
import { Nav } from "next-vibe/ui/components/nav";
import { Span } from "next-vibe/ui/components/span";
import { H2, P } from "next-vibe/ui/components/typography";
import type { JSX, ReactNode } from "react";

import { type JournalSourceTypeValue } from "@/chart-of-accounts/enum";

import { toIntlLocale } from "../../../core/i18n/core/language-utils";
import { formatDocDate } from "../../_shared/format-money";
import {
  useWidgetEndpointMutations,
  useWidgetLocale,
  useWidgetNavigation,
} from "../../_shared/use-widget-context";
import { ToolReadCaption } from "../states/read-caption";
import {
  BILL_SOURCES,
  MANUAL_SOURCES,
  PAYMENT_SOURCES,
  useReportComparison,
  useReportPostingSources,
} from "./comparison";
import { scopedTranslation } from "./i18n";
import { LedgerSheet } from "./ledger-sheet";
import {
  previousReportScope,
  type ReportAccount,
  type ReportKind,
  reportMoney,
  type ReportScope,
} from "./model";

export interface StatementAmount {
  label: string;
  amount: number;
  totalKey?: string;
}

export interface StatementLine extends ReportAccount {
  explanation?: string;
  sourceBadge?: string;
  needsReview?: boolean;
}

export interface StatementSection {
  title: string;
  description?: string;
  empty: string;
  lines: StatementLine[];
  totals?: StatementAmount[];
}

interface ReportStatementProps {
  scope: ReportScope;
  answer: string;
  headline?: number;
  highlight?: ReactNode;
  controls?: ReactNode;
  headlineTone?: "positive" | "negative";
  sections: StatementSection[];
  onSwitchToYtd?: () => void;
}

/** Stands for a count that is loading or could not be read. */
const UNKNOWN_COUNT = "–";

export function ReportStatement({
  scope,
  answer,
  headline,
  highlight,
  controls,
  headlineTone,
  sections,
  onSwitchToYtd,
}: ReportStatementProps): JSX.Element {
  const locale = useWidgetLocale();
  const intlLocale = toIntlLocale(locale);
  const { t } = scopedTranslation.scopedT(locale);
  const navigation = useWidgetNavigation();
  const read = useWidgetEndpointMutations()?.read;
  const queryClient = useQueryClient();
  const cacheKey =
    read && "cacheKey" in read && typeof read.cacheKey === "string"
      ? read.cacheKey
      : undefined;
  const readAt = cacheKey
    ? queryClient.getQueryState([cacheKey])?.dataUpdatedAt
    : undefined;
  const comparison = useReportComparison(scope, readAt);
  const postingSources = useReportPostingSources(scope, readAt);
  const priorScope = comparison?.scope ?? previousReportScope(scope);

  const amount = (value: number): string =>
    reportMoney(value, scope.currency, intlLocale);
  const countFmt = new Intl.NumberFormat(intlLocale);
  const pluralRules = new Intl.PluralRules(intlLocale);
  const formatAccountCount = (count: number): string => {
    const formatted = countFmt.format(count);
    switch (pluralRules.select(count)) {
      case "one":
        return t("accountCountHint.one", { count: formatted });
      case "few":
        return t("accountCountHint.few", { count: formatted });
      case "many":
        return t("accountCountHint.many", { count: formatted });
      default:
        return t("accountCountHint.other", { count: formatted });
    }
  };
  const scopeDates = (period: ReportScope): string =>
    period.from
      ? t("dates", {
          from: formatDocDate(period.from, locale),
          through: formatDocDate(period.through, locale),
        })
      : t("asOf", { day: formatDocDate(period.through, locale) });
  const priorHeadlineLabel = (prior: ReportScope, value: number): string => {
    const formatted = amount(value);
    if (!prior.from) {
      return t("sameDateLastYear", { amount: formatted });
    }
    const isPreviousMonth =
      scope.through.slice(5, 7) !== prior.through.slice(5, 7);
    return t(isPreviousMonth ? "samePeriodLastMonth" : "samePeriodLastYear", {
      amount: formatted,
    });
  };

  const totalLineCount = sections.reduce(
    (sum, section) => sum + section.lines.length,
    0,
  );
  const isAllEmpty = totalLineCount === 0;

  const switchStatement = (target: ReportKind): void => {
    if (target === scope.kind) {
      return;
    }
    void (async (): Promise<void> => {
      const throughDate = new Date(`${scope.through}T00:00:00.000Z`);
      const fromDate = scope.from
        ? new Date(`${scope.from}T00:00:00.000Z`)
        : undefined;
      if (target === "profit-loss") {
        const mod =
          await import("@/chart-of-accounts/reports/profit-loss/definition");
        navigation.push(mod.default.GET, {
          data: {
            companyId: scope.companyId,
            currency: scope.originalCurrency,
            from: fromDate,
            to: throughDate,
          },
        });
      } else if (target === "balance-sheet") {
        const mod =
          await import("@/chart-of-accounts/reports/balance-sheet/definition");
        navigation.push(mod.default.GET, {
          data: {
            companyId: scope.companyId,
            currency: scope.originalCurrency,
            asOfDate: throughDate,
          },
        });
      } else {
        const mod =
          await import("@/chart-of-accounts/reports/trial-balance/definition");
        navigation.push(mod.default.GET, {
          data: {
            companyId: scope.companyId,
            currency: scope.originalCurrency,
            asOfDate: throughDate,
          },
        });
      }
    })();
  };

  const openJournal = (
    sourceTypes?: readonly (typeof JournalSourceTypeValue)[],
  ): void => {
    void import("@/chart-of-accounts/journal/list/definition").then((mod) =>
      navigation.push(mod.default.GET, {
        data: {
          companyId: scope.companyId,
          dateFrom: scope.from,
          dateTo: scope.through,
          sourceTypes: sourceTypes && [...sourceTypes],
        },
      }),
    );
  };

  const openPostingReview = (): void => {
    void import("@/chart-of-accounts/reports/posting-review/definition").then(
      (mod) =>
        navigation.push(mod.default.GET, {
          data: { companyId: scope.companyId },
        }),
    );
  };

  const openRecordBill = (): void => {
    void import("@/payment/bill/create/definition").then((mod) =>
      navigation.push(mod.default.POST, {
        data: { companyId: scope.companyId },
      }),
    );
  };

  const openImportBank = (): void => {
    void import("@/finance/bank/import/definition").then((mod) =>
      navigation.push(mod.default.POST, {
        data: { companyId: scope.companyId },
      }),
    );
  };

  const statementTabs: ReadonlyArray<{ kind: ReportKind; label: string }> = [
    { kind: "profit-loss", label: t("tabProfitLoss") },
    { kind: "balance-sheet", label: t("tabBalanceSheet") },
    { kind: "trial-balance", label: t("tabTrialBalance") },
  ];

  const sourceCount = (count: number | undefined): string =>
    count === undefined ? UNKNOWN_COUNT : countFmt.format(count);

  return (
    <Div className="flex min-w-0 flex-col gap-4">
      <Nav
        aria-label={t("statementSwitcherLabel")}
        className="flex min-w-0 flex-wrap items-center gap-1 rounded-lg border bg-muted/35 p-1"
      >
        {statementTabs.map((tab) => {
          const active = tab.kind === scope.kind;
          return (
            <Button
              key={tab.kind}
              type="button"
              size="sm"
              variant={active ? "secondary" : "ghost"}
              aria-current={active ? "page" : undefined}
              className="min-h-9 px-3 text-xs font-medium"
              onClick={() => switchStatement(tab.kind)}
            >
              {tab.label}
            </Button>
          );
        })}
      </Nav>

      <Div className="flex flex-col gap-3 rounded-xl border border-primary/20 bg-primary/5 p-4 sm:flex-row sm:items-start sm:justify-between sm:p-5">
        <Div className="min-w-0 space-y-2">
          <Span className="block text-lg font-semibold leading-snug sm:text-2xl">
            {answer}
          </Span>
          {highlight}
        </Div>
        {headline !== undefined && (
          <Div className="shrink-0 sm:text-right">
            <Span
              className={
                headlineTone === "positive"
                  ? "block text-3xl font-semibold tabular-nums text-success"
                  : headlineTone === "negative"
                    ? "block text-3xl font-semibold tabular-nums text-destructive"
                    : "block text-3xl font-semibold tabular-nums"
              }
            >
              {amount(headline)}
            </Span>
            {priorScope && comparison?.headline !== undefined && (
              <Span
                className="block text-xs text-muted-foreground tabular-nums"
                title={scopeDates(priorScope)}
              >
                {priorHeadlineLabel(priorScope, comparison.headline)}
              </Span>
            )}
          </Div>
        )}
      </Div>

      <ToolReadCaption
        comparison={
          priorScope
            ? {
                from: priorScope.from,
                to: priorScope.through,
              }
            : undefined
        }
      />
      {controls}

      <Div className="flex min-w-0 flex-wrap items-center gap-2 rounded-lg border bg-card px-3.5 py-2.5 text-xs">
        <Span className="font-medium text-muted-foreground">
          {t("postingSourcesTitle")}:
        </Span>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-7 rounded-full px-2.5 text-xs tabular-nums"
          onClick={() => openJournal(PAYMENT_SOURCES)}
        >
          {t("sourceAutoPayments", {
            count: sourceCount(postingSources?.autoFromPayments),
          })}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-7 rounded-full px-2.5 text-xs tabular-nums"
          onClick={() => openJournal(BILL_SOURCES)}
        >
          {t("sourceSupplierBills", {
            count: sourceCount(postingSources?.supplierBills),
          })}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-7 rounded-full px-2.5 text-xs tabular-nums"
          onClick={() => openJournal(MANUAL_SOURCES)}
        >
          {t("sourceManual", {
            count: sourceCount(postingSources?.manualEntries),
          })}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className={
            (postingSources?.needsReview ?? 0) > 0
              ? "h-7 rounded-full border-warning/50 bg-warning/10 px-2.5 text-xs font-medium tabular-nums"
              : "h-7 rounded-full px-2.5 text-xs tabular-nums"
          }
          onClick={openPostingReview}
        >
          {t("sourceNeedsReview", {
            count: sourceCount(postingSources?.needsReview),
          })}
        </Button>
        {isAllEmpty && postingSources?.totalEntries === 0 && (
          <Badge variant="outline" className="rounded-full text-xs">
            {t("sourceNonePosted")}
          </Badge>
        )}
      </Div>

      {isAllEmpty && (
        <Div className="flex min-w-0 flex-col gap-3 rounded-xl border border-dashed bg-muted/20 p-4">
          <Div className="space-y-1">
            <Span className="block text-sm font-semibold text-foreground">
              {t("emptyNextStepsTitle")}
            </Span>
            <P className="text-xs leading-relaxed text-muted-foreground">
              {t("emptyNextStepsDetail")}
            </P>
          </Div>
          <Div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="default"
              className="min-h-9 gap-1 text-xs"
              onClick={openRecordBill}
            >
              {t("actionRecordBill")}
              <ChevronRight className="size-3.5" aria-hidden="true" />
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="min-h-9 gap-1 text-xs"
              onClick={openImportBank}
            >
              {t("actionImportBank")}
              <ChevronRight className="size-3.5" aria-hidden="true" />
            </Button>
            {onSwitchToYtd && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="min-h-9 text-xs"
                onClick={onSwitchToYtd}
              >
                {t("actionSwitchYtd")}
              </Button>
            )}
          </Div>
        </Div>
      )}

      {sections.map((section) => {
        const showComparisonCols = Boolean(priorScope);
        return (
          <Div
            key={section.title}
            className="overflow-hidden rounded-lg border bg-card"
          >
            <Div className="flex flex-wrap items-baseline justify-between gap-2 border-b bg-muted/50 px-4 py-2.5">
              <H2 className="text-sm font-semibold">{section.title}</H2>
              {section.lines.length > 0 ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-auto gap-0.5 px-1.5 py-0.5 text-xs text-muted-foreground hover:text-foreground"
                  onClick={() => openJournal()}
                >
                  {formatAccountCount(section.lines.length)}
                  <ChevronRight className="size-3.5" aria-hidden="true" />
                </Button>
              ) : section.empty ? (
                <Span className="text-xs text-muted-foreground">
                  {t("zeroEntriesHint")}
                </Span>
              ) : null}
            </Div>
            {section.description && (
              <Span className="block border-b px-4 py-2 text-xs text-muted-foreground">
                {section.description}
              </Span>
            )}
            {showComparisonCols && priorScope && (
              <Div className="hidden grid-cols-[minmax(0,1fr)_minmax(0,11rem)_minmax(0,11rem)] gap-4 border-b bg-muted/20 px-4 py-2 text-xs text-muted-foreground sm:grid">
                <Span>{t("account")}</Span>
                <Span className="text-right">{scopeDates(scope)}</Span>
                <Span className="text-right">{scopeDates(priorScope)}</Span>
              </Div>
            )}
            {section.lines.length === 0 && section.empty && (
              <Span className="block border-b px-4 py-2.5 text-xs text-muted-foreground">
                {section.empty}
              </Span>
            )}
            {section.lines.map((line) => {
              const previous = comparison
                ? (comparison.rows.get(line.id) ?? 0)
                : undefined;
              return (
                <Div
                  key={line.id}
                  className={`grid grid-cols-2 items-start gap-x-3 gap-y-1 border-b px-4 py-2.5 last:border-b-0 sm:items-center ${showComparisonCols ? "sm:grid-cols-[minmax(0,1fr)_minmax(0,11rem)_minmax(0,11rem)]" : "sm:grid-cols-[minmax(0,1fr)_minmax(0,14rem)]"}`}
                >
                  <Div className="col-span-2 min-w-0 sm:col-span-1">
                    <LedgerSheet scope={scope} account={line} />
                    {(line.explanation ||
                      line.sourceBadge ||
                      line.needsReview) && (
                      <Div className="mt-1 flex flex-wrap items-center gap-1.5 pb-0.5">
                        {line.explanation && (
                          <Span className="text-xs text-muted-foreground">
                            {line.explanation}
                          </Span>
                        )}
                        {line.sourceBadge && (
                          <Badge variant="outline" className="text-xs">
                            {line.sourceBadge}
                          </Badge>
                        )}
                        {line.needsReview && (
                          <Badge
                            variant="outline"
                            className="border-warning/50 bg-warning/10 text-xs"
                          >
                            {t("reviewFlag")}
                          </Badge>
                        )}
                      </Div>
                    )}
                  </Div>
                  <Div className="flex min-w-0 flex-col items-start gap-0.5 sm:items-end sm:text-right">
                    {showComparisonCols && (
                      <Span className="text-xs text-muted-foreground sm:hidden">
                        {scopeDates(scope)}
                      </Span>
                    )}
                    {line.debit !== undefined && line.credit !== undefined && (
                      <Span className="text-xs tabular-nums text-muted-foreground">
                        {t("debitCredit", {
                          debit: amount(line.debit),
                          credit: amount(line.credit),
                        })}
                      </Span>
                    )}
                    <Span className="text-sm font-semibold tabular-nums">
                      {amount(line.balance)}
                    </Span>
                  </Div>
                  {showComparisonCols && priorScope && (
                    <Div className="col-start-2 flex min-w-0 flex-col items-end gap-0.5 text-right tabular-nums text-muted-foreground sm:col-start-3">
                      <Span className="text-xs sm:hidden">
                        {scopeDates(priorScope)}
                      </Span>
                      <Span className="text-sm">
                        {previous !== undefined ? amount(previous) : amount(0)}
                      </Span>
                    </Div>
                  )}
                </Div>
              );
            })}
            {section.totals?.map(({ label, amount: value, totalKey }) => {
              const priorTotal =
                totalKey && comparison
                  ? comparison.totals.get(totalKey)
                  : undefined;
              return (
                <Div
                  key={label}
                  className={`grid grid-cols-2 items-center gap-x-3 gap-y-1 border-b bg-muted/25 px-4 py-2.5 text-sm font-semibold last:border-b-0 ${showComparisonCols ? "sm:grid-cols-[minmax(0,1fr)_minmax(0,11rem)_minmax(0,11rem)]" : "sm:grid-cols-[minmax(0,1fr)_minmax(0,14rem)]"}`}
                >
                  <Div className="col-span-2 flex flex-wrap items-center gap-2 sm:col-span-1">
                    <Span>{label}</Span>
                    {section.lines.length === 0 && value === 0 && (
                      <Span className="text-xs font-normal text-muted-foreground">
                        {t("zeroEntriesHint")}
                      </Span>
                    )}
                  </Div>
                  <Div className="flex flex-col items-start sm:items-end sm:text-right">
                    {showComparisonCols && (
                      <Span className="text-xs font-normal text-muted-foreground sm:hidden">
                        {scopeDates(scope)}
                      </Span>
                    )}
                    <Span className="tabular-nums">{amount(value)}</Span>
                  </Div>
                  {showComparisonCols && priorScope && (
                    <Div className="flex flex-col items-end text-right font-normal tabular-nums text-muted-foreground">
                      <Span className="text-xs sm:hidden">
                        {scopeDates(priorScope)}
                      </Span>
                      <Span>
                        {priorTotal !== undefined
                          ? amount(priorTotal)
                          : amount(0)}
                      </Span>
                    </Div>
                  )}
                </Div>
              );
            })}
          </Div>
        );
      })}
    </Div>
  );
}
