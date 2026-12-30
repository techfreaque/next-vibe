import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Geldvorschau für 30, 60 und 90 Tage",
  titleShort: "Geldvorschau",
  description:
    "Sieh, wie viel Geld in 30, 60 und 90 Tagen voraussichtlich da ist. Öffne die Rechnungen und geschätzten Steuerzahlungen dahinter.",
  companyId: {
    label: "Unternehmen",
    description: "Unternehmen für die Liquiditätsprognose",
    placeholder: "Unternehmen auswählen",
  },
  asOfDate: {
    label: "Stichtag",
    description:
      "Bewertungsdatum für Anfangsbestand und Prognosehorizonte (UTC)",
    placeholder: "JJJJ-MM-TT",
  },
  currency: {
    label: "Währung",
    description:
      "Einzelne Berichtswährung (Währungen werden nie gemischt summiert)",
    placeholder: "Standardwährung",
  },
  usePaymentDelayAdjustment: {
    label: "Kundenzahlungsverzug berücksichtigen",
    description:
      "Verschiebt erwartete Forderungseingänge um den historischen Durchschnitt der Verzugstage je Kunde (0–90 Tage)",
  },
  tags: {
    finance: "Finanzen",
    cashForecast: "Liquiditätsprognose",
    planning: "Planung",
  },
  response: {
    company: "Unternehmen",
    currency: "Währung",
    asOfDate: "Stichtag",
    usePaymentDelayAdjustment: "Verzugsanpassung aktiv",
    startingCash: "Anfangsbestand",
    estimatedNetVatPayable: "Geschätzte USt-Zahllast",
    nextVatDueDate: "Nächste USt-Fälligkeit",
    customerDelaysAppliedCount: "Verschobene Forderungen",
    horizonDays: "Horizont (Tage)",
    endDate: "Enddatum",
    openingCash: "Anfangsbestand",
    expectedInflows: "Erwartete Einzahlungen",
    expectedOutflows: "Erwartete Auszahlungen",
    netFlow: "Netto-Cashflow",
    projectedClosingCash: "Prognostizierter Endbestand",
    minimumProjectedCash: "Minimaler Liquiditätsbestand",
    lowCashWarning: "Liquiditätswarnung",
    bucket: "Zeitfenster",
    inflows: "Einzahlungen",
    outflows: "Auszahlungen",
    itemCount: "Posten",
    openInvoicesCount: "Offene Rechnungen",
    openBillsCount: "Offene Lieferantenrechnungen",
    recurringSchedulesCount: "Abo-Pläne",
    glLinesCount: "Hauptbuchzeilen",
    id: "Ereignis-ID",
    kind: "Quelle",
    direction: "Richtung",
    sourceId: "Quell-ID",
    reference: "Belegnummer",
    counterparty: "Geschäftspartner",
    dueDate: "Fällig am",
    expectedDate: "Erwartet am",
    appliedDelayDays: "Verzug (Tage)",
    amount: "Betrag",
    confidence: "Sicherheit",
  },
  buckets: {
    overdue: "Überfällig",
    days_0_30: "0–30 Tage",
    days_31_60: "31–60 Tage",
    days_61_90: "61–90 Tage",
    beyond_90: "Über 90 Tage",
  },
  kinds: {
    AR_INVOICE: "Ausgangsrechnung",
    RECURRING_INVOICE: "Wiederkehrende Rechnung",
    AP_BILL: "Lieferantenrechnung",
    TAX_VAT_ESTIMATE: "Geschätzte USt",
  },
  directions: {
    inflow: "Einzahlung",
    outflow: "Auszahlung",
  },
  confidences: {
    committed: "Verbindlich",
    scheduled: "Geplant",
    estimated: "Geschätzt",
  },
  widget: {
    closingIncludesOverdue:
      "Der voraussichtliche Kontostand enthält auch überfällige Ein- und Auszahlungen.",
    back: "Zurück",
    selectCompany:
      "Wähle ein Unternehmen, um die Liquiditätsprognose für 30 / 60 / 90 Tage zu sehen.",
    selectCompanyHint:
      "Startet mit gebuchten Kassen- und Bankbeständen in einer einzelnen Währung.",
    horizonCardTitle: "{{days}}-Tage-Prognose",
    horizonClosingLabel: "Endbestand",
    horizonMinLabel: "Tiefstand: {{amount}}",
    horizonNetLabel: "Netto: {{amount}}",
    lowCashAlertTitle: "Negativer Liquiditätsbestand prognostiziert",
    lowCashAlertBody:
      "Laut Prognose sinkt die Liquidität innerhalb von 90 Tagen auf {{amount}}. Prüfe anstehende Auszahlungen und überfällige Forderungen.",
    excludedCurrencyTitle: "Andere Währungen ausgeschlossen",
    excludedCurrencyBody:
      "Um Währungsmischung zu vermeiden, sind Belege anderer Währungen nicht in den {{currency}}-Summen enthalten: {{details}}.",
    excludedCurrencyItem:
      "{{currency}} ({{invoices}} Rechnungen, {{bills}} Eingangsrechnungen, {{schedules}} Serienpläne, {{glLines}} Buchungszeilen)",
    delayAppliedNote:
      "Historischer Zahlungsverzug verschob {{count}} Forderung(en) auf Basis bezahlter Rechnungen.",
    delayDisabledNote:
      "Vertragliche Fälligkeitsdaten ohne historische Verzugsanpassung.",
    bucketTableTitle: "Cashflow nach Zeitfenster",
    itemsTableTitle: "Erwartete Zahlungen",
    filterAll: "Alle ({{count}})",
    filterInflows: "Einzahlungen ({{count}})",
    filterOutflows: "Auszahlungen ({{count}})",
    colBucket: "Zeitfenster",
    colInflows: "Einzahlungen",
    colOutflows: "Auszahlungen",
    colNetFlow: "Netto",
    colCount: "Posten",
    colSource: "Quelle",
    colReference: "Referenz",
    colCounterparty: "Partner",
    colDueDate: "Fällig",
    colExpectedDate: "Erwartet",
    colConfidence: "Sicherheit",
    colAmount: "Betrag",
    delayBadge: "+{{days}}T Verzug",
    emptyItems: "Keine erwarteten Zahlungsflüsse für diesen Filter.",
    downloadCsv: "CSV herunterladen",
    copyCsv: "CSV kopieren",
    copiedCsv: "Kopiert",
    copyFailed: "Kopieren fehlgeschlagen",
    openTaxCalendar: "Steuerkalender",
  },
  errors: {
    unauthorized: {
      title: "Nicht angemeldet",
      description: "Melde dich an, um die Liquiditätsprognose zu öffnen.",
    },
    forbidden: {
      title: "Zugriff verweigert",
      description:
        "Du hast keinen Zugriff auf die Liquiditätsprognose dieses Unternehmens.",
    },
    validation: {
      title: "Ungültige Parameter",
      description:
        "Gib ein gültiges Unternehmen, eine gültige Währung und ein gültiges Datum an.",
    },
    notFound: {
      title: "Unternehmen nicht gefunden",
      description: "Das angeforderte Unternehmen wurde nicht gefunden.",
    },
    conflict: {
      title: "Konflikt",
      description: "Die Liquiditätsprognose konnte nicht abgeschlossen werden.",
    },
    server: {
      title: "Serverfehler",
      description: "Fehler beim Berechnen der Liquiditätsprognose.",
    },
    network: {
      title: "Netzwerkfehler",
      description: "Server für die Liquiditätsprognose nicht erreichbar.",
    },
    unknown: {
      title: "Unerwarteter Fehler",
      description:
        "Ein unerwarteter Fehler ist beim Erstellen der Prognose aufgetreten.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Es liegen ungespeicherte Änderungen vor.",
    },
  },
  success: {
    title: "Liquiditätsprognose geladen",
    description: "30 / 60 / 90-Tage-Prognose erfolgreich berechnet.",
  },
};
