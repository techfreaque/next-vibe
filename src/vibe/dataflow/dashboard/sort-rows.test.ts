import { expect, test } from "bun:test";

import { sortRows } from "./sort-rows";

const keys = (
  cost: readonly (number | string | null)[],
  descending: boolean,
): (number | string | null)[] =>
  sortRows(
    cost.map((value) => ({ key: String(value), cells: { cost: value } })),
    { column: "cost", descending },
  ).map(({ cells }) => cells.cost);

test("a sorted table keeps rows without a value at the end", () => {
  expect(keys([null, 2, 10], true)).toEqual([10, 2, null]);
  expect(keys([null, 2, 10], false)).toEqual([2, 10, null]);
});

test("amounts written as text sort by their value", () => {
  expect(keys(["-20.50", "3.00", "-100.00", "12.00"], true)).toEqual([
    "12.00",
    "3.00",
    "-20.50",
    "-100.00",
  ]);
});
