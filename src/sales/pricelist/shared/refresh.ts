import type { EndpointLogger } from "next-vibe/logger/types";

/** Refetch the pricelist list variants and, when given, the pricelist record. */
export async function refreshPricelists(
  logger: EndpointLogger,
  pricelistId?: string,
): Promise<void> {
  const [{ apiClient }, list, detail] = await Promise.all([
    import("next-vibe/unified-ui/hooks/store"),
    import("../list/definition"),
    import("../[pricelistId]/get/definition"),
  ]);
  await Promise.all([
    apiClient.refetchEndpointVariants(list.default.GET, logger),
    pricelistId
      ? apiClient.refetchEndpoint(detail.default.GET, logger, {
          urlPathParams: { pricelistId },
        })
      : undefined,
  ]);
}
