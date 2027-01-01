import { expect, test } from "bun:test";

import {
  decimalInputText,
  parseDecimalInput,
  percentInputChoices,
} from "./decimal-value";

test("edits localized percentages as percentage points and keeps the API fraction", () => {
  expect(decimalInputText(0.055, "sk-SK", "percent", false)).toBe("5,5");
  expect(parseDecimalInput("5,5", "sk-SK", "percent")).toBe(0.055);
  expect(parseDecimalInput("8.25", "en-US", "percent")).toBe(0.0825);
  expect(parseDecimalInput("0", "de-DE", "percent")).toBe(0);
  expect(parseDecimalInput("100", "sk-SK", "percent")).toBe(1);
});

test("asks which percentage an unqualified small value means in either storage unit", () => {
  expect(percentInputChoices("0,19", "de-DE", "percent")).toEqual({
    points: 0.0019,
    fraction: 0.19,
  });
  expect(percentInputChoices("0,19", "de-DE", "percent-points")).toEqual({
    points: 0.19,
    fraction: 19,
  });
  expect(percentInputChoices("1", "de-DE", "percent")).toEqual({
    points: 0.01,
    fraction: 1,
  });
  expect(percentInputChoices("19", "de-DE", "percent")).toBeUndefined();
  expect(percentInputChoices("0", "de-DE", "percent")).toBeUndefined();
  expect(percentInputChoices("0,19 %", "de-DE", "percent")).toBeUndefined();
  expect(parseDecimalInput("0,19 %", "de-DE", "percent")).toBe(0.0019);
  expect(parseDecimalInput("19", "de-DE", "percent-points")).toBe(19);
  expect(decimalInputText(0.19, "de-DE", "percent-points", false)).toBe("0,19");
});

test("shows cents at rest and retains precision on focus", () => {
  expect(decimalInputText(12.3456, "sk-SK", "money", false)).toBe("12,35");
  expect(decimalInputText(12.3456, "sk-SK", "money", true)).toBe("12,3456");
  expect(parseDecimalInput("12,3456", "sk-SK", "money")).toBe(12.3456);
  expect(parseDecimalInput("", "en-US", "quantity")).toBeNaN();
  expect(parseDecimalInput("1,2.3", "de-DE", "money")).toBeNaN();
});

test("accepts only the viewer's grouping and decimal syntax", () => {
  expect(parseDecimalInput("-12.345,67", "de-DE", "money")).toBe(-12345.67);
  expect(parseDecimalInput("12\u202f345,67", "fr-FR", "quantity")).toBe(
    12345.67,
  );
  expect(parseDecimalInput("12,34,567.89", "hi-IN", "quantity")).toBe(
    1234567.89,
  );
  expect(parseDecimalInput("1.234,56", "en-US", "quantity")).toBeNaN();
  expect(parseDecimalInput("12.34,56", "de-DE", "quantity")).toBeNaN();
  expect(parseDecimalInput("1,234,567.89", "hi-IN", "quantity")).toBeNaN();
});

test("round-trips the exact edit value and writes a stored decimal string like a number", () => {
  for (const value of [-12.3456789012345, 0.0000000123456789, 0]) {
    const text = decimalInputText(value, "de-DE", "money", true, "KWD");
    expect(parseDecimalInput(text, "de-DE", "money")).toBe(value);
  }
  expect(decimalInputText(12.3456, "de-DE", "money", false, "KWD")).toBe(
    "12,346",
  );
  expect(decimalInputText("-35.7000", "de-DE", "money", false, "EUR")).toBe(
    "-35,70",
  );
  expect(decimalInputText("-35.7000", "de-DE", "money", true, "EUR")).toBe(
    "-35,7",
  );
  expect(
    decimalInputText("12345678901234.5678", "de-DE", "money", false, "EUR"),
  ).toBe("12345678901234.5678");
});

test("shows stored cents as an amount and stores a typed amount as cents", () => {
  expect(decimalInputText(123_450, "en-US", "cents", false)).toBe("1234.50");
  expect(decimalInputText(123_450, "de-DE", "cents", true)).toBe("1234,5");
  expect(parseDecimalInput("1.234,56", "de-DE", "cents")).toBe(123_456);
  expect(parseDecimalInput("0.29", "en-US", "cents")).toBe(29);
  expect(parseDecimalInput("19.99", "en-US", "cents")).toBe(1999);
});

test("enters localized minutes while keeping hours as the stored quantity", () => {
  expect(decimalInputText(0.75, "de-DE", "minutes", false)).toBe("45");
  expect(parseDecimalInput("45", "de-DE", "minutes")).toBe(0.75);
  expect(parseDecimalInput("1,5", "de-DE", "minutes")).toBe(0.025);
  expect(decimalInputText(0.025, "de-DE", "minutes", true)).toBe("1,5");
});
