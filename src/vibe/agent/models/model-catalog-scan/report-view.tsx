"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { formatTimestamp } from "next-vibe/core/i18n/core/localization-utils";
import {
  getSenseTablePage,
  SENSE_TABLE_PAGE_SIZE,
  type SenseTableQuery,
} from "next-vibe/dataflow/views/table/schema";
import { CollectionWorkspace } from "next-vibe/unified-ui/templates/collection/workspace";
import { type JSX, type ReactNode, useMemo, useState } from "react";

import { scopedTranslation } from "./i18n";
import { scanViews } from "./report-rows";
import type { CatalogReport, CatalogScanSummary } from "./schema";

const noHistory: CatalogScanSummary[] = [];

export function ReportView({
  scan,
  report,
  history = noHistory,
  locale,
  title,
  buttons,
}: {
  scan: CatalogScanSummary;
  report: CatalogReport;
  history?: CatalogScanSummary[];
  locale: CountryLanguage;
  title: string;
  buttons?: ReactNode;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const views = useMemo(
    () =>
      scanViews(report, history, locale, scopedTranslation.scopedT(locale).t),
    [report, history, locale],
  );
  const [viewId, setViewId] = useState("newModels");
  const [query, setQuery] = useState<SenseTableQuery>({});
  const active = views.find(({ id }) => id === viewId) ?? views[0];
  const intlLocale = stableIntlLocale(locale);
  const search = query.search?.trim().toLocaleLowerCase(intlLocale);
  const rows = search
    ? active.rows.filter((row) =>
        [
          row.title,
          row.detail,
          row.compactSummary,
          ...row.facts.map(({ value }) => value),
        ]
          .join(" ")
          .toLocaleLowerCase(intlLocale)
          .includes(search),
      )
    : active.rows;
  const { offset } = getSenseTablePage(rows.length, query.page);

  const number = new Intl.NumberFormat(intlLocale);
  const uncensoredCount = report.newModels.filter(
    (model) => model.uncensored,
  ).length;
  const failedSources = report.sources.filter((source) => !source.ok).length;
  return (
    <CollectionWorkspace
      viewId="model-catalog-scan-results"
      scopeKey={scan.id}
      locale={locale}
      question={title}
      summary={`${t("widget.scannedAt")} ${formatTimestamp(scan.scannedAt, locale)}`}
      scope={[
        `${t("widget.newSince")} ${formatTimestamp(report.newSince, locale)}`,
        `${t("widget.metrics.uncensored")}: ${number.format(uncensoredCount)}`,
        `${t("widget.metrics.sourceErrors")}: ${number.format(failedSources)}`,
        scan.emailedTo.length
          ? `${t("widget.emailedTo")} ${scan.emailedTo.join(", ")}`
          : t("widget.notEmailed"),
        scan.emailError ? `${t("widget.emailError")}: ${scan.emailError}` : "",
      ]}
      views={views.map(({ id, label, rows: viewRows }) => ({
        id,
        label,
        count: viewRows.length,
        active: active.id === id,
        apply: () => {
          setViewId(id);
          setQuery({});
        },
      }))}
      columns={active.columns}
      capabilities={{ sort: false, columns: false, export: false }}
      rows={rows.slice(offset, offset + SENSE_TABLE_PAGE_SIZE)}
      result={{ total: rows.length }}
      pageSize={SENSE_TABLE_PAGE_SIZE}
      query={query}
      onQueryChange={setQuery}
      buttons={buttons}
    />
  );
}
