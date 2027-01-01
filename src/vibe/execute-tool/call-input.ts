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

function isSame(left: WidgetData, right: WidgetData): boolean {
  return JSON.stringify(left) === JSON.stringify(right);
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
  const typed: z.core.$ZodType<WidgetData> = z
    .custom<z.core.$ZodType<WidgetData>>(() => true)
    .parse(schema);
  const read = z.safeParse(typed, value);
  if (!read.success || isSame(read.data, value)) {
    return value;
  }
  const again = z.safeParse(typed, read.data);
  return again.success && isSame(again.data, read.data) ? read.data : value;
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
