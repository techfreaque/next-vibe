import type { EndpointLogger } from "next-vibe/logger/types";

/** Refetch the report list variants and, when given, the report record. */
export async function refreshExpenseReports(
  logger: EndpointLogger,
  reportId?: string,
): Promise<void> {
  const [{ apiClient }, list, detail] = await Promise.all([
    import("next-vibe/unified-ui/hooks/store"),
    import("../report/list/definition"),
    import("../report/[reportId]/get/definition"),
  ]);
  await Promise.all([
    apiClient.refetchEndpointVariants(list.default.GET, logger),
    reportId
      ? apiClient.refetchEndpoint(detail.default.GET, logger, {
          urlPathParams: { reportId },
        })
      : undefined,
  ]);
}
