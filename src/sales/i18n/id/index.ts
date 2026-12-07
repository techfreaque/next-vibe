import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    orderStatus: {
      draft: "Draf",
      confirmed: "Dikonfirmasi",
      partiallyDelivered: "Terkirim sebagian",
      delivered: "Terkirim",
      cancelled: "Dibatalkan",
    },
    invoiceStatus: {
      nothing: "Tidak ada yang ditagih",
      toInvoice: "Siap ditagih",
      partiallyInvoiced: "Ditagih sebagian",
      invoiced: "Ditagih penuh",
    },
    invoiceKind: {
      regular: "Faktur",
      downPayment: "Uang muka",
    },
  },
};
