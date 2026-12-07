"use client";

import { useQueryClient } from "@tanstack/react-query";
import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import { H2 } from "next-vibe/ui/components/typography";
import type { JSX, ReactNode } from "react";

import { toIntlLocale } from "../../../core/i18n/core/language-utils";
import { formatDocDate } from "../../_shared/format-money";
import {
  useWidgetEndpointMutations,
  useWidgetLocale,
} from "../../_shared/use-widget-context";
import { ToolReadCaption } from "../states/read-caption";
import { useReportComparison } from "./comparison";
import { scopedTranslation } from "./i18n";
import { LedgerSheet } from "./ledger-sheet";
import { type ReportAccount, reportMoney, type ReportScope } from "./model";

interface StatementAmount {
  label: string;
  amount: number;
}

interface StatementLine extends ReportAccount {
  explanation?: string;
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
}

export function ReportStatement({
  scope,
  answer,
  headline,
  highlight,
  controls,
  headlineTone,
  sections,
}: ReportStatementProps): JSX.Element {
  const locale = useWidgetLocale();
  const intlLocale = toIntlLocale(locale);
  const { t } = scopedTranslation.scopedT(locale);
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
  const amount = (value: number): string =>
    reportMoney(value, scope.currency, intlLocale);
  const scopeDates = (period: ReportScope): string =>
    period.from
      ? t("dates", {
          from: formatDocDate(period.from, locale),
          through: formatDocDate(period.through, locale),
        })
      : t("asOf", { day: formatDocDate(period.through, locale) });
  return (
    <Div className="flex min-w-0 flex-col gap-4">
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
            {comparison?.headline !== undefined && (
              <Span className="block text-xs text-muted-foreground">
                {`${scopeDates(comparison.scope)} · ${amount(comparison.headline)}`}
              </Span>
            )}
          </Div>
        )}
      </Div>

      <ToolReadCaption
        comparison={
          comparison && {
            from: comparison.scope.from,
            to: comparison.scope.through,
          }
        }
      />
      {controls}

      {sections.map((section) => (
        <Div
          key={section.title}
          className="overflow-hidden rounded-lg border bg-card"
        >
          <H2 className="border-b bg-muted/50 px-4 py-2.5 text-sm font-semibold">
            {section.title}
          </H2>
          {section.description && (
            <Span className="block border-b px-4 py-2 text-xs text-muted-foreground">
              {section.description}
            </Span>
          )}
          {comparison && section.lines.length > 0 && (
            <Div className="hidden grid-cols-[minmax(0,1fr)_minmax(0,12rem)_minmax(0,12rem)] gap-4 border-b px-4 py-2 text-xs text-muted-foreground sm:grid">
              <Span>{t("account")}</Span>
              <Span className="text-right">{scopeDates(scope)}</Span>
              <Span className="text-right">{scopeDates(comparison.scope)}</Span>
            </Div>
          )}
          {section.lines.length === 0 && section.empty && (
            <Span className="block px-4 py-3 text-sm text-muted-foreground">
              {section.empty}
            </Span>
          )}
          {section.lines.map((line) => {
            const previous = comparison?.rows.get(line.id);
            return (
              <Div
                key={line.id}
                className={`grid grid-cols-2 items-start gap-x-3 gap-y-1 border-b px-4 py-2 last:border-b-0 sm:items-center ${comparison ? "sm:grid-cols-[minmax(0,1fr)_minmax(0,12rem)_minmax(0,12rem)]" : "sm:grid-cols-[minmax(0,1fr)_minmax(0,14rem)]"}`}
              >
                <Div className="col-span-2 min-w-0 sm:col-span-1">
                  <LedgerSheet scope={scope} account={line} />
                  {line.explanation && (
                    <Span className="block pb-1 text-xs text-muted-foreground">
                      {line.explanation}
                    </Span>
                  )}
                </Div>
                <Div className="flex min-w-0 flex-col items-start gap-1 sm:items-end sm:text-right">
                  {comparison && previous !== undefined && (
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
                {previous !== undefined && comparison && (
                  <Div className="col-start-2 flex min-w-0 flex-col items-end gap-1 text-right tabular-nums text-muted-foreground sm:col-start-3">
                    <Span className="text-xs sm:hidden">
                      {scopeDates(comparison.scope)}
                    </Span>
                    <Span className="text-sm">{amount(previous)}</Span>
                  </Div>
                )}
              </Div>
            );
          })}
          {section.totals?.map(({ label, amount: value }) => (
            <Div
              key={label}
              className="flex flex-wrap justify-between gap-2 border-b bg-muted/25 px-4 py-2.5 text-sm font-semibold last:border-b-0"
            >
              <Span>{label}</Span>
              <Span className="tabular-nums">{amount(value)}</Span>
            </Div>
          ))}
        </Div>
      ))}
    </Div>
  );
}
