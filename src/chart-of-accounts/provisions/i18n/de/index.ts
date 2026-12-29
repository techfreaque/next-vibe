import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    provisions: "rueckstellungen",
    impairment: "wertberichtigungen",
    accounting: "buchhaltung",
  },
  list: {
    title: "Rückstellungen",
    titleShort: "Rückstellungen",
    description:
      "Beträge, die du für erwartete Belastungen in der Buchhaltung erfasst, etwa für unbezahlte Rechnungen, Garantiefälle, Steuern, Urlaub oder Rechtsstreitigkeiten.",
    success: "Rückstellungsregister geladen",
    empty: "Noch nichts zurückgestellt",
    createAction: "Neue Rückstellung",
    reconciliationTitle: "Stimmt die Liste mit den Büchern überein?",
    registerRemaining: "In dieser Liste",
    glNetCredit: "In den Büchern",
    variance: "Unterschied",
    agingDisclaimer:
      "Je älter eine Rechnung ist, desto mehr wird zurückgestellt. Frag deine Steuerberatung, was das Finanzamt anerkennt.",
    createFromAgingAction: "Diesen Betrag zurückstellen",
    eventsHistoryTitle: "Verlauf",
    noEvents: "Ein Entwurf. Er steht noch nicht in den Büchern.",
    actionPost: "Buchen",
    actionIncrease: "Erhöhen",
    actionUtilize: "Verbrauchen",
    actionRelease: "Auflösen",
    effectiveDateLabel: "Gebucht am",
  },
  get: {
    title: "Rückstellung",
    titleShort: "Rückstellung",
    description:
      "Was zurückgestellt wurde, warum, und was seitdem damit geschah.",
  },
  badDebt: {
    title: "Vorschlag aus unbezahlten Rechnungen",
    titleShort: "Vorschlag aus unbezahlten Rechnungen",
    description:
      "Hier siehst du, wie viel du für mögliche Zahlungsausfälle einplanen solltest. Je älter die Rechnung, desto höher der Betrag.",
    empty: "Keine lange überfälligen Rechnungen",
    emptyHint:
      "Keine Rechnung ist mehr als 90 Tage überfällig. Du musst nichts zurückstellen.",
    otherCurrencies: "Rechnungen in anderen Währungen",
    tier: "{{rate}} % von {{overdue}} sind {{amount}}",
  },
  create: {
    title: "Neue Rückstellung",
    titleShort: "Neue Rückstellung",
    description:
      "Erfasse eine Rückstellung für erwartete Kosten. Sie bleibt im Entwurf, bis du sie buchst.",
    success: "Rückstellungsentwurf erstellt",
    createdNotice:
      "{{provisionNumber}} ist ein Entwurf. Prüfe ihn und buche ihn dann.",
    submitAction: "Entwurf speichern",
    detailsSection: "Angaben zur Rückstellung",
    accountsSection: "Konten",
    datesSection: "Betrag und Daten",
    selectAccount: "Konto auswählen",
    viewProvisions: "Alle Rückstellungen",
    postNowAction: "Jetzt buchen",
    readOnlyNotice:
      "Du hast nur Lesezugriff auf das Hauptbuch dieses Unternehmens.",
    back: "Zurück",
  },
  action: {
    title: "Rückstellung buchen oder ändern",
    titleShort: "Rückstellungsaktion",
    description:
      "Die Änderung wird sofort gebucht: Kosten sind eingetreten, du erhöhst die Rückstellung oder brauchst den Betrag nicht mehr.",
    success: "Gebucht",
    idempotentNotice:
      "{{eventType}} war schon als {{journalEntryNumber}} gebucht. Nichts wurde doppelt gebucht.",
    appliedNotice:
      "{{provisionNumber}}: {{eventType}}, gebucht als {{journalEntryNumber}}.",
    submitAction: "Buchen",
    detailsSection: "Was ist passiert",
    accountingSection: "Konto",
    selectCounterAccount: "Gegenkonto auswählen",
    counterAccountHint:
      "Wähle beim Verbrauch der Rückstellung das Gegenkonto. Wenn du sie auflöst und das Feld leer lässt, gilt das ursprüngliche Aufwandskonto.",
    viewProvisions: "Alle Rückstellungen",
    openJournal: "Journaleintrag öffnen",
    readOnlyNotice:
      "Du hast nur Lesezugriff auf das Hauptbuch dieses Unternehmens.",
    back: "Zurück",
    generateKeyAction: "Neuer Schlüssel",
  },
  kind: {
    BAD_DEBT_ALLOWANCE: "Kunden zahlen vielleicht nicht",
    INVENTORY_IMPAIRMENT: "Vorräte haben an Wert verloren",
    ASSET_IMPAIRMENT: "Anlagen haben an Wert verloren",
    LEGAL_PROVISION: "Rechtsstreit",
    WARRANTY_PROVISION: "Garantiefälle",
    TAX_PROVISION: "Steuern",
    UNUSED_VACATION_PROVISION: "Nicht genommener Urlaub",
    OTHER_PROVISION: "Sonstiges",
  },
  status: {
    DRAFT: "Entwurf",
    POSTED: "Gebucht",
    PARTIALLY_RELEASED: "Teilweise aufgelöst",
    RELEASED: "Aufgelöst",
    UTILIZED: "Verbraucht",
  },
  eventType: {
    POST: "Erstmals zurückstellen",
    INCREASE: "Mehr zurückstellen",
    UTILIZE: "Kosten eingetreten, verbrauchen",
    RELEASE: "Nicht mehr nötig, auflösen",
  },
  fields: {
    companyId: "Unternehmen",
    provisionId: "Rückstellungs-ID",
    provisionNumber: "Rückstellungsnummer",
    kind: "Art",
    status: "Status",
    title: "Titel",
    description: "Beschreibung",
    basisSummary: "So berechnet",
    counterpartyName: "Kunde oder Lieferant",
    sourceDocumentRef: "Belegnummer",
    currency: "Währung",
    originalAmountCents: "Ursprungsbetrag (Cent)",
    releasedAmountCents: "Aufgelöst (Cent)",
    utilizedAmountCents: "Verbraucht (Cent)",
    remainingAmountCents: "Restbetrag (Cent)",
    expenseAccountId: "Aufwandskonto",
    provisionAccountId: "Konto der Rückstellung",
    effectiveDate: "Buchen am",
    reviewDate: "Wieder prüfen am",
    asOfDate: "Stichtag",
    tier91To180RatePercent: "91 bis 180 Tage überfällig (%)",
    tier181To365RatePercent: "181 bis 365 Tage überfällig (%)",
    tierOver365RatePercent: "Mehr als 365 Tage überfällig (%)",
    eventType: "Was ist passiert",
    eventDate: "Datum",
    amountCents: "Betrag (Cent)",
    counterAccountId: "Gegenkonto",
    notes: "Notizen",
    idempotencyKey: "Idempotenzschlüssel",
    journalEntryNumber: "Buchungsnummer",
    total: "Gesamt",
    provisions: "Rückstellungen",
    reconciliationByCurrency: "Abstimmung nach Währung",
    agingTier: "Überfällig seit",
    daysOverdue: "Tage überfällig",
    ratePercent: "Anteil",
    overdueAmount: "Überfälliger Betrag",
    suggestedAllowance: "Zurückstellen",
    invoiceNumber: "Rechnung",
    dueDate: "Fälligkeitsdatum",
    invoiceCount: "Rechnungen",
    actions: "Aktionen",
    originalAmount: "Betrag",
    amount: "Betrag",
    releasedAmount: "Aufgelöst",
    utilizedAmount: "Verbraucht",
    remainingAmount: "Noch zurückgestellt",
    dayRange: "{{from}} bis {{to}} Tage",
    daysOver: "mehr als {{days}} Tage",
    agingBasis: "Überfällige Rechnungen am {{date}}: {{count}}",
  },
  placeholders: {
    title: "z. B. Unbezahlte Rechnungen 2026",
    description: "Optionale Notiz",
    basisSummary:
      "z. B. die Hälfte aller Rechnungen, die älter als 180 Tage sind",
    counterpartyName: "z. B. Muster Industrie GmbH",
    sourceDocumentRef: "z. B. RE-2026-042",
    effectiveDate: "2026-01-31",
    reviewDate: "2026-06-30",
    notes: "Optionale Buchungsnotiz oder Vergleichsreferenz",
    idempotencyKey: "z. B. prv-post-2026-0001",
  },
  errors: {
    unauthorized: {
      title: "Anmeldung erforderlich",
      description:
        "Melde dich an, um Rückstellungen und Wertberichtigungen zu verwalten.",
    },
    validation: {
      title: "Ungültige Angaben",
      description: "Prüfe Konten, Beträge, Datumsangaben und Pflichtfelder.",
    },
    forbidden: {
      title: "Zugriff verweigert",
      description:
        "Du hast keine Berechtigung für diese Aktion in diesem Unternehmen.",
    },
    notFound: {
      title: "Nicht gefunden",
      description:
        "Die angeforderte Rückstellung oder das Unternehmen wurde nicht gefunden.",
    },
    conflict: {
      title: "Status- oder Periodenkonflikt",
      description:
        "Dieser Übergang ist im aktuellen Status oder Zeitraum nicht zulässig.",
    },
    server: {
      title: "Serverfehler",
      description: "Rückstellungen können derzeit nicht verarbeitet werden.",
    },
    unknown: {
      title: "Unerwarteter Fehler",
      description:
        "Bei der Verarbeitung von Rückstellungen ist ein Fehler aufgetreten.",
    },
    network: {
      title: "Netzwerkfehler",
      description: "Die Verbindung wurde bei der Verarbeitung unterbrochen.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Es gibt ungespeicherte Änderungen im Formular.",
    },
    sameAccounts:
      "Aufwands- und Rückstellungskonto müssen unterschiedlich sein.",
    invalidAccounts:
      "Alle ausgewählten Konten müssen aktive, bebuchbare Konten dieses Unternehmens sein.",
    invalidDate: "Gib ein gültiges Datum im Format JJJJ-MM-TT ein.",
    reviewBeforeEffective: "Das Prüfdatum darf nicht vor dem Stichtag liegen.",
    invalidCurrency:
      "Die Währung muss ein 3-stelliger ISO-Code in Großbuchstaben sein.",
    currencyMismatch:
      "Die Währung der Rückstellung muss der Funktionswährung des Unternehmens entsprechen.",
    invalidAmount: "Gib einen Betrag über 0 ein.",
    amountRequired: "Gib einen Betrag über 0 ein.",
    postAmountMismatch:
      "Der Erstbuchungsbetrag muss dem Ursprungsbetrag entsprechen.",
    exceedsRemaining:
      "Der angegebene Betrag übersteigt den aktiven Restbetrag der Rückstellung.",
    counterAccountRequired:
      "Für die Inanspruchnahme ist ein Gegenkonto erforderlich.",
    counterAccountSameAsProvision:
      "Das Gegenkonto muss sich vom Rückstellungskonto unterscheiden.",
    invalidTransition:
      "Dieses Ereignis ist im aktuellen Status der Rückstellung nicht zulässig.",
    idempotencyConflict:
      "Dieser Idempotenzschlüssel wurde bereits für eine andere Rückstellung oder Ereignisart verwendet.",
    periodClosed:
      "Für das ausgewählte Buchungsdatum existiert keine offene Buchungsperiode.",
    provisionNotFound: "Rückstellung für dieses Unternehmen nicht gefunden.",
  },
};
