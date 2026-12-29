import type { EndpointLogger } from "next-vibe/logger/types";

/** A new or changed entry shows in the journal, on its own page and in the overview. */
export async function refreshJournal(logger: EndpointLogger): Promise<void> {
  const [{ apiClient }, list, detail, dashboard] = await Promise.all([
    import("next-vibe/unified-ui/hooks/store"),
    import("../list/definition"),
    import("../[entryId]/get/definition"),
    import("../../dashboard/definition"),
  ]);
  await Promise.all([
    apiClient.refetchEndpointVariants(list.default.GET, logger),
    apiClient.refetchEndpointVariants(detail.default.GET, logger),
    apiClient.refetchEndpointVariants(dashboard.default.GET, logger),
  ]);
}
