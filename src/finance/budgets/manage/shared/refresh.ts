import type { EndpointLogger } from "next-vibe/logger/types";

export async function refreshBudgets(logger: EndpointLogger): Promise<void> {
  const [{ apiClient }, { default: list }, { default: variance }] =
    await Promise.all([
      import("next-vibe/unified-ui/hooks/store"),
      import("../definition"),
      import("../../variance/definition"),
    ]);
  await Promise.all([
    apiClient.refetchEndpointVariants(list.GET, logger),
    apiClient.refetchEndpointVariants(variance.GET, logger),
  ]);
}
