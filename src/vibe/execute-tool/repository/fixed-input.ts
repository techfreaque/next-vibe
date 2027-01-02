/**
 * The arguments a run holds a tool to (ai-run `availableTools[].fixedInput`):
 * a tool list alone would let a run that reads one record read every record.
 */
import type { WidgetData } from "../../core/utils/json";

const canonical = (value: WidgetData | undefined): string =>
  JSON.stringify(value ?? null);

/**
 * The fields whose value differs from the fixed one, as "name=value" the model
 * can copy. A fixed null means the field stays empty.
 */
export function brokenFixedInput(
  fixed: Readonly<Record<string, WidgetData>>,
  input: Readonly<Record<string, WidgetData>>,
): string[] {
  return Object.entries(fixed).flatMap(([field, value]) => {
    const given = Object.hasOwn(input, field) ? input[field] : undefined;
    return canonical(given) === canonical(value)
      ? []
      : [`${field}=${value === null ? "(leave out)" : canonical(value)}`];
  });
}
