"use client";

import {
  useWidgetLocale,
  useWidgetNavigation,
} from "next-vibe/unified-ui/_shared/use-widget-context";

import { scopedTranslation } from "@/payment/invoice/list/i18n";

export function useCompanyInvoiceAction(companyId: string | undefined): {
  label: string;
  open: () => void;
} {
  const locale = useWidgetLocale();
  const navigation = useWidgetNavigation();
  const { t } = scopedTranslation.scopedT(locale);
  return {
    label: t("widget.newInvoice"),
    open: () => {
      if (companyId) {
        void import("@/payment/invoice/create/definition").then(
          ({ default: invoice }) =>
            navigation.push(invoice.POST, { data: { companyId } }),
        );
      }
    },
  };
}
