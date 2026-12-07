import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "CRM",
  enums: {
    opportunityStatus: {
      open: "Otwarta",
      won: "Wygrana",
      lost: "Przegrana",
    },
    activityKind: {
      call: "Telefon",
      email: "E-mail",
      meeting: "Spotkanie",
      todo: "Zadanie",
    },
  },
  stages: {
    new: "Nowa",
    qualified: "Zweryfikowana",
    proposal: "Oferta wysłana",
    negotiation: "Negocjacje",
    won: "Wygrana",
  },
};
