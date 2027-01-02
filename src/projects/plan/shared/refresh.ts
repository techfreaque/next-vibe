import type { EndpointLogger } from "next-vibe/logger/types";

/** Show a changed plan in every open week view. */
export async function refreshWeekPlan(logger: EndpointLogger): Promise<void> {
  const [{ apiClient }, week] = await Promise.all([
    import("next-vibe/unified-ui/hooks/store"),
    import("../week/definition"),
  ]);
  await apiClient.refetchEndpointVariants(week.default.GET, logger);
}
