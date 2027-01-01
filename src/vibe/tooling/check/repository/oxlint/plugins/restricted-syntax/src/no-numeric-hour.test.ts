import { expect, it } from "bun:test";

import type { OxlintASTNode } from "../../../types";
import { isNumericHour } from "./index";

function property(name: string, value: string): OxlintASTNode {
  const node = {
    type: "Property",
    method: false,
    key: { type: "Identifier", name },
    value: { type: "Literal", value },
  };
  return node;
}

it("finds the hour that Firefox writes differently", () => {
  expect(isNumericHour(property("hour", "numeric"))).toBe(true);
  expect(isNumericHour(property("hour", "2-digit"))).toBe(false);
  expect(isNumericHour(property("day", "numeric"))).toBe(false);
});
