import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    accounting: "buchhaltung",
    anomalyDetection: "auffälligkeiten",
    audit: "prüfung",
  },
  rules: {
    UNUSUAL_JOURNAL_ENTRY: "Auffällige Buchung",
    SUPPLIER_IBAN_CHANGE: "Geänderte Lieferanten-IBAN",
    UNPUBLISHED_SUPPLIER_IBAN: "Nicht veröffentlichte Lieferanten-IBAN",
    SUSPICIOUS_SUPPLIER_PAYMENT: "Auffällige Lieferantenzahlung",
    UNRECORDED_LIABILITY: "Mögliche nicht erfasste Verbindlichkeit",
    MARGIN_DETERIORATION: "Margenrückgang",
    FINANCIAL_WEAKNESS: "Finanzielle Schwäche",
    RATIO_ANOMALY: "Kennzahlensprung",
    CONTRACT_PRICE_MISMATCH: "Preis weicht vom Vertrag ab",
  },
  severity: {
    HIGH: "Hoch",
    MEDIUM: "Mittel",
    LOW: "Niedrig",
  },
  status: {
    OPEN: "Offen",
    INVESTIGATING: "In Prüfung",
    RESOLVED_VALID: "Geprüft, in Ordnung",
    CONFIRMED_ISSUE: "Problem bestätigt",
  },
  subKind: {
    WEEKEND_POSTING: "Am Wochenende gebucht",
    ROUND_AMOUNT: "Großer runder Betrag",
    STATISTICAL_OUTLIER: "Weit über dem üblichen Betrag",
    UNUSUAL_ACCOUNT_SIDE: "Ungewöhnliche Soll- oder Habenseite",
    IBAN_CHANGED: "Neue Bankverbindung",
    IBAN_NOT_PUBLISHED: "Konto nicht veröffentlicht",
    SPLIT_BELOW_THRESHOLD: "Unter der Freigabegrenze gestückelt",
    RAPID_DUPLICATE_AMOUNT: "Gleicher Betrag doppelt",
    POST_CUTOFF_BILL: "Rechnung nach Periodenende erfasst",
    POST_CUTOFF_BANK_OUTFLOW: "Zahlung nach Periodenende",
    GROSS_MARGIN_DROP: "Rohertragsmarge gesunken",
    OPERATING_MARGIN_DROP: "Betriebsmarge gesunken",
    NET_MARGIN_DROP: "Nettomarge gesunken",
    LOW_QUICK_RATIO_L2: "Liquidität 2. Grades unter 1",
    NEGATIVE_EQUITY: "Negatives Eigenkapital",
    HIGH_DEBT_RATIO: "Hoher Verschuldungsgrad",
    PERIOD_RATIO_SPIKE: "Starke Kennzahlenänderung",
    CONTRACT_PRICE_ABOVE: "Über Vertragspreis berechnet",
    CONTRACT_PRICE_BELOW: "Unter Vertragspreis berechnet",
    CONTRACT_ITEM_MISSING: "Position nicht im Vertrag",
  },
  metric: {
    GROSS_MARGIN: "Rohertragsmarge",
    OPERATING_MARGIN: "Betriebsmarge",
    NET_MARGIN: "Nettomarge",
    QUICK_RATIO_L2: "Liquidität 2. Grades",
    TOTAL_EQUITY: "Eigenkapital",
    DEBT_RATIO: "Verschuldungsgrad",
    CASH_RATIO: "Liquidität 1. Grades",
    CURRENT_RATIO: "Liquidität 3. Grades",
    EQUITY_RATIO: "Eigenkapitalquote",
    ASSET_TURNOVER: "Kapitalumschlag",
  },
  weekday: {
    SUNDAY: "Sonntag",
    MONDAY: "Montag",
    TUESDAY: "Dienstag",
    WEDNESDAY: "Mittwoch",
    THURSDAY: "Donnerstag",
    FRIDAY: "Freitag",
    SATURDAY: "Samstag",
  },
  side: {
    DEBIT: "Soll",
    CREDIT: "Haben",
  },
  findings: {
    UNUSUAL_JOURNAL_ENTRY: {
      title: "Auffällige Buchung",
      summary:
        "Buchung {{entryNumber}} vom {{entryDate}} über {{amount}} schlägt bei {{kindCount}} Prüfung(en) an.",
    },
    SUPPLIER_IBAN_CHANGE: {
      title: "Bankverbindung des Lieferanten geändert",
      summary:
        "Rechnung {{billNumber}} von {{supplierName}} nennt das Konto {{newIban}}, frühere Rechnungen nannten {{previousIban}}. Bestätigen Sie den Wechsel telefonisch beim Lieferanten, bevor Sie zahlen.",
    },
    UNPUBLISHED_SUPPLIER_IBAN: {
      title: "Rechnung zahlt auf ein nicht veröffentlichtes Konto",
      summary:
        "Rechnung {{billNumber}} von {{supplierName}} nennt das Konto {{newIban}}. Es steht nicht auf der veröffentlichten Kontenliste des Lieferanten (Stand {{verifiedOn}}). Zahlen Sie nur auf ein veröffentlichtes Konto, sonst haften Sie unter Umständen für seine Umsatzsteuer.",
    },
    SUSPICIOUS_SUPPLIER_PAYMENT: {
      title: "Auffällige Lieferantenzahlung",
      summarySplit:
        "{{billCount}} Rechnungen von {{supplierName}} innerhalb von {{windowDays}} Tagen ergeben zusammen {{combinedAmount}}. Jede liegt unter der Freigabegrenze von {{threshold}}.",
      summaryDuplicate:
        "{{supplierName}} hat {{amount}} innerhalb von {{windowDays}} Tagen zweimal berechnet ({{billNumber}}).",
    },
    UNRECORDED_LIABILITY: {
      title: "Mögliche nicht erfasste Verbindlichkeit",
      summaryBill:
        "Rechnung {{billNumber}} von {{supplierName}} ist vom {{issueDate}}, wurde aber erst am {{recordedDate}} erfasst, nach dem Periodenende am {{periodTo}}.",
      summaryBank:
        "Die Zahlung von {{amount}} an {{counterparty}} am {{recordedDate}} gehört womöglich in die Periode bis {{periodTo}}, ohne passende Rechnung oder Abgrenzung.",
    },
    MARGIN_DETERIORATION: {
      title: "Marge gesunken",
      summary:
        "{{metric}} ist von {{prior}} auf {{current}} gefallen ({{deltaBps}} Basispunkte).",
    },
    FINANCIAL_WEAKNESS: {
      title: "Finanzielle Schwäche",
      summaryQuickRatio:
        "Die Liquidität 2. Grades liegt bei {{current}}, unter {{threshold}}: Das kurzfristige Vermögen deckt die kurzfristigen Schulden nicht.",
      summaryNegativeEquity:
        "Das Eigenkapital ist mit {{current}} negativ: Die Schulden übersteigen das Vermögen.",
      summaryDebtRatio:
        "Der Verschuldungsgrad liegt bei {{current}}, über {{threshold}}.",
    },
    RATIO_ANOMALY: {
      title: "Starke Kennzahlenänderung",
      summary:
        "{{metric}} hat sich gegenüber der Vorperiode von {{prior}} auf {{current}} verändert ({{deltaPercent}}).",
    },
    CONTRACT_PRICE_MISMATCH: {
      title: "Preis weicht vom Vertrag ab",
      summary:
        "{{documentNumber}} von {{counterparty}} berechnet {{lineDescription}} mit {{billedPrice}}; Vertrag {{contractNumber}} sieht {{agreedPrice}} vor. Auswirkung {{amount}}.",
      summaryNotInContract:
        "{{documentNumber}} von {{counterparty}} berechnet {{lineDescription}} mit {{billedPrice}}, obwohl Vertrag {{contractNumber}} diese Position nicht enthält.",
    },
  },
  evidence: {
    agreedPrice: "Vertragspreis",
    billedPrice: "Berechneter Preis",
    contractNumber: "Vertrag",
    documentNumber: "Beleg",
    lineDescription: "Position",
    quantity: "Menge",
    account: "Konto",
    amount: "Betrag",
    billNumber: "Rechnung",
    billNumbers: "Rechnungen",
    changeBps: "Änderung (Basispunkte)",
    changePercent: "Änderung",
    combinedAmount: "Gesamtbetrag",
    counterparty: "Gegenpartei",
    current: "Aktuell",
    dayOfWeek: "Wochentag",
    entryDate: "Buchungsdatum",
    entryNumber: "Buchung",
    historicalCount: "Frühere Buchungen",
    issueDate: "Rechnungsdatum",
    mean: "Durchschnitt",
    median: "Median",
    metric: "Kennzahl",
    newIban: "Neue Bankverbindung",
    verifiedOn: "Register geprüft am",
    previousBill: "Frühere Rechnung",
    previousIban: "Frühere Bankverbindung",
    prior: "Vorher",
    recordedDate: "Erfasst am",
    side: "Seite",
    stddev: "Standardabweichung",
    supplier: "Lieferant",
    supplierTaxId: "Steuernummer des Lieferanten",
    threshold: "Grenzwert",
    windowDays: "Zeitfenster (Tage)",
    zScore: "Z-Wert",
  },
  fields: {
    approvalThreshold: "Freigabegrenze",
    companyId: "Firma",
    currency: "Währung",
    existingFindings: "Bereits bekannt",
    finding: "Befund",
    findingId: "Befund",
    findings: "Befunde",
    newFindings: "Neue Befunde",
    periodFrom: "Von",
    periodTo: "Bis",
    previousStatus: "Vorheriger Status",
    profileConfigured: "Länderprofil eingerichtet",
    profileId: "Länderprofil",
    resolutionNote: "Notiz",
    ruleCode: "Prüfung",
    scannedRules: "Durchgeführte Prüfungen",
    severity: "Schwere",
    skippedRules: "Übersprungene Prüfungen",
    status: "Status",
    summary: "Übersicht",
    targetStatus: "Neuer Status",
    total: "Gesamt",
  },
  placeholders: {
    approvalThreshold: "5000",
    periodFrom: "2026-01-01",
    periodTo: "2026-12-31",
    resolutionNote: "Was Sie geprüft und gefunden haben",
  },
  list: {
    title: "Prüfungen der Buchhaltung",
    titleShort: "Prüfungen",
    description:
      "Durchsucht die Bücher nach Wochenendbuchungen, geänderten Lieferanten-IBANs, gestückelten Rechnungen, verspäteten Verbindlichkeiten und sinkenden Margen. Jeder Befund verweist auf seine Belege.",
    success: "Befunde geladen",
    pickCompany: "Wählen Sie eine Firma, um ihre Prüfbefunde zu sehen.",
    scanAction: "Prüfung starten",
    reviewAction: "Bewerten",
    back: "Zurück",
    allRules: "Alle Prüfungen",
    allSeverities: "Alle Stufen",
    allStatuses: "Alle Status",
    openHigh: "Offen, hoch",
    openMedium: "Offen, mittel",
    openLow: "Offen, niedrig",
    investigating: "In Prüfung",
    resolvedValid: "Geprüft, in Ordnung",
    confirmedIssues: "Bestätigte Probleme",
    empty: "Keine Befunde. Starten Sie eine Prüfung für einen Zeitraum.",
    truncatedNotice:
      "{{shown}} von {{total}} Befunden. Grenzen Sie die Filter ein, um den Rest zu sehen.",
    draftTitle: "Grenzwerte im Entwurf",
    draftNotice:
      "Die Grenzwerte hinter diesen Prüfungen sind Entwürfe für Ihr Land. Lassen Sie sie von Ihrem Steuerberater bestätigen, bevor Sie sich auf ein sauberes Ergebnis verlassen.",
    ibanOnly: "Geänderte Lieferantenkonten kannst du weiterhin prüfen.",
    notConfiguredTitle: "Nicht eingerichtet",
    notConfiguredCountry:
      "Für das Land dieser Firma sind die Prüfungen noch nicht eingerichtet.",
    notConfiguredCurrency:
      "Für die Währung dieser Firma sind die Prüfungen noch nicht eingerichtet.",
    periodLabel: "Zeitraum",
    detectedLabel: "Gefunden am",
    reviewedAtLabel: "Bewertet am",
    resolutionNoteLabel: "Notiz zur Bewertung",
    affectedAccountsTitle: "Konten hinter der Veränderung",
    deltaLabel: "Veränderung",
  },
  scan: {
    title: "Prüfung starten",
    titleShort: "Prüfung",
    description:
      "Führt alle Prüfungen für einen Zeitraum aus. Ein bereits bewerteter Befund wird nie wieder geöffnet oder doppelt angelegt.",
    success: "Prüfung abgeschlossen",
  },
  resolve: {
    title: "Prüfbefund bewerten",
    titleShort: "Befund bewerten",
    description:
      "Legen Sie das Ergebnis eines Befunds mit einer Notiz fest. Jede Änderung speichert, wer sie wann gemacht hat.",
    success: "Befund aktualisiert",
  },
  errors: {
    validation: {
      title: "Ungültige Eingabe",
      description: "Prüfen Sie die Felder und versuchen Sie es erneut.",
    },
    unauthorized: {
      title: "Nicht angemeldet",
      description: "Melden Sie sich an, um die Prüfungen zu sehen.",
    },
    forbidden: {
      title: "Kein Zugriff",
      description:
        "Sie haben keine Berechtigung für die Prüfungen dieser Firma.",
    },
    notFound: {
      title: "Nicht gefunden",
      description: "Der Prüfbefund wurde nicht gefunden.",
    },
    conflict: {
      title: "Konflikt",
      description:
        "Der Befund wurde inzwischen geändert. Laden Sie neu und versuchen Sie es erneut.",
    },
    network: {
      title: "Netzwerkfehler",
      description: "Der Server ist nicht erreichbar. Versuchen Sie es erneut.",
    },
    server: {
      title: "Serverfehler",
      description: "Die Prüfungen sind unerwartet fehlgeschlagen.",
    },
    unknown: {
      title: "Unerwarteter Fehler",
      description: "Ein unerwarteter Fehler ist aufgetreten.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description:
        "Speichern oder verwerfen Sie Ihre Änderungen, bevor Sie die Seite verlassen.",
    },
    findingNotFound: "Der Prüfbefund wurde für diese Firma nicht gefunden.",
    invalidPeriod: "Das Startdatum muss am oder vor dem Enddatum liegen.",
    periodTooLong: "Eine Prüfung umfasst höchstens 10 Jahre.",
    noChange: "Der Befund hat diesen Status bereits.",
    noteRequired: "Notieren Sie, was Sie geprüft haben.",
    notConfiguredCountry:
      "Für das Land dieser Firma sind die Prüfungen noch nicht eingerichtet.",
    notConfiguredCurrency:
      "Für die Währung dieser Firma sind die Prüfungen noch nicht eingerichtet.",
  },
};
