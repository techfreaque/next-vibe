import type { EndpointLogger } from "next-vibe/logger/types";

/** A request or allowance can change the balances shown on the employee record. */
async function refreshTimeOffViews({
  logger,
}: {
  logger: EndpointLogger;
}): Promise<void> {
  const [{ apiClient }, ...views] = await Promise.all([
    import("next-vibe/unified-ui/hooks/store"),
    import("../../employee/[employeeId]/get/definition"),
    import("../allocation/list/definition"),
    import("../balance/definition"),
    import("../request/list/definition"),
  ]);
  await Promise.all(
    views.map((view) =>
      apiClient.refetchEndpointVariants(view.default.GET, logger),
    ),
  );
}

export const timeOffMutationOptions = { onSuccess: refreshTimeOffViews };
