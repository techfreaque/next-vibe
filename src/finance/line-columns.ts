/** The columns of `line-shape.ts`, for each table of document lines. */

import { text } from "drizzle-orm/pg-core";

import { LINE_UNITS } from "./line-shape";

// oxlint-disable-next-line typescript/explicit-function-return-type -- drizzle's builder types are inferred
export function lineShapeColumns() {
  return {
    unit: text("unit", { enum: LINE_UNITS }),
    positionNumber: text("position_number"),
    section: text("section"),
  };
}
