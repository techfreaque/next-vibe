import type { EndpointLogger } from "next-vibe/logger/types";

export async function refreshPeriodViews(
  logger: EndpointLogger,
  periodId: string,
): Promise<void> {
  const [{ apiClient }, detail, list] = await Promise.all([
    import("next-vibe/unified-ui/hooks/store"),
    import("../get/definition"),
    import("../../list/definition"),
  ]);
  await Promise.all([
    apiClient.refetchEndpoint(detail.default.GET, logger, {
      urlPathParams: { periodId },
    }),
    apiClient.refetchEndpointVariants(list.default.GET, logger),
  ]);
}
