import { expect, it } from "bun:test";

import { stripNulEscapes } from "./json-text";

const stringifyJsonb = (value: Record<string, string | string[] | number> | null): string =>
  stripNulEscapes(JSON.stringify(value));

it("drops NUL from nested strings and keys but keeps escaped backslashes", () => {
  const value = { a: "x\u0000y", "k\u0000": ["\u0000z"], b: "keep\\u0000" };
  const json = stringifyJsonb(value);
  expect(JSON.parse(json)).toEqual({ a: "xy", k: ["z"], b: "keep\\u0000" });
});

it("handles adjacent NULs and leaves clean JSON untouched", () => {
  expect(stripNulEscapes('"\\u0000\\u0000a"')).toBe('"a"');
  expect(stringifyJsonb({ ok: 1 })).toBe('{"ok":1}');
  expect(stringifyJsonb(null)).toBe("null");
});
