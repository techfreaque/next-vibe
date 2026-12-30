/** Builders for the results a source returns. */

import type {
  SenseColumn,
  SenseResult,
  SenseUnit,
} from "../views/contracts/schema";

export type Scalar = Extract<SenseResult, { kind: "scalar" }>;
export type Extras = Pick<Scalar, "link" | "better" | "note" | "trend"> & {
  range?: { from: Date; to: Date };
};

/** The days a figure covers, as a result carries them. */
export function coveredDays({
  from,
  to,
}: {
  from: Date;
  to: Date;
}): Scalar["range"] {
  return from < to
    ? { from: from.toISOString(), to: to.toISOString() }
    : undefined;
}

/** The parts every result shares. */
export function context<TExtras extends Pick<Extras, "range">>({
  range,
  ...extras
}: TExtras): Omit<TExtras, "range"> & Pick<Scalar, "range"> {
  return { ...extras, ...(range ? { range: coveredDays(range) } : {}) };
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

/** A count unless the unit says otherwise. */
export function numberColumn(
  id: string,
  label: string,
  unit: SenseUnit = { kind: "count" },
): SenseColumn {
  return { id, type: "number", nullable: true, label, unit };
}

export function dateColumn(id: string, label: string): SenseColumn {
  return { id, type: "timestamp", nullable: true, label };
}

/** Text shown as a label in the tone of its row. */
export function statusColumn(
  id: string,
  label: string,
  unit?: SenseUnit,
): SenseColumn {
  return { id, type: "status", nullable: true, label, unit };
}

/** An amount and, unseen, the cell `currency` that each row fills. */
export function moneyColumns(id: string, label: string): SenseColumn[] {
  return [
    { id, type: "number", nullable: true, label, currencyColumn: "currency" },
    { id: "currency", type: "text", nullable: true },
  ];
}

/** Currency totals in exact major units, with one row per currency. */
export function currencyTable(
  amounts: readonly { currency?: string; amount: string | number }[],
  labels: { currency: string; value: string },
): Extract<SenseResult, { kind: "records" }> {
  const rows = amounts.flatMap(({ currency, amount }) =>
    currency
      ? [{ key: currency, cells: { code: currency, currency, value: amount } }]
      : [],
  );
  return {
    kind: "records",
    columns: [
      textColumn("code", labels.currency),
      ...moneyColumns("value", labels.value),
    ],
    rows,
    filteredTotal: rows.length,
    nextCursor: null,
  };
}

/** One month ("2026-12") of a line. */
export function monthPoint(
  month: string,
  value: number,
): { at: string; value: number; state: "ready" } {
  return { at: `${month}-01T00:00:00.000Z`, value, state: "ready" };
}
