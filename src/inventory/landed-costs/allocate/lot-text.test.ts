import { expect, test } from "bun:test";

import { parseLotRefs } from "../allocation";
import { lotRefsText } from "./lot-text";

test("ticked batches read back with and without a weight", () => {
  expect(parseLotRefs(lotRefsText({ one: null, two: 12.5 }))).toEqual([
    { ref: "one", weight: null },
    { ref: "two", weight: 12.5 },
  ]);
  expect(parseLotRefs(lotRefsText({}))).toEqual([]);
});
