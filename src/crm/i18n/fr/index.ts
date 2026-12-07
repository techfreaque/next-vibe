import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "CRM",
  enums: {
    opportunityStatus: {
      open: "En cours",
      won: "Gagnée",
      lost: "Perdue",
    },
    activityKind: {
      call: "Appel",
      email: "E-mail",
      meeting: "Rendez-vous",
      todo: "Tâche",
    },
  },
  stages: {
    new: "Nouvelle",
    qualified: "Qualifiée",
    proposal: "Devis envoyé",
    negotiation: "Négociation",
    won: "Gagnée",
  },
};
