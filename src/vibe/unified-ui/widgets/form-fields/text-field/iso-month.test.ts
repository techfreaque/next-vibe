import { expect, test } from "bun:test";
import { z } from "zod";

import { withoutDateFormat } from "./iso-date";
import { isIsoMonthSchema, isoMonthParts, monthYears } from "./iso-month";

test("recognises a month field and leaves days and plain text alone", () => {
  const month = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/u);
  expect(isIsoMonthSchema(month)).toBe(true);
  expect(isIsoMonthSchema(month.optional())).toBe(true);
  expect(isIsoMonthSchema(z.iso.date())).toBe(false);
  expect(isIsoMonthSchema(z.string())).toBe(false);
  expect(isIsoMonthSchema(undefined)).toBe(false);
});

test("splits a month, keeps a saved year outside the list and drops the format hint", () => {
  expect(isoMonthParts("2026-12")).toEqual({ year: "2026", month: "12" });
  expect(isoMonthParts(undefined)).toEqual({ year: "", month: "" });
  expect(monthYears(2026, "1999").at(-1)).toBe("1999");
  expect(monthYears(2026, "2026")).toHaveLength(16);
  expect(withoutDateFormat("Start month (YYYY-MM)")).toBe("Start month");
});
