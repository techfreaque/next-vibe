import type { EndpointLogger } from "next-vibe/logger/types";

/** Refetch the report list variants and, when given, the report record. */
export async function refreshExpenseReports(
  logger: EndpointLogger,
  reportId?: string | true,
): Promise<void> {
  const [{ apiClient }, list, detail, figures] = await Promise.all([
    import("next-vibe/unified-ui/hooks/store"),
    import("../report/list/definition"),
    import("../report/[reportId]/get/definition"),
    import("../figures/definition"),
  ]);
  await Promise.all([
    apiClient.refetchEndpointVariants(list.default.GET, logger),
    apiClient.refetchEndpointVariants(figures.default.GET, logger),
    typeof reportId === "string"
      ? apiClient.refetchEndpoint(detail.default.GET, logger, {
          urlPathParams: { reportId },
        })
      : reportId
        ? apiClient.refetchEndpointVariants(detail.default.GET, logger)
        : undefined,
  ]);
}
