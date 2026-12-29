import type { EndpointLogger } from "next-vibe/logger/types";

export async function refreshInternalVouchers(
  logger: EndpointLogger,
): Promise<void> {
  const [{ apiClient }, { default: list }, { default: record }] =
    await Promise.all([
      import("next-vibe/unified-ui/hooks/store"),
      import("../definition"),
      import("../[id]/definition"),
    ]);
  await Promise.all([
    apiClient.refetchEndpointVariants(list.GET, logger),
    apiClient.refetchEndpointVariants(record.GET, logger),
  ]);
}
