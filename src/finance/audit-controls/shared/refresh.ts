import type { EndpointLogger } from "next-vibe/logger/types";

/** After a scan or a review: the list and the open findings. */
export async function refreshFindings(logger: EndpointLogger): Promise<void> {
  const [{ apiClient }, list, record] = await Promise.all([
    import("next-vibe/unified-ui/hooks/store"),
    import("../list/definition"),
    import("../[findingId]/definition"),
  ]);
  await Promise.all([
    apiClient.refetchEndpointVariants(list.default.GET, logger),
    apiClient.refetchEndpointVariants(record.default.GET, logger),
  ]);
}
