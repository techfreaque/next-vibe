import { describe, expect, it } from "bun:test";

import { parseJsonData, sanitizeWidgetDataForJsonb } from "./json";

describe("parseJsonData", () => {
  it("preserves ordinary JSON with escaped quotes and Unicode", () => {
    const data = { records: [{ text: 'a "quote" and Grüße', value: null }] };

    expect(parseJsonData(JSON.stringify(data))).toEqual(data);
  });

  it("reports and removes both literal and Unicode-escaped prototype keys", () => {
    const removed: string[] = [];
    const data = parseJsonData(
      String.raw`{"records":[{"__proto__":null,"value":1},{"_\u005Fprot\u006f__":null,"value":2}]}`,
      (key) => removed.push(key),
    );

    expect(data).toEqual({ records: [{ value: 1 }, { value: 2 }] });
    expect(removed).toEqual(["__proto__", "__proto__"]);
  });
});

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
