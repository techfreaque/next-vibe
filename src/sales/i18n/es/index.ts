import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    orderStatus: {
      draft: "Borrador",
      confirmed: "Confirmado",
      partiallyDelivered: "Entregado en parte",
      delivered: "Entregado",
      cancelled: "Cancelado",
    },
    invoiceStatus: {
      nothing: "Nada que facturar",
      toInvoice: "Por facturar",
      partiallyInvoiced: "Facturado en parte",
      invoiced: "Facturado por completo",
    },
    invoiceKind: {
      regular: "Factura",
      downPayment: "Anticipo",
    },
  },
};
