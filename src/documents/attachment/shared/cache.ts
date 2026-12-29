import type { EndpointLogger } from "next-vibe/logger/types";

/** Refetch every Documents list variant (app list and record panels). */
export async function refreshAttachments(
  logger: EndpointLogger,
): Promise<void> {
  const [{ apiClient }, list] = await Promise.all([
    import("next-vibe/unified-ui/hooks/store"),
    import("../list/definition"),
  ]);
  await apiClient.refetchEndpointVariants(list.default.GET, logger);
}
