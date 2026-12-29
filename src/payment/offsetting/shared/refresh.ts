import type { EndpointLogger } from "next-vibe/logger/types";

/** After a change of an offset: the list and the open records. */
export async function refreshOffsets(logger: EndpointLogger): Promise<void> {
  const [{ apiClient }, list, record] = await Promise.all([
    import("next-vibe/unified-ui/hooks/store"),
    import("../list/definition"),
    import("../[offsetId]/definition"),
  ]);
  await Promise.all([
    apiClient.refetchEndpointVariants(list.default.GET, logger),
    apiClient.refetchEndpointVariants(record.default.GET, logger),
  ]);
}
