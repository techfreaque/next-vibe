import type { EndpointLogger } from "next-vibe/logger/types";

export async function refreshDimensions(logger: EndpointLogger): Promise<void> {
  const [{ apiClient }, { default: list }, { default: detail }] =
    await Promise.all([
      import("next-vibe/unified-ui/hooks/store"),
      import("../definition"),
      import("../[id]/definition"),
    ]);
  await Promise.all([
    apiClient.refetchEndpointVariants(list.GET, logger),
    apiClient.refetchEndpointVariants(detail.GET, logger),
  ]);
}
