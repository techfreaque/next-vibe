import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    orderStatus: {
      draft: "Rascunho",
      confirmed: "Confirmado",
      partiallyDelivered: "Entregue em parte",
      delivered: "Entregue",
      cancelled: "Cancelado",
    },
    invoiceStatus: {
      nothing: "Nada a faturar",
      toInvoice: "A faturar",
      partiallyInvoiced: "Faturado em parte",
      invoiced: "Faturado por completo",
    },
    invoiceKind: {
      regular: "Fatura",
      downPayment: "Adiantamento",
    },
  },
};
