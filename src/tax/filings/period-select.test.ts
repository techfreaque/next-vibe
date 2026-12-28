import { describe, expect, test } from "bun:test";

import { recentTaxPeriods, taxPeriodName } from "./period-select";

describe("tax periods to choose from", () => {
  test("months, quarters and years go back over the turn of the year", () => {
    const periods = recentTaxPeriods(new Date("2027-02-10T00:00:00Z"));
    expect(periods.slice(0, 3)).toEqual(["2027-02", "2027-01", "2026-12"]);
    expect(periods).toContain("2025-09");
    expect(periods.filter((period) => period.includes("Q"))).toEqual([
      "2027-Q1",
      "2026-Q4",
      "2026-Q3",
      "2026-Q2",
      "2026-Q1",
      "2025-Q4",
    ]);
    expect(periods.slice(-3)).toEqual(["2027", "2026", "2025"]);
  });

  test("periods read as people say them", () => {
    expect(taxPeriodName("2026-11", "en-GLOBAL")).toBe("November 2026");
    expect(taxPeriodName("2026-Q4", "de-DE")).toBe("Q4 2026");
    expect(taxPeriodName("2026", "en-GLOBAL")).toBe("2026");
  });
});
