"use client";

import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import type { JSX } from "react";

import type { ContractsTranslationKey } from "../i18n";
import type { PriceDifferenceRow } from "./fields";
import { cellPill, deviationVariant, percent } from "./widget-parts";

/** Price differences against contracts, shared by the report and the record. */
export function PriceDifferenceTable({
  rows,
  t,
  intlLocale,
  onOpenContract,
  showContract,
}: {
  rows: readonly PriceDifferenceRow[];
  t: (key: ContractsTranslationKey) => string;
  intlLocale: string;
  onOpenContract?: (contractId: string) => void;
  showContract: boolean;
}): JSX.Element {
  const price = (value: number | null, currency: string): string =>
    value === null ? "-" : formatMoney(value, currency, intlLocale);
  return (
    <RecordTable
      label={t("priceCheck.differences")}
      empty={{
        title: t("priceCheck.empty"),
        message: t("priceCheck.emptyMessage"),
      }}
      compact={
        <DetailGrid columns={1}>
          {rows.map((row) => (
            <DetailField
              key={row.lineId}
              label={`${row.documentNumber ?? "-"} · ${row.description}`}
              value={`${t(row.deviation)} · ${price(row.billedUnitPrice, row.currency)} / ${price(row.agreedUnitPrice, row.currency)}`}
            />
          ))}
        </DetailGrid>
      }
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
        onOpen: onOpenContract
          ? (): void => onOpenContract(row.contractId)
          : undefined,
        cells: {
          contract: `${row.contractNumber} · ${row.partnerName}`,
          document: `${t(row.documentType)} ${row.documentNumber ?? "-"}${row.linked ? "" : ` (${t("priceCheck.notLinked")})`}`,
          date: row.documentDate ?? "-",
          item: row.description,
          deviation: cellPill(
            row.deviation,
            t(row.deviation),
            deviationVariant(row.deviation),
          ),
          agreed: price(row.agreedUnitPrice, row.currency),
          billed: price(row.billedUnitPrice, row.currency),
          ratio: percent(row.ratio),
          impact: price(row.impact, row.currency),
        },
      }))}
    />
  );
}
