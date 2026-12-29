import type { EndpointLogger } from "next-vibe/logger/types";

/** Invoices, bills and quotes show on all of them, in every chosen period. */
async function refreshDashboards(logger: EndpointLogger): Promise<void> {
  const [{ apiClient }, payment, sales, accounting, purchasing] =
    await Promise.all([
      import("next-vibe/unified-ui/hooks/store"),
      import("@/payment/dashboard/definition"),
      import("@/sales/dashboard/definition"),
      import("@/chart-of-accounts/dashboard/definition"),
      import("@/purchasing/dashboard/definition"),
    ]);
  await Promise.all([
    apiClient.refetchEndpointVariants(accounting.default.GET, logger),
    apiClient.refetchEndpointVariants(payment.default.GET, logger),
    apiClient.refetchEndpointVariants(sales.default.GET, logger),
    apiClient.refetchEndpointVariants(purchasing.default.GET, logger),
  ]);
}

export async function refreshInvoiceDocuments(
  logger: EndpointLogger,
  invoiceId?: string,
): Promise<void> {
  const [{ apiClient }, list, detail] = await Promise.all([
    import("next-vibe/unified-ui/hooks/store"),
    import("@/payment/invoice/list/definition"),
    import("@/payment/invoice/[invoiceId]/get/definition"),
  ]);
  await Promise.all([
    import("@/sales/trail/refresh").then(({ refreshSaleTrail }) =>
      refreshSaleTrail(logger),
    ),
    refreshDashboards(logger),
    apiClient.refetchEndpoint(list.default.GET, logger, {
      requestData: { selection: undefined },
    }),
    apiClient.refetchEndpoint(list.default.GET, logger, {
      requestData: { selection: "credit" },
    }),
    invoiceId
      ? apiClient.refetchEndpoint(detail.default.GET, logger, {
          urlPathParams: { invoiceId },
        })
      : undefined,
  ]);
}

export async function refreshBillDocuments(
  logger: EndpointLogger,
  billId?: string,
): Promise<void> {
  const [{ apiClient }, list, detail] = await Promise.all([
    import("next-vibe/unified-ui/hooks/store"),
    import("@/payment/bill/list/definition"),
    import("@/payment/bill/[billId]/get/definition"),
  ]);
  await Promise.all([
    refreshDashboards(logger),
    apiClient.refetchEndpointVariants(list.default.GET, logger),
    billId
      ? apiClient.refetchEndpoint(detail.default.GET, logger, {
          urlPathParams: { billId },
        })
      : undefined,
  ]);
}

export async function refreshEstimateDocuments(
  logger: EndpointLogger,
  estimateId?: string,
): Promise<void> {
  const [{ apiClient }, list, detail] = await Promise.all([
    import("next-vibe/unified-ui/hooks/store"),
    import("@/payment/estimate/list/definition"),
    import("@/payment/estimate/[estimateId]/get/definition"),
  ]);
  await Promise.all([
    import("@/sales/trail/refresh").then(({ refreshSaleTrail }) =>
      refreshSaleTrail(logger),
    ),
    refreshDashboards(logger),
    apiClient.refetchEndpoint(list.default.GET, logger),
    estimateId
      ? apiClient.refetchEndpoint(detail.default.GET, logger, {
          urlPathParams: { estimateId },
        })
      : undefined,
  ]);
}

/** Everything a bank match, its release or its undo changes on other pages. */
export async function refreshBankLines(logger: EndpointLogger): Promise<void> {
  const [{ apiClient }, list, candidates] = await Promise.all([
    import("next-vibe/unified-ui/hooks/store"),
    import("@/finance/bank/list/definition"),
    import("@/finance/bank/candidates/definition"),
  ]);
  await Promise.all([
    apiClient.refetchEndpointVariants(list.default.GET, logger),
    apiClient.refetchEndpointVariants(candidates.default.GET, logger),
    refreshInvoiceDocuments(logger),
    refreshBillDocuments(logger),
  ]);
}
