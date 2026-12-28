import type { EndpointLogger } from "next-vibe/logger/types";

/**
 * After a project, task or time entry changed: load every open record and
 * list again that shows it, so no old value stays in view.
 */
export async function refreshProjectViews(
  logger: EndpointLogger,
): Promise<void> {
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
