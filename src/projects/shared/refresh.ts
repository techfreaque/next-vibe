import type { EndpointLogger } from "next-vibe/logger/types";

/** Refresh open project, task and time views after a successful write. */
async function refreshProjectViews({
  logger,
}: {
  logger: EndpointLogger;
}): Promise<void> {
  const [{ apiClient }, ...views] = await Promise.all([
    import("next-vibe/unified-ui/hooks/store"),
    import("../project/[projectId]/get/definition"),
    import("../project/list/definition"),
    import("../task/[taskId]/get/definition"),
    import("../task/list/definition"),
    import("../timesheet/list/definition"),
  ]);
  await Promise.all(
    views.map((view) =>
      apiClient.refetchEndpointVariants(view.default.GET, logger),
    ),
  );
}

export const projectViewMutationOptions = { onSuccess: refreshProjectViews };
