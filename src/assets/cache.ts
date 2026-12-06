import type { EndpointLogger } from "next-vibe/logger/types";

export async function refreshAssetViews(
  logger: EndpointLogger,
  companyId: string,
  assetId?: string,
): Promise<void> {
  const [{ apiClient }, detail, list] = await Promise.all([
    import("next-vibe/unified-ui/hooks/store"),
    import("./[assetId]/definition"),
    import("./list/definition"),
  ]);
  await Promise.all([
    assetId &&
      apiClient.refetchEndpoint(detail.default.GET, logger, {
        requestData: { companyId },
        urlPathParams: { assetId },
      }),
    apiClient.refetchEndpointVariants(list.default.GET, logger),
  ]);
}
