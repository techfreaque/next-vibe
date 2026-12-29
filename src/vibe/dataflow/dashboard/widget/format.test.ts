/** Amounts of a ranking are only compared within one currency. */
import { expect, it } from "bun:test";

import { moneyColumns, textColumn } from "../figures";
import { cellUnit, hasMixedCurrencies } from "./format";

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
