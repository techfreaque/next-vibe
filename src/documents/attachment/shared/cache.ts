import type { EndpointLogger } from "next-vibe/logger/types";

import { AttachmentRecordType } from "../../enum";

/** Refetch every Documents list variant (app list and record panels). */
export async function refreshAttachments(
  logger: EndpointLogger,
  owner?: { recordType: string; recordId: string },
): Promise<void> {
  const [{ apiClient }, list] = await Promise.all([
    import("next-vibe/unified-ui/hooks/store"),
    import("../list/definition"),
  ]);
  await Promise.all([
    apiClient.refetchEndpointVariants(list.default.GET, logger),
    owner?.recordType === AttachmentRecordType.EXPENSE_REPORT
      ? import("@/expenses/report/[reportId]/get/definition").then(
          ({ default: report }) =>
            apiClient.refetchEndpoint(report.GET, logger, {
              urlPathParams: { reportId: owner.recordId },
            }),
        )
      : undefined,
  ]);
}
