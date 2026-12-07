import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Avoirs fournisseurs",
  enums: {
    status: {
      draft: "Brouillon",
      posted: "Comptabilisé",
      voided: "Annulé",
    },
    allocationKind: {
      bill: "Imputé sur facture",
      refund: "Remboursement",
    },
  },
};
