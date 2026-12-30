import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  savePreference: "An- oder Abmeldung speichern",
  email: "E-Mail-Adresse",
  consent: "Die Person möchte deine Rundbriefe bekommen",
  preferenceHelp:
    "Setz den Haken nur, wenn die Person zugestimmt hat. Lass das Kästchen leer, wenn sie keine Rundbriefe mehr möchte.",
  preferenceSaved: "Die Auswahl für {{email}} ist gespeichert.",
  companyRequired: "Wähl zuerst eine Firma aus.",
  companyReadersUnavailable:
    "Sobald das Update für den Rundbrief abgeschlossen ist, kannst du An- und Abmeldungen für deine Firma speichern.",
  companyDescription:
    "Hier stehen die Personen, die Rundbriefe von deiner Firma bekommen möchten.",
  title: "Empfänger des Rundbriefs",
  description: "Prüf, wer den Rundbrief bekommen möchte.",
  search: "Nach E-Mail-Adresse suchen",
  loading: "Deine Empfänger werden geladen …",
  total: "{{total}} Adressen mit Zustimmung",
  matches: "{{matches}} von {{total}} Adressen mit Zustimmung",
  empty: "Es gibt noch keine Adressen mit Zustimmung.",
  noMatches: "Keine passenden E-Mail-Adressen",
  failed: "Die Empfänger konnten nicht geladen werden. Versuch es erneut.",
};
