import type { EndpointLogger } from "next-vibe/logger/types";

/** Reload every open view of the orders after a change. */
export async function refreshCloudOrders(
  logger: EndpointLogger,
): Promise<void> {
  const [{ apiClient }, ...views] = await Promise.all([
    import("next-vibe/unified-ui/hooks/store"),
    import("../mine/definition"),
    import("../orders/definition"),
    import("../orders/[orderId]/definition"),
  ]);
  await Promise.all(
    views.map((view) =>
      apiClient.refetchEndpointVariants(view.default.GET, logger),
    ),
  );
}
