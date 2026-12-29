import type { CountryLanguage } from "../../../core/i18n/core/config";
import { formatDocDate } from "../../../unified-ui/_shared/format-money";
import type { AnalyticsValueFormat } from "../../../unified-ui/analytics/format";
import { formatAnalyticsValue } from "../../../unified-ui/analytics/format";
import type {
  SenseColumn,
  SenseResult,
  SenseUnit,
} from "../../views/contracts/schema";

type Row = Extract<SenseResult, { kind: "records" }>["rows"][number];

/** How the shared analytics components write a unit. */
export function unitFormat(unit: SenseUnit | undefined): {
  format: AnalyticsValueFormat;
  currency?: string;
} {
  switch (unit?.kind) {
    case "money":
      return { format: "currency", currency: unit.currency };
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

/** Unit of one cell: a row can carry its own currency. */
export function cellUnit(column: SenseColumn, row: Row): SenseUnit | undefined {
  const currency = column.currencyColumn
    ? row.cells[column.currencyColumn]
    : undefined;
  return typeof currency === "string"
    ? { kind: "money", currency, precision: 2, scale: "decimal" }
    : column.unit;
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
    return formatDocDate(value, locale);
  }
  return isNumeric(column) && typeof value !== "boolean"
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
