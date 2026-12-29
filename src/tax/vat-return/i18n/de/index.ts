import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { tax: "Steuern", vatReturn: "Umsatzsteuer-Voranmeldung" },
  title: "USt-Voranmeldung (Entwurf)",
  titleShort: "UStVA-Entwurf",
  description:
    "Bereite die Umsatzsteuer-Voranmeldung vor und exportiere die Zahlen zur Prüfung.",
  company: {
    label: "Unternehmen",
    description: "Das Unternehmen für die Meldung",
  },
  period: {
    label: "Zeitraum",
    description:
      "Monat oder Quartal der Meldung. Für deutsche Kleinunternehmer auch das Kalenderjahr.",
    month: "{{month}} {{year}}",
    quarter: "Q{{quarter}} {{year}}",
  },
  disclaimer:
    "Prüfe die Beträge und reiche die Meldung über dein Steuerportal ein.",
  summary: "{{company}}, {{from}} bis {{to}}",
  formats: {
    DE_UST_ANNUAL: "Umsatzsteuer-Jahreserklärung (§ 13b)",
    SK_DPH: "Arbeitsblatt zur slowakischen DPH-Erklärung (DPHv25)",
    DE_USTVA: "Umsatzsteuer-Voranmeldung (UStVA)",
    DE_EUR_SMALL_BUSINESS: "EÜR-Übersicht (§ 19 UStG Kleinunternehmer)",
    AT_UVA: "Umsatzsteuervoranmeldung (U30)",
    AT_EA_SMALL_BUSINESS: "Einnahmen-Ausgaben-Übersicht (§ 6 Abs. 1 Z 27 UStG)",
    GENERIC_VAT: "Umsatzsteuer-Übersicht nach Steuersatz",
  },
  dueByFormat: {
    DE_UST_ANNUAL:
      "Gleiche zuerst das Vorauszahlungssoll ab und reiche dann die Jahreserklärung in ELSTER ein.",
    SK_DPH: "Fällig am 25. des Folgemonats, elektronisch.",
    DE_USTVA: "Fällig am 10. des Folgemonats über ELSTER.",
    DE_EUR_SMALL_BUSINESS: "Jährliche EÜR mit der Einkommensteuererklärung.",
    AT_UVA: "Fällig am 15. des übernächsten Monats über FinanzOnline.",
    AT_EA_SMALL_BUSINESS: "Jährliche Einnahmen-Ausgaben-Rechnung.",
    GENERIC_VAT: "Prüfe die Abgabefrist deiner Finanzbehörde.",
  },
  smallBusiness: {
    title:
      "Keine Umsatzsteuer-Voranmeldung wegen Kleinunternehmerregelung nötig",
    body: {
      DE_UST_ANNUAL: "",
      SK_DPH: "Dieses Unternehmen ist nicht umsatzsteuerpflichtig.",
      DE_USTVA: "Keine regelmäßige UStVA erforderlich.",
      DE_EUR_SMALL_BUSINESS:
        "§ 19 befreit deine eigenen Umsätze. Melde die nach § 13b geschuldete Steuer für die betroffenen Zeiträume. Unten findest du die EÜR-Übersicht.",
      AT_UVA: "Keine regelmäßige UVA erforderlich.",
      AT_EA_SMALL_BUSINESS:
        "Dieses Unternehmen nutzt die Kleinunternehmerregelung nach § 6 Abs. 1 Z 27 UStG. Unten findest du deine Einnahmen-Ausgaben-Übersicht.",
      GENERIC_VAT: "Für diesen Steuerstatus ist keine USt-Meldung nötig.",
    },
  },
  xmlSection: {
    SK_DPH: "Kontrollmeldung (KV DPH)",
    DE_USTVA: "ELSTER-UStVA-XML",
    DE_EUR_SMALL_BUSINESS: "XML-Export",
    AT_UVA: "FinanzOnline-UVA-XML (U30)",
    AT_EA_SMALL_BUSINESS: "XML-Export",
    GENERIC_VAT: "XML-Export",
  },
  enums: {
    vatXmlValidation: {
      noXml: "Dieser Bericht steht nur als CSV zur Verfügung.",
      draftOnly:
        "Du kannst einen ungeprüften XML-Entwurf zur Durchsicht herunterladen.",
      unsupportedPeriod:
        "Für diesen Zeitraum ist kein XML-Schema hinterlegt. Verwende das passende Formular.",
      validatorUnavailable:
        "Die XML-Prüfung ist nicht verfügbar. Versuch es später erneut.",
      schemaUnavailable:
        "Das lokale XML-Schema ist nicht verfügbar. Versuch es später erneut.",
      invalid:
        "Die XML-Datei hat die XSD-Prüfung nicht bestanden. Prüfe die Unternehmensdaten und die Buchungen.",
      valid:
        "Die XML-Datei entspricht dem XSD-Schema. Prüfe die Beträge, bevor du sie einreichst.",
    },
  },
  headline: {
    title: "Auf einen Blick",
    outputVat: "Umsatzsteuer",
    outputVatHint: "Deinen Kunden berechnet, inkl. Reverse Charge",
    inputVat: "Vorsteuer",
    inputVatHint: "Aus Lieferantenrechnungen abziehbar",
    netDue: "Zahllast",
    refund: "Erstattung vom Finanzamt",
  },
  reconciliation: {
    openDocument: "Beleg öffnen",
    hide: "Ausblenden",
    show: "Anzeigen",
    uncheckedHint:
      "Diese Belege wurden ohne Steuerangaben gebucht, zum Beispiel über einen Import. Ihre Beträge sind in der Voranmeldung enthalten. Vergleiche die Steuer mit dem Originalbeleg.",
    unchecked: "Nicht automatisch prüfbar: {{count}}",
    differences: "Stimmt nicht überein: {{count}}",
    allGood: "Alle Belege stimmen mit der Buchhaltung überein.",
    title: "Prüfung vor der Abgabe",
    summary: "Sieh dir {{affected}} von {{checked}} Belegen an.",
    empty:
      "Für diesen Zeitraum liegen keine gebuchten Rechnungen oder Eingangsrechnungen vor.",
    scope: "Die Steuer auf jeder Rechnung wird mit der Buchung verglichen.",
    profileUnavailable:
      "Für dieses Unternehmen fehlt ein länderspezifisches Umsatzsteuerprofil.",
    sourceDelta: "Abweichungen auf Belegen {{amount}}",
    inputDelta: "Vorsteuerabweichungen {{amount}}",
    outputDelta: "Umsatzsteuerabweichungen {{amount}}",
    reversal: "Storno",
    taxDate: "Steuerdatum {{date}}",
    line: "Position {{number}}",
    openJournal: "Buchung öffnen",
    document: {
      invoice: "Rechnung",
      creditNote: "Korrekturrechnung",
      bill: "Eingangsrechnung",
      expenseReport: "Spesenabrechnung",
      supplierCreditNote: "Lieferantengutschrift",
    },
    reason: {
      sourceAmount:
        "Die Steuer dieser Position ergibt sich nicht aus Menge × Preis × Satz.",
      postedAmount:
        "In der Buchhaltung steht ein anderer Steuerbetrag als auf dem Beleg.",
      unresolvedRate: "Passt dieser Steuersatz zu Land und Datum?",
      missingHistory: "Zu diesem Beleg sind keine Steuerangaben gespeichert.",
      missingLines: "Dieser Beleg hat keine Positionen zum Prüfen.",
      sourceTotals: "Die Positionen ergeben nicht die Summe des Belegs.",
      missingPosting: "Dieser Beleg ist noch nicht gebucht.",
      postingLink: "Prüfe die Zuordnung zwischen Beleg und Journalbuchung.",
      postingPeriod:
        "Das Buchungsdatum liegt außerhalb der zugeordneten Buchungsperiode.",
      postingCurrency:
        "Die Währung der Steuerbuchung weicht von der Belegwährung ab.",
      reversalLink: "Prüfe die Zuordnung zur ursprünglichen Journalbuchung.",
      reverseCharge:
        "Bemessungsgrundlage, Steuersatz, Datum oder Vorsteuerabzug zum Reverse Charge sind zu klären.",
      reversalAmount:
        "Die Stornobuchung weicht von den ursprünglichen Steuerbuchungen ab.",
    },
    amount: {
      source: "Berechnet {{expected}} · Erfasst {{actual}}",
      input: "Erwartete Vorsteuer {{expected}} · Gebucht {{actual}}",
      output: "Erwartete Umsatzsteuer {{expected}} · Gebucht {{actual}}",
      review: "Erwartet {{expected}} · Erfasst {{actual}}",
    },
  },
  xmlValidation: {
    title: "Meldung als XML",
    schema: "Schema",
    worksheetOutOfPeriod:
      "Das Arbeitsblatt verwendet DPHv25. Dieses Formular gilt ab Juli 2025. Prüfe, welches Formular für den gewählten Zeitraum gilt.",
  },
  lines: {
    title: "Erklärungszeilen",
    line: "Zeile",
    meaning: "Bedeutung",
    rate: "Steuersatz",
    form: {
      deKz81: "Steuerpflichtige Umsätze zum Steuersatz von 19 %",
      deKz86: "Steuerpflichtige Umsätze zum Steuersatz von 7 %",
      deKz41: "Innergemeinschaftliche Lieferungen (§ 4 Nr. 1b UStG)",
      deKz43:
        "Weitere steuerfreie Umsätze mit Vorsteuerabzug (Ausfuhr § 4 Nr. 1a)",
      deKz45: "Übrige nicht steuerbare Umsätze (EU-Leistungen § 18b UStG)",
      deKz48: "Steuerfreie Umsätze ohne Vorsteuerabzug",
      deKz46: "Sonstige Leistungen aus der EU (§ 13b Abs. 1 UStG)",
      deKz84: "Andere Leistungen (§ 13b Abs. 2 UStG)",
      deKz66: "Vorsteuerbeträge aus Rechnungen von anderen Unternehmern (§ 15)",
      deKz67: "Vorsteuerbeträge aus Leistungen i.S.d. § 13b UStG",
      deKz83: "Verbleibende Umsatzsteuer-Vorauszahlung / Überschuss",
      deKz846: "Sonstige Leistungen aus der EU (§ 13b Abs. 1 UStG)",
      deKz877: "Andere Leistungen (§ 13b Abs. 2 UStG)",
      deZeile74:
        "Summe zugeordnete Umsatzsteuer nach § 13b vor Vorauszahlungen",
      eurRevenue: "Summe Betriebseinnahmen",
      eurExpenses: "Summe Betriebsausgaben",
      eurResult: "Gewinn / Verlust (Einnahmenüberschuss)",
      atKz000:
        "Gesamtbetrag der Bemessungsgrundlagen für Lieferungen und Leistungen",
      atKz011: "Ausfuhrlieferungen (§ 6 Abs. 1 Z 1 UStG)",
      atKz017: "Innergemeinschaftliche Lieferungen (Art. 6 Abs. 1 UStG)",
      atKz022: "20 % Normalsteuersatz",
      atKz029: "10 % ermäßigter Steuersatz",
      atKz006: "13 % ermäßigter Steuersatz",
      atKz057: "Steuerschuld gemäß § 19 Abs. 1 (Reverse Charge)",
      atKz060: "Gesamtbetrag der Vorsteuern",
      atKz095: "Vorauszahlung / Überschuss",
      outRate: "Steuerpflichtige Umsätze zu {{rate}} %",
      outZero: "Steuerfreie Umsätze, Ausfuhren und Nullsatz",
      reverseCharge: "Bezüge mit Steuerschuld des Empfängers (Reverse Charge)",
      outTotal: "Umsatzsteuer gesamt",
      inputVat: "Abziehbare Vorsteuer",
      netPayable: "Zahllast",
      netRefundable: "Erstattung vom Finanzamt",
    },
    base: "Bemessungsgrundlage",
    amount: "Betrag",
    r01: "Bemessungsgrundlage 19 %",
    r02: "Umsatzsteuer 19 %",
    r01a: "Bemessungsgrundlage 5 %",
    r02a: "Umsatzsteuer 5 %",
    r03: "Bemessungsgrundlage 23 %",
    r04: "Umsatzsteuer 23 %",
    r09: "Reverse Charge, Bemessungsgrundlage 19 % (du schuldest die Steuer)",
    r10: "Reverse Charge, Umsatzsteuer 19 %",
    r09a: "Reverse Charge, Bemessungsgrundlage 5 %",
    r10a: "Reverse Charge, Umsatzsteuer 5 %",
    r09b: "Reverse Charge, Bemessungsgrundlage 23 %",
    r10b: "Reverse Charge, Umsatzsteuer 23 %",
    r13: "Steuerfreie Umsätze",
    r14: "davon innergemeinschaftliche Lieferungen (§ 43)",
    r15: "davon Ausfuhren (§§ 46, 47)",
    r17: "Umsatzsteuer gesamt",
    r18: "Vorsteuerabzug 19 %",
    r18a: "Vorsteuerabzug 5 %",
    r19: "Vorsteuerabzug 23 %",
    r20: "davon Inlandsrechnungen 19 %",
    r20a: "davon Inlandsrechnungen 5 %",
    r21: "davon Inlandsrechnungen 23 %",
    r24: "Berichtigung der Bemessungsgrundlage (Gutschriften, § 25)",
    r25: "Berichtigung der Steuer (Gutschriften, § 25)",
    r32: "Zahllast",
    r33: "Vorsteuerüberhang (Erstattung)",
  },
  sections: {
    title: "Kontrollmeldung",
    section: "Abschnitt",
    count: "Zeilen",
    A1: "A.1 Ausgangsrechnungen an Umsatzsteuerpflichtige",
    A2: "A.2 Ausgangsrechnungen mit inländischem Reverse Charge",
    B1: "B.1 Eingangsrechnungen, du schuldest die Steuer",
    B2: "B.2 Inländische Eingangsrechnungen mit Vorsteuerabzug",
    B31: "B.3.1 Erhaltene vereinfachte Rechnungen (Summe)",
    C1: "C.1 Ausgestellte Gutschriften",
    C2: "C.2 Erhaltene Gutschriften",
    D1: "D.1 Kassenumsätze",
    D2: "D.2 Sonstige Umsätze (Kunden ohne USt-IdNr.)",
  },
  warnings: {
    direction: {
      sales: "Rechnungen",
      posSales: "Kassenverkäufe",
      creditNotes: "Korrekturrechnungen",
      purchases: "Eingangsrechnungen",
      reverseCharge: "Reverse Charge",
      nonDeductible: "Nicht abziehbar",
    },
    noRate: "ohne Steuersatz",
    rowAmounts: "{{net}} netto, {{tax}} Steuer",
    unclassifiedReverseCharge:
      "Bei {{count}} Reverse-Charge-Buchungen fehlen die Bemessungsgrundlage in EUR oder das bestätigte Lieferantenland. Prüfe die Buchungen vor der Abgabe.",
    noVatId:
      "Für das Unternehmen ist keine gültige USt-IdNr. hinterlegt. Ergänze sie vor der Abgabe.",
    noTaxId:
      "Für das Unternehmen ist keine Steuernummer hinterlegt. Ergänze sie vor dem ELSTER-Export in den Unternehmensdaten.",
    customerVatIds:
      "{{count}} Rechnungen an Kunden ohne USt-IdNr. werden in D.2 gemeldet.",
    unmappedRates:
      "{{count}} Beträge haben einen Steuersatz, für den es in der Voranmeldung keine Zeile gibt. Sie fehlen in den Zahlen unten.",
    b32Required:
      "Die Vorsteuer aus vereinfachten Rechnungen hat 3.000 EUR erreicht. Melde sie vor der Abgabe je Lieferant in B.3.2.",
  },
  actions: {
    downloadValidatedXml: "Geprüfte XML-Datei herunterladen",
    downloadDraftXml: "XML-Entwurf herunterladen",
    copyValidatedXml: "Geprüfte XML-Datei kopieren",
    copyDraftXml: "XML-Entwurf kopieren",
    downloadEur: "EÜR als CSV laden",
    openFilings: "Melderegister öffnen",
    openPortal: "{{portal}} öffnen",
    downloadXml: "XML herunterladen",
    downloadCsv: "CSV herunterladen",
    openCompanySettings: "Firmeneinstellungen öffnen",
    showXml: "XML anzeigen",
    hideXml: "XML ausblenden",
    copy: "Kopieren",
    copied: "Kopiert",
    copyError:
      "Kopieren fehlgeschlagen. Markiere den Text und kopiere ihn manuell.",
    openLedgerVat: "Umsatzsteuer im Hauptbuch öffnen",
    openJournal: "Buchungsjournal öffnen",
  },
  back: "Zurück",
  loading: "UStVA-Entwurf wird vorbereitet…",
  pickCompany:
    "Wähle ein Unternehmen, um den Entwurf der Umsatzsteuer-Voranmeldung zu erstellen.",
  empty: "Keine relevanten Belege in diesem Zeitraum.",
  errors: {
    validation: {
      title: "Ungültige Anfrage",
      description:
        "Wähle ein Unternehmen und einen gültigen Monat oder ein gültiges Quartal.",
    },
    unauthorized: {
      title: "Anmeldung erforderlich",
      description:
        "Melde dich an, um Umsatzsteuer-Voranmeldungen vorzubereiten.",
    },
    forbidden: {
      title: "Kein Zugriff",
      description: "Du bist kein Mitglied dieses Unternehmens.",
    },
    notFound: {
      title: "Unternehmen nicht gefunden",
      description: "Das Unternehmen existiert nicht oder ist inaktiv.",
    },
    conflict: {
      title: "Konflikt",
      description:
        "Die Daten wurden während der Vorbereitung geändert. Versuch es erneut.",
    },
    server: {
      title: "Meldung nicht vorbereitet",
      description:
        "Die Umsatzsteuer-Voranmeldung konnte nicht vorbereitet werden. Versuch es erneut.",
    },
    network: {
      title: "Netzwerkfehler",
      description: "Prüfe deine Verbindung und versuch es erneut.",
    },
    unknown: {
      title: "Unerwarteter Fehler",
      description: "Etwas ist schiefgelaufen. Versuch es erneut.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Speichere oder verwirf zuerst deine Änderungen.",
    },
  },
  success: {
    title: "Umsatzsteuer-Voranmeldung vorbereitet",
    description:
      "Zeilen und Exportdateien entsprechen den gespeicherten Belegen.",
  },
};
