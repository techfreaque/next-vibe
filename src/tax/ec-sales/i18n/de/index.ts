import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Zusammenfassende Meldung",
  description:
    "Verkäufe an Unternehmen in anderen EU-Ländern, eine Zeile je USt-IdNr. des Kunden.",
  company: "Unternehmen",
  coverage:
    "Gezählt werden nur hier ausgestellte Rechnungen. Andernorts erfasste Verkäufe ergänzen Sie bitte selbst.",
  chooseCompany: "Wählen Sie ein Unternehmen aus.",
  jurisdiction: "Steuergebiet",
  period: "Meldezeitraum",
  periodFormat:
    "Geben Sie einen Monat (2026-10) oder ein Quartal (2026-Q4) an.",
  issuer: "Ihre USt-IdNr., falls Sie mehrere haben",
  loaded: "Zusammenfassende Meldung geladen",
  back: "Zurück",
  vatReturn: "Umsatzsteuererklärung",
  dateRange: "{{from}} bis {{to}}",
  filingVatId: "Verkauft unter USt-IdNr. {{vatId}}",
  groups: "Umsätze nach Empfänger",
  unresolved: "Zu prüfende Rechnungen",
  noGroups: "Keine EU-Verkäufe an Unternehmen in diesem Zeitraum",
  vies: "Die USt-IdNr. stammen aus den Rechnungen. Gegen das EU-Register (VIES) wurden sie nicht geprüft.",
  originalInvoice: "Ursprüngliche Rechnung",
  tags: {
    tax: "Steuern",
    eu: "Innergemeinschaftliche Umsätze",
  },
  categories: {
    goods: "Innergemeinschaftliche Lieferungen",
    services: "Sonstige Leistungen mit Steuerschuldnerschaft des Empfängers",
    triangular: "Innergemeinschaftliche Dreiecksgeschäfte",
  },
  availability: {
    review:
      "Nach Prüfung der Belege können Sie die slowakische Meldedatei erstellen.",
    unresolved:
      "Klären Sie zuerst die Rechnungen unten, danach lässt sich die XML-Datei erstellen.",
    empty: "Für diesen Zeitraum ist nichts zu melden.",
    roundingReview:
      "Diese Umsätze ergeben saldiert oder nach Rundung null Euro. Prüfen Sie die Belege vor der manuellen Meldung.",
    profile:
      "Für dieses Land erhalten Sie hier die Zahlen und melden sie selbst auf der Website der Finanzverwaltung. Eine fertige Datei gibt es nicht.",
    jurisdiction: "Für das Unternehmen ist kein EU-Steuergebiet eingerichtet.",
    period: "Für diesen Zeitraum ist kein amtliches Formular verfügbar.",
    frequency:
      "Prüfen Sie Meldehäufigkeit und Umsatzsteuerregistrierung für diesen Zeitraum.",
    open: "Der gewählte Meldezeitraum läuft noch.",
    schema: "Das amtliche slowakische XML-Schema ist nicht verfügbar.",
  },
  issues: {
    snapshot:
      "Die beim Ausstellen gespeicherten Steuerdaten dieser Rechnung fehlen.",
    original:
      "Diese Gutschrift ist nicht eindeutig mit der berichtigten Rechnung verknüpft.",
    issuer:
      "Ihre USt-IdNr. oder deren Land fehlt auf dieser Rechnung oder beides passt nicht zusammen.",
    recipient:
      "Die USt-IdNr. des Kunden fehlt oder passt nicht zu einem EU-Verkauf.",
    regime:
      "Die Behandlung widerspricht der am Leistungsdatum geltenden Steuerregelung.",
    void: "Eine ausgestellte Rechnung wurde storniert. Prüfen Sie die steuerliche Berichtigung.",
    notice:
      "Ein Beleg über den Zeitpunkt der Mitteilung an den Empfänger fehlt.",
    amount:
      "Der Rechnungsbetrag passt nicht zu den Positionen ohne Umsatzsteuer.",
    currency: "Für diese Rechnung fehlt der Umrechnungskurs in Euro.",
    advance:
      "Für die Leistung wurde eine Anzahlung erfasst. Prüfen Sie Beträge und Besteuerungszeitpunkte.",
    taxPoint:
      "Der Zeitpunkt der Steuerentstehung ist nicht ausreichend belegt.",
  },
  filing: {
    title: "Slowakische Meldedatei erstellen",
    description:
      "Erstellen Sie die ursprüngliche SVDPHv20-Meldung aus geprüften Belegen.",
    reference: "Referenz der Abstimmungsunterlagen",
    confirm:
      "Ich habe die Erstmeldung für diese Registrierung und diesen Zeitraum abgestimmt.",
    checklist:
      "Prüfen Sie USt-Registrierungen zum Leistungszeitpunkt, Liefernachweise, Mitteilungen zu Gutschriften, Anzahlungen und die Meldehäufigkeit. Gleichen Sie auch Vorgänge außerhalb der Fakturierung ab. Verwenden Sie für Konsignationslager, eigene Warenverbringungen, Fiskalvertretung und Berichtigungen das amtliche Formular.",
    download: "XML herunterladen",
    copy: "XML kopieren",
    copied: "XML kopiert",
    copyError: "XML konnte nicht kopiert werden",
    ready: "Validierte SVDPHv20-Datei",
    evidence: "Nachweise zur Meldung",
    prepare: "XML prüfen und erstellen",
  },
  errors: {
    validation: "Prüfen Sie Meldezeitraum, USt-IdNr. und Nachweise.",
    unauthorized: "Melden Sie sich an, um die Umsätze einzusehen.",
    forbidden:
      "Sie haben keinen Zugriff auf dieses Unternehmen oder diese Meldung.",
    notFound: "Unternehmen nicht verfügbar.",
    conflict: "Die Meldedaten haben sich geändert. Laden Sie den Bericht neu.",
    server: "Die Zusammenfassende Meldung konnte nicht erstellt werden.",
    network: "Prüfen Sie die Verbindung und versuchen Sie es erneut.",
    unknown: "Die Anfrage konnte nicht abgeschlossen werden.",
    unsaved: "Sie haben ungespeicherte Änderungen.",
    tooMany: "Die Auswahl enthält zu viele Rechnungen.",
    review:
      "Bestätigen Sie den Abgleich und geben Sie die Referenz der Unterlagen an.",
    xml: "Die amtliche XML-Datei konnte nicht validiert werden. Es wurde keine Datei erstellt.",
  },
};
