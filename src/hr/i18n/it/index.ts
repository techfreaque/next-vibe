import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Dipendenti",
  enums: {
    employmentType: {
      fullTime: "Tempo pieno",
      partTime: "Part-time",
      contractor: "Collaboratore esterno",
      intern: "Stagista",
    },
    timeOffUnit: {
      days: "Giorni",
      hours: "Ore",
    },
    timeOffStatus: {
      draft: "Bozza",
      submitted: "In attesa di approvazione",
      approved: "Approvata",
      refused: "Rifiutata",
      cancelled: "Annullata",
    },
  },
};
