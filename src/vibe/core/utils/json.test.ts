import { describe, expect, it } from "bun:test";

import { sanitizeWidgetDataForJsonb } from "./json";

describe("sanitizeWidgetDataForJsonb", () => {
  it("replaces NUL characters PostgreSQL JSONB rejects (prod 2026-12-14)", () => {
    expect(
      sanitizeWidgetDataForJsonb({
        output: "7 | 878\n8 | \u0000\u0000",
        ["k\u0000"]: ["a\u0000b"],
      }),
    ).toEqual({ output: "7 | 878\n8 | ��", ["k�"]: ["a�b"] });
  });

  it("repairs lone surrogates", () => {
    expect(sanitizeWidgetDataForJsonb("x\uD800y")).toBe("x�y");
  });

  it("returns clean values by reference", () => {
    const clean = { output: ["ok", 1, null] };
    expect(sanitizeWidgetDataForJsonb(clean)).toBe(clean);
  });
});
