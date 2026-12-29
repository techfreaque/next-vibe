import type { EndpointLogger } from "next-vibe/logger/types";

export async function refreshCustomFields(
  logger: EndpointLogger,
): Promise<void> {
  const [{ apiClient }, list, values] = await Promise.all([
    import("next-vibe/unified-ui/hooks/store"),
    import("./list/definition"),
    import("./values/definition"),
  ]);
  await Promise.all([
    apiClient.refetchEndpointVariants(list.default.GET, logger),
    apiClient.refetchEndpointVariants(values.default.GET, logger),
  ]);
}
