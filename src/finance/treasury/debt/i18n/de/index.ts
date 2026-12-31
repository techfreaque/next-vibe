import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    balancesByCurrency: "Darlehensstände je Währung",
  },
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
      "Was du noch schuldest, wann die nächste Rate fällig ist und was schon gebucht ist.",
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
      "Zeig deiner Steuerberatung diese Beträge, bevor du sie im Jahresabschluss verwendest.",
    booked: "Gebuchte Raten",
    nextDue: "Nächste Rate am",
    nextPayment: "Nächste Zahlung",
  },
  get: {
    title: "Kredit oder Leasingvertrag",
    titleShort: "Kredit oder Leasing",
    description:
      "Was du noch schuldest, die Vertragsbedingungen und alle Raten.",
  },
  create: {
    title: "Neuer Kredit oder Leasingvertrag",
    titleShort: "Neuer Kredit oder Leasing",
    description:
      "Trag die Vertragsdaten ein. Du siehst alle Raten vor dem Speichern.",
    success: "Gespeichert",
    previewSuccess: "Tilgungsplan-Vorschau berechnet",
    createdNotice: "{{facilityNumber}} mit {{count}} Raten.",
    previewNotice:
      "Vorschau für {{count}} Raten berechnet. Es wurden keine Daten gespeichert.",
    submitAction: "Speichern",
    previewAction: "Plan prüfen",
    detailsSection: "Aus deinem Vertrag",
    accountsSection: "Standard-Sachkonten (optional)",
    accountsHint:
      "Deine Buchhaltung kann die Konten auch später wählen, wenn sie die erste Rate bucht.",
    previewSection: "Deine Raten",
    previewEmpty:
      "Gib Betrag, Beginn und Anzahl der Monate ein, um alle Raten zu sehen.",
    previewSummary:
      "{{count}} Raten: {{principal}} plus {{interest}} Zinsen, zusammen {{total}}",
    selectAccount: "Konto auswählen",
    noAccountSelected: "Später wählen",
    viewFacilities: "Alle Kredite und Leasingverträge",
    postFirstAction: "Erste Rate buchen",
    readOnlyNotice:
      "Du kannst das Hauptbuch für Finanzierungen dieses Unternehmens nur lesen.",
    back: "Zurück",
    moreSection: "Schlussrate, Währung und Konten",
  },
  postInstalment: {
    title: "Rate buchen",
    titleShort: "Rate buchen",
    description:
      "Bucht Tilgung, Zinsen und die Zahlung von deinem Bankkonto in einem Schritt.",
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
    amortizationMethod: "Wie zahlst du zurück?",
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
    totalPayment: "Du zahlst",
    closingBalance: "Offen danach",
    journalEntryId: "Journaleintrag-ID",
    journalEntryNumber: "Journaleintrag",
    postedAt: "Gebucht am",
    total: "Gesamt",
    facilities: "Darlehensverträge",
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
        "Melde dich an, um die Darlehens- und Leasingpläne zu öffnen.",
    },
    validation: {
      title: "Ungültige Finanzierungsdaten",
      description:
        "Prüfe Darlehensbetrag, Restwert, Zinssatz, Termine, Laufzeit und Sachkonten.",
    },
    forbidden: {
      title: "Zugriff verweigert",
      description:
        "Deine Rolle in diesem Unternehmen erlaubt diese Aktion nicht.",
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
        "Du hast ungespeicherte Änderungen im Finanzierungsformular.",
    },
    invalidSchedule:
      "Der Kapitalbetrag muss positiv sein (max. 2 Dezimalstellen), der Restwert darf ihn nicht übersteigen, das Startdatum muss JJJJ-MM-TT sein und die Laufzeit 1–360 Monate.",
    invalidAccounts:
      "Alle konfigurierten Sachkonten müssen aktive, bebuchbare und unterschiedliche Konten dieses Unternehmens sein.",
    missingAccounts:
      "Verbindlichkeits-, Zinsaufwands- (bei Zinsen > 0) und Bank-/Verrechnungskonto sind zum Buchen erforderlich.",
    missingInstalmentTarget: "Gib eine Raten-ID oder eine Ratennummer an.",
    facilityNotFound: "Finanzierung für dieses Unternehmen nicht gefunden.",
    facilityCancelled:
      "Für eine stornierte Finanzierung können keine Raten gebucht werden.",
    instalmentNotFound: "Rate für diese Finanzierung nicht gefunden.",
    alreadyPosted: "Diese Rate wurde bereits im Hauptbuch gebucht.",
    instalmentNotScheduled:
      "Es können nur geplante Raten im Hauptbuch gebucht werden.",
    invalidPostingDate:
      "Gib ein gültiges Buchungsdatum im Format JJJJ-MM-TT ein.",
    periodClosed:
      "Keine offene Buchungsperiode deckt das gewählte Buchungsdatum ab.",
    exchangeRateRequired:
      "Ein Wechselkurs ist erforderlich, wenn die Vertragswährung von der Unternehmenswährung abweicht.",
    invalidJournalEntry:
      "Die erzeugten Buchungszeilen sind nicht ausgeglichen.",
  },
};
