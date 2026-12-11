import { expect, test } from "bun:test";

import { groupRevenue, splitProportionally } from "./accounting";

test("proportional splits never go negative and always sum to the total", () => {
  // 3 cents over five equal lines: three lines take a cent, none goes below 0.
  const small = splitProportionally([1000, 1000, 1000, 1000, 1000], 3);
  expect(small).toEqual([1, 1, 1, 0, 0]);
  expect(small.reduce((sum, part) => sum + part, 0)).toBe(3);
  // Negative totals split the same way with the sign kept.
  expect(splitProportionally([1000, 1000, 1000, 1000, 1000], -3)).toEqual([
    -1, -1, -1, 0, 0,
  ]);
  // Exact shares stay exact; the leftover cent goes to the largest remainder.
  expect(splitProportionally([6000, 4000], 10_000)).toEqual([6000, 4000]);
  expect(splitProportionally([1, 2], 100)).toEqual([33, 67]);
  for (let total = 0; total <= 50; total += 1) {
    const parts = splitProportionally([3, 7, 7, 1, 1000], total);
    expect(parts.every((part) => part >= 0)).toBe(true);
    expect(parts.reduce((sum, part) => sum + part, 0)).toBe(total);
  }
});

test("revenue groups with half-cent lines keep every group at zero or above", () => {
  const lines = Array.from({ length: 5 }, (_, index) => ({
    accountId: `account-${index}`,
    dimensionId: null,
    lineTotal: 0.005,
    taxAmount: 0,
  }));
  const groups = groupRevenue(lines, 3);
  expect(groups).not.toBeNull();
  expect(groups?.reduce((sum, group) => sum + group.cents, 0)).toBe(3);
  expect(groups?.every((group) => group.cents > 0)).toBe(true);
});
