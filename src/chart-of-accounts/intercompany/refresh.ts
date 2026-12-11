/**
 * Refetch intercompany views after a change. Client-safe.
 */

import type { EndpointLogger } from "next-vibe/logger/types";

export async function refreshIntercompany(
  logger: EndpointLogger,
): Promise<void> {
  const [{ apiClient }, linksDef, listDef, eliminationDef] = await Promise.all([
    import("next-vibe/unified-ui/hooks/store"),
    import("./links/definition"),
    import("./list/definition"),
    import("./elimination/definition"),
  ]);
  await Promise.all([
    apiClient.refetchEndpointVariants(linksDef.default.GET, logger),
    apiClient.refetchEndpointVariants(listDef.default.GET, logger),
    apiClient.refetchEndpointVariants(eliminationDef.default.GET, logger),
  ]);
}
