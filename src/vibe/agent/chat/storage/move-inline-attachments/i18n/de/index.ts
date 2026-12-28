import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Eingebettete Chat-Anhänge verschieben",
  description:
    "Verschieben Sie in älteren Nachrichten eingebettete Dateien in kleinen Chargen in den Chat-Dateispeicher.",
  failed: "Die Nachrichtengruppe konnte nicht geprüft werden.",
  complete: "Die Verarbeitung der Nachrichtengruppe ist abgeschlossen.",
  dryRun: "Probelauf",
  dryRunHelp: "Prüft jede Datei, speichert und ändert aber nichts.",
  afterId: "Nachrichten-ID als Startpunkt",
  afterIdHelp:
    "Übernehmen Sie den Fortsetzungswert der letzten Gruppe. Lassen Sie das Feld zu Beginn leer.",
  scanLimit: "Nachrichten pro Prüflauf",
  scanned: "Geprüfte Nachrichten",
  matched: "Nachrichten mit eingebetteten Dateien",
  encodedBytes: "Kodierte Bytes",
  moved: "Verarbeitete Nachrichten",
  files: "Verschiebbare Dateien",
  fileBytes: "Größe dieser Dateien in Bytes",
  undecodable: "Unverändert: nicht lesbar",
  wrongType: "Unverändert: Inhalt passt nicht zum Dateityp",
  changedMeanwhile: "Inzwischen geänderte oder gelöschte Nachrichten",
  failedMessages: "Fehlgeschlagene Nachrichten",
  walBytes: "Geschriebenes Datenbankprotokoll in Bytes",
  stopped: "Vorzeitig angehalten wegen",
  nextCursor: "Fortsetzungswert",
};
