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
    ANNUITY: "Annuität (gleiche Rate)",
    LINEAR_PRINCIPAL: "Linear (gleiche Tilgung)",
    INTEREST_ONLY: "Endfällig / nur Zinsen",
  },
  dayCountBasis: {
    "30_360": "30/360",
    ACT_365: "ACT/365",
    ACT_360: "ACT/360",
  },
  facilityStatus: {
    ACTIVE: "Aktiv",
    PAID_OFF: "Vollständig getilgt",
    CANCELLED: "Storniert",
  },
  instalmentStatus: {
    SCHEDULED: "Geplant",
    POSTED: "Gebucht",
    SKIPPED: "Übersprungen",
  },
  list: {
    title: "Darlehen & Leasingverbindlichkeiten",
    titleShort: "Darlehen & Leasing",
    description:
      "Verwalten Sie Bankdarlehen, Gesellschafterdarlehen sowie Finanzierungs- und operative Leasingpläne samt Restsalden und Hauptbuchungen.",
    success: "Finanzierungen geladen",
    empty:
      "Für dieses Unternehmen wurden noch keine Darlehen oder Leasingverbindlichkeiten erfasst.",
    createAction: "Neues Darlehen / Leasing",
    postInstalmentAction: "Rate buchen",
    openJournal: "Buchung öffnen",
    allTypes: "Alle Finanzierungsarten",
    allStatuses: "Alle Status",
    back: "Zurück",
    pickCompany:
      "Wählen Sie ein Unternehmen aus, um Darlehens- und Leasingpläne anzuzeigen.",
    currencyTotalsTitle: "Restverbindlichkeiten nach Währung",
    currencyTotalsHint:
      "Salden werden strikt pro Währung gruppiert und niemals über gemischte Währungen summiert.",
    facilitiesCount: "{{active}} aktiv / {{total}} gesamt",
    remainingPrincipal: "Resttilgung",
    remainingInterest: "Restzinsen",
    totalScheduledOutflow: "Geplanter Mittelabfluss",
    nextDueLabel: "Nächste Fälligkeit: #{{number}} am {{date}} ({{amount}})",
    noUpcomingInstalment: "Keine offenen geplanten Raten",
    progress: "{{posted}} / {{total}} gebucht",
    instalmentsTitle: "Tilgungs- und Zinsplan",
    leaseDraftBadge:
      "Entwurf eines Bilanzierungsplans — Prüfung durch Steuerberatung erforderlich",
    leaseSectionTitle: "Leasingverbindlichkeit & ROU-Übersicht (Entwurf)",
    leaseDraftNotice:
      "Entwurf der IFRS-16-/HGB-Leasingverbindlichkeit und des Nutzungsrechts (ROU). Klassifizierung und Diskontierungszinssatz vor dem Abschluss mit der Steuerberatung abstimmen.",
  },
  create: {
    title: "Darlehens- oder Leasingplan erstellen",
    titleShort: "Neues Darlehen / Leasing",
    description:
      "Erfassen Sie ein Darlehen oder Leasing mit centgenauem Annuitäten-, linearem oder endfälligem Tilgungsplan.",
    success: "Finanzierung erstellt",
    previewSuccess: "Tilgungsplan-Vorschau berechnet",
    createdNotice:
      "Finanzierung {{facilityNumber}} mit {{count}} Raten erstellt.",
    previewNotice:
      "Vorschau für {{count}} Raten berechnet. Es wurden keine Daten gespeichert.",
    submitAction: "Finanzierung anlegen",
    previewAction: "Plan prüfen",
    detailsSection: "Vertrags- und Tilgungsdaten",
    accountsSection: "Standard-Sachkonten (optional)",
    accountsHint:
      "Konten können jetzt hinterlegt oder später beim Buchen einer Rate angegeben werden.",
    previewSection: "Centgenaue Tilgungsvorschau",
    previewEmpty:
      "Geben Sie einen positiven Betrag, ein gültiges Startdatum (JJJJ-MM-TT) und die Laufzeit (1–360 Monate) ein.",
    previewSummary:
      "{{count}} Raten · Tilgung {{principal}} · Zinsen {{interest}} · Gesamt {{total}}",
    selectAccount: "Konto auswählen",
    noAccountSelected: "Noch nicht zugewiesen",
    viewFacilities: "Alle Darlehen & Leasingverträge",
    postFirstAction: "Rate #1 buchen",
    readOnlyNotice:
      "Sie haben nur Lesezugriff auf das Treasury-Hauptbuch dieses Unternehmens.",
    back: "Zurück",
  },
  postInstalment: {
    title: "Darlehens- oder Leasingrate im Hauptbuch buchen",
    titleShort: "Rate buchen",
    description:
      "Bucht eine geplante Rate atomar ins Hauptbuch (Soll Verbindlichkeit + Soll Zinsaufwand / Haben Bank oder Verbindlichkeit).",
    success: "Rate im Hauptbuch gebucht",
    postedNotice:
      "Rate #{{number}} von {{facilityNumber}} als Buchung {{entryNumber}} gebucht.",
    paidOffNotice:
      "Alle Raten sind gebucht — der Status lautet nun Vollständig getilgt.",
    submitAction: "Im Hauptbuch buchen",
    detailsSection: "Rate & Buchungsdatum",
    accountsSection: "Sachkonten überschreiben (optional)",
    accountsHint:
      "Leer lassen, um die Konten der Finanzierung zu nutzen. Bei abweichender Währung ist ein Wechselkurs erforderlich.",
    openJournal: "Journaleintrag öffnen",
    viewFacilities: "Zurück zu Darlehen & Leasing",
    back: "Zurück",
  },
  fields: {
    companyId: "Unternehmen",
    facilityId: "Finanzierungs-ID",
    facilityNumber: "Vertragsnummer",
    facilityType: "Finanzierungsart",
    amortizationMethod: "Tilgungsmethode",
    dayCountBasis: "Zinsmethode",
    name: "Bezeichnung",
    lenderName: "Kreditgeber / Leasinggeber",
    currency: "Währung",
    principalAmount: "Kapitalbetrag",
    annualInterestRatePercent: "Jahreszinssatz (%)",
    startDate: "Startdatum (JJJJ-MM-TT)",
    termMonths: "Laufzeit (Monate)",
    residualValue: "Restwert / Schlussrate",
    liabilityAccountId: "Verbindlichkeitskonto",
    interestExpenseAccountId: "Zinsaufwandskonto",
    cashAccountId: "Bank- / Verrechnungskonto",
    status: "Status",
    dryRun: "Nur Vorschau (Dry-Run)",
    instalmentId: "Raten-ID",
    instalmentNumber: "#",
    dueDate: "Fälligkeitsdatum",
    postingDate: "Buchungsdatum",
    exchangeRate: "Wechselkurs (zur Hauswährung)",
    openingBalance: "Anfangssaldo",
    principalPayment: "Tilgung",
    interestPayment: "Zinsen",
    totalPayment: "Gesamtrate",
    closingBalance: "Endsaldo",
    journalEntryId: "Journaleintrag-ID",
    journalEntryNumber: "Journaleintrag",
    postedAt: "Gebucht am",
    total: "Gesamt",
    facilities: "Finanzierungen",
    instalments: "Raten",
    currencyTotals: "Summen je Währung",
    totalPrincipal: "Gesamttilgung",
    totalInterest: "Gesamtzinsen",
    totalPayments: "Gesamtzahlungen",
    remainingInstalments: "Offene Raten",
    presentValue: "Barwert Leasingverbindlichkeit",
    initialRouAsset: "Anfangswert Nutzungsrecht (ROU)",
    monthlyRouAmortization: "Monatliche ROU-Abschreibung",
    finalMonthRouAmortization: "ROU-Abschreibung letzter Monat",
    totalLeasePayments: "Summe Leasingraten",
    totalInterestUnwinding: "Summe Zinsaufwand",
    impliedMonthlyPayment: "Kalkulatorische Monatsrate",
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
