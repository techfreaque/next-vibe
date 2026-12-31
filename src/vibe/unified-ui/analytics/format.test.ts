import { expect, it } from "bun:test";

import { formatAnalyticsValue, formatKpiChange, kpiChange } from "./format";

const credits = (value: number): string =>
  formatAnalyticsValue(value, { format: "credits", locale: "en-GLOBAL" });

it("shows a tiny charge exactly and a sum in cents", () => {
  expect(credits(0.000562)).toBe("0.000562");
  expect(credits(42.940964)).toBe("42.94");
  expect(credits(120_074.000562)).toBe("120,074");
  expect(credits(-12.345678)).toBe("-12.35");
});

it("keeps a zero baseline and displays the absolute change in the original unit", () => {
  const options = { format: "currency", currency: "EUR", locale: "en-GLOBAL" } as const;
  expect(kpiChange(23_275.23, null, options.format)).toBeNull();
  expect(kpiChange(23_275.23, 0, options.format)).toEqual({ kind: "absolute", amount: 23_275.23 });
  expect(formatKpiChange(kpiChange(23_275.23, 0, options.format), options)).toBe("+€23,275.23");
  expect(formatKpiChange(kpiChange(-12, 0, options.format), options)).toBe("-€12.00");
  expect(kpiChange(0.25, 0, "percent")).toEqual({ kind: "points", amount: 0.25 });
});

it("shows the added amount where a percentage would only say how small the old value was", () => {
  const options = { format: "credits", locale: "en-GLOBAL" } as const;
  expect(formatKpiChange(kpiChange(9, 1, options.format), options)).toBe("+800%");
  expect(formatKpiChange(kpiChange(3180.5, 0.1, options.format), options)).toBe("+3,180.4");
  expect(formatKpiChange(kpiChange(0, 5000, options.format), options)).toBe("-100%");
});
