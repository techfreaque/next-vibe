"use client";

import { useWidgetNavigation } from "next-vibe/unified-ui/_shared/use-widget-context";

export function useOpenPaymentPromise(): (
  companyId: string,
  invoiceId: string,
) => void {
  const navigation = useWidgetNavigation();
  return (companyId, invoiceId): void => {
    void import("./definition").then(({ default: policy }) =>
      navigation.push(policy.POST, {
        data: {
          companyId,
          invoiceId,
          action: "set_hold",
          holdReason: "arrangement",
        },
      }),
    );
  };
}
