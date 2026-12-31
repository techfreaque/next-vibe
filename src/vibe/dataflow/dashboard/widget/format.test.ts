/** What a block says about its amounts, its share and its days. */
import { expect, it } from "bun:test";

import { moneyColumns, numberColumn, statusColumn, textColumn } from "../figures";
import {
  cellUnit,
  formatCell,
  formatCovered,
  formatUnit,
  hasMixedCurrencies,
} from "./format";

const columns = [textColumn("age", "Age"), ...moneyColumns("value", "Value")];
const row = (currency: string) => ({
  key: currency,
  cells: { age: "0–30 days", value: 5, currency },
});

it("tells one currency from several", () => {
  expect(hasMixedCurrencies(columns, [row("EUR"), row("EUR")])).toBe(false);
  expect(hasMixedCurrencies(columns, [row("EUR"), row("USD")])).toBe(true);
  expect(hasMixedCurrencies(columns, [])).toBe(false);
});

it("reads the currency of an amount from its row", () => {
  expect(cellUnit(columns[1]!, row("USD"))).toMatchObject({
    kind: "money",
    currency: "USD",
  });
});

it("keeps the declared precision when a row supplies its currency", () => {
  const column = {
    ...columns[1]!,
    unit: { kind: "money", currency: "EUR", precision: 4, scale: "decimal" },
  } as const;
  expect(formatCell(column, { key: "USD", cells: { value: "5.0123", currency: "USD" } }, "en-US")).toBe("$5.0123");
});

it("names the chosen period only when the figure covers it", () => {
  const now = new Date("2026-12-29T10:00:00Z");
  const covered = (from: string, to: string): string =>
    formatCovered(
      { from: `${from}T00:00:00.000Z`, to: `${to}T00:00:00.000Z` },
      "this-month",
      "en-US",
      now,
    );
  expect(covered("2026-12-01", "2027-01-01")).toBe("This month");
  expect(covered("2026-11-01", "2026-12-01")).toBe("November 2026");
  expect(covered("2026-01-01", "2026-12-30")).toMatch(
    /^Jan 1\s–\sDec 29, 2026$/,
  );
  expect(covered("2026-01-01", "2027-01-01")).toBe("2026");
  expect(covered("2026-01-01", "2026-12-01")).toMatch(/^Jan\s–\sNov 2026$/);
});

it("keeps one decimal of a percentage", () => {
  expect(formatUnit(2 / 3, { kind: "ratio" }, "en-US")).toBe("66.7%");
  expect(formatUnit(0.75, { kind: "ratio" }, "en-US")).toBe("75%");
});

it("keeps storage values in binary units on figures and tables", () => {
  expect(formatUnit(512, { kind: "bytes" }, "en-US")).toBe("512 B");
  expect(formatUnit(1536, { kind: "bytes" }, "en-US")).toBe("1.5 KiB");
  expect(formatUnit(1536, { kind: "bytes" }, "de-DE")).toBe("1,5 KiB");
});

it("keeps sub-cent money in the precision declared by a figure", () => {
  expect(formatUnit(0.0123, {
    kind: "money",
    currency: "USD",
    precision: 4,
    scale: "decimal",
  }, "en-US")).toBe("$0.0123");
});

it("formats a status measurement in its numeric unit", () => {
  const ratio = statusColumn("rate", "Success rate", { kind: "ratio" });
  expect(formatCell(ratio, { key: "attempt", cells: { rate: 0.874 } }, "en-US")).toBe("87.4%");
});

it("shows the words of a number column that has no number", () => {
  const margin = numberColumn("margin", "Margin", { kind: "ratio" });
  const cell = (value: string | number): string =>
    formatCell(margin, { key: "model", cells: { margin: value } }, "en-US");
  expect(cell("not enough cost data")).toBe("not enough cost data");
  expect(cell("0.5")).toBe("50%");
  expect(cell(0.5)).toBe("50%");
});
