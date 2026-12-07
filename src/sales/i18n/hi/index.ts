import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    orderStatus: {
      draft: "ड्राफ़्ट",
      confirmed: "कन्फ़र्म",
      partiallyDelivered: "आंशिक डिलीवरी",
      delivered: "डिलीवर हो गया",
      cancelled: "रद्द",
    },
    invoiceStatus: {
      nothing: "बिल करने को कुछ नहीं",
      toInvoice: "बिल करना है",
      partiallyInvoiced: "आंशिक बिल हुआ",
      invoiced: "पूरा बिल हुआ",
    },
    invoiceKind: {
      regular: "इनवॉइस",
      downPayment: "एडवांस पेमेंट",
    },
  },
};
