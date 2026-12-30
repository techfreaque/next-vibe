import type { WidgetData } from "../../../core/utils/json";

/** One row's value in a summed column: an exact decimal, maybe in a currency. */
export interface ResourceSumValue {
  amount: string;
  currency?: string;
}

/** The total of one currency (or of plain numbers) in a summed column. */
export interface ResourceColumnSum {
  amount: string;
  currency?: string;
}

/**
 * Where a footer value comes from: the selected rows, every matching record
 * (server totals or a complete population) or only the loaded page.
 */
export type ResourceTotalScope = "selection" | "all" | "page";

export interface ResourceFooterCell {
  sums: readonly ResourceColumnSum[];
  scope: ResourceTotalScope;
}

export interface ResourceFooterTotals {
  /** "mixed": some columns total every record, others only this page. */
  scope: ResourceTotalScope | "mixed";
  cells: Readonly<Record<string, ResourceFooterCell>>;
}

const DECIMAL = /^-?\d+(?:\.\d+)?$/u;

/** Numbers and decimal strings become exact decimal strings; anything else is skipped. */
export function toResourceDecimal(value: WidgetData): string | undefined {
  if (typeof value === "number") {
    if (!Number.isFinite(value)) {
      return undefined;
    }
    const text = Object.is(value, -0) ? "0" : String(value);
    return DECIMAL.test(text) ? text : undefined;
  }
  if (typeof value === "string") {
    const text = value.trim();
    return DECIMAL.test(text) ? text : undefined;
  }
  return undefined;
}

/** Adds decimal strings without binary rounding. */
export function sumResourceDecimals(values: readonly string[]): string {
  const precision = Math.max(
    0,
    ...values.map((value) => value.split(".")[1]?.length ?? 0),
  );
  const zero = BigInt(0);
  const total = values.reduce((sum, value) => {
    const negative = value.startsWith("-");
    const [whole = "0", fraction = ""] = (
      negative ? value.slice(1) : value
    ).split(".");
    const units = BigInt(`${whole}${fraction.padEnd(precision, "0")}`);
    return sum + (negative ? -units : units);
  }, zero);
  const negative = total < zero;
  const digits = String(negative ? -total : total).padStart(precision + 1, "0");
  const sign = negative ? "-" : "";
  return precision === 0
    ? `${sign}${digits}`
    : `${sign}${digits.slice(0, -precision)}.${digits.slice(-precision)}`;
}

/** Sums per currency; plain numbers (no currency) come first, then currencies A-Z. */
export function sumResourceColumn(
  values: readonly (ResourceSumValue | undefined)[],
): ResourceColumnSum[] {
  const present = values.filter(
    (value): value is ResourceSumValue => value !== undefined,
  );
  const groups = Map.groupBy(present, ({ currency }) => currency ?? "");
  return [...groups]
    .toSorted(([left], [right]) => left.localeCompare(right))
    .map(([currency, group]) => ({
      amount: sumResourceDecimals(group.map(({ amount }) => amount)),
      ...(currency ? { currency } : {}),
    }));
}

/**
 * The list footer: selected rows when there is a selection (like Odoo),
 * otherwise server totals, then the complete population, then the page.
 */
export function resourceFooterTotals({
  columns,
  rows,
  selected,
  complete,
}: {
  columns: readonly {
    id: string;
    server?: readonly ResourceColumnSum[];
    selectionOnly?: true;
  }[];
  rows: readonly {
    key: string;
    sums?: Readonly<Record<string, ResourceSumValue>>;
  }[];
  selected: ReadonlySet<string>;
  complete: boolean;
}): ResourceFooterTotals | undefined {
  if (columns.length === 0) {
    return undefined;
  }
  const chosen = rows.filter(({ key }) => selected.has(key));
  const selection = chosen.length > 0;
  const visible = selection
    ? columns
    : columns.filter(({ selectionOnly }) => !selectionOnly);
  if (visible.length === 0) {
    return undefined;
  }
  const cells = Object.fromEntries(
    visible.map(({ id, server }): [string, ResourceFooterCell] => {
      if (selection) {
        return [
          id,
          {
            sums: sumResourceColumn(chosen.map(({ sums }) => sums?.[id])),
            scope: "selection",
          },
        ];
      }
      if (server) {
        return [id, { sums: server, scope: "all" }];
      }
      return [
        id,
        {
          sums: sumResourceColumn(rows.map(({ sums }) => sums?.[id])),
          scope: complete ? "all" : "page",
        },
      ];
    }),
  );
  const scopes = new Set(Object.values(cells).map(({ scope }) => scope));
  const [only] = scopes;
  return {
    scope: scopes.size === 1 && only ? only : "mixed",
    cells,
  };
}
