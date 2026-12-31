import { expect, test } from "bun:test";
import { cashChangeDue } from "./display-totals";

test("cash change uses the remaining balance, including retained cash from prior tenders", () => {
  expect(cashChangeDue(20, 12.5, [])).toBe(7.5);
  expect(cashChangeDue(5, 12.5, [])).toBe(0);
  expect(cashChangeDue(20, 27.125, [{ amount: 14, change: 2.125 }])).toBe(4.75);
});
