import "server-only";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import {
  context,
  moneyUnit,
  numberColumn,
  statusColumn,
  textColumn,
} from "next-vibe/dataflow/dashboard/figures";

import {
  AMOUNT_LABELS,
  RATIO_LABELS,
  type RatioRowOut,
} from "../reports/ratio-history/definition-shared";
import { RatioDirection, RatioPeriodKind } from "../reports/ratio-history/enum";
import { scopedTranslation } from "../reports/ratio-history/i18n";
import { RatioHistoryRepository } from "../reports/ratio-history/repository";
import { nextAccountingDay } from "../shared/journal-validation";
import {
  type FigureReader,
  type Figures,
  linkDays,
  reportDays,
  type Scope,
} from "./shared";

export const ratioHistoryReader: FigureReader = {
  figures: ["ratioHistoryRatios", "ratioHistoryAmounts"],
  read: readRatioHistory,
};

function labeled(id: string, label: string): ReturnType<typeof textColumn> {
  return { ...textColumn(id, label), compactLabel: true };
}

async function readRatioHistory(scope: Scope): Promise<ResponseType<Figures>> {
  const { companyId, user, locale, logger, now, asked, ratioHistory } = scope;
  const { t } = scopedTranslation.scopedT(locale);
  const range =
    asked && !ratioHistory?.reportRange
      ? linkDays(reportDays(asked, now))
      : undefined;
  const report = await RatioHistoryRepository.history(
    {
      companyId,
      periodKind: ratioHistory?.kind ?? RatioPeriodKind.YEAR,
      periods: ratioHistory?.periods ?? 5,
    },
    user.id,
    logger,
    locale,
    range,
  );
  if (!report.success) {
    return report;
  }

  const { columns, ratios, amounts, currency } = report.data;
  const columnIndexes = [...columns.keys()];
  const first = columns[0];
  const last = columns.at(-1);
  const extras = context({
    range:
      first && last
        ? {
            from: new Date(first.start),
            to: nextAccountingDay(new Date(last.end)),
          }
        : undefined,
    note: columns.every(({ empty }) => empty)
      ? t("history.emptyMessage")
      : undefined,
  });
  const localeName = toIntlLocale(locale);
  const formatRatio = (
    unit: RatioRowOut["unit"],
    value: number | null,
  ): string | null => {
    if (value === null) {
      return null;
    }
    if (unit === "percent") {
      return new Intl.NumberFormat(localeName, {
        style: "percent",
        maximumFractionDigits: 1,
      }).format(value);
    }
    return value.toLocaleString(localeName, {
      maximumFractionDigits: unit === "days" ? 0 : 2,
    });
  };
  const formatChange = new Intl.NumberFormat(localeName, {
    style: "percent",
    maximumFractionDigits: 1,
    signDisplay: "exceptZero",
  });
  return success({
    ratioHistoryRatios: {
      kind: "records",
      columns: [
        textColumn("ratio", t("fields.ratio")),
        ...columns.map((column, index) => {
          const label = column.partial
            ? `${column.label} ${t("history.toDate")}`
            : column.savedAt
              ? `${column.label} ✓`
              : column.label;
          return labeled(`p${index}`, label);
        }),
        labeled("change", t("fields.change")),
        labeled("average", t("fields.average")),
        statusColumn("trend", t("fields.trend")),
      ],
      rows: ratios.map((row) => ({
        key: row.key,
        tone:
          row.direction === RatioDirection.IMPROVING
            ? "good"
            : row.direction === RatioDirection.WORSENING
              ? "critical"
              : "quiet",
        cells: {
          ratio: t(RATIO_LABELS[row.key]),
          ...Object.fromEntries(
            columnIndexes.map((index) => {
              const value = row.values[index] ?? null;
              const saved = row.saved[index] ?? null;
              const formatted = formatRatio(row.unit, value);
              if (
                value === null ||
                saved === null ||
                Math.abs(saved - value) <= 0.00005
              ) {
                return [`p${index}`, formatted];
              }
              const original = t("history.savedValue", {
                value: formatRatio(row.unit, saved) ?? "",
              });
              return [`p${index}`, `${formatted} (${original})`];
            }),
          ),
          change:
            row.changePercent === null
              ? null
              : formatChange.format(row.changePercent / 100),
          average: formatRatio(row.unit, row.average),
          trend: t(row.direction),
        },
      })),
      filteredTotal: ratios.length,
      nextCursor: null,
      ...extras,
    },
    ratioHistoryAmounts: {
      kind: "records",
      columns: [
        textColumn("amount", t("fields.amount")),
        ...columns.map((column, index) =>
          numberColumn(`p${index}`, column.label, moneyUnit(currency)),
        ),
      ],
      rows: amounts.map((row) => ({
        key: row.key,
        cells: {
          amount: t(AMOUNT_LABELS[row.key]),
          ...Object.fromEntries(
            columnIndexes.map((index) => [
              `p${index}`,
              row.values[index] ?? null,
            ]),
          ),
        },
      })),
      filteredTotal: amounts.length,
      nextCursor: null,
      ...extras,
    },
  });
}
