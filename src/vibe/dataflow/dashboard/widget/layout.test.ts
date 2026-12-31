/** Which blocks stay silent above an empty list, and which keep their height. */
import { expect, it } from "bun:test";

import { countFigure, numberColumn, textColumn } from "../figures";
import type { ShownBlock } from "../schema";
import { besideTaller, hasNothing } from "./dashboard";

const block = (
  id: string,
  display: ShownBlock["display"],
  width: ShownBlock["width"],
  result: ShownBlock["result"] = null,
): ShownBlock => ({
  id,
  source: { tool: "t", figure: "f" },
  display,
  width,
  heading: id,
  result,
});
const table = (values: number[]): ShownBlock["result"] => ({
  kind: "records",
  columns: [textColumn("name", "Name"), numberColumn("count", "Count")],
  rows: values.map((count, index) => ({
    key: String(index),
    cells: { name: "Row", count },
  })),
  filteredTotal: values.length,
  nextCursor: null,
});

it("treats zeros and missing rows as nothing", () => {
  expect(hasNothing(block("a", "tile", 3, countFigure(0)))).toBe(true);
  expect(hasNothing(block("a", "tile", 3, countFigure(2)))).toBe(false);
  expect(hasNothing(block("a", "table", 12, table([])))).toBe(true);
  expect(hasNothing(block("a", "table", 12, table([0, 0])))).toBe(true);
  expect(hasNothing(block("a", "table", 12, table([0, 1])))).toBe(false);
});

it("keeps a failed block visible", () => {
  expect(
    hasNothing({ ...block("a", "tile", 3), problem: "No connection" }),
  ).toBe(false);
});

it("shortens numbers only beside something taller", () => {
  expect([
    ...besideTaller([
      block("a", "tile", 6),
      block("b", "tile", 6),
      block("c", "tile", 4),
      block("d", "table", 8),
    ]),
  ]).toEqual(["c"]);
});
