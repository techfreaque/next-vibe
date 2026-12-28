import { expect, test } from "bun:test";

import { decimalTextValue } from "./decimal-text";
import { parseDecimalInput } from "./decimal-value";

test("an amount typed with thousands separators is kept as exact plain text", () => {
  expect(String(parseDecimalInput("1,240.50", "en-US", "money"))).toBe(
    "1240.5",
  );
  expect(String(parseDecimalInput("1.240,50", "de-DE", "money"))).toBe(
    "1240.5",
  );
});

test("reads stored text, leaves empty empty and marks anything else", () => {
  expect(decimalTextValue("1240.50")).toBe(1240.5);
  expect(decimalTextValue("")).toBeUndefined();
  expect(decimalTextValue(null)).toBeUndefined();
  expect(decimalTextValue("NaN")).toBeNaN();
  expect(decimalTextValue("12 abc")).toBeNaN();
});
