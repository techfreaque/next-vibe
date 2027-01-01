import type { z } from "zod";

import type { WidgetData } from "../utils/json";
import { repairBlankOptionalFields } from "./blank-optional-repair";
import { repairEnumShorthands } from "./enum-shorthand-repair";
import { normalizeToolRequestData } from "./tool-request-normalization";

/**
 * How the input of a model or a CLI call is read before it is validated: text
 * that stands for a list, number or yes/no, the short form of an enum value
 * ("BRAVE" for "enums.provider.BRAVE"), and blanks in fields nobody needed.
 *
 * The server runs what this returns and an approval card shows it, so both
 * have to read through this one function.
 */
export function readLenientRequest(
  data: WidgetData,
  schema: z.ZodType,
): {
  data: WidgetData;
  /** Fields whose short enum form was replaced. */
  repaired: string[];
  /** Blank fields that were left out. */
  removed: string[];
} {
  const enums = repairEnumShorthands(
    normalizeToolRequestData(data, schema),
    schema,
  );
  const blanks = repairBlankOptionalFields(enums.data, schema);
  return {
    data: blanks.data,
    repaired: enums.repaired,
    removed: blanks.removed,
  };
}
