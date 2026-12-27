/**
 * Lenient (AI/CLI) request normalisation must not turn an own `__proto__`
 * key of parsed tool args into a prototype that Zod reads fields through.
 */

import { describe, expect, it } from "bun:test";
import { z } from "zod";

import { normalizeToolRequestData } from "./tool-request-normalization";

describe("normalizeToolRequestData", () => {
  const schema = z.object({
    role: z.string().optional(),
    nested: z.object({}).passthrough().optional(),
  });

  it("drops own __proto__ keys from parsed tool args", () => {
    const args = JSON.parse(
      '{"__proto__":{"role":"admin"},"nested":"{\\"__proto__\\":{\\"x\\":1}}"}',
    );
    const normalized = normalizeToolRequestData(args, schema);
    const parsed = schema.parse(normalized);
    expect(parsed.role).toBeUndefined();
    expect(Object.getPrototypeOf(parsed.nested)).toBe(Object.prototype);
    expect(Object.keys(Object.prototype)).toEqual([]);
  });

  it("still parses JSON-string object fields", () => {
    expect(normalizeToolRequestData({ nested: '{"a":1}' }, schema)).toEqual({
      nested: { a: 1 },
    });
  });

  it("normalizes list fields and preserves strings accepted by a union", () => {
    const list = z.array(z.string());
    const shape = z.object({
      singleton: list.optional(),
      repeated: list,
      encoded: list,
      nested: z.object({ ids: z.array(z.number()) }),
      either: z.union([z.string(), list]),
      nullable: list.nullable(),
    });
    const normalized = normalizeToolRequestData(
      {
        singleton: "one",
        repeated: ["one", "two"],
        encoded: '["one","two"]',
        nested: '{"ids":1}',
        either: '["one"]',
        nullable: null,
      },
      shape,
    );
    expect(shape.parse(normalized)).toEqual({
      singleton: ["one"],
      repeated: ["one", "two"],
      encoded: ["one", "two"],
      nested: { ids: [1] },
      either: '["one"]',
      nullable: null,
    });
  });
});
