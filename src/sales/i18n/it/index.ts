import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    orderStatus: {
      draft: "Bozza",
      confirmed: "Confermato",
      partiallyDelivered: "Consegnato in parte",
      delivered: "Consegnato",
      cancelled: "Annullato",
    },
    invoiceStatus: {
      nothing: "Niente da fatturare",
      toInvoice: "Da fatturare",
      partiallyInvoiced: "Fatturato in parte",
      invoiced: "Fatturato per intero",
    },
    invoiceKind: {
      regular: "Fattura",
      downPayment: "Acconto",
    },
  },
};
