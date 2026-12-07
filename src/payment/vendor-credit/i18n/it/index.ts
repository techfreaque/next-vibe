import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Note di credito fornitori",
  enums: {
    status: {
      draft: "Bozza",
      posted: "Registrata",
      voided: "Annullata",
    },
    allocationKind: {
      bill: "Compensata con fattura",
      refund: "Rimborso",
    },
  },
};
