import type { EndpointLogger } from "next-vibe/logger/types";

/** Refetch the credit note and any bills changed by a posting or settlement. */
export async function refreshVendorCredit(
  logger: EndpointLogger,
  creditNoteId: string,
  { affectsBills = false }: { affectsBills?: boolean } = {},
): Promise<void> {
  const [{ apiClient }, list, detail] = await Promise.all([
    import("next-vibe/unified-ui/hooks/store"),
    import("./list/definition"),
    import("./[creditNoteId]/get/definition"),
  ]);
  await Promise.all([
    apiClient.refetchEndpointVariants(list.default.GET, logger),
    apiClient.refetchEndpoint(detail.default.GET, logger, {
      urlPathParams: { creditNoteId },
    }),
    ...(affectsBills
      ? [
          import("../bill/list/definition").then(({ default: bills }) =>
            apiClient.refetchEndpointVariants(bills.GET, logger),
          ),
          import("../bill/[billId]/get/definition").then(({ default: bill }) =>
            apiClient.refetchEndpointVariants(bill.GET, logger),
          ),
        ]
      : []),
  ]);
}
