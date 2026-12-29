import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Empfänger des Rundbriefs",
  description:
    "Diese Adressen sind bestätigt und haben zugestimmt, Rundbriefe zu bekommen.",
  search: "Nach E-Mail-Adresse suchen",
  loading: "Deine Empfänger werden geladen …",
  total: "{{total}} Adressen mit Zustimmung",
  matches: "{{matches}} von {{total}} Adressen mit Zustimmung",
  empty: "Es gibt noch keine Adressen mit Zustimmung.",
  noMatches: "Keine passenden E-Mail-Adressen",
  failed: "Die Empfänger konnten nicht geladen werden. Versuch es erneut.",
};
