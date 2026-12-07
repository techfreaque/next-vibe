import type { EndpointLogger } from "next-vibe/logger/types";

/** Refetch the replenishment report, reorder rules and purchase orders. */
export async function refreshReplenishment(
  logger: EndpointLogger,
): Promise<void> {
  const [{ apiClient }, report, rules, orders] = await Promise.all([
    import("next-vibe/unified-ui/hooks/store"),
    import("./definition"),
    import("../reorder-rule/list/definition"),
    import("@/purchasing/order/list/definition"),
  ]);
  await Promise.all([
    apiClient.refetchEndpointVariants(report.default.GET, logger),
    apiClient.refetchEndpointVariants(rules.default.GET, logger),
    apiClient.refetchEndpointVariants(orders.default.GET, logger),
  ]);
}
