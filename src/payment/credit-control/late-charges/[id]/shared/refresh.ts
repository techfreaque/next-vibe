import type { EndpointLogger } from "next-vibe/logger/types";

export async function refreshLateCharges(
  logger: EndpointLogger,
): Promise<void> {
  const [{ apiClient }, list, record, overdue] = await Promise.all([
    import("next-vibe/unified-ui/hooks/store"),
    import("../../definition"),
    import("../definition"),
    import("../../overdue/definition"),
  ]);
  await Promise.all([
    apiClient.refetchEndpointVariants(list.default.GET, logger),
    apiClient.refetchEndpointVariants(record.default.GET, logger),
    apiClient.refetchEndpointVariants(overdue.default.GET, logger),
  ]);
}
