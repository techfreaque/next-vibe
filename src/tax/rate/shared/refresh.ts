import type { EndpointLogger } from "next-vibe/logger/types";

/** After a change of a rate: every open list of rates. */
export async function refreshTaxRates(logger: EndpointLogger): Promise<void> {
  const [{ apiClient }, list] = await Promise.all([
    import("next-vibe/unified-ui/hooks/store"),
    import("../list/definition"),
  ]);
  await apiClient.refetchEndpointVariants(list.default.GET, logger);
}
