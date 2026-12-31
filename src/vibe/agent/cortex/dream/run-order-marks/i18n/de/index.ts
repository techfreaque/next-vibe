import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Lauf-Markierungen an Nachrichten korrigieren",
  description:
    "Gedächtnisläufe überspringen Nachrichten, die ein Lauf geschrieben hat. Hier wird die Markierung von selbst getippten Nachrichten entfernt, für einen Zeitraum, in dem sie versehentlich gesetzt wurde.",
  failed: "Die Markierungen konnten nicht geprüft werden.",
  complete: "Markierungen geprüft.",
  dryRun: "Nur zählen",
  dryRunHelp: "Zählt und ändert nichts.",
  from: "Von",
  fromHelp: "Beginn des Zeitraums, zum Beispiel 2026-01-01T00:00:00Z.",
  to: "Bis",
  toHelp:
    "Ende des Zeitraums. Wähle den Moment, ab dem die Markierungen wieder stimmten.",
  marked: "Markierte Nachrichten",
  typed: "Von einem Menschen getippt",
  people: "Personen",
  byRun: "Von einem Lauf geschrieben, Markierung bleibt",
  unclear: "Unklar, Markierung bleibt",
  cleared: "Entfernte Markierungen",
};
