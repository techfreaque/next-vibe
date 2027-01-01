import { z } from "zod";

import { type WidgetData, WidgetDataSchema } from "../core/utils/json";
import {
  readResourceRecord,
  type ResourceRecord,
} from "../unified-ui/templates/collection/projection";
import {
  isEmptyValue,
  isSameValue,
  readCallInput,
  withToolDefaults,
} from "./call-input";

/** The unread values nobody has replaced in the form yet. */
export function stillUnread(
  unread: readonly string[],
  initial: ResourceRecord,
  current: ResourceRecord,
): string[] {
  return unread.filter((name) => isSameValue(current[name], initial[name]));
}

/** What a form field holds, or undefined when it holds nothing to send. */
function fieldValue(value: WidgetData): WidgetData {
  // A number field that was emptied holds NaN, which JSON turns into null.
  if (typeof value === "number" && Number.isNaN(value)) {
    return undefined;
  }
  const parsed = WidgetDataSchema.safeParse(value);
  return parsed.success ? parsed.data : undefined;
}

function keptValues(
  current: ResourceRecord,
  initial: ResourceRecord | undefined,
  sent: ResourceRecord | undefined,
): ResourceRecord {
  const kept: ResourceRecord = {};
  for (const [name, held] of Object.entries(current)) {
    const value = fieldValue(held);
    const before = initial?.[name];
    const wasSent = sent?.[name] !== undefined;
    if (
      value === undefined ||
      (!wasSent &&
        isEmptyValue(value) &&
        (isSameValue(value, before) || (value === "" && before === undefined)))
    ) {
      continue;
    }
    const record = readResourceRecord(value);
    if (!record) {
      kept[name] = value;
      continue;
    }
    const inner = keptValues(
      record,
      readResourceRecord(before),
      readResourceRecord(sent?.[name]),
    );
    if (Object.keys(inner).length > 0 || wasSent || isEmptyValue(value)) {
      kept[name] = inner;
    }
  }
  return kept;
}

/**
 * The request a card hands over: every value its form holds now. A field that
 * was emptied is missing. A value the tool cannot read and nobody replaced is
 * handed over as it came, so that the tool refuses it instead of ignoring it.
 */
export function cardRequest({
  current,
  initial,
  sent,
  unread,
}: {
  /** What the form holds now. */
  current: ResourceRecord;
  /** What it held when it was drawn. */
  initial: ResourceRecord;
  /** What the call asked for. */
  sent: ResourceRecord;
  /** Names of the sent values the tool cannot read. */
  unread: readonly string[];
}): ResourceRecord {
  return {
    ...keptValues(current, initial, sent),
    ...Object.fromEntries(
      stillUnread(unread, initial, current).map((name) => [name, sent[name]]),
    ),
  };
}

/** A request as its tool will run it. */
export interface CallThatRuns {
  values: ResourceRecord;
  /** Names of the values the tool fills in, also inside one that was sent. */
  filled: string[];
}

/** `fields`: see {@link withToolDefaults}. */
export function callThatRuns(
  schema: z.ZodType,
  request: ResourceRecord,
  fields?: ReadonlySet<string>,
): CallThatRuns {
  const read = readCallInput(schema, request).values;
  const values =
    readResourceRecord(withToolDefaults(schema, read, fields)) ?? read;
  return {
    values,
    filled: Object.keys(values).filter(
      (name) => !isSameValue(values[name], read[name]),
    ),
  };
}

/**
 * The input of a tool as another instance describes it. Undefined when the
 * description cannot be read.
 */
export function describedInput(
  parameters: ResourceRecord | undefined,
): z.ZodType | undefined {
  if (!parameters) {
    return undefined;
  }
  try {
    const described = z.fromJSONSchema(
      z.custom<Parameters<typeof z.fromJSONSchema>[0]>().parse(parameters),
    );
    // Without its catch-all, so that a value it has no field for is named.
    return described instanceof z.ZodObject
      ? z.object(described.shape)
      : undefined;
  } catch {
    // A schema from a newer instance can use words this Zod does not know.
    return undefined;
  }
}
