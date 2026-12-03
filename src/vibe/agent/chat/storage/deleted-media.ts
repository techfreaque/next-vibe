import type { WidgetData } from "next-vibe/core/utils/json";

export function isDeletedMediaResult(result: WidgetData): boolean {
  return (
    result !== null &&
    typeof result === "object" &&
    !Array.isArray(result) &&
    !(result instanceof Date) &&
    result.mediaDeleted === true
  );
}
