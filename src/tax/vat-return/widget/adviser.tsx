"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { H2, P } from "next-vibe/ui/components/typography";
import {
  formatMoney,
  formatPercent,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetLocale,
  useWidgetTranslation,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import { useDatevHandover } from "@/chart-of-accounts/datev/open";
import { encodeJournalCsv } from "@/chart-of-accounts/reports/journal-export/csv";
import { DocumentTextExportButton } from "@/finance/document-text-export";

import type definition from "../definition";
import type { VatReturnResponseOutput } from "../definition";
import { vatPeriodDays } from "../period";
import { vatDocumentLabel } from "./documents";

const textRow = (...values: string[]): { value: string }[] =>
  values.map((value) => ({ value }));
const amount = (value: number): { value: string; numeric: true } => ({
  value: String(value),
  numeric: true,
});

export function VatAdviser({
  prepared,
  period,
  lineMeaning,
  onOpenOriginals,
}: {
  prepared: VatReturnResponseOutput;
  period: string;
  onOpenOriginals?: () => void;
  lineMeaning: (line: VatReturnResponseOutput["lines"][number]) => string;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const handOver = useDatevHandover(prepared.returnCompanyId);
  const taxBalance = prepared.headline?.netDue;
  const balanceLabel = t(
    taxBalance === 0
      ? "workflow.noPayment"
      : taxBalance === undefined || taxBalance > 0
        ? "headline.netDue"
        : "headline.refund",
  );
  const worksheet = encodeJournalCsv(
    [
      t("workflow.source"),
      t("workflow.reference"),
      t("workflow.date"),
      t("lines.rate"),
      t("workflow.taxBase"),
      t("workflow.tax"),
      t("lines.meaning"),
    ],
    [
      textRow(
        prepared.returnCompanyName,
        period,
        "",
        "",
        "",
        "",
        t("workflow.draft"),
      ),
      ...(taxBalance === undefined
        ? []
        : [
            [
              ...textRow(balanceLabel, prepared.currency, "", "", ""),
              amount(Math.abs(taxBalance)),
            ],
          ]),
      ...prepared.lines.map((line) => [
        ...textRow(
          t("workflow.detail"),
          line.line,
          "",
          line.rate === undefined ? "" : formatPercent(line.rate / 100, locale),
        ),
        line.base === undefined ? { value: "" } : amount(line.base),
        amount(line.amount),
        { value: lineMeaning(line) },
      ]),
      ...prepared.warnings.flatMap((item) => [
        textRow(t(item.code, { count: item.count ?? 0 })),
        ...(item.rows ?? []).map((row) => [
          ...textRow(
            t(`warnings.direction.${row.direction}`),
            "",
            "",
            row.rate === null ? "" : formatPercent(row.rate, locale),
          ),
          amount(row.taxableAmount),
          amount(row.taxAmount),
          { value: t("workflow.excluded") },
        ]),
      ]),
      ...(prepared.reconciliation.affected === 0
        ? []
        : [
            textRow(
              t("reconciliation.summary", {
                checked: prepared.reconciliation.checked,
                affected: prepared.reconciliation.affected,
              }),
            ),
          ]),
      ...prepared.reconciliation.findings.map((item) =>
        textRow(
          t(`reconciliation.document.${item.source}`),
          item.reference,
          item.taxDate ?? item.date,
          "",
          "",
          "",
          t(`reconciliation.reason.${item.reason}`),
        ),
      ),
      ...(prepared.documents ?? []).map((sourceRow) => [
        ...textRow(
          vatDocumentLabel(sourceRow, t),
          sourceRow.reference ?? "",
          sourceRow.date,
          sourceRow.rate === null ? "" : formatPercent(sourceRow.rate, locale),
        ),
        amount(sourceRow.taxableAmount),
        amount(sourceRow.taxAmount),
        {
          value:
            sourceRow.treatment === "included"
              ? ""
              : t(`workflow.${sourceRow.treatment}`),
        },
      ]),
    ],
  );
  return (
    <Div className="flex flex-col gap-3 rounded-lg border bg-card p-4">
      <H2 className="text-base font-semibold">{t("workflow.adviser")}</H2>
      <P className="text-sm text-muted-foreground">
        {`${prepared.returnCompanyName} · ${period}`}
        {taxBalance === undefined
          ? ""
          : ` · ${balanceLabel} ${formatMoney(Math.abs(taxBalance), prepared.currency, locale)}`}
      </P>
      {worksheet !== null ? (
        <DocumentTextExportButton
          filename={`${t("titleShort")}-${prepared.returnPeriod}.csv`}
          content={worksheet}
          mimeType="text/csv;charset=utf-8"
          downloadLabel={t("workflow.file")}
          downloadedMessage={t("workflow.saved")}
          copyLabel={t("actions.copy")}
          copiedLabel={t("actions.copied")}
          copyErrorLabel={t("actions.copyError")}
        />
      ) : (
        <P className="text-sm">
          {worksheet === null ? t("workflow.fileTooLarge") : t("disclaimer")}
        </P>
      )}
      {onOpenOriginals && (
        <Button
          type="button"
          variant="outline"
          className="self-start"
          onClick={onOpenOriginals}
        >
          {t("workflow.openOriginals")}
        </Button>
      )}
      {handOver && (
        <Button
          type="button"
          variant="outline"
          className="self-start"
          onClick={() => handOver(vatPeriodDays(prepared.returnPeriod))}
        >
          {t("workflow.handOver")}
        </Button>
      )}
      {prepared.warnings.map((item) => (
        <P key={item.code} className="text-sm">
          {t(item.code, { count: item.count ?? 0 })}
        </P>
      ))}
    </Div>
  );
}
