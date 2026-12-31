"use client";

import { useWidgetNavigation } from "next-vibe/unified-ui/_shared/use-widget-context";

import type { PaymentBatchGetResponseOutput } from "../get/definition";

/** Opens a new run with the bills of an old one and what is open on them today. */
export function useCreateRunAgain(): (
  run: Pick<PaymentBatchGetResponseOutput, "companyId" | "items">,
) => void {
  const { push } = useWidgetNavigation();
  return ({ companyId, items }) => {
    void import("../../create/definition").then(({ default: create }) =>
      push(create.POST, {
        data: {
          companyId,
          selectedBillIds: items
            .filter((item) => Number(item.currentOpenAmount ?? 0) > 0)
            .map((item) => item.billId),
        },
      }),
    );
  };
}
