import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "CRM",
  enums: {
    opportunityStatus: {
      open: "Offen",
      won: "Gewonnen",
      lost: "Verloren",
    },
    activityKind: {
      call: "Anruf",
      email: "E-Mail",
      meeting: "Termin",
      todo: "Aufgabe",
    },
  },
  stages: {
    new: "Neu",
    qualified: "Qualifiziert",
    proposal: "Angebot gesendet",
    negotiation: "Verhandlung",
    won: "Gewonnen",
  },
};
