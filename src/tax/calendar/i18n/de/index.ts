import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Steuertermine",
  titleShort: "Steuertermine",
  description:
    "Sieh, was fällig ist, bis wann du es einreichen musst und wo du die Meldung vorbereiten kannst.",
  companyId: {
    label: "Unternehmen",
    description: "Unternehmen für den gesetzlichen Steuerterminkalender",
    placeholder: "Unternehmen auswählen",
  },
  asOfDate: {
    label: "Stand",
    description: "Bezugsdatum für die Statusberechnung der Fristen (UTC)",
    placeholder: "JJJJ-MM-TT",
  },
  horizonDays: {
    label: "Vorausschau",
    description: "Vorschauzeitraum in Tagen für gesetzliche Pflichten (30–400)",
    placeholder: "120",
  },
  tags: {
    tax: "Steuern",
    calendar: "Steuerkalender",
    compliance: "Compliance",
  },
  response: {
    company: "Unternehmen",
    country: "Länderprofil",
    genericProfile: "Allgemeines Steuerprofil (geschätzte Fristen)",
    taxRegime: "Steuerregime",
    asOfDate: "Stichtag",
    horizonDays: "Zeitraum (Tage)",
    windowFrom: "Fensterbeginn",
    windowTo: "Fensterende",
    disclaimer: "Gesetzlicher Hinweis",
    total: "Pflichten gesamt",
    overdueCount: "Überfällig",
    dueSoonCount: "Bald fällig",
    upcomingCount: "Anstehend",
    preparedCount: "Vorbereitet",
    filedCount: "Eingereicht",
    id: "Pflicht-ID",
    kind: "Steuerpflicht",
    periodLabel: "Zeitraum",
    periodFrom: "Zeitraum von",
    periodTo: "Zeitraum bis",
    statutoryDate: "Gesetzliche Frist",
    dueDate: "Fälligkeitsdatum",
    shiftedFromWeekend: "Wochenendverschiebung",
    daysUntilDue: "Tage bis Fälligkeit",
    status: "Status",
    filingId: "Meldungs-ID",
    submittedAt: "Eingereicht am",
    receiptReference: "Eingangsreferenz",
    toolAlias: "Zielwerkzeug",
    formCode: "Formular",
    ruleNote: "Gesetzliche Grundlage",
  },
  disclaimer:
    "Der Kalender richtet sich nach den gesetzlichen Standardregeln. Klär individuelle Fristverlängerungen, Wahlrechte für Quartalsmeldungen und Feiertage mit deiner Steuerberatung.",
  kinds: {
    VAT_RETURN: "Umsatzsteuervoranmeldung",
    VAT_CONTROL_STATEMENT: "Kontrollmeldung zur Umsatzsteuer",
    EC_SALES_LIST: "Zusammenfassende Meldung",
    ANNUAL_INCOME_TAX: "Jährliche Steuererklärung",
    FINANCIAL_STATEMENTS: "Jahresabschluss",
    QUARTERLY_TAX_ADVANCE: "Vierteljährliche Steuervorauszahlung",
  },
  statuses: {
    OVERDUE: "Überfällig",
    DUE_SOON: "Bald fällig",
    PREPARED: "Vorbereitet",
    UPCOMING: "Anstehend",
    FILED: "Eingereicht",
  },
  widget: {
    back: "Zurück",
    selectCompany: "Wähle ein Unternehmen, um dessen Steuerkalender zu sehen.",
    selectCompanyHint:
      "Fristen passen sich automatisch an Länderprofil und aktives Steuerregime an.",
    windowRange: "{{from}} – {{to}}",
    disclaimerTitle: "Planungshinweis",
    filterAll: "Alle ({{count}})",
    filterAction: "Noch zu erledigen ({{count}})",
    filterFiled: "Eingereicht ({{count}})",
    colObligation: "Was",
    colPeriod: "Für",
    colDueDate: "Fällig",
    colStatus: "Status",
    colAction: "Aktion",
    weekendShifted:
      "Vom {{statutory}} verschoben, da der Termin auf ein Wochenende fällt.",
    daysOverdue: "{{days}} überfällig",
    dueToday: "Heute fällig",
    filedOn: "Eingereicht {{date}}",
    emptyFiltered:
      "Keine Steuerpflichten für den gewählten Filter in diesem Zeitraum.",
    openDraft: "Vorbereiten",
    openFilings: "Meldungen öffnen",
    downloadCsv: "CSV herunterladen",
    copyCsv: "CSV kopieren",
    copiedCsv: "Kopiert",
    copyFailed: "Kopieren fehlgeschlagen",
    horizonPreset: "{{days}} Tage",
  },
  errors: {
    unauthorized: {
      title: "Nicht angemeldet",
      description: "Melde dich an, um den Steuerkalender zu sehen.",
    },
    forbidden: {
      title: "Zugriff verweigert",
      description:
        "Du hast keinen Zugriff auf den Steuerkalender dieses Unternehmens.",
    },
    validation: {
      title: "Ungültige Parameter",
      description:
        "Wähle ein gültiges Unternehmen und ein gültiges Datum. Gib einen Zeitraum von 30 bis 400 Tagen an.",
    },
    notFound: {
      title: "Unternehmen nicht gefunden",
      description: "Das angeforderte Unternehmen wurde nicht gefunden.",
    },
    conflict: {
      title: "Konflikt",
      description:
        "Die Steuerkalender-Anfrage konnte nicht abgeschlossen werden.",
    },
    server: {
      title: "Serverfehler",
      description: "Der Steuerterminkalender konnte nicht berechnet werden.",
    },
    network: {
      title: "Netzwerkfehler",
      description: "Server für den Steuerterminkalender nicht erreichbar.",
    },
    unknown: {
      title: "Unerwarteter Fehler",
      description:
        "Beim Erstellen des Steuerkalenders ist ein unerwarteter Fehler aufgetreten.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Das Formular enthält ungespeicherte Änderungen.",
    },
  },
  success: {
    title: "Steuerkalender geladen",
    description: "Gesetzliche Steuerpflichten erfolgreich berechnet.",
  },
};
