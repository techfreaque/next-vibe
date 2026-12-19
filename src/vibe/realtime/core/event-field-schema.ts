import { z } from "zod";

import { type WidgetData, WidgetDataSchema } from "../../core/utils/json";

type FieldSpec = readonly string[] | Record<string, readonly string[] | true>;

const recordSchema = z.record(z.string(), WidgetDataSchema);

function isFieldList(spec: FieldSpec): spec is readonly string[] {
  return Array.isArray(spec);
}

function unwrapArrayElement(schema: z.ZodType): z.ZodType {
  if (schema instanceof z.ZodArray) {
    return schema.element instanceof z.ZodType ? schema.element : schema;
  }
  if (schema instanceof z.ZodOptional || schema instanceof z.ZodNullable) {
    const inner = schema.unwrap();
    return inner instanceof z.ZodType ? unwrapArrayElement(inner) : schema;
  }
  return schema;
}

/**
 * The declared fields of an object schema, each optional. Built from the shape,
 * not with `.pick()`: zod refuses `.pick()` on an object with refinements
 * (thread POST/PATCH request schemas), and the throw broke every relay and
 * client event of those endpoints. An event carries a partial patch, so the
 * object's cross-field refinements never applied to it anyway.
 */
function pickPartial(
  schema: z.ZodObject,
  fields: readonly string[],
): z.ZodType {
  const baseShape: z.ZodRawShape = schema.shape;
  const shape: Record<string, z.ZodType> = {};
  for (const field of fields) {
    const fieldSchema = baseShape[field];
    if (!(fieldSchema instanceof z.ZodType)) {
      // The declaration types bind field names to the schema's keys; this is
      // only reachable through a cast, and it must fail where it is declared.
      // oxlint-disable-next-line restricted/no-throw -- definition-time programming error
      throw new Error(`Event field "${field}" is not in the endpoint schema`);
    }
    shape[field] = fieldSchema.optional();
  }
  return z.object(shape);
}

/** Project an endpoint schema onto the partial fields an event can carry. */
export function buildEventFieldSchema(
  baseSchema: z.ZodType,
  fieldSpec: FieldSpec | undefined,
): z.ZodType<Record<string, WidgetData>> {
  if (fieldSpec === undefined || !(baseSchema instanceof z.ZodObject)) {
    return recordSchema.default({});
  }

  if (isFieldList(fieldSpec)) {
    return pickPartial(baseSchema, fieldSpec).pipe(recordSchema);
  }

  const shape: Record<string, z.ZodType> = {};
  const baseShape: z.ZodRawShape = baseSchema.shape;
  for (const [key, fields] of Object.entries(fieldSpec)) {
    const fieldSchema = baseShape[key];
    if (!(fieldSchema instanceof z.ZodType)) {
      continue;
    }
    if (fields === true) {
      shape[key] = fieldSchema.optional();
      continue;
    }
    const element = unwrapArrayElement(fieldSchema);
    shape[key] =
      element instanceof z.ZodObject
        ? z.array(pickPartial(element, fields)).optional()
        : fieldSchema.optional();
  }
  return z.object(shape).pipe(recordSchema);
}
