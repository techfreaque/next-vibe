import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Faktury korygujące od dostawców",
  enums: {
    status: {
      draft: "Szkic",
      posted: "Zaksięgowana",
      voided: "Anulowana",
    },
    allocationKind: {
      bill: "Rozliczenie z fakturą",
      refund: "Zwrot",
    },
  },
};
