import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Mitarbeiter",
  enums: {
    employmentType: {
      fullTime: "Vollzeit",
      partTime: "Teilzeit",
      contractor: "Freie Mitarbeit",
      intern: "Praktikum",
    },
    timeOffUnit: {
      days: "Tage",
      hours: "Stunden",
    },
    timeOffStatus: {
      draft: "Entwurf",
      submitted: "Wartet auf Genehmigung",
      approved: "Genehmigt",
      refused: "Abgelehnt",
      cancelled: "Storniert",
    },
  },
};
