import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Eingebettete Chat-Anhänge verschieben",
  description: "Verschieben Sie in älteren Nachrichten eingebettete Dateien in kleinen Chargen in den Chat-Dateispeicher.",
  failed: "Die Nachrichtengruppe konnte nicht geprüft werden.",
  complete: "Die Verarbeitung der Nachrichtengruppe ist abgeschlossen.",
  dryRun: "Probelauf",
  dryRunHelp: "Zählen Sie betroffene Nachrichten und kodierte Bytes, ohne Dateien zu lesen oder zu verschieben.",
  afterId: "Nachrichten-ID als Startpunkt",
  afterIdHelp: "Übernehmen Sie den Fortsetzungswert der letzten Gruppe. Lassen Sie das Feld zu Beginn leer.",
  scanLimit: "Nachrichten pro Prüflauf",
  scanned: "Geprüfte Nachrichten",
  matched: "Nachrichten mit eingebetteten Dateien",
  encodedBytes: "Kodierte Bytes",
  moved: "Verarbeitete Nachrichten",
  skipped: "Übersprungene Nachrichten",
  nextCursor: "Fortsetzungswert",
};
