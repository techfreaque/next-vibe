import type { CountryLanguage } from "../../../core/i18n/core/config";
import { toIntlLocale } from "../../../core/i18n/core/language-utils";
import { formatDocDate } from "../../../unified-ui/_shared/format-money";
import type { AnalyticsValueFormat } from "../../../unified-ui/analytics/format";
import {
  formatAnalyticsValue,
  formatBucketLabel,
} from "../../../unified-ui/analytics/format";
import type {
  SenseColumn,
  SenseResult,
  SenseUnit,
} from "../../views/contracts/schema";
import { scopedTranslation } from "../i18n";
import { type SensePeriod, sensePeriodRange } from "../schema";

type Row = Extract<SenseResult, { kind: "records" }>["rows"][number];

/** How the shared analytics components write a unit. */
export function unitFormat(unit: SenseUnit | undefined): {
  format: AnalyticsValueFormat;
  currency?: string;
  currencyPrecision?: number;
} {
  switch (unit?.kind) {
    case "money":
      return {
        format: "currency",
        currency: unit.currency,
        currencyPrecision: unit.precision,
      };
    case "credits":
      return { format: "credits" };
    case "bytes":
      return { format: "bytes" };
    case "ratio":
      return { format: "percent" };
    case "duration":
      return { format: "duration" };
    default:
      return { format: "decimal" };
  }
}

/** The number in the scale the formatter expects. */
export function unitValue(
  value: number | string | null | undefined,
  unit: SenseUnit | undefined,
): number | null {
  if (value === null || value === undefined) {
    return null;
  }
  const amount = Number(value);
  if (unit?.kind === "money" && unit.scale === "minor") {
    return amount / 10 ** unit.precision;
  }
  return unit?.kind === "duration" && unit.scale === "s"
    ? amount * 1000
    : amount;
}

export function formatUnit(
  value: number | string | null | undefined,
  unit: SenseUnit | undefined,
  locale: CountryLanguage,
): string {
  return formatAnalyticsValue(unitValue(value, unit), {
    ...unitFormat(unit),
    locale,
  });
}

/**
 * The days a figure covers: by name when they are the chosen period, else as
 * dates, because a source or a filter can cover other days.
 */
export function formatCovered(
  { from, to }: NonNullable<SenseResult["range"]>,
  period: SensePeriod,
  locale: CountryLanguage,
  now = new Date(),
): string {
  const [start, end] = [new Date(from), new Date(to)];
  const named = sensePeriodRange(period, now);
  if (
    named.from.getTime() === start.getTime() &&
    named.to.getTime() === end.getTime()
  ) {
    return scopedTranslation.scopedT(locale).t(`view.periods.${period}`);
  }
  const firstDay = start.toISOString().slice(0, 10);
  const nextMonth = Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1);
  if (firstDay.endsWith("-01") && end.getTime() === nextMonth) {
    return formatBucketLabel(firstDay, "month", locale, "long");
  }
  const wholeMonths = [start, end].every(
    (date) => date.getUTCDate() === 1 && date.getTime() % 86_400_000 === 0,
  );
  const nextYear = Date.UTC(start.getUTCFullYear() + 1, 0);
  if (wholeMonths && start.getUTCMonth() === 0 && end.getTime() === nextYear) {
    return String(start.getUTCFullYear());
  }
  // A heading has little room: a year both days share is written once.
  return new Intl.DateTimeFormat(toIntlLocale(locale), {
    month: "short",
    ...(wholeMonths ? {} : { day: "numeric" }),
    year: "numeric",
    timeZone: "UTC",
  }).formatRange(start, new Date(end.getTime() - 1));
}

/** Unit of one cell: a row can carry its own currency. */
export function cellUnit(column: SenseColumn, row: Row): SenseUnit | undefined {
  const currency = column.currencyColumn
    ? row.cells[column.currencyColumn]
    : undefined;
  const unit = column.unit;
  return typeof currency === "string"
    ? unit?.kind === "money"
      ? { ...unit, currency }
      : { kind: "money", currency, precision: 2, scale: "decimal" }
    : unit;
}

/** The rows of a column stand in different currencies: nothing to compare. */
export function hasMixedCurrencies(
  columns: readonly SenseColumn[],
  rows: readonly Row[],
): boolean {
  return columns.some(({ currencyColumn }) =>
    currencyColumn
      ? new Set(rows.map(({ cells }) => cells[currencyColumn])).size > 1
      : false,
  );
}

export function formatCell(
  column: SenseColumn,
  row: Row,
  locale: CountryLanguage,
): string {
  const value = row.cells[column.id];
  if (value === null || value === undefined || value === "") {
    return "–";
  }
  if (column.type === "timestamp" && typeof value === "string") {
    return column.showTime
      ? new Intl.DateTimeFormat(toIntlLocale(locale), {
          dateStyle: "medium",
          timeStyle: "short",
        }).format(new Date(value))
      : formatDocDate(value, locale);
  }
  // A number column can say in words why a row has no number.
  return (isNumeric(column) || (column.type === "status" && column.unit)) &&
    typeof value !== "boolean" &&
    !Number.isNaN(Number(value))
    ? formatUnit(value, cellUnit(column, row), locale)
    : String(value);
}

export function isNumeric(column: SenseColumn): boolean {
  return column.type === "number" || column.type === "decimal";
}

/** Cells that only name the currency of another cell are not shown. */
export function shownColumns(
  columns: readonly SenseColumn[],
): readonly SenseColumn[] {
  const codes = new Set(columns.map(({ currencyColumn }) => currencyColumn));
  return columns.filter(({ id }) => !codes.has(id));
}
