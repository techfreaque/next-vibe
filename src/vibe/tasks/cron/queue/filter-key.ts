import { CronTaskHiddenFilter } from "../../enum";

export function queueFilterKey(filters: {
  search?: string;
  offset?: string | number;
  limit?: string | number;
  hidden?: string;
  priority?: readonly string[];
  category?: readonly string[];
}): string {
  return JSON.stringify([
    filters.search?.trim() ?? "",
    Math.max(0, Number.parseInt(String(filters.offset ?? ""), 10) || 0),
    Math.max(1, Number.parseInt(String(filters.limit ?? ""), 10) || 200),
    filters.hidden ?? CronTaskHiddenFilter.ALL,
    filters.priority?.toSorted() ?? [],
    filters.category?.toSorted() ?? [],
  ]);
}
