import type { useWidgetNavigation } from "next-vibe/unified-ui/_shared/use-widget-context";

import type { TaxReportDocument } from "../../report/definition";

export async function openTaxDocument(
  navigation: ReturnType<typeof useWidgetNavigation>,
  kind: TaxReportDocument["kind"],
  id: string,
): Promise<void> {
  switch (kind) {
    case "invoice": {
      const { default: routes } =
        await import("@/payment/invoice/[invoiceId]/get/definition");
      navigation.push(routes.GET, {
        renderInModal: true,
        urlPathParams: { invoiceId: id },
      });
      break;
    }
    case "bill": {
      const { default: routes } =
        await import("@/payment/bill/[billId]/get/definition");
      navigation.push(routes.GET, {
        renderInModal: true,
        urlPathParams: { billId: id },
      });
      break;
    }
    case "supplierCreditNote": {
      const { default: routes } =
        await import("@/payment/vendor-credit/[creditNoteId]/get/definition");
      navigation.push(routes.GET, {
        renderInModal: true,
        urlPathParams: { creditNoteId: id },
      });
      break;
    }
    case "expenseReport": {
      const { default: routes } =
        await import("@/expenses/report/[reportId]/get/definition");
      navigation.push(routes.GET, {
        renderInModal: true,
        urlPathParams: { reportId: id },
      });
      break;
    }
    case "tillSale": {
      const { default: routes } =
        await import("@/pos/order/[orderId]/get/definition");
      navigation.push(routes.GET, {
        renderInModal: true,
        urlPathParams: { orderId: id },
      });
      break;
    }
  }
}
