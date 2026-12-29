import type { WidgetData } from "next-vibe/core/utils/json";

export function isPlainRecord(
  v: WidgetData | undefined,
): v is { [key: string]: WidgetData } {
  return (
    typeof v === "object" &&
    v !== null &&
    !Array.isArray(v) &&
    !(v instanceof Date)
  );
}
