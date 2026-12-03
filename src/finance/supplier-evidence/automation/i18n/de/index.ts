import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Lieferantenkosten automatisch erfassen",
  description:
    "Lieferantenbelege einlesen und erhaltene Rechnungen nach Steuerprüfung buchen.",
  company: "Unternehmen",
  preview: "Nur Vorschau",
  from: "Startdatum (JJJJ-MM-TT)",
  through: "Enddatum (JJJJ-MM-TT)",
  scanMailbox: "Rechnungspostfach durchsuchen",
  mailLimit: "Höchstzahl der E-Mails",
  reviewedBills: "Geprüfte Rechnungsfreigaben",
  result: "Laufergebnis",
  providerBindings: "Zugeordnete Anbieter",
  monitoringReadings: "Ausgeschlossene Messwerte",
  providerDocuments: "Erfasste Anbieterbelege",
  prepaidFunding: "Erfasste Guthabenaufladungen",
  processorFeeSources: "Verifizierte Zahlungsgebühren",
  processorFeesWithoutBill: "Zahlungsgebühren ohne Beleg",
  processorFeesWithAmbiguousOwner:
    "Zahlungsgebühren ohne eindeutige Firmenzuordnung",
  mailbox: "Postfach",
  scanned: "Geprüfte E-Mails",
  newDrafts: "Neue Entwürfe",
  existing: "Vorhandene Entwürfe",
  review: "Belege zur Prüfung",
  skipped: "Übersprungene E-Mails",
  limitReached: "E-Mail-Limit erreicht",
  eligible: "Buchungsfähige Freigaben",
  posted: "Gebuchte Rechnungen",
  replayed: "Bereits gebucht",
  blocked: "Blockiert",
  disabled: "Deaktiviert",
  errors: {
    fields:
      "Wähle ein Unternehmen und gültige Daten. Für frühere Zeiträume gib die geprüften Rechnungen an und schalte die Postfachsuche aus.",
    forbidden: "Nur der Unternehmenseigentümer kann diesen Lauf starten.",
    read: "Der Lauf für Lieferantenkosten konnte nicht abgeschlossen werden.",
    conflict: "Der Buchungsbeleg widerspricht einem vorhandenen Dokument.",
  },
};
