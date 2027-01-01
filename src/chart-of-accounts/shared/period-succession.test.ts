import { describe, expect, test } from "bun:test";

import { type PeriodSpan, periodsToOpen } from "./period-succession";

const span = (name: string, from: string, to: string): PeriodSpan => ({
  name,
  startDate: new Date(`${from}T00:00:00Z`),
  endDate: new Date(`${to}T00:00:00Z`),
});
const at = (instant: string): Date => new Date(instant);
const year2026 = span("GJ 2026", "2026-01-01", "2026-12-31");
const year2027 = span("GJ 2027", "2027-01-01", "2027-12-31");

const open = (
  latest: PeriodSpan,
  date: string,
  previous?: PeriodSpan,
): PeriodSpan[] => periodsToOpen(latest, previous, at(date), at(date));

describe("periodsToOpen", () => {
  test("the turn of the year: the first moment of it opens it", () => {
    expect(open(year2026, "2026-12-31T23:59:59.999Z")).toEqual([]);
    expect(open(year2026, "2027-01-01T00:00:00Z")).toEqual([year2027]);
  });

  test("a date inside or before the books opens nothing", () => {
    const now = at("2027-01-01T12:00:00Z");
    for (const date of ["2026-06-01", "2025-06-01"]) {
      expect(periodsToOpen(year2026, undefined, at(date), now)).toEqual([]);
    }
  });

  test("a date far ahead is a typing mistake, not a new year", () => {
    const now = at("2026-12-01T00:00:00Z");
    expect(periodsToOpen(year2026, undefined, at("2062-01-01"), now)).toEqual(
      [],
    );
    expect(periodsToOpen(year2026, undefined, at("2027-01-15"), now)).toEqual([
      year2027,
    ]);
  });

  test("a fiscal year from April keeps its months and its name form", () => {
    const fiscal = span("FY 2025/26", "2025-04-01", "2026-03-31");
    expect(open(fiscal, "2026-03-31T23:00:00Z")).toEqual([]);
    expect(open(fiscal, "2026-04-01T00:00:00Z")).toEqual([
      span("FY 2026/27", "2026-04-01", "2027-03-31"),
    ]);
  });

  test("a short first year is followed by a full one", () => {
    expect(
      open(span("GJ 2026", "2026-03-15", "2026-12-31"), "2027-01-01"),
    ).toEqual([year2027]);
  });

  test("a company set up with one month goes on month by month", () => {
    expect(
      open(span("December 2026", "2026-12-01", "2026-12-31"), "2027-01-01"),
    ).toEqual([span("2027-01", "2027-01-01", "2027-01-31")]);
  });

  test("monthly books stay monthly and reach the booked month", () => {
    expect(
      open(
        span("December", "2026-12-01", "2026-12-31"),
        "2027-02-10",
        span("November", "2026-11-01", "2026-11-30"),
      ).map(({ name }) => name),
    ).toEqual(["2027-01", "2027-02"]);
  });

  test("long abandoned books are left alone", () => {
    expect(
      open(span("2023", "2023-01-01", "2023-12-31"), "2027-01-01"),
    ).toEqual([]);
  });
});
