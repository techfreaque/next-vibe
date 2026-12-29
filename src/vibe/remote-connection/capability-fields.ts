import { z } from "zod";

import type { CreateApiEndpointAny } from "../core/definition/endpoint-base";

/** What a peer reads of a schema: its wrappers, leaf type and choices. */
interface PublishedSchema {
  type: string;
  innerType?: PublishedSchema;
  in?: PublishedSchema;
  options?: (string | number)[];
}

/**
 * The owning instance validates and applies defaults, so a peer needs no zod
 * internals. Must cover what `unwrapSerializedSchema` in help-tool reads.
 */
function publishSchema(schema: z.ZodType): PublishedSchema {
  const { type } = schema.def;
  if (
    schema instanceof z.ZodOptional ||
    schema instanceof z.ZodNullable ||
    schema instanceof z.ZodDefault ||
    schema instanceof z.ZodPrefault ||
    schema instanceof z.ZodCatch
  ) {
    const { innerType } = schema.def;
    return innerType instanceof z.ZodType
      ? { type, innerType: publishSchema(innerType) }
      : { type };
  }
  if (schema instanceof z.ZodPipe) {
    const input = schema.def.in;
    return input instanceof z.ZodType
      ? { type, in: publishSchema(input) }
      : { type };
  }
  return schema instanceof z.ZodEnum
    ? { type, options: [...schema.options] }
    : { type };
}

/** Serialize endpoint fields to JSON. Functions (render, execute) drop out. */
export function serializeCapabilityFields(
  fields: CreateApiEndpointAny["fields"],
): string {
  return JSON.stringify(fields ?? {}, (...[, value]) =>
    value instanceof z.ZodType ? publishSchema(value) : value,
  );
}
