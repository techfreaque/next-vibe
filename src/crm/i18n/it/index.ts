import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "CRM",
  enums: {
    opportunityStatus: {
      open: "Aperta",
      won: "Vinta",
      lost: "Persa",
    },
    activityKind: {
      call: "Telefonata",
      email: "Email",
      meeting: "Incontro",
      todo: "Attività",
    },
  },
  stages: {
    new: "Nuova",
    qualified: "Qualificata",
    proposal: "Offerta inviata",
    negotiation: "Trattativa",
    won: "Vinta",
  },
};
