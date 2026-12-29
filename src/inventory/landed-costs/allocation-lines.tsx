"use client";

import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { RecordTable } from "next-vibe/ui/components/record-table";
import {
  formatMoney,
  formatQuantity,
} from "next-vibe/unified-ui/_shared/format-money";
import { useWidgetLocale } from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import type { LandedCostLineOut } from "./definition-shared";
import { scopedTranslation } from "./i18n";

export function AllocationLines({
  lines,
  currency,
}: {
  lines: LandedCostLineOut[];
  currency: string;
}): JSX.Element {
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const money = (amount: string): string =>
    formatMoney(amount, currency, locale);
  const quantity = (amount: number): string => formatQuantity(amount, locale);
  const columns = [
    { id: "lot", label: t("fields.lotNumber") },
    { id: "product", label: t("fields.product") },
    { id: "qty", label: t("fields.onHand"), numeric: true },
    { id: "basis", label: t("fields.basis"), numeric: true },
    { id: "amount", label: t("fields.amount"), numeric: true },
    { id: "inventory", label: t("fields.inventoryAmount"), numeric: true },
    { id: "cogs", label: t("fields.cogsAmount"), numeric: true },
    { id: "unit", label: t("fields.unitCostChange"), numeric: true },
  ] as const;
  const rows = lines.map((line) => ({
    id: line.lotId,
    cells: {
      lot: line.lotNumber,
      product: line.productName,
      qty: `${quantity(line.onHandQty)} / ${quantity(line.receivedQty)}`,
      basis: quantity(line.basis),
      amount: money(line.amount),
      inventory: money(line.inventoryAmount),
      cogs: money(line.cogsAmount),
      unit:
        line.unitCostBefore === null || line.unitCostAfter === null
          ? "–"
          : `${quantity(Number(line.unitCostBefore))} → ${quantity(Number(line.unitCostAfter))} ${currency}`,
    },
  }));
  return (
    <RecordTable
      label={t("fields.lots")}
      columns={columns}
      rows={rows}
      compact={
        <Div className="flex flex-col gap-3">
          {rows.map(({ id, cells }) => (
            <DetailGrid
              key={id}
              columns={2}
              className="rounded-lg border bg-card p-3 @xs:grid-cols-2"
            >
              {columns.map(({ id: field, label }) => (
                <DetailField key={field} label={label} value={cells[field]} />
              ))}
            </DetailGrid>
          ))}
        </Div>
      }
    />
  );
}
