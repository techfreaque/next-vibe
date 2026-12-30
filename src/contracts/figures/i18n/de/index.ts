import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figures: {
    title: "Vertragskennzahlen",
    monthlyOutgoingCosts: "Vertragskosten pro Monat",
    description:
      "Monatliche Verpflichtungen gegenüber Lieferanten in der jeweiligen Vertragswährung. Laufende Verträge und Entwürfe stehen getrennt. Beendete Verträge fehlen in der Übersicht.",
    active: "Laufende Verträge",
    draft: "Vertragsentwürfe",
    activeMissing: "Laufende Verträge ohne Betrag",
    draftMissing: "Entwürfe ohne Betrag",
    range: "Zeitraum",
  },
};
