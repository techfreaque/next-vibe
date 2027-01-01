import { z } from "zod";

import { readLenientRequest } from "../core/route/lenient-request";
import { unwrapToolInputField } from "../core/route/tool-request-normalization";
import type { WidgetData } from "../core/utils/json";
import {
  readResourceRecord,
  type ResourceRecord,
} from "../unified-ui/templates/collection/projection";

/** Says how a call runs, not what the tool gets: taken out before the tool. */
const DISPATCH_ARGUMENT = "callbackMode";

export function isSameValue(left: WidgetData, right: WidgetData): boolean {
  return JSON.stringify(left) === JSON.stringify(right);
}

/** Names of the values that differ between two requests. */
export function changedNames(
  before: ResourceRecord,
  after: ResourceRecord,
): string[] {
  return [...new Set([...Object.keys(before), ...Object.keys(after)])].filter(
    (name) => !isSameValue(before[name], after[name]),
  );
}

/** A form draws these like a field nobody touched. */
export function isEmptyValue(value: WidgetData): boolean {
  if (Array.isArray(value)) {
    return value.length === 0;
  }
  const record = readResourceRecord(value);
  return record
    ? Object.keys(record).length === 0
    : value === undefined || value === null || value === "" || value === false;
}

/** Zod cannot say what a field holds: a tool's fields all take JSON values. */
function readField(
  schema: z.core.$ZodType,
  value: WidgetData,
): WidgetData | undefined {
  const typed: z.core.$ZodType<WidgetData> = z
    .custom<z.core.$ZodType<WidgetData>>(() => true)
    .parse(schema);
  const read = z.safeParse(typed, value);
  return read.success ? read.data : undefined;
}

/**
 * The value a field hands to its tool. A date written as "Jan 5, 2027" or a
 * blank that counts as 0 passes the schema, but a form field cannot draw it.
 * A result that would change when it is read again keeps the sent value: the
 * confirmed call goes through the schema once more.
 */
function valueThatRuns(
  value: WidgetData,
  schema: z.core.$ZodType | undefined,
): WidgetData {
  if (!schema || value === undefined) {
    return value;
  }
  const field = unwrapToolInputField(schema);
  if (Array.isArray(value)) {
    return field instanceof z.ZodArray
      ? value.map((item) => valueThatRuns(item, field.element))
      : value;
  }
  const record = readResourceRecord(value);
  if (record) {
    return field instanceof z.ZodObject
      ? Object.fromEntries(
          Object.entries(record).map(([name, item]) => [
            name,
            valueThatRuns(
              item,
              Object.hasOwn(field.shape, name) ? field.shape[name] : undefined,
            ),
          ]),
        )
      : value;
  }
  const read = readField(schema, value);
  return read !== undefined && isSameValue(readField(schema, read), read)
    ? read
    : value;
}

/** The arguments of a stored call as its tool reads them. */
export interface CallInput {
  values: ResourceRecord;
  /** Names of the sent values the tool refuses or has no field for. */
  unread: string[];
}

/**
 * Reads the stored arguments of a call like the server does when it runs them.
 * The model's own words stay in the message; whoever shows a call shows this.
 */
export function readCallInput(
  schema: z.ZodType,
  args: ResourceRecord,
): CallInput {
  if (!(schema instanceof z.ZodObject)) {
    return { values: args, unread: [] };
  }
  const { shape } = schema;
  const known = Object.fromEntries(
    Object.entries(args).filter(([name]) => Object.hasOwn(shape, name)),
  );
  const unknown = Object.fromEntries(
    Object.entries(args).filter(([name]) => !Object.hasOwn(shape, name)),
  );
  const read = readResourceRecord(readLenientRequest(known, schema).data) ?? {};
  const values = readResourceRecord(valueThatRuns(read, schema)) ?? read;
  const parsed = schema.safeParse(read);
  const refused = new Set(
    parsed.success
      ? []
      : parsed.error.issues.map((issue) => String(issue.path[0])),
  );
  return {
    values: { ...values, ...unknown },
    unread: [
      ...Object.keys(read).filter(
        (name) => refused.has(name) && read[name] !== undefined,
      ),
      ...(schema.def.catchall
        ? []
        : Object.keys(unknown).filter((name) => name !== DISPATCH_ARGUMENT)),
    ],
  };
}

/**
 * The values with what the tool fills in for a missing one. An empty default
 * is left out: the field looks the same without it. `fields` names the fields
 * that take part, for a tool that hides some from its caller.
 */
export function withToolDefaults(
  schema: z.core.$ZodType | undefined,
  value: WidgetData,
  fields?: ReadonlySet<string>,
): WidgetData {
  if (!schema) {
    return value;
  }
  if (value === undefined) {
    const filled = readField(schema, undefined);
    // A default that is not valid input again cannot be sent to the tool.
    return isEmptyValue(filled) ||
      !isSameValue(readField(schema, filled), filled)
      ? undefined
      : filled;
  }
  const field = unwrapToolInputField(schema);
  if (Array.isArray(value)) {
    return field instanceof z.ZodArray
      ? value.map((item) => withToolDefaults(field.element, item))
      : value;
  }
  const record = readResourceRecord(value);
  if (!record || !(field instanceof z.ZodObject)) {
    return value;
  }
  const result: ResourceRecord = { ...record };
  for (const [name, child] of Object.entries(field.shape)) {
    if (fields && !fields.has(name)) {
      continue;
    }
    const filled = withToolDefaults(child, record[name]);
    if (filled !== undefined) {
      result[name] = filled;
    }
  }
  return result;
}
