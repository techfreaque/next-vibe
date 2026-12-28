import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  search: "Nach Lieferant, E-Mail, Nummer oder Betrag suchen",
  page: "Seite",
  noMatches: "Keine Belege entsprechen der Suche.",
  taxPending:
    "Die Steuer des Lieferanten ist noch offen. Bestätigen Sie den Betrag anhand des Belegs, bevor Sie die Rechnung als eingegangen markieren oder buchen.",
  confirmTax: "Lieferantensteuer bestätigen",
  confirmTaxHint:
    "Geben Sie null nur ein, wenn der Lieferantenbeleg ausdrücklich keine Steuer ausweist.",
  title: "Lieferantenrechnungen aus E-Mails",
  description:
    "Prüfe Rechnungen und Belege und öffne verknüpfte Lieferantenrechnungen.",
  tag: "Rechnungen aus E-Mails",
  company: "Unternehmen",
  selectCompany: "Unternehmen auswählen",
  empty: "Keine Belege zur Prüfung.",
  vendor: "Lieferant",
  reference: "Belegnummer",
  date: "Belegdatum",
  currency: "Währung",
  gross: "Bruttobetrag",
  tax: "Steuerbetrag",
  ready: "Bereit zur Erfassung",
  review: "Prüfung erforderlich",
  posted: "Rechnung verknüpft",
  missingFields: "Erforderliche Angaben fehlen",
  conflictingDocuments:
    "Die Belegdaten stimmen nicht mit einem anderen Beleg oder einer Rechnung überein.",
  unsupportedContent: "Anhang unvollständig oder nicht unterstützt",
  aiReviewRequested: "Unterstützte Prüfung angefordert",
  evidence: "Beleg ansehen",
  file: "Datei",
  approve: "Rechnungsentwurf speichern",
  approveTitle: "Beleg prüfen",
  manual: "Übernimm Belegnummer, Datum, Währung und Beträge aus dem Anhang.",
  openBill: "Rechnung öffnen",
  createBill: "Eingangsrechnung erfassen",
  back: "Zurück",
  syncTitle: "Lieferantenpostfach lesen",
  syncDescription:
    "Durchsuche den konfigurierten Ordner und erstelle Entwürfe aus vertrauenswürdigen, vollständigen Belegen.",
  previewScan: "Postfach prüfen",
  applyScan: "Postfach prüfen und Entwürfe speichern",
  newDraftCount: "Neue mögliche Entwürfe",
  existingCount: "Bereits verknüpft oder erfasst",
  dryRun: "Nur Vorschau",
  limit: "Maximale Nachrichtenanzahl",
  scanned: "Geprüfte Nachrichten",
  readyCount: "Für Entwurf geeignet",
  linkedCount: "Rechnungen verknüpft",
  reviewCount: "Zu prüfen",
  persisted: "Gespeichert",
  skipped: "Übersprungen",
  flagged: "Markiert",
  attachmentDescription:
    "Originalrechnung oder Originalbeleg aus einer geprüften E-Mail herunterladen.",
  attachmentTitle: "Beleg herunterladen",
  download: "Herunterladen",
  errors: {
    disabled: "Das Rechnungspostfach ist für diese Sitzung deaktiviert.",
    configuration: "Prüfe das Postfach und die Lieferantenzuordnungen.",
    read: "Die Postfachanfrage konnte nicht abgeschlossen werden.",
    forbidden: "Du hast keinen Zugriff auf die Belege dieses Unternehmens.",
    fields: "Gib die fehlenden Belegdaten ein.",
    conflict:
      "Der Beleg wurde geändert oder widerspricht einer Lieferantenrechnung.",
    conflictReasons: {
      billDeleted: "Die Rechnung zu diesem Beleg wurde gelöscht.",
      taxMismatch:
        "Die bestätigte Steuer weicht von der Steuer der gebuchten Rechnung ab.",
      noBillYet:
        "Zu diesem Beleg gibt es noch keine Rechnung. Erst freigeben, dann die Steuer bestätigen.",
      needsReview:
        "Dieser Beleg muss geprüft werden, bevor daraus eine Rechnung wird.",
    },
  },
  success: {
    title: "Postfachanfrage abgeschlossen",
    description: "Das Ergebnis steht zur Prüfung bereit.",
  },
  billDescription: "Lieferantenrechnung per E-Mail erhalten",
  fileIndex: "Dateinummer",
  reasonsTitle: "Warum der Mailabruf nicht lief",
  noticesTitle: "Bitte prüfen",
  blocked: "Der Mailabruf ist gesperrt. {{reasons}}",
  reasons: {
    notProduction:
      "Der Mailabruf liest das Postfach nur auf dem Produktionsserver.",
    intakeDisabled:
      "Der Mailabruf ist auf diesem Server ausgeschaltet (THEA_MAIL_BILLS_ENABLED).",
    mailboxMissing:
      "Die Zugangsdaten zum Postfach fehlen (THEA_MAIL_ADDRESS, THEA_MAIL_HOST, THEA_MAIL_PASSWORD).",
    actorMissing:
      "Kein Benutzer ist für den Mailabruf hinterlegt (THEA_MAIL_BILLS_ACTOR).",
    actorMismatch:
      "Der Mailabruf läuft nur unter dem hinterlegten Benutzer. Das bist nicht du.",
    noBindings:
      "Noch kein Lieferant hat einen Mailabsender. Lege ihn auf der Lieferantenseite an.",
    noCostBindings:
      "Kein Anbieter-Lieferant hat einen Mailabsender mit Belegart.",
    noAutoDraft:
      "Geplante Läufe lesen nur Absender mit automatischem Rechnungsentwurf. Keiner ist so eingestellt.",
    invalidBindings:
      "Einige Mailabsender wurden übersprungen: Lieferant inaktiv, Konto unpassend oder Angaben für automatische Entwürfe unvollständig.",
    loginFailed: "Die Anmeldung am Postfach ist fehlgeschlagen.",
    folderMissing:
      "Der Rechnungsordner fehlt im Postfach (THEA_MAIL_BILLS_FOLDER).",
    searchFailed: "Die Suche im Postfach ist fehlgeschlagen.",
    readFailed: "Beim Lesen des Postfachs ist ein Fehler aufgetreten.",
    previewOnly:
      "Geplante Läufe zeigen nur eine Vorschau, bis unbeaufsichtigtes Speichern aktiv ist (THEA_MAIL_BILLS_UNATTENDED_APPLY).",
  },
};
