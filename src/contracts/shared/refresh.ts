/**
 * Refetch the contract list, detail and reports after a change. Client-safe.
 */

import type { EndpointLogger } from "next-vibe/logger/types";

export async function refreshContractViews(
  logger: EndpointLogger,
): Promise<void> {
  const [{ apiClient }, detailDef, listDef, profitDef, priceDef, figuresDef] =
    await Promise.all([
      import("next-vibe/unified-ui/hooks/store"),
      import("../[contractId]/definition"),
      import("../list/definition"),
      import("../profitability/definition"),
      import("../price-check/definition"),
      import("../figures/definition"),
    ]);
  await Promise.all([
    apiClient.refetchEndpointVariants(detailDef.default.GET, logger),
    apiClient.refetchEndpointVariants(listDef.default.GET, logger),
    apiClient.refetchEndpointVariants(profitDef.default.GET, logger),
    apiClient.refetchEndpointVariants(priceDef.default.GET, logger),
    apiClient.refetchEndpointVariants(figuresDef.default.GET, logger),
  ]);
}
