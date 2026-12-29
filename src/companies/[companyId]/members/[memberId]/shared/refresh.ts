import type { EndpointLogger } from "next-vibe/logger/types";

export async function refreshCompanyMembers(
  logger: EndpointLogger,
): Promise<void> {
  const [{ apiClient }, list, record] = await Promise.all([
    import("next-vibe/unified-ui/hooks/store"),
    import("../../list/definition"),
    import("../definition"),
  ]);
  await Promise.all([
    apiClient.refetchEndpointVariants(list.default.GET, logger),
    apiClient.refetchEndpointVariants(record.default.GET, logger),
  ]);
}
