import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Notes de frais",
  enums: {
    reportStatus: {
      draft: "Brouillon",
      submitted: "Soumise",
      approved: "Validée",
      refused: "Refusée",
      posted: "Comptabilisée",
      paid: "Remboursée",
      cancelled: "Annulée",
    },
    paidBy: {
      employee: "Employé (à rembourser)",
      company: "Entreprise",
    },
  },
};
