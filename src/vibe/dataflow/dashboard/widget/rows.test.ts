import { expect, test } from "bun:test";

import { sortRows } from "./rows";

test("a sorted table keeps rows without a value at the end", () => {
  const rows = [
    { key: "unknown", cells: { cost: null } },
    { key: "low", cells: { cost: 2 } },
    { key: "high", cells: { cost: 10 } },
  ];
  const keys = (descending: boolean): string[] =>
    sortRows(rows, { column: "cost", descending }).map(({ key }) => key);
  expect(keys(true)).toEqual(["high", "low", "unknown"]);
  expect(keys(false)).toEqual(["low", "high", "unknown"]);
});
