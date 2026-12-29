import type { EndpointLogger } from "next-vibe/logger/types";

/** Reloads every open list and record after a recurring invoice has changed. */
export async function refreshRecurringInvoices(
  logger: EndpointLogger,
): Promise<void> {
  const [{ apiClient }, list, get] = await Promise.all([
    import("next-vibe/unified-ui/hooks/store"),
    import("../list/definition"),
    import("../[scheduleId]/get/definition"),
  ]);
  await Promise.all([
    apiClient.refetchEndpointVariants(list.default.GET, logger),
    apiClient.refetchEndpointVariants(get.default.GET, logger),
  ]);
}
