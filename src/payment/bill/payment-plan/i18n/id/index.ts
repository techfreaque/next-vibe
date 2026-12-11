import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    planStatus: {
      planned: "Terjadwal",
      overdue: "Lewat jatuh tempo",
      held: "Ditahan",
      inBatch: "Dalam batch pembayaran",
    },
    dateSource: {
      dueDate: "Jatuh tempo",
      discount: "Batas diskon",
      manual: "Diatur manual",
      billDate: "Tanggal tagihan",
    },
  },
};
