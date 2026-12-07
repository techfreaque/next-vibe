import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "CRM",
  enums: {
    opportunityStatus: {
      open: "Otvorená",
      won: "Získaná",
      lost: "Stratená",
    },
    activityKind: {
      call: "Hovor",
      email: "E-mail",
      meeting: "Stretnutie",
      todo: "Úloha",
    },
  },
  stages: {
    new: "Nová",
    qualified: "Overená",
    proposal: "Ponuka odoslaná",
    negotiation: "Rokovanie",
    won: "Získaná",
  },
};
