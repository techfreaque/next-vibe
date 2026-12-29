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
import { type JSX, useState } from "react";

import type definition from "./definition";
import type { VatFinding, VatReconciliation } from "./reconciliation-schema";

/** Says only that the check had nothing to go by, not that a sum is wrong. */
const UNCHECKED_REASONS: ReadonlySet<VatFinding["reason"]> = new Set([
  "missingHistory",
  "missingLines",
  "unresolvedRate",
] as const);
/** Up to this many are shown without a click. */
const SHORT_LIST = 3;

interface VatDocument {
  key: string;
  findings: VatFinding[];
}

/** One entry per document and booking; every finding stays with it. */
export function groupVatFindings(findings: readonly VatFinding[]): {
  differences: VatDocument[];
  unchecked: VatDocument[];
} {
  const documents = new Map<string, VatFinding[]>();
  for (const finding of findings) {
    const key = `${finding.source}:${finding.sourceId ?? finding.reference}:${finding.journalEntryId ?? ""}`;
    documents.set(key, [...(documents.get(key) ?? []), finding]);
  }
  const all = [...documents].map(([key, own]) => ({ key, findings: own }));
  const isUnchecked = (entry: VatDocument): boolean =>
    entry.findings.every(({ reason }) => UNCHECKED_REASONS.has(reason));
  return {
    differences: all.filter((entry) => !isUnchecked(entry)),
    unchecked: all.filter(isUnchecked),
  };
}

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
  const { differences, unchecked } = groupVatFindings(findings);
  const [opened, setOpened] = useState<boolean>();
  const showUnchecked =
    !interactive || (opened ?? unchecked.length <= SHORT_LIST);

  const documentOpener = (finding: VatFinding): (() => void) | undefined => {
    const { source, sourceId } = finding;
    if (!sourceId) {
      return undefined;
    }
    if (source === "invoice" || source === "creditNote") {
      return (): void => {
        void import("@/payment/invoice/[invoiceId]/get/definition").then(
          ({ default: routes }) =>
            navigation.push(routes.GET, {
              urlPathParams: { invoiceId: sourceId },
            }),
        );
      };
    }
    if (source === "bill") {
      return (): void => {
        void import("@/payment/bill/[billId]/get/definition").then(
          ({ default: routes }) =>
            navigation.push(routes.GET, {
              urlPathParams: { billId: sourceId },
            }),
        );
      };
    }
    if (source === "expenseReport") {
      return (): void => {
        void import("@/expenses/report/[reportId]/get/definition").then(
          ({ default: routes }) =>
            navigation.push(routes.GET, {
              urlPathParams: { reportId: sourceId },
            }),
        );
      };
    }
    return (): void => {
      void import("@/payment/vendor-credit/[creditNoteId]/get/definition").then(
        ({ default: routes }) =>
          navigation.push(routes.GET, {
            urlPathParams: { creditNoteId: sourceId },
          }),
      );
    };
  };

  const findingLine = (finding: VatFinding, index: number): JSX.Element => {
    const { expected, actual, currency } = finding;
    const line = [
      finding.lineNumber
        ? t("reconciliation.line", { number: finding.lineNumber })
        : null,
      finding.description,
      finding.rate === null ? null : formatPercent(finding.rate, locale),
    ].filter(Boolean);
    return (
      <Div key={index} className="flex flex-col">
        <P className="text-sm">
          {t(`reconciliation.reason.${finding.reason}`)}
          {line.length > 0 && (
            <Span className="text-xs text-muted-foreground">{` ${line.join(" · ")}`}</Span>
          )}
        </P>
        {expected !== null && actual !== null && currency && (
          <P className="text-sm font-medium tabular-nums">
            {t(`reconciliation.amount.${finding.kind}`, {
              expected: money(expected, currency),
              actual: money(actual, currency),
            })}
          </P>
        )}
      </Div>
    );
  };

  const documentRow = ({ key, findings: own }: VatDocument): JSX.Element => {
    const [first] = own;
    const open = documentOpener(first);
    const entryId = first.journalEntryId;
    return (
      <Div
        key={key}
        className="flex flex-col items-start justify-between gap-2 border-t p-3 @md:flex-row"
      >
        <Div className="flex min-w-0 flex-col gap-1">
          <Span className="break-words text-sm font-medium">
            {t(`reconciliation.document.${first.source}`)} {first.reference}
            {first.reversal && ` · ${t("reconciliation.reversal")}`}
          </Span>
          <P className="break-words text-xs text-muted-foreground">
            {formatDocDate(first.date, locale)}
            {first.taxDate &&
              first.taxDate !== first.date &&
              ` · ${t("reconciliation.taxDate", { date: formatDocDate(first.taxDate, locale) })}`}
          </P>
          {own.map(findingLine)}
        </Div>
        {interactive && (open ?? entryId) && (
          <Div className="flex shrink-0 flex-wrap gap-2">
            {open && (
              <Button type="button" size="sm" variant="outline" onClick={open}>
                {t("reconciliation.openDocument")}
              </Button>
            )}
            {entryId && (
              <Button
                type="button"
                size="sm"
                variant={open ? "ghost" : "outline"}
                onClick={() => openEntry(entryId)}
              >
                {t("reconciliation.openJournal")}
              </Button>
            )}
          </Div>
        )}
      </Div>
    );
  };

  return (
    <Div className="rounded-lg border bg-card">
      <Div className="flex flex-col gap-1 p-3">
        <Span className="text-sm font-semibold">
          {t("reconciliation.title")}
        </Span>
        <P className="text-sm">
          {checked === 0
            ? t("reconciliation.empty")
            : affected === 0
              ? t("reconciliation.allGood")
              : t("reconciliation.summary", { checked, affected })}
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
      {differences.length > 0 && (
        <Div className="border-t px-3 py-2">
          <Span className="text-sm font-medium text-amber-600 dark:text-amber-400">
            {t("reconciliation.differences", { count: differences.length })}
          </Span>
        </Div>
      )}
      {differences.map(documentRow)}
      {unchecked.length > 0 && (
        <Div className="flex flex-col items-start justify-between gap-2 border-t p-3 @md:flex-row">
          <Div className="flex min-w-0 flex-col gap-1">
            <Span className="text-sm font-medium">
              {t("reconciliation.unchecked", { count: unchecked.length })}
            </Span>
            <P className="max-w-3xl text-sm text-muted-foreground">
              {t("reconciliation.uncheckedHint")}
            </P>
          </Div>
          {interactive && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="shrink-0"
              aria-expanded={showUnchecked}
              onClick={() => setOpened(!showUnchecked)}
            >
              {t(showUnchecked ? "reconciliation.hide" : "reconciliation.show")}
            </Button>
          )}
        </Div>
      )}
      {showUnchecked && unchecked.map(documentRow)}
    </Div>
  );
}
