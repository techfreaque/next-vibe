import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import {
  formatSimpleDate,
  formatTimestamp,
} from "next-vibe/core/i18n/core/localization-utils";
import type { SenseTableColumn } from "next-vibe/dataflow/views/table/widget";
import type { CollectionRow } from "next-vibe/unified-ui/templates/collection/workspace";

import { priceFieldUsd, priceRiseTexts } from "./diff";
import type { ModelCatalogScanT } from "./i18n";
import type { CatalogReport, CatalogScanSummary } from "./schema";

type ScanViewId =
  | "newModels"
  | "rises"
  | "priceChanges"
  | "missing"
  | "deprecations"
  | "observed"
  | "sources"
  | "history";

interface ScanView {
  id: ScanViewId;
  label: string;
  columns: SenseTableColumn[];
  rows: ScanRow[];
}

interface ScanRow extends CollectionRow {
  detail: string;
  compactSummary: string;
  facts: { label: string; value: string }[];
}

const join = (...values: string[]): string =>
  values.filter(Boolean).join(" · ");

const row = (
  index: number,
  title: string,
  detail: string,
  summary: string,
  facts: ScanRow["facts"],
): ScanRow => {
  const id = String(index);
  return {
    record: { id, recordOf: "model-catalog-scan-result" },
    title,
    detail,
    compactSummary: summary,
    facts,
    table: { key: id, cells: { title, detail, summary } },
  };
};

const modelRow = (
  model: { apiProvider: string; providerModel: string },
  title: string,
  index: number,
  summary: string,
  facts: ScanRow["facts"],
): ScanRow =>
  row(
    index,
    title,
    join(model.apiProvider, model.providerModel),
    summary,
    facts,
  );

const titleColumn = (label: string): SenseTableColumn => ({
  id: "title",
  label,
});

export function scanViews(
  report: CatalogReport,
  history: CatalogScanSummary[],
  locale: CountryLanguage,
  t: ModelCatalogScanT,
): ScanView[] {
  const number = new Intl.NumberFormat(stableIntlLocale(locale), {
    maximumSignificantDigits: 21,
  });
  const usd = new Intl.NumberFormat(stableIntlLocale(locale), {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 6,
  });
  const date = (value: string): string =>
    formatSimpleDate(new Date(value), locale);
  const price = (value: number | null): string =>
    value === null ? "?" : usd.format(value);
  const count = (value: number, label: string): string =>
    `${number.format(value)} ${label}`;
  const detailsColumn = { id: "summary", label: t("widget.details") };
  const modelColumns = [
    titleColumn(t("widget.model")),
    { id: "detail", label: t("widget.providerModel") },
    detailsColumn,
  ];
  // Row positions are stable within the selected snapshot, including during search and paging.
  const views: ScanView[] = [
    {
      id: "newModels",
      label: t("widget.sections.newModels"),
      columns: modelColumns,
      rows: report.newModels.map((model, index) => {
        const input = price(model.inputUsdPer1M);
        const output = price(model.outputUsdPer1M);
        const pricing = `${input} / ${output} ${t("widget.perMillion")}`;
        const kind = join(
          model.kind,
          model.uncensored ? t("widget.uncensored") : "",
        );
        return modelRow(model, model.name, index, join(kind, pricing), [
          { label: t("widget.kind"), value: kind },
          { label: t("widget.sections.sources"), value: model.source },
          {
            label: join(t("reportEmail.input"), t("widget.perMillion")),
            value: input,
          },
          {
            label: join(t("reportEmail.output"), t("widget.perMillion")),
            value: output,
          },
          {
            label: t("widget.context"),
            value:
              model.contextWindow === null
                ? "?"
                : number.format(model.contextWindow),
          },
          {
            label: t("widget.publishedAt"),
            value: model.createdAt ? date(model.createdAt) : "?",
          },
        ]);
      }),
    },
    {
      id: "priceChanges",
      label: t("widget.sections.priceChanges"),
      columns: modelColumns,
      rows: report.priceChanges.map((change, index) => {
        const delta = `${change.changePercent > 0 ? "+" : ""}${number.format(change.changePercent)}%`;
        const format = (value: number): string =>
          change.field === "contextWindow"
            ? number.format(value)
            : price(priceFieldUsd(change.field, value));
        const amount = `${format(change.oldValue)} → ${format(change.newValue)} (${delta})`;
        const summary = join(amount, change.suspect ? t("widget.suspect") : "");
        return modelRow(
          change,
          join(change.modelId, change.field),
          index,
          summary,
          [
            { label: t("widget.metrics.priceChanges"), value: summary },
            { label: t("widget.sections.sources"), value: change.source },
          ],
        );
      }),
    },
    {
      id: "missing",
      label: t("widget.sections.missing"),
      columns: modelColumns,
      rows: report.missingUpstream.map((model, index) => {
        const status = model.legacy ? t("widget.legacy") : "";
        return modelRow(
          model,
          model.modelId,
          index,
          status,
          status ? [{ label: t("widget.details"), value: status }] : [],
        );
      }),
    },
    {
      id: "deprecations",
      label: t("widget.sections.deprecations"),
      columns: modelColumns,
      rows: report.deprecations.map((model, index) => {
        const expires = date(model.expiresAt);
        const status = model.legacy ? t("widget.legacy") : "";
        return modelRow(model, model.modelId, index, join(expires, status), [
          { label: t("widget.expiresAt"), value: expires },
          ...(status ? [{ label: t("widget.details"), value: status }] : []),
        ]);
      }),
    },
    {
      id: "sources",
      label: t("widget.sections.sources"),
      columns: [titleColumn(t("widget.sections.sources")), detailsColumn],
      rows: report.sources.map((source, index) => {
        const status = source.ok ? t("widget.ok") : t("widget.failed");
        const summary = source.ok
          ? join(status, count(source.modelCount, t("widget.models")))
          : status;
        return row(index, source.source, "", summary, [
          { label: t("widget.details"), value: source.error || summary },
        ]);
      }),
    },
  ];

  if (report.priceRises?.length) {
    views.splice(1, 0, {
      id: "rises",
      label: t("reportEmail.rises"),
      columns: modelColumns,
      rows: report.priceRises.map((rise, index) => {
        const { prices, ownCost } = priceRiseTexts(rise, locale);
        const summary = join(
          prices,
          ownCost,
          rise.suspect ? t("widget.suspect") : "",
        );
        return modelRow(rise, rise.modelId, index, summary, [
          { label: t("reportEmail.riseRates"), value: prices },
          { label: t("widget.details"), value: ownCost },
        ]);
      }),
    });
  }

  if (report.observedCostGaps?.length) {
    views.splice(
      views.findIndex(({ id }) => id === "missing"),
      0,
      {
        id: "observed",
        label: t("reportEmail.observed"),
        columns: modelColumns,
        rows: report.observedCostGaps.map((gap, index) => {
          const ratio = number.format(gap.medianRatio);
          return modelRow(gap, gap.modelId, index, `${ratio}×`, [
            {
              label: t("reportEmail.observed"),
              value: t("reportEmail.observedRow", {
                ratio,
                samples: number.format(gap.samples),
                listed: price(gap.listedUsd),
                observed: price(gap.observedUsd),
              }),
            },
          ]);
        }),
      },
    );
  }

  if (history.length > 1) {
    views.push({
      id: "history",
      label: t("widget.sections.history"),
      columns: [titleColumn(t("widget.scannedAt")), detailsColumn],
      rows: history.map((scan, index) => {
        const facts = [
          {
            label: t("widget.metrics.newModels"),
            value: number.format(scan.newModels),
          },
          {
            label: t("widget.metrics.priceChanges"),
            value: number.format(scan.priceChanges),
          },
          {
            label: t("widget.metrics.missing"),
            value: number.format(scan.missingUpstream),
          },
          {
            label: t("widget.metrics.deprecations"),
            value: number.format(scan.deprecations),
          },
          {
            label: t("widget.metrics.sourceErrors"),
            value: number.format(scan.sourceErrors),
          },
        ];
        return row(
          index,
          formatTimestamp(scan.scannedAt, locale),
          "",
          join(
            ...facts.slice(0, 3).map(({ label, value }) => `${value} ${label}`),
          ),
          facts,
        );
      }),
    });
  }

  return views;
}
