"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { Span } from "next-vibe/ui/components/span";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import { RecordCompactRow } from "next-vibe/unified-ui/templates/record/compact-row";
import type { JSX } from "react";

import type { ContractsTranslationKey } from "../i18n";
import type { PriceDifferenceRow } from "./fields";
import { cellPill, deviationVariant, percent } from "./widget-parts";

/** Price differences against contracts, shared by the report and the record. */
export function PriceDifferenceTable({
  rows,
  t,
  locale,
  onOpen,
  showContract,
}: {
  rows: readonly PriceDifferenceRow[];
  t: (key: ContractsTranslationKey) => string;
  locale: CountryLanguage;
  onOpen?: (row: PriceDifferenceRow) => void;
  showContract: boolean;
}): JSX.Element {
  const price = (value: number | null, currency: string): string =>
    value === null ? "-" : formatMoney(value, currency, locale);
  const document = (row: PriceDifferenceRow): string =>
    `${t(row.documentType)} ${row.documentNumber ?? ""}${row.linked ? "" : ` (${t("priceCheck.notLinked")})`}`;
  const pill = (row: PriceDifferenceRow): JSX.Element =>
    cellPill(row.deviation, t(row.deviation), deviationVariant(row.deviation));
  const open = (row: PriceDifferenceRow): (() => void) | undefined =>
    onOpen && ((): void => onOpen(row));
  return (
    <RecordTable
      label={t("priceCheck.differences")}
      empty={{
        title: t("priceCheck.empty"),
        message: t("priceCheck.emptyMessage"),
      }}
      compact={rows.map((row) => (
        <RecordCompactRow
          key={`${row.contractId}:${row.lineId}`}
          title={row.description}
          amount={price(row.impact, row.currency)}
          onOpen={open(row)}
          details={
            <>
              {pill(row)}
              <Span>
                {[
                  `${t("priceCheck.agreed")} ${price(row.agreedUnitPrice, row.currency)}`,
                  `${t("priceCheck.billed")} ${price(row.billedUnitPrice, row.currency)}`,
                ].join(" · ")}
              </Span>
              <Span>
                {[
                  document(row),
                  showContract
                    ? `${row.contractNumber} ${row.partnerName}`
                    : null,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </Span>
            </>
          }
        />
      ))}
      columns={[
        ...(showContract
          ? [{ id: "contract", label: t("fields.contractNumber") }]
          : []),
        { id: "document", label: t("priceCheck.document") },
        { id: "date", label: t("priceCheck.date") },
        { id: "item", label: t("fields.item") },
        { id: "deviation", label: t("priceCheck.deviation") },
        { id: "agreed", label: t("priceCheck.agreed"), numeric: true },
        { id: "billed", label: t("priceCheck.billed"), numeric: true },
        { id: "ratio", label: t("priceCheck.ratio"), numeric: true },
        { id: "impact", label: t("priceCheck.impact"), numeric: true },
      ]}
      rows={rows.map((row) => ({
        id: `${row.contractId}:${row.lineId}`,
        onOpen: open(row),
        cells: {
          contract: `${row.contractNumber} · ${row.partnerName}`,
          document: document(row),
          date: row.documentDate ? formatDocDate(row.documentDate, locale) : "",
          item: row.description,
          deviation: pill(row),
          agreed: price(row.agreedUnitPrice, row.currency),
          billed: price(row.billedUnitPrice, row.currency),
          ratio: percent(row.ratio, locale),
          impact: price(row.impact, row.currency),
        },
      }))}
    />
  );
}
