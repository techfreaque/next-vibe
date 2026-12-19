/**
 * Field descriptions for tool input JSON Schemas: the translated
 * `description` of each endpoint field, set on its JSON Schema property
 * (nested objects and array items included).
 *
 * One pass for every surface that hands a tool schema to a model: AI SDK
 * tools, MCP tools and tool-help. Before 2026-12-19 only MCP and tool-help
 * added them; the AI tool schema carried bare types, so a field description
 * written as a fix (crop box edges, cortex-read page size) never reached the
 * model that made the mistake.
 *
 * Works on the JSON Schema, never on the zod schema: rebuilding zod objects to
 * attach `.describe()` drops strictness, refinements and transforms that the
 * same schema uses to validate the call.
 *
 * A description that is empty, untranslated or only repeats the label is left
 * out: it costs tokens and tells the model nothing.
 */

import type { JSONSchema7, JSONSchema7Definition } from "json-schema";
import { z } from "zod";

import type { WidgetData } from "../utils/json";
import type { CreateApiEndpointAny } from "./endpoint-base";

// Same view as enrichJsonSchemaFromFields: the parsed value is the caller's
// object, so properties set on it land in the caller's schema.
const jsonSchema7Schema = z.custom<JSONSchema7>(
  (val) => typeof val === "object" && val !== null && !Array.isArray(val),
);

/** The parts of a field tree this pass reads. */
export interface FieldDescriptionMeta {
  label?: string;
  description?: string;
  children?: Record<string, FieldDescriptionMeta>;
  child?: FieldDescriptionMeta;
}

const fieldDescriptionMetaSchema: z.ZodType<FieldDescriptionMeta> = z.lazy(() =>
  z.object({
    label: z.string().optional(),
    description: z.string().optional(),
    children: z.record(z.string(), fieldDescriptionMetaSchema).optional(),
    child: fieldDescriptionMetaSchema.optional(),
  }),
);

function comparable(text: string): string {
  return text
    .trim()
    .replace(/[.:!?]+$/, "")
    .toLowerCase();
}

function translated(
  key: string | undefined,
  translate: (key: string) => string,
): string | undefined {
  if (!key) {
    return undefined;
  }
  try {
    const text = translate(key).trim();
    return text && text !== key ? text : undefined;
  } catch {
    return undefined;
  }
}

function asSchema(
  value: JSONSchema7Definition | undefined,
): JSONSchema7 | null {
  return value !== undefined && typeof value === "object" ? value : null;
}

/** The object-shaped parts of a property: itself and its anyOf/oneOf members. */
function branches(schema: JSONSchema7): JSONSchema7[] {
  const members = [...(schema.anyOf ?? []), ...(schema.oneOf ?? [])]
    .map(asSchema)
    .filter((member): member is JSONSchema7 => member !== null);
  return [schema, ...members];
}

function describeProperties(
  schema: JSONSchema7,
  meta: FieldDescriptionMeta,
  translate: (key: string) => string,
): void {
  for (const node of branches(schema)) {
    if (node.properties && meta.children) {
      for (const [key, value] of Object.entries(node.properties)) {
        const prop = asSchema(value);
        const fieldMeta = meta.children[key];
        if (!prop || !fieldMeta) {
          continue;
        }
        const description = translated(fieldMeta.description, translate);
        const label = translated(fieldMeta.label, translate);
        if (
          !prop.description &&
          description &&
          (!label || comparable(label) !== comparable(description))
        ) {
          prop.description = description;
        }
        describeProperties(prop, fieldMeta, translate);
      }
    }
    const items = Array.isArray(node.items) ? undefined : asSchema(node.items);
    if (items && meta.child) {
      describeProperties(items, meta.child, translate);
    }
  }
}

/**
 * Set the translated field descriptions of `fields` (an endpoint's field
 * tree) on `jsonSchema` in place. Properties that already carry a
 * description keep it. Returns the same schema.
 */
export function addFieldDescriptions<
  TSchema extends JSONSchema7 | Record<string, WidgetData>,
>(
  jsonSchema: TSchema,
  fields: CreateApiEndpointAny["fields"] | FieldDescriptionMeta,
  translate: (key: string) => string,
): TSchema {
  const parsed = fieldDescriptionMetaSchema.safeParse(fields);
  const schema = jsonSchema7Schema.safeParse(jsonSchema);
  if (parsed.success && schema.success) {
    describeProperties(schema.data, parsed.data, translate);
  }
  return jsonSchema;
}
