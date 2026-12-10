import type { EndpointLogger } from "next-vibe/logger/types";

/**
 * Refetch the transfer detail, transfer list and stock pages after a transfer
 * changes state, so the record page shows the new status and next step.
 */
export async function refreshTransfers(logger: EndpointLogger): Promise<void> {
  const [{ apiClient }, get, list, stock] = await Promise.all([
    import("next-vibe/unified-ui/hooks/store"),
    import("./[transferId]/get/definition"),
    import("./list/definition"),
    import("../stock/list/definition"),
  ]);
  await Promise.all([
    apiClient.refetchEndpointVariants(get.default.GET, logger),
    apiClient.refetchEndpointVariants(list.default.GET, logger),
    apiClient.refetchEndpointVariants(stock.default.GET, logger),
  ]);
}
