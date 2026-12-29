import type { EndpointLogger } from "next-vibe/logger/types";

/** Refetch the documents to check and every opened document. */
export async function refreshReviewDocuments(
  logger: EndpointLogger,
): Promise<void> {
  const [{ apiClient }, list, detail] = await Promise.all([
    import("next-vibe/unified-ui/hooks/store"),
    import("../list/definition"),
    import("../[reviewId]/resolve/definition"),
  ]);
  await Promise.all([
    apiClient.refetchEndpointVariants(list.default.GET, logger),
    apiClient.refetchEndpointVariants(detail.default.GET, logger),
  ]);
}
