import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Erstattung als Schutzerstattung markieren",
  description:
    "Erstattungen aus dem Dashboard des Zahlungsanbieters zählen als Betrugsschutz, nicht als Kundenerstattung.",
  payments: "Zahlungs-IDs",
  reason: "Interner Grund",
  save: "Als Schutzerstattung markieren",
  saved: "Erstattungen als Schutzerstattung markiert.",
  marked: "Neu markiert",
  alreadyMarked: "Bereits markiert",
  errors: {
    forbidden: "Nur für Administratoren.",
    missing: "Für diese Zahlungen gibt es keine abgeschlossene Erstattung.",
    validation:
      "Gib 1 bis 50 Zahlungs-IDs getrennt durch Leerzeichen oder Komma und einen Grund ein.",
    failed: "Die Erstattungen konnten nicht markiert werden.",
  },
};
