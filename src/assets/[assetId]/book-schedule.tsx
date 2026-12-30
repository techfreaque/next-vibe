"use client";

import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetTranslation,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { type JSX, useState } from "react";

import { bookValueAtYearEnd } from "../book-plan";
import { AssetStatus } from "../enum";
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

export function AssetYearEndValue({
  asset,
}: {
  asset: AssetDetailResponse;
}): JSX.Element | null {
  const t = useWidgetTranslation<typeof definitions.GET>();
  const locale = useWidgetLocale();
  const [year] = useState(() => new Date().getFullYear() + 1);
  const amount = bookValueAtYearEnd(
    asset.acquisitionCost,
    asset.acquiredOn,
    asset.periods,
    year,
  );

  if (
    !asset.bookPolicy ||
    asset.status !== AssetStatus.COMMISSIONED ||
    amount === undefined
  ) {
    return null;
  }

  return (
    <SectionGroup
      title={t("workflow.yearEnd", {
        date: formatDocDate(`${year}-12-31`, locale),
      })}
      wrapTitle
    >
      <Div className="flex flex-col gap-1">
        <Span className="text-2xl font-semibold tabular-nums">
          {formatMoney(amount, asset.currency, locale)}
        </Span>
        <Span className="text-sm text-muted-foreground">
          {t("workflow.yearEndHelp")}
        </Span>
      </Div>
    </SectionGroup>
  );
}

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
      depreciation: formatMoney(period.depreciation, asset.currency, locale, 4),
      accumulatedDepreciation: formatMoney(
        period.accumulatedDepreciation,
        asset.currency,
        locale,
        4,
      ),
      netBookValue: formatMoney(period.netBookValue, asset.currency, locale, 4),
    },
  }));

  return (
    <SectionGroup
      title={t("workflow.monthByMonth")}
      collapsible={interactive}
      defaultOpen={!interactive}
    >
      <Div className="flex flex-col gap-4">
        <Span className="text-sm text-muted-foreground">
          {t("book.policy")}
        </Span>
        <DetailGrid>
          <DetailField
            label={t("fields.depreciableBase")}
            value={formatMoney(
              asset.depreciableBase ?? "",
              asset.currency,
              locale,
              4,
            )}
          />
          <DetailField
            label={t("fields.terminalNetBookValue")}
            value={formatMoney(
              asset.terminalNetBookValue ?? "",
              asset.currency,
              locale,
              4,
            )}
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
