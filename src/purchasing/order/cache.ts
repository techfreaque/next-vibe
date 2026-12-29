import type { EndpointLogger } from "next-vibe/logger/types";

/** Refresh the purchase orders and their dashboard, where open in this browser. */
export async function refreshPurchaseOrder(
  logger: EndpointLogger,
  poId?: string,
): Promise<void> {
  const [{ apiClient }, list, detail, dashboard] = await Promise.all([
    import("next-vibe/unified-ui/hooks/store"),
    import("./list/definition"),
    import("./[poId]/get/definition"),
    import("../dashboard/definition"),
  ]);
  await Promise.all([
    apiClient.refetchEndpointVariants(list.default.GET, logger),
    apiClient.refetchEndpointVariants(dashboard.default.GET, logger),
    poId
      ? apiClient.refetchEndpoint(detail.default.GET, logger, {
          urlPathParams: { poId },
        })
      : undefined,
  ]);
}
