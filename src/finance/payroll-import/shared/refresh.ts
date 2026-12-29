import type { EndpointLogger } from "next-vibe/logger/types";

/** Refresh batches after an import, account mapping change, posting or reversal. */
export async function refreshPayroll(logger: EndpointLogger): Promise<void> {
  const [{ apiClient }, list, record] = await Promise.all([
    import("next-vibe/unified-ui/hooks/store"),
    import("../list/definition"),
    import("../[batchId]/definition"),
  ]);
  await Promise.all([
    apiClient.refetchEndpointVariants(list.default.GET, logger),
    apiClient.refetchEndpointVariants(record.default.GET, logger),
  ]);
}
