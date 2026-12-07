import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Spesen",
  enums: {
    reportStatus: {
      draft: "Entwurf",
      submitted: "Eingereicht",
      approved: "Genehmigt",
      refused: "Abgelehnt",
      posted: "Gebucht",
      paid: "Erstattet",
      cancelled: "Storniert",
    },
    paidBy: {
      employee: "Mitarbeiter (wird erstattet)",
      company: "Unternehmen",
    },
  },
};
