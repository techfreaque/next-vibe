import type { EndpointLogger } from "next-vibe/logger/types";

/** Every open record page shows the sale's course: refetch it after a change. */
export async function refreshSaleTrail(logger: EndpointLogger): Promise<void> {
  const [{ apiClient }, trail] = await Promise.all([
    import("next-vibe/unified-ui/hooks/store"),
    import("./definition"),
  ]);
  await apiClient.refetchEndpointVariants(trail.default.GET, logger);
}
