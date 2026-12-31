import type { CountryLanguage } from "../../../core/i18n/core/config";
import { toIntlLocale } from "../../../core/i18n/core/language-utils";
import { formatDocDate } from "../../../unified-ui/_shared/format-money";
import type { AnalyticsValueFormat } from "../../../unified-ui/analytics/format";
import {
  formatAnalyticsValue,
  formatBucketLabel,
  STORAGE_UNITS,
} from "../../../unified-ui/analytics/format";
import type {
  SenseColumn,
  SenseResult,
  SenseUnit,
} from "../../views/contracts/schema";
import { scopedTranslation } from "../i18n";
import { type SensePeriod, sensePeriodRange } from "../schema";
import { unitValue } from "../unit-value";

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

export function largest(
  values: readonly (number | string | null | undefined)[],
): number {
  return values.reduce<number>(
    (most, value) => Math.max(most, Math.abs(Number(value) || 0)),
    0,
  );
}

const DURATIONS = [
  { name: "day", ms: 86_400_000 },
  { name: "hour", ms: 3_600_000 },
  { name: "minute", ms: 60_000 },
  { name: "second", ms: 1000 },
  { name: "millisecond", ms: 1 },
] as const;

/**
 * The unit people read and type for values of this size, and how many stored
 * ones it holds: cents per euro, milliseconds per hour.
 */
export function readableUnit(
  unit: SenseUnit | undefined,
  size: number,
  locale: CountryLanguage,
): { scale: number; name?: string } {
  const value = Math.abs(size);
  switch (unit?.kind) {
    case "money":
      return {
        scale: unit.scale === "minor" ? 10 ** unit.precision : 1,
        name: unit.currency,
      };
    case "ratio":
      return { scale: 0.01, name: "%" };
    case "bytes": {
      const power = Math.min(
        Math.floor(Math.log2(Math.max(value, 1)) / 10),
        STORAGE_UNITS.length - 1,
      );
      return { scale: 1024 ** power, name: STORAGE_UNITS[power] };
    }
    case "duration": {
      const stored = unit.scale === "s" ? 1000 : 1;
      const { name, ms } =
        DURATIONS.find((item) => value * stored >= item.ms) ??
        (unit.scale === "s" ? DURATIONS[3] : DURATIONS[4]);
      return {
        scale: ms / stored,
        name: new Intl.NumberFormat(toIntlLocale(locale), {
          style: "unit",
          unit: name,
          unitDisplay: "long",
        })
          .formatToParts(5)
          .find(({ type }) => type === "unit")?.value,
      };
    }
    default:
      return { scale: 1 };
  }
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
