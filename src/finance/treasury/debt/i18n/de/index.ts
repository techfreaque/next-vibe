import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    finance: "finanzen",
    treasury: "treasury",
    debt: "kredite",
    leases: "leasing",
  },
  facilityType: {
    BANK_LOAN: "Bankdarlehen",
    SHAREHOLDER_LOAN: "Gesellschafterdarlehen",
    FINANCE_LEASE: "Finanzierungsleasing",
    OPERATING_LEASE: "Operatives Leasing",
  },
  amortizationMethod: {
    ANNUITY: "Jeden Monat gleich viel",
    LINEAR_PRINCIPAL: "Gleiche Tilgung, sinkende Zinsen",
    INTEREST_ONLY: "Nur Zinsen, Tilgung am Ende",
  },
  dayCountBasis: {
    "30_360": "Jeder Monat zählt 30 Tage (30/360)",
    ACT_365: "Echte Tage, Jahr mit 365 (ACT/365)",
    ACT_360: "Echte Tage, Jahr mit 360 (ACT/360)",
  },
  facilityStatus: {
    ACTIVE: "Aktiv",
    PAID_OFF: "Vollständig getilgt",
    CANCELLED: "Storniert",
  },
  instalmentStatus: {
    CANCELLED: "Storniert",
    SCHEDULED: "Geplant",
    POSTED: "Gebucht",
    SKIPPED: "Übersprungen",
  },
  list: {
    title: "Kredite und Leasing",
    titleShort: "Kredite und Leasing",
    description:
      "Was Sie noch schulden, wann die nächste Rate fällig ist und was schon gebucht ist.",
    success: "Finanzierungen geladen",
    empty: "Noch keine Kredite oder Leasingverträge.",
    createAction: "Neuer Kredit oder Leasing",
    postInstalmentAction: "Rate buchen",
    remainingPrincipal: "Noch zu tilgen",
    remainingInterest: "Künftige Zinsen",
    totalScheduledOutflow: "Alle künftigen Zahlungen",
    progress: "{{posted}} von {{total}} gebucht",
    instalmentsTitle: "Raten",
    leaseSectionTitle: "Leasing im Jahresabschluss (Entwurf)",
    leaseDraftNotice:
      "Zeigen Sie diese Beträge Ihrer Steuerberatung, bevor Sie sie im Jahresabschluss verwenden.",
    booked: "Gebuchte Raten",
    nextDue: "Nächste Rate am",
    nextPayment: "Nächste Zahlung",
  },
  get: {
    title: "Kredit oder Leasingvertrag",
    titleShort: "Kredit oder Leasing",
    description:
      "Was Sie noch schulden, die Bedingungen und jede einzelne Rate.",
  },
  create: {
    title: "Neuer Kredit oder Leasingvertrag",
    titleShort: "Neuer Kredit oder Leasing",
    description:
      "Tragen Sie die Daten aus dem Vertrag ein. Sie sehen jede Rate, bevor Sie speichern.",
    success: "Gespeichert",
    previewSuccess: "Tilgungsplan-Vorschau berechnet",
    createdNotice: "{{facilityNumber}} mit {{count}} Raten.",
    previewNotice:
      "Vorschau für {{count}} Raten berechnet. Es wurden keine Daten gespeichert.",
    submitAction: "Speichern",
    previewAction: "Plan prüfen",
    detailsSection: "Aus Ihrem Vertrag",
    accountsSection: "Standard-Sachkonten (optional)",
    accountsHint:
      "Die Konten kann Ihre Buchhaltung auch später wählen, wenn die erste Rate gebucht wird.",
    previewSection: "Ihre Raten",
    previewEmpty:
      "Geben Sie Betrag, Beginn und Anzahl der Monate ein, um jede Rate zu sehen.",
    previewSummary:
      "{{count}} Raten: {{principal}} plus {{interest}} Zinsen, zusammen {{total}}",
    selectAccount: "Konto auswählen",
    noAccountSelected: "Später wählen",
    viewFacilities: "Alle Kredite und Leasingverträge",
    postFirstAction: "Erste Rate buchen",
    readOnlyNotice:
      "Sie haben nur Lesezugriff auf das Treasury-Hauptbuch dieses Unternehmens.",
    back: "Zurück",
    moreSection: "Schlussrate, Währung und Konten",
  },
  postInstalment: {
    title: "Rate buchen",
    titleShort: "Rate buchen",
    description:
      "Bucht Tilgung, Zinsen und die Zahlung von Ihrer Bank in einem Schritt.",
    success: "Rate gebucht",
    postedNotice:
      "Rate {{number}} von {{facilityNumber}} ist Buchung {{entryNumber}}.",
    paidOffNotice: "Das war die letzte Rate. Alles ist abbezahlt.",
    submitAction: "Rate buchen",
    detailsSection: "Welche Rate und wann?",
    accountsSection: "Konten",
    accountsHint: "Beim Kredit gespeicherte Konten sind schon ausgefüllt.",
    openJournal: "Journaleintrag öffnen",
    viewFacilities: "Zurück zu Krediten und Leasing",
    back: "Zurück",
    whichLoan: "Kredit oder Leasingvertrag",
    chooseLoan: "Vertrag wählen",
    whichInstalment: "Rate",
    chooseInstalment: "Rate wählen",
    chooseAccount: "Konto wählen",
  },
  fields: {
    companyId: "Unternehmen",
    facilityId: "Finanzierungs-ID",
    facilityNumber: "Nummer",
    facilityType: "Art",
    amortizationMethod: "Wie zahlen Sie zurück?",
    dayCountBasis: "Zinstage",
    name: "Bezeichnung",
    lenderName: "Bank oder Leasinggesellschaft",
    currency: "Währung",
    principalAmount: "Betrag",
    annualInterestRatePercent: "Zinsen pro Jahr (%)",
    startDate: "Startdatum",
    termMonths: "Laufzeit in Monaten",
    residualValue: "Schlussrate am Ende",
    liabilityAccountId: "Kreditkonto",
    interestExpenseAccountId: "Zinskonto",
    cashAccountId: "Bezahlt von",
    status: "Status",
    dryRun: "Nur Vorschau (Dry-Run)",
    instalmentId: "Raten-ID",
    instalmentNumber: "#",
    dueDate: "Fälligkeitsdatum",
    postingDate: "Bezahlt am",
    exchangeRate: "Wechselkurs",
    openingBalance: "Offen vorher",
    principalPayment: "Tilgung",
    interestPayment: "Zinsen",
    totalPayment: "Sie zahlen",
    closingBalance: "Offen danach",
    journalEntryId: "Journaleintrag-ID",
    journalEntryNumber: "Journaleintrag",
    postedAt: "Gebucht am",
    total: "Gesamt",
    facilities: "Verträge",
    instalments: "Raten",
    currencyTotals: "Summen je Währung",
    totalPrincipal: "Gesamttilgung",
    totalInterest: "Gesamtzinsen",
    totalPayments: "Gesamtzahlungen",
    remainingInstalments: "Offene Raten",
    presentValue: "Leasingschuld heute",
    initialRouAsset: "Wert des Nutzungsrechts",
    monthlyRouAmortization: "Abschreibung pro Monat",
    finalMonthRouAmortization: "Abschreibung im letzten Monat",
    totalLeasePayments: "Alle Leasingzahlungen",
    totalInterestUnwinding: "Zinsen über die ganze Laufzeit",
    impliedMonthlyPayment: "Rate pro Monat",
  },
  placeholders: {
    name: "z. B. Betriebsmittelkredit 2026",
    lenderName: "z. B. Hausbank / Erste Leasing",
    currency: "EUR",
    startDate: "2026-01-01",
    postingDate: "2026-02-01",
    exchangeRate: "1.0000",
  },
  errors: {
    unauthorized: {
      title: "Anmeldung erforderlich",
      description:
        "Melden Sie sich an, um auf Darlehens- und Leasingpläne zuzugreifen.",
    },
    validation: {
      title: "Ungültige Finanzierungsdaten",
      description:
        "Prüfen Sie Kapitalbetrag, Restwert, Zinssatz, Daten, Laufzeit und Sachkonten.",
    },
    forbidden: {
      title: "Zugriff verweigert",
      description:
        "Sie haben keine Berechtigung für diese Aktion in diesem Unternehmen.",
    },
    notFound: {
      title: "Nicht gefunden",
      description:
        "Die angeforderte Finanzierung oder Rate wurde nicht gefunden.",
    },
    conflict: {
      title: "Buchungskonflikt",
      description:
        "Diese Rate wurde bereits gebucht, storniert oder liegt in einer geschlossenen Periode.",
    },
    server: {
      title: "Serverfehler",
      description:
        "Darlehens- und Leasingpläne können derzeit nicht verarbeitet werden.",
    },
    unknown: {
      title: "Unerwarteter Fehler",
      description:
        "Bei der Verarbeitung der Finanzierungspläne ist ein unerwarteter Fehler aufgetreten.",
    },
    network: {
      title: "Netzwerkfehler",
      description:
        "Verbindung bei der Verarbeitung der Finanzierungspläne unterbrochen.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description:
        "Sie haben ungespeicherte Änderungen in diesem Finanzierungsformular.",
    },
    invalidSchedule:
      "Der Kapitalbetrag muss positiv sein (max. 2 Dezimalstellen), der Restwert darf ihn nicht übersteigen, das Startdatum muss JJJJ-MM-TT sein und die Laufzeit 1–360 Monate.",
    invalidAccounts:
      "Alle konfigurierten Sachkonten müssen aktive, bebuchbare und unterschiedliche Konten dieses Unternehmens sein.",
    missingAccounts:
      "Verbindlichkeits-, Zinsaufwands- (bei Zinsen > 0) und Bank-/Verrechnungskonto sind zum Buchen erforderlich.",
    missingInstalmentTarget:
      "Geben Sie entweder eine Raten-ID oder eine Ratennummer an.",
    facilityNotFound: "Finanzierung für dieses Unternehmen nicht gefunden.",
    facilityCancelled:
      "Für eine stornierte Finanzierung können keine Raten gebucht werden.",
    instalmentNotFound: "Rate für diese Finanzierung nicht gefunden.",
    alreadyPosted: "Diese Rate wurde bereits im Hauptbuch gebucht.",
    instalmentNotScheduled:
      "Es können nur geplante Raten im Hauptbuch gebucht werden.",
    invalidPostingDate:
      "Geben Sie ein gültiges Buchungsdatum im Format JJJJ-MM-TT ein.",
    periodClosed:
      "Keine offene Buchungsperiode deckt das gewählte Buchungsdatum ab.",
    exchangeRateRequired:
      "Ein Wechselkurs ist erforderlich, wenn die Vertragswährung von der Unternehmenswährung abweicht.",
    invalidJournalEntry:
      "Die erzeugten Buchungszeilen sind nicht ausgeglichen.",
  },
};
