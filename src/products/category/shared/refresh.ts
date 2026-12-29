import type { EndpointLogger } from "next-vibe/logger/types";

/** After a change: the list, the category itself and the products under it. */
export async function refreshCategories(
  logger: EndpointLogger,
  categoryId?: string,
): Promise<void> {
  const [{ apiClient }, list, record, catalog] = await Promise.all([
    import("next-vibe/unified-ui/hooks/store"),
    import("../list/definition"),
    import("../[categoryId]/get/definition"),
    import("../../catalog/list/definition"),
  ]);
  await Promise.all([
    apiClient.refetchEndpointVariants(list.default.GET, logger),
    apiClient.refetchEndpointVariants(catalog.default.GET, logger),
    ...(categoryId
      ? [
          apiClient.refetchEndpoint(record.default.GET, logger, {
            urlPathParams: { categoryId },
          }),
        ]
      : []),
  ]);
}
