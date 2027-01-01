import { describe, expect, test } from "bun:test";

import { type PeriodSpan, periodsToOpen } from "./policy";

const span = (name: string, from: string, to: string): PeriodSpan => ({
  name,
  startDate: new Date(`${from}T00:00:00Z`),
  endDate: new Date(`${to}T00:00:00Z`),
});
const at = (day: string): Date => new Date(`${day}T12:00:00Z`);
const year2026 = span("GJ 2026", "2026-01-01", "2026-12-31");

describe("periodsToOpen", () => {
  test("opens the next year ahead of it, and only once", () => {
    expect(periodsToOpen(year2026, undefined, at("2026-10-01"))).toEqual([]);
    const [next, ...more] = periodsToOpen(year2026, undefined, at("2026-11-15"));
    expect(next).toEqual(span("GJ 2027", "2027-01-01", "2027-12-31"));
    expect(more).toEqual([]);
    expect(periodsToOpen(next, year2026, at("2026-11-16"))).toEqual([]);
  });

  test("a short first year is followed by a full one", () => {
    expect(
      periodsToOpen(
        span("GJ 2026", "2026-03-15", "2026-12-31"),
        undefined,
        at("2027-01-01"),
      ),
    ).toEqual([span("GJ 2027", "2027-01-01", "2027-12-31")]);
  });

  test("a year across two calendar years keeps its name form", () => {
    expect(
      periodsToOpen(
        span("FY 2025/26", "2025-04-01", "2026-03-31"),
        undefined,
        at("2026-03-01"),
      ),
    ).toEqual([span("FY 2026/27", "2026-04-01", "2027-03-31")]);
  });

  test("monthly books stay monthly and catch up past the lead time", () => {
    expect(
      periodsToOpen(
        span("December", "2026-12-01", "2026-12-31"),
        span("November", "2026-11-01", "2026-11-30"),
        at("2027-01-01"),
      ).map(({ name }) => name),
    ).toEqual([
      "2027-01-01 - 2027-01-31",
      "2027-02-01 - 2027-02-28",
      "2027-03-01 - 2027-03-31",
    ]);
  });

  test("leaves long abandoned books alone", () => {
    expect(
      periodsToOpen(
        span("2023", "2023-01-01", "2023-12-31"),
        undefined,
        at("2027-01-01"),
      ),
    ).toEqual([]);
  });
});
