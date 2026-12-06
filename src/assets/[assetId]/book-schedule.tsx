"use client";

import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetTranslation,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { type JSX, useState } from "react";

import type definitions from "./definition";
import type { AssetDetailResponse } from "./definition";

const PAGE_SIZE = 24;
const columns = [
  "periodStart",
  "periodEnd",
  "fiscalYearStartOn",
  "depreciation",
  "accumulatedDepreciation",
  "netBookValue",
] as const;

export function AssetBookSchedule({
  asset,
}: {
  asset: AssetDetailResponse;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definitions.GET>();
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const [offset, setOffset] = useState(0);

  if (!asset.bookPolicy) {
    return (
      <SectionGroup title={t("book.title")} subtitle={t("book.awaiting")} />
    );
  }

  const pageOffset = Math.min(
    offset,
    Math.max(0, Math.ceil(asset.periods.length / PAGE_SIZE) - 1) * PAGE_SIZE,
  );
  const rows = (
    interactive
      ? asset.periods.slice(pageOffset, pageOffset + PAGE_SIZE)
      : asset.periods
  ).map((period) => ({
    id: period.periodStart,
    cells: {
      periodStart: formatDocDate(period.periodStart, locale),
      periodEnd: formatDocDate(period.periodEnd, locale),
      fiscalYearStartOn: formatDocDate(period.fiscalYearStartOn, locale),
      depreciation: period.depreciation,
      accumulatedDepreciation: period.accumulatedDepreciation,
      netBookValue: period.netBookValue,
    },
  }));

  return (
    <SectionGroup title={t("book.title")} subtitle={t("book.policy")}>
      <Div className="flex flex-col gap-4">
        <DetailGrid>
          <DetailField
            label={t("fields.depreciableBase")}
            value={`${asset.depreciableBase} ${asset.currency}`}
          />
          <DetailField
            label={t("fields.terminalNetBookValue")}
            value={`${asset.terminalNetBookValue} ${asset.currency}`}
          />
        </DetailGrid>
        {rows.length > 0 && (
          <RecordTable
            label={t("book.title")}
            rows={rows}
            columns={columns.map((id, index) => ({
              id,
              label: t(`fields.${id}`),
              numeric: index >= 3,
            }))}
            compact={
              <Div className="flex flex-col gap-2">
                {rows.map(({ id, cells }) => (
                  <Div key={id} className="rounded-md border p-3">
                    <Span className="mb-2 font-semibold">
                      {cells.periodStart}
                    </Span>
                    <DetailGrid>
                      {columns.slice(1).map((field) => (
                        <DetailField
                          key={field}
                          label={t(`fields.${field}`)}
                          value={cells[field]}
                        />
                      ))}
                    </DetailGrid>
                  </Div>
                ))}
              </Div>
            }
          />
        )}
        {interactive && asset.periods.length > PAGE_SIZE && (
          <Div className="flex flex-row gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={pageOffset === 0}
              onClick={() => setOffset(pageOffset - PAGE_SIZE)}
            >
              {t("navigation.previous")}
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={pageOffset + PAGE_SIZE >= asset.periods.length}
              onClick={() => setOffset(pageOffset + PAGE_SIZE)}
            >
              {t("navigation.next")}
            </Button>
          </Div>
        )}
      </Div>
    </SectionGroup>
  );
}
