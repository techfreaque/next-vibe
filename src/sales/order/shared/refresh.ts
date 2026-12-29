import type { EndpointLogger } from "next-vibe/logger/types";

/** Refetch the order list variants and, when given, the order record. */
export async function refreshSalesOrder(
  logger: EndpointLogger,
  orderId?: string,
): Promise<void> {
  const [{ apiClient }, list, detail] = await Promise.all([
    import("next-vibe/unified-ui/hooks/store"),
    import("../list/definition"),
    import("../[orderId]/get/definition"),
  ]);
  await Promise.all([
    apiClient.refetchEndpointVariants(list.default.GET, logger),
    orderId
      ? apiClient.refetchEndpoint(detail.default.GET, logger, {
          urlPathParams: { orderId },
        })
      : undefined,
  ]);
}
