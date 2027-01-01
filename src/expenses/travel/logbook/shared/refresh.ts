import type { EndpointLogger } from "next-vibe/logger/types";

/** Refetch the logbook, the drive's page and the trips it belongs to. */
export async function refreshLogbook(
  logger: EndpointLogger,
  touched: {
    tripId?: string;
    travelOrderIds?: readonly (string | null | undefined)[];
  },
): Promise<void> {
  const [{ apiClient }, list, detail, { refreshTravelOrders }] =
    await Promise.all([
      import("next-vibe/unified-ui/hooks/store"),
      import("../list/definition"),
      import("../[tripId]/get/definition"),
      import("../../orders/shared/refresh"),
    ]);
  const { tripId, travelOrderIds = [] } = touched;
  await Promise.all([
    apiClient.refetchEndpointVariants(list.default.GET, logger),
    tripId
      ? apiClient.refetchEndpoint(detail.default.GET, logger, {
          urlPathParams: { tripId },
        })
      : undefined,
    ...[...new Set(travelOrderIds)].map((orderId) =>
      orderId ? refreshTravelOrders(logger, orderId) : undefined,
    ),
  ]);
}
