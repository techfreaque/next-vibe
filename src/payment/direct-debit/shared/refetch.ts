import type { EndpointLogger } from "next-vibe/logger/types";

/** Every direct debit screen shows its data anew after a change. */
export async function refetchDirectDebit(
  logger: EndpointLogger,
): Promise<void> {
  const [{ apiClient }, ...screens] = await Promise.all([
    import("next-vibe/unified-ui/hooks/store"),
    import("../definition"),
    import("../collection/[collectionId]/definition"),
    import("../mandate/list/definition"),
    import("../mandate/[mandateId]/definition"),
  ]);
  const [collections, collection, mandates, mandate] = screens;
  await Promise.all([
    apiClient.refetchEndpointVariants(collections.default.GET, logger),
    apiClient.refetchEndpointVariants(collection.default.GET, logger),
    apiClient.refetchEndpointVariants(mandates.default.GET, logger),
    apiClient.refetchEndpointVariants(mandate.default.GET, logger),
  ]);
}
