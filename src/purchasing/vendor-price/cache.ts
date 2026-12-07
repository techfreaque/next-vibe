import type { EndpointLogger } from "next-vibe/logger/types";

/** Refetch every vendor price list and the replenishment report after a change. */
export async function refreshVendorPrices(
  logger: EndpointLogger,
): Promise<void> {
  const [{ apiClient }, list, replenishment] = await Promise.all([
    import("next-vibe/unified-ui/hooks/store"),
    import("./list/definition"),
    import("@/inventory/replenishment/definition"),
  ]);
  await Promise.all([
    apiClient.refetchEndpointVariants(list.default.GET, logger),
    apiClient.refetchEndpointVariants(replenishment.default.GET, logger),
  ]);
}
