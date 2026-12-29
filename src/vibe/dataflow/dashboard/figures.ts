/** Builders for the results a source returns. */

import type {
  SenseColumn,
  SenseResult,
  SenseUnit,
} from "../views/contracts/schema";

type Scalar = Extract<SenseResult, { kind: "scalar" }>;
type Extras = Pick<Scalar, "link" | "better" | "note"> & {
  range?: { from: Date; to: Date };
};

function context({
  range,
  ...extras
}: Extras): Pick<Scalar, "link" | "better" | "note" | "range"> {
  return {
    ...extras,
    ...(range
      ? {
          range: {
            from: range.from.toISOString(),
            to: range.to.toISOString(),
          },
        }
      : {}),
  };
}

export function countFigure(value: number, extras: Extras = {}): Scalar {
  return {
    kind: "scalar",
    unit: { kind: "count" },
    current: { value, state: "ready" },
    baseline: null,
    ...context(extras),
  };
}

export function moneyUnit(currency: string): SenseUnit {
  return { kind: "money", currency, precision: 2, scale: "decimal" };
}

/**
 * Amounts per currency, never added up. The company's own currency leads, or
 * the first one with an amount when it has none.
 */
export function moneyFigure(
  amounts: readonly { currency: string; amount: number }[],
  currency: string,
  extras: Extras = {},
): Scalar {
  const [main, ...more] = amounts
    .filter(({ amount }) => amount !== 0)
    .toSorted(
      (a, b) =>
        Number(b.currency === currency) - Number(a.currency === currency) ||
        (a.currency < b.currency ? -1 : 1),
    );
  return {
    kind: "scalar",
    unit: moneyUnit(main?.currency ?? currency),
    current: { value: main?.amount ?? 0, state: "ready" },
    baseline: null,
    ...(more.length > 0
      ? {
          more: more.map((row) => ({
            value: row.amount,
            unit: moneyUnit(row.currency),
          })),
        }
      : {}),
    ...context(extras),
  };
}

/** True when the caller asked for one of these figures, or for all. */
export function wantsFigure(
  asked: readonly string[] | undefined,
  ...names: readonly string[]
): boolean {
  return !asked?.length || names.some((name) => asked.includes(name));
}

export function textColumn(id: string, label: string): SenseColumn {
  return { id, type: "text", nullable: true, label };
}

export function dateColumn(id: string, label: string): SenseColumn {
  return { id, type: "timestamp", nullable: true, label };
}

/** Text shown as a label in the tone of its row. */
export function statusColumn(id: string, label: string): SenseColumn {
  return { id, type: "status", nullable: true, label };
}

/** An amount and, unseen, the cell `currency` that each row fills. */
export function moneyColumns(id: string, label: string): SenseColumn[] {
  return [
    { id, type: "number", nullable: true, label, currencyColumn: "currency" },
    { id: "currency", type: "text", nullable: true },
  ];
}

/** One month ("2026-12") of a line. */
export function monthPoint(
  month: string,
  value: number,
): { at: string; value: number; state: "ready" } {
  return { at: `${month}-01T00:00:00.000Z`, value, state: "ready" };
}
