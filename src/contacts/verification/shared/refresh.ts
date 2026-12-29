import type { EndpointLogger } from "next-vibe/logger/types";

/** After a check: the list and the open results of a contact. */
export async function refreshVerifications(
  logger: EndpointLogger,
): Promise<void> {
  const [{ apiClient }, list, record] = await Promise.all([
    import("next-vibe/unified-ui/hooks/store"),
    import("../list/definition"),
    import("../[partnerId]/definition"),
  ]);
  await Promise.all([
    apiClient.refetchEndpointVariants(list.default.GET, logger),
    apiClient.refetchEndpointVariants(record.default.GET, logger),
  ]);
}
