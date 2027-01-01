/**
 * A message on a schema is a plain string, so no type checks it: a key without
 * a text reaches the person as a code ("fields.name.required"). This reads the
 * messages of every endpoint and refuses each one that is neither a text of
 * the endpoint's own module nor a sentence.
 */

import { expect, test } from "bun:test";
import { resolve } from "node:path";

import { z } from "zod";

import { defaultLocale } from "../i18n/core/config";
import type { CreateApiEndpointAny } from "./endpoint-base";

type Node = Record<string, object | string | undefined>;
const nodeSchema = z.custom<Node>(
  (value) => typeof value === "object" && value !== null,
);
const errorSchema = z.custom<
  (issue: object) => string | { message?: string } | undefined | null
>((value) => typeof value === "function");
const getterSchema = z.custom<() => object>(
  (value) => typeof value === "function",
);

/** The texts a schema and everything inside it can answer with. */
function schemaMessages(schema: object): Set<string> {
  const found = new Set<string>();
  const seen = new Set<object>();
  const visit = (value: object | string | undefined): void => {
    const node = nodeSchema.safeParse(value);
    if (!node.success || seen.has(node.data)) {
      return;
    }
    seen.add(node.data);
    const internals = nodeSchema.safeParse(node.data["_zod"]);
    const definition =
      nodeSchema.safeParse(internals.data?.["def"]).data ?? node.data;
    const error = errorSchema.safeParse(definition["error"]);
    if (error.success) {
      // A message may depend on whether there is a value at all.
      for (const input of [undefined, null, "", 0]) {
        const said = error.data({ code: "custom", input, path: [] });
        const text = typeof said === "object" ? said?.message : said;
        if (text) {
          found.add(text);
        }
      }
    }
    const getter = getterSchema.safeParse(definition["getter"]);
    if (definition["type"] === "lazy" && getter.success) {
      visit(getter.data());
    }
    for (const [name, child] of Object.entries(definition)) {
      if (name !== "error" && name !== "getter") {
        visit(child);
      }
    }
  };
  visit(schema);
  return found;
}

const definitionsSchema = z.object({
  default: z.record(
    z.string(),
    z.custom<CreateApiEndpointAny>(
      (value) =>
        typeof value === "object" &&
        value !== null &&
        "formSchema" in value &&
        "scopedTranslation" in value,
    ),
  ),
});

test("finds the messages of a schema wherever they stand", () => {
  const schema = z.object({
    name: z.string().trim().min(1, "a.b").optional(),
    rows: z.array(z.object({ on: z.string().refine(Boolean, "c.d") })),
    size: z.union([z.literal(1), z.number({ error: () => "e.f" })]),
  });
  expect([...schemaMessages(schema)].toSorted()).toEqual(["a.b", "c.d", "e.f"]);
});

test("every message of every endpoint has a text", async () => {
  const root = resolve(import.meta.dir, "../../..");
  const files = [...new Bun.Glob("**/definition.ts").scanSync(root)].filter(
    (file) => !/^(?:app|generated)\//.test(file),
  );
  const codes: string[] = [];
  let read = 0;
  for (const file of files) {
    const endpoints = definitionsSchema.safeParse(
      await import(resolve(root, file)),
    );
    for (const endpoint of Object.values(endpoints.data?.default ?? {})) {
      read += 1;
      for (const message of schemaMessages(endpoint.formSchema)) {
        const text = endpoint.scopedTranslation
          .scopedT(defaultLocale)
          .t(message);
        if (text === message && !message.includes(" ")) {
          codes.push(`${file}: ${message}`);
        }
      }
    }
  }
  expect(read).toBeGreaterThan(1000);
  expect(codes).toEqual([]);
}, 60_000);
