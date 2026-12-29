import type { EndpointLogger } from "next-vibe/logger/types";

/**
 * Refetch every pipeline view after a CRM change: stages, the pipeline,
 * activities, the analysis and, when given, the opportunity record.
 */
export async function refreshCrm(
  logger: EndpointLogger,
  opportunityId?: string,
  activityId?: string,
): Promise<void> {
  const [{ apiClient }, stages, pipeline, activities, report, detail] =
    await Promise.all([
      import("next-vibe/unified-ui/hooks/store"),
      import("../stage/list/definition"),
      import("../opportunity/list/definition"),
      import("../activity/list/definition"),
      import("../report/pipeline/definition"),
      import("../opportunity/[opportunityId]/get/definition"),
    ]);
  await Promise.all([
    import("@/sales/trail/refresh").then(({ refreshSaleTrail }) =>
      refreshSaleTrail(logger),
    ),
    apiClient.refetchEndpointVariants(stages.default.GET, logger),
    apiClient.refetchEndpointVariants(pipeline.default.GET, logger),
    apiClient.refetchEndpointVariants(activities.default.GET, logger),
    apiClient.refetchEndpointVariants(report.default.GET, logger),
    activityId
      ? import("../activity/[activityId]/update/definition").then(
          ({ default: activity }) =>
            apiClient.refetchEndpoint(activity.GET, logger, {
              urlPathParams: { activityId },
            }),
        )
      : undefined,
    opportunityId
      ? apiClient.refetchEndpoint(detail.default.GET, logger, {
          urlPathParams: { opportunityId },
        })
      : undefined,
  ]);
}
