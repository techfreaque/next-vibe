import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Gespeicherte Protokolle bereinigen",
  description:
    "Entfernt eingetippten Text, Tokens und Zugangsdaten aus Fehlerzeilen und Lead-Links, die gespeichert wurden, bevor der Protokollfilter sie kannte. Zeigt nur Anzahlen.",
  failed: "Die gespeicherten Zeilen konnten nicht bereinigt werden.",
  complete: "Durchgang abgeschlossen.",
  part: "Was bereinigt wird",
  errorRows: "Fehlerzeilen",
  leadLinks: "Lead-Links",
  dryRun: "Probelauf",
  dryRunHelp: "Zählt, was sich ändern würde, ändert aber nichts.",
  cursor: "Fortsetzen bei",
  cursorHelp:
    "Übernehmen Sie den Fortsetzungswert des letzten Durchgangs. Beim ersten bleibt das Feld leer.",
  scanLimit: "Zeilen pro Durchgang",
  checked: "Geprüfte Zeilen",
  typedValues: "Zeilen mit Text, den ein Fehler zitiert",
  links: "Zeilen mit privatem Link oder Zugangsdaten",
  changed: "Bereinigte Zeilen",
  changedMeanwhile: "Inzwischen geänderte oder gelöschte Zeilen",
  failedRows: "Fehlgeschlagene Zeilen",
  stopped: "Vorzeitig angehalten wegen",
  nextCursor: "Fortsetzungswert",
};
