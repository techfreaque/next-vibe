import { expect, test } from "bun:test";
import { z } from "zod";

import { currencyChoices } from "./currencies";

const codes = (...args: Parameters<typeof currencyChoices>): string[] =>
  currencyChoices(...args).map(({ value }) => value);

test("offers exactly what a limited field accepts", () => {
  expect(
    codes(z.enum(["EUR", "PLN"]).optional().default("EUR"), undefined, "en-US"),
  ).toEqual(["EUR", "PLN"]);
});

test("offers the common currencies for a free field and keeps a rare saved one", () => {
  const free = z.string().optional();
  expect(codes(free, undefined, "en-US")).toContain("CZK");
  expect(codes(free, "XOF", "en-US")).toContain("XOF");
  expect(codes(free, "not a code", "en-US")).not.toContain("not a code");
});

test("names currencies in the reader's language", () => {
  expect(currencyChoices(z.enum(["GBP"]), undefined, "de-DE")).toEqual([
    { value: "GBP", label: "Britisches Pfund (GBP)" },
  ]);
});
