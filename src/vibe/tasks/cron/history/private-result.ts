import { memoryRunSchema } from "../../../agent/cortex/dream/constants";
import type { WidgetData } from "../../../core/utils/json";

/**
 * What an admin sees of a run that belongs to somebody else: numbers and how
 * it ended. The answer, file names and links to chats are that person's own.
 */
export function withoutPrivateContent(
  result: Record<string, WidgetData>,
): Record<string, WidgetData> {
  const memoryRun = memoryRunSchema.safeParse(result.memoryRun).data;
  return {
    ...Object.fromEntries(
      Object.entries(result).filter(
        ([key, value]) =>
          key === "outcome" ||
          typeof value === "number" ||
          typeof value === "boolean",
      ),
    ),
    ...(memoryRun && {
      memoryRun: {
        ...memoryRun,
        changeId: null,
        changed: [],
        ...(memoryRun.lines && { lines: [] }),
        ...(memoryRun.documents && { documents: [] }),
        changedCount: memoryRun.changed.length,
      },
    }),
  };
}
