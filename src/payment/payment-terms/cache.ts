import type { EndpointLogger } from "next-vibe/logger/types";

/** Refetch every payment terms list variant after a change. */
export async function refreshPaymentTerms(
  logger: EndpointLogger,
): Promise<void> {
  const [{ apiClient }, list] = await Promise.all([
    import("next-vibe/unified-ui/hooks/store"),
    import("./list/definition"),
  ]);
  await apiClient.refetchEndpointVariants(list.default.GET, logger);
}
