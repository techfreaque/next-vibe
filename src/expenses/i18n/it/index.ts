import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Note spese",
  enums: {
    reportStatus: {
      draft: "Bozza",
      submitted: "Inviata",
      approved: "Approvata",
      refused: "Rifiutata",
      posted: "Registrata",
      paid: "Rimborsata",
      cancelled: "Annullata",
    },
    paidBy: {
      employee: "Dipendente (da rimborsare)",
      company: "Azienda",
    },
  },
};
