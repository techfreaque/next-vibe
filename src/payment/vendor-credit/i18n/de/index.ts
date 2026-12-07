import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Gutschriften von Lieferanten",
  enums: {
    status: {
      draft: "Entwurf",
      posted: "Gebucht",
      voided: "Storniert",
    },
    allocationKind: {
      bill: "Mit Rechnung verrechnet",
      refund: "Erstattung",
    },
  },
};
