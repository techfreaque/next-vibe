import type { EndpointLogger } from "next-vibe/logger/types";

/** Refetch the credit note list variants and, when given, the note record. */
export async function refreshVendorCredit(
  logger: EndpointLogger,
  creditNoteId?: string,
): Promise<void> {
  const [{ apiClient }, list, detail] = await Promise.all([
    import("next-vibe/unified-ui/hooks/store"),
    import("./list/definition"),
    import("./[creditNoteId]/get/definition"),
  ]);
  await Promise.all([
    apiClient.refetchEndpointVariants(list.default.GET, logger),
    creditNoteId
      ? apiClient.refetchEndpoint(detail.default.GET, logger, {
          urlPathParams: { creditNoteId },
        })
      : undefined,
  ]);
}
