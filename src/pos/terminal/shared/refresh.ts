import type { EndpointLogger } from "next-vibe/logger/types";

/** Tills, shifts and the overview, after a till or a shift changed. */
export async function refreshPosTills(logger: EndpointLogger): Promise<void> {
  const [{ apiClient }, list, shifts, dashboard] = await Promise.all([
    import("next-vibe/unified-ui/hooks/store"),
    import("../list/definition"),
    import("../../session/list/definition"),
    import("../../dashboard/definition"),
  ]);
  await Promise.all([
    apiClient.refetchEndpointVariants(list.default.GET, logger),
    apiClient.refetchEndpointVariants(shifts.default.GET, logger),
    apiClient.refetchEndpointVariants(dashboard.default.GET, logger),
  ]);
}
