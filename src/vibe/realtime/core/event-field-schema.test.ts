/**
 * Every event field declaration must project onto its endpoint schema.
 *
 * buildEventFieldSchema runs for every relayed remote event and for every
 * client merge/upsert event. It threw for thread-created / thread-updated
 * (zod's .pick() refuses refined objects) and for the threads list's
 * stream-finished (a stale "preview" field), so those events never applied.
 * createEndpoint types field lists loosely (see EndpointEventsMapBase), so
 * this test is the check that a declaration matches its schema.
 */

import { describe, expect, it } from "bun:test";
import { z } from "zod";

import { buildEventFieldSchema } from "./event-field-schema";
import { readEndpointEvents } from "./structured-events";

const SRC = `${import.meta.dir}/../../..`;

describe("buildEventFieldSchema", () => {
  it("projects fields of a refined object schema", () => {
    const refined = z
      .object({ id: z.string(), title: z.string(), folderId: z.string() })
      .refine((value) => value.title !== value.folderId);
    const schema = buildEventFieldSchema(refined, ["id", "title"]);
    expect(schema.parse({ id: "t1" })).toEqual({ id: "t1" });
    expect(schema.safeParse({ id: 1 }).success).toBe(false);
  });

  it("fails loudly for a field the schema lacks", () => {
    const schema = z.object({ items: z.array(z.object({ id: z.string() })) });
    expect(() => buildEventFieldSchema(schema, { items: ["preview"] })).toThrow(
      'Event field "preview" is not in the endpoint schema',
    );
  });

  it("builds for every event declaration of every endpoint", async () => {
    const glob = new Bun.Glob("**/definition.ts");
    const failures: string[] = [];
    let checked = 0;
    for await (const file of glob.scan({ cwd: SRC })) {
      if (file.startsWith("generated/")) {
        continue;
      }
      const text = await Bun.file(`${SRC}/${file}`).text();
      if (!/responseFields|requestFields|urlPathParamsFields/.test(text)) {
        continue;
      }
      const mod: { default?: Record<string, Parameters<typeof readEndpointEvents>[0]> } =
        await import(`${SRC}/${file}`);
      for (const [method, endpoint] of Object.entries(mod.default ?? {})) {
        for (const [eventName, declaration] of Object.entries(
          readEndpointEvents(endpoint) ?? {},
        )) {
          const projections = [
            ["response", endpoint.responseSchema, declaration.responseFields],
            ["request", endpoint.requestSchema, declaration.requestFields],
            [
              "url",
              endpoint.requestUrlPathParamsSchema,
              declaration.urlPathParamsFields,
            ],
          ] as const;
          for (const [part, schema, fields] of projections) {
            checked++;
            try {
              buildEventFieldSchema(schema, fields);
            } catch (error) {
              failures.push(
                `${file} ${method} ${eventName} ${part}: ${String(error)}`,
              );
            }
          }
        }
      }
    }
    expect(checked).toBeGreaterThan(50);
    expect(failures).toEqual([]);
  }, 120_000);
});
