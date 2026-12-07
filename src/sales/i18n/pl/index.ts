import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    orderStatus: {
      draft: "Szkic",
      confirmed: "Potwierdzone",
      partiallyDelivered: "Dostarczone częściowo",
      delivered: "Dostarczone",
      cancelled: "Anulowane",
    },
    invoiceStatus: {
      nothing: "Nic do zafakturowania",
      toInvoice: "Do zafakturowania",
      partiallyInvoiced: "Zafakturowane częściowo",
      invoiced: "Zafakturowane w całości",
    },
    invoiceKind: {
      regular: "Faktura",
      downPayment: "Zaliczka",
    },
  },
};
