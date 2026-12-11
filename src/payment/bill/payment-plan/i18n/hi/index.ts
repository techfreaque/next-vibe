import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    planStatus: {
      planned: "प्लान किया गया",
      overdue: "बकाया",
      held: "रोका गया",
      inBatch: "पेमेंट रन में",
    },
    dateSource: {
      dueDate: "ड्यू डेट",
      discount: "डिस्काउंट की आख़िरी तारीख़",
      manual: "हाथ से तय",
      billDate: "बिल की तारीख़",
    },
  },
};
