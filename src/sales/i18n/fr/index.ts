import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    orderStatus: {
      draft: "Brouillon",
      confirmed: "Confirmée",
      partiallyDelivered: "Livrée en partie",
      delivered: "Livrée",
      cancelled: "Annulée",
    },
    invoiceStatus: {
      nothing: "Rien à facturer",
      toInvoice: "À facturer",
      partiallyInvoiced: "Facturée en partie",
      invoiced: "Entièrement facturée",
    },
    invoiceKind: {
      regular: "Facture",
      downPayment: "Acompte",
    },
  },
};
