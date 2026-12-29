import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  mail: {
    amountState: "Reservierte Kartenzahlung über {{amount}}: {{state}}.",
    state: "Reservierte Kartenzahlung: {{state}}.",
    failed: "Entscheidung konnte nicht bestätigt werden",
    age: "Dauer der Reservierung",
    risk: "Risikowert",
    account: "Konto",
    plan: "Tarif",
    why: "Grund",
    needs: "Handlungsbedarf",
    review:
      "Prüfe das Zahlungsrisiko und bestätige, ob Whop den Betrag abgebucht hat oder weiter reserviert.",
    done: "Nichts weiter zu tun",
    voidNext: "Die Reservierung wurde aufgehoben. Es wurde nichts abgebucht.",
    handled: "Die Reservierung wurde bearbeitet.",
  },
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
