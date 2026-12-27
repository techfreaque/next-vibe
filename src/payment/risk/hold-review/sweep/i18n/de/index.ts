import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Offene Whop-Autorisierungen",
  description:
    "Offene Kartenzahlungen bei Whop abrufen und einziehen oder stornieren.",
  dryRun: "Nur Vorschau",
  submit: "Autorisierungen prüfen",
  matched: "Offene Autorisierungen",
  handled: "Übermittelte Entscheidungen",
  overdue: "Überfällige Autorisierungen",
  overdueAlert:
    "Eine Whop-Kartenautorisierung ist seit mehr als {{minutes}} Minuten offen.",
  error: "Die Whop-Autorisierungen konnten nicht geprüft werden.",
};
