import type { EndpointLogger } from "next-vibe/logger/types";

/** Refetch the logbook, the pages of its drives and the trips they belong to. */
export async function refreshLogbook(
  logger: EndpointLogger,
  travelOrderIds: readonly string[],
): Promise<void> {
  const [{ apiClient }, list, detail, { refreshTravelOrders }] =
    await Promise.all([
      import("next-vibe/unified-ui/hooks/store"),
      import("../list/definition"),
      import("../[tripId]/get/definition"),
      import("../../orders/shared/refresh"),
    ]);
  await Promise.all([
    apiClient.refetchEndpointVariants(list.default.GET, logger),
    // A change to one drive can move the one beside it.
    apiClient.refetchEndpointVariants(detail.default.GET, logger),
    ...[...new Set(travelOrderIds)].map((orderId) =>
      refreshTravelOrders(logger, orderId),
    ),
  ]);
}
