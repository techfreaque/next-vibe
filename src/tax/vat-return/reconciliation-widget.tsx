"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import {
  formatDocDate,
  formatPercent,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import type definition from "./definition";
import type { VatReconciliation } from "./reconciliation-schema";

export function VatReconciliationWidget({
  reconciliation,
}: {
  reconciliation: VatReconciliation;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const navigation = useWidgetNavigation();
  const interactive = useWidgetIsInteractive();
  const { checked, affected, profileAvailable, totals, findings } =
    reconciliation;
  const money = (value: number, currency: string): string => {
    const format = new Intl.NumberFormat(toIntlLocale(locale), {
      minimumFractionDigits: 2,
      maximumFractionDigits: 4,
      ...(/^[A-Z]{3}$/u.test(currency) ? { style: "currency", currency } : {}),
    });
    return format.format(value);
  };
  const openEntry = (entryId: string): void => {
    void import("@/chart-of-accounts/journal/[entryId]/get/definition").then(
      ({ default: routes }) =>
        navigation.push(routes.GET, { urlPathParams: { entryId } }),
    );
  };
  return (
    <Div className="rounded-lg border bg-card">
      <Div className="flex flex-col gap-1 p-3">
        <Span className="text-sm font-semibold">
          {t("reconciliation.title")}
        </Span>
        <P className="text-sm">
          {checked
            ? t("reconciliation.summary", { checked, affected })
            : t("reconciliation.empty")}
        </P>
        <P className="text-xs text-muted-foreground">
          {t("reconciliation.scope")}
        </P>
        {!profileAvailable && (
          <P className="text-sm">{t("reconciliation.profileUnavailable")}</P>
        )}
      </Div>
      {totals.map((total) => (
        <Div
          key={total.currency}
          className="flex flex-wrap gap-x-4 gap-y-1 border-t px-3 py-2 text-sm"
        >
          <Span className="font-medium">{total.currency}</Span>
          <Span>
            {t("reconciliation.sourceDelta", {
              amount: money(total.source, total.currency),
            })}
          </Span>
          <Span>
            {t("reconciliation.inputDelta", {
              amount: money(total.input, total.currency),
            })}
          </Span>
          <Span>
            {t("reconciliation.outputDelta", {
              amount: money(total.output, total.currency),
            })}
          </Span>
        </Div>
      ))}
      {findings.map((finding, index) => {
        const { expected, actual, currency, journalEntryId } = finding;
        return (
          <Div
            key={`${finding.journalEntryId ?? finding.sourceId}-${finding.lineId}-${finding.reason}-${index}`}
            className="flex flex-col items-start justify-between gap-2 border-t p-3 @md:flex-row"
          >
            <Div className="flex min-w-0 flex-col gap-1">
              <Span className="break-words text-sm font-medium">
                {t(`reconciliation.document.${finding.source}`)}{" "}
                {finding.reference}
                {finding.reversal && ` · ${t("reconciliation.reversal")}`}
              </Span>
              <P className="break-words text-xs text-muted-foreground">
                {formatDocDate(finding.date, locale)}
                {finding.taxDate &&
                  finding.taxDate !== finding.date &&
                  ` · ${t("reconciliation.taxDate", { date: formatDocDate(finding.taxDate, locale) })}`}
                {finding.lineNumber &&
                  ` · ${t("reconciliation.line", { number: finding.lineNumber })}`}
                {finding.description && ` · ${finding.description}`}
                {finding.rate !== null &&
                  ` · ${formatPercent(finding.rate, locale)}`}
              </P>
              <P className="text-sm">
                {t(`reconciliation.reason.${finding.reason}`)}
              </P>
              {expected !== null && actual !== null && currency && (
                <P className="text-sm tabular-nums">
                  {t(`reconciliation.amount.${finding.kind}`, {
                    expected: money(expected, currency),
                    actual: money(actual, currency),
                  })}
                </P>
              )}
            </Div>
            {interactive && journalEntryId && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => openEntry(journalEntryId)}
              >
                {t("reconciliation.openJournal")}
              </Button>
            )}
          </Div>
        );
      })}
    </Div>
  );
}
