"use client";

import type { DashboardView } from "next-vibe/dataflow/dashboard/schema";
import { useWidgetLocale } from "next-vibe/unified-ui/_shared/use-widget-context";
import { ControlPanelPager } from "next-vibe/unified-ui/templates/control-panel";
import type { JSX } from "react";

import { accountingRecordsPage } from "./records-page";

export function AccountingRecordsPager({
  view,
  figures,
  page,
  onPage,
}: {
  view: DashboardView;
  figures: readonly string[];
  page: number;
  onPage: (page: number) => void;
}): JSX.Element | null {
  const locale = useWidgetLocale();
  const total = Math.max(
    0,
    ...view.blocks.flatMap(({ source, result }) =>
      figures.includes(source.figure) &&
      (result?.kind === "records" || result?.kind === "groups")
        ? [result.filteredTotal]
        : [],
    ),
  );
  const paging = accountingRecordsPage(total, page);
  return total > paging.pageSizeApplied ? (
    <ControlPanelPager
      locale={locale}
      rowCount={paging.rowCount}
      paging={paging}
      onPage={onPage}
    />
  ) : null;
}
