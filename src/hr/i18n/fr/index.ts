import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Employés",
  enums: {
    employmentType: {
      fullTime: "Temps plein",
      partTime: "Temps partiel",
      contractor: "Prestataire",
      intern: "Stagiaire",
    },
    timeOffUnit: {
      days: "Jours",
      hours: "Heures",
    },
    timeOffStatus: {
      draft: "Brouillon",
      submitted: "En attente de validation",
      approved: "Validé",
      refused: "Refusé",
      cancelled: "Annulé",
    },
  },
};
