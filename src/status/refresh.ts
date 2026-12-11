/**
 * Refetch the status page after an incident change. Client-safe.
 */

import type { EndpointLogger } from "next-vibe/logger/types";

export async function refreshStatus(logger: EndpointLogger): Promise<void> {
  const [{ apiClient }, statusDef] = await Promise.all([
    import("next-vibe/unified-ui/hooks/store"),
    import("./definition"),
  ]);
  await apiClient.refetchEndpointVariants(statusDef.default.GET, logger);
}
