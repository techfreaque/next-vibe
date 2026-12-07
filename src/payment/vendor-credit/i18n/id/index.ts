import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Nota kredit pemasok",
  enums: {
    status: {
      draft: "Draf",
      posted: "Diposting",
      voided: "Dibatalkan",
    },
    allocationKind: {
      bill: "Dipotong dari tagihan",
      refund: "Pengembalian dana",
    },
  },
};
