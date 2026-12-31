import type { SenseResult } from "../views/contracts/schema";

type SenseRow = Extract<SenseResult, { kind: "groups" }>["rows"][number];

/** A column to sort by. */
export interface Order {
  column: string;
  descending: boolean;
}

const DECIMAL = /^-?\d+(?:\.\d+)?$/u;

function numberOf(value: string | number | boolean): number | null {
  return typeof value === "number"
    ? value
    : typeof value === "string" && DECIMAL.test(value)
      ? Number(value)
      : null;
}

/** Rows without a value stay at the end in both directions. */
export function sortRows<TRow extends SenseRow>(
  rows: readonly TRow[],
  { column, descending }: Order,
): TRow[] {
  const sign = descending ? -1 : 1;
  return rows.toSorted((left, right) => {
    const a = left.cells[column] ?? null;
    const b = right.cells[column] ?? null;
    if (a === null || b === null) {
      return a === b ? 0 : a === null ? 1 : -1;
    }
    const [first, second] = [numberOf(a), numberOf(b)];
    return first !== null && second !== null
      ? sign * (first - second)
      : sign * String(a).localeCompare(String(b), undefined, { numeric: true });
  });
}
