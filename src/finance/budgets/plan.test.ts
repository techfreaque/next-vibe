import { expect, test } from "bun:test";

import {
  planFromLastYear,
  planFromLines,
  planTotal,
  planToLines,
  spreadOverYear,
} from "./plan";

test("a year's amount is spread without losing a cent", () => {
  const months = spreadOverYear(100);
  expect(months.slice(0, 11)).toEqual(Array.from({ length: 11 }, () => 8.33));
  expect(months[11]).toBe(8.37);
  expect(planTotal(months)).toBe(100);
});

test("saved lines come back the same, with their notes", () => {
  const lines = [
    { accountId: "a", month: 1, budgetAmount: 50, note: "Rent" },
    { accountId: "a", month: 12, budgetAmount: 60, note: null },
  ];
  expect(planToLines(planFromLines(lines), lines)).toEqual(lines);
});

test("an emptied month is left out", () => {
  expect(planToLines({ a: [5, ...spreadOverYear(0).slice(1)] }, [])).toEqual([
    { accountId: "a", month: 1, budgetAmount: 5, note: null },
  ]);
});

test("last year becomes a plan only where something was booked", () => {
  expect(
    planFromLastYear([
      { accountId: "a", lastYear: [10, -3, ...spreadOverYear(0).slice(2)] },
      { accountId: "b", lastYear: spreadOverYear(0) },
    ]),
  ).toEqual({ a: [10, ...spreadOverYear(0).slice(1)] });
});
