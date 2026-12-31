import type { EndpointLogger } from "next-vibe/logger/types";

/** A decision on a run moves the run, the run list and the plan of its bills. */
export async function refreshPaymentRun(logger: EndpointLogger): Promise<void> {
  const [{ apiClient }, run, runs, plan] = await Promise.all([
    import("next-vibe/unified-ui/hooks/store"),
    import("../get/definition"),
    import("../../list/definition"),
    import("../../../payment-plan/definition"),
  ]);
  await Promise.all([
    apiClient.refetchEndpointVariants(run.default.GET, logger),
    apiClient.refetchEndpointVariants(runs.default.GET, logger),
    apiClient.refetchEndpointVariants(plan.default.GET, logger),
  ]);
}
