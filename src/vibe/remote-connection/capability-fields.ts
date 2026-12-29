import { z } from "zod";

import type { CreateApiEndpointAny } from "../core/definition/endpoint-base";

/**
 * Serialize endpoint fields to JSON. JSON.stringify drops function refs
 * (render, execute, etc.).
 *
 * Zod default/prefault defs expose `defaultValue` as an enumerable getter
 * that invokes the default function on every read, and zod gives no way to
 * tell a static default from a `.default(fn)` one. Serializing it would run
 * functions such as `Intl.DateTimeFormat().resolvedOptions().timeZone` at
 * generation time and bake the generating machine's state into committed
 * output and the version hash. So the getter is never read: those defs are
 * emitted without `defaultValue`. Nothing on the receiving side reads it
 * (see extractParametersFromCapabilityFields); the owning instance applies
 * its own defaults when it executes the tool.
 *
 * Zod shows the children of a schema twice, on the schema and on its `def`.
 * Written out, every level of nesting would double the size, so only the
 * copy under `def` stays. The receiving side falls back to it.
 */
export function serializeCapabilityFields(
  fields: CreateApiEndpointAny["fields"],
): string {
  return JSON.stringify(fields ?? {}, (key, value) => {
    // Zod v4 lazy schemas cache `_cachedInner` on `.def` after the first
    // parse, creating a cyclic reference for recursive schemas like
    // WidgetDataSchema. Drop the cache slot so serialization stays acyclic
    // and matches unparsed schemas byte-for-byte.
    if (key === "_cachedInner") {
      return undefined;
    }
    // The root is the fields tree itself, never a zod def.
    if (key === "" || value === null || typeof value !== "object") {
      return value;
    }
    if (value instanceof z.ZodType) {
      const { def } = value;
      return Object.fromEntries(
        Object.entries(value).filter(
          ([prop, child]) =>
            prop === "def" ||
            child === null ||
            typeof child !== "object" ||
            Object.getOwnPropertyDescriptor(def, prop)?.value !== child,
        ),
      );
    }
    if (
      !Object.hasOwn(value, "defaultValue") ||
      !Object.hasOwn(value, "innerType")
    ) {
      return value;
    }
    const typeProp = z
      .string()
      .safeParse(Object.getOwnPropertyDescriptor(value, "type")?.value).data;
    if (typeProp !== "default" && typeProp !== "prefault") {
      return value;
    }
    // Copy own keys without touching the defaultValue getter.
    return Object.fromEntries(
      Object.keys(value)
        .filter((prop) => prop !== "defaultValue")
        .map((prop) => [
          prop,
          Object.getOwnPropertyDescriptor(value, prop)?.value,
        ]),
    );
  });
}
