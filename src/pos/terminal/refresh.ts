import type { EndpointLogger } from "next-vibe/logger/types";

/** Refresh open or closed till status in every mounted company and till list. */
export async function refreshPosTills(logger: EndpointLogger): Promise<void> {
  const [{ apiClient }, list, dashboard] = await Promise.all([
    import("next-vibe/unified-ui/hooks/store"),
    import("./list/definition"),
    import("../dashboard/definition"),
  ]);
  await Promise.all([
    apiClient.refetchEndpointVariants(list.default.GET, logger),
    apiClient.refetchEndpointVariants(dashboard.default.GET, logger),
  ]);
}
