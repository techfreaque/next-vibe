import type { EndpointLogger } from "next-vibe/logger/types";

/** Refreshes the RFQ detail, comparison and list views after a change. */
export async function refetchRfqViews(logger: EndpointLogger): Promise<void> {
  const [{ apiClient }, detailDef, compareDef, listDef] = await Promise.all([
    import("next-vibe/unified-ui/hooks/store"),
    import("./definition"),
    import("./compare/definition"),
    import("../list/definition"),
  ]);
  await Promise.all([
    apiClient.refetchEndpointVariants(detailDef.default.GET, logger),
    apiClient.refetchEndpointVariants(compareDef.default.GET, logger),
    apiClient.refetchEndpointVariants(listDef.default.GET, logger),
  ]);
}
