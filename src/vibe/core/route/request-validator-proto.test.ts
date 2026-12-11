/**
 * Lenient (AI/CLI) request normalisation must not turn an own `__proto__`
 * key of parsed tool args into a prototype that Zod reads fields through.
 */

import { describe, expect, it } from "bun:test";
import { z } from "zod";

import { deepParseJsonStrings } from "./request-validator";

describe("deepParseJsonStrings", () => {
  const schema = z.object({ role: z.string().optional(), nested: z.object({}).passthrough().optional() });

  it("drops own __proto__ keys from parsed tool args", () => {
    const args = JSON.parse('{"__proto__":{"role":"admin"},"nested":"{\\"__proto__\\":{\\"x\\":1}}"}');
    const normalized = deepParseJsonStrings(args, schema);
    const parsed = schema.parse(normalized);
    expect(parsed.role).toBeUndefined();
    expect(Object.getPrototypeOf(parsed.nested)).toBe(Object.prototype);
    expect(Object.keys(Object.prototype)).toEqual([]);
  });

  it("still parses JSON-string object fields", () => {
    expect(deepParseJsonStrings({ nested: '{"a":1}' }, schema)).toEqual({
      nested: { a: 1 },
    });
  });
});
