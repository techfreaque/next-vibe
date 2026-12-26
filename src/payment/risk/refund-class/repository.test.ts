import { expect, it } from "bun:test";

import { parsePaymentIds } from "./repository";

const a = "00000000-0000-4000-8000-000000000001";
const b = "00000000-0000-4000-8000-000000000002";

it("parses separated payment ids and drops duplicates", () => {
  expect(parsePaymentIds(`${a}, ${b}\n${a}`)).toEqual([a, b]);
});

it("rejects malformed or oversized lists", () => {
  expect(parsePaymentIds("not-an-id")).toBeNull();
  expect(parsePaymentIds("  ")).toBeNull();
  const many = Array.from(
    { length: 51 },
    (_, i) => `00000000-0000-4000-8000-${String(i).padStart(12, "0")}`,
  ).join(" ");
  expect(parsePaymentIds(many)).toBeNull();
});
