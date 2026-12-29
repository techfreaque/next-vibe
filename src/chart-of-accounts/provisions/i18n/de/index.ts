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
      "Geld, das Sie in den Büchern für erwartete Kosten zurücklegen: unbezahlte Rechnungen, Garantie, Steuern, Urlaub, Rechtsstreit.",
    success: "Rückstellungsregister geladen",
    empty: "Noch nichts zurückgestellt",
    createAction: "Neue Rückstellung",
    allKinds: "Alle Arten",
    allStatuses: "Alle Status",
    back: "Zurück",
    pickCompany:
      "Wählen Sie ein Unternehmen aus, um Rückstellungen und Wertberichtigungen anzuzeigen.",
    showAgingPreview: "Vorschlag aus unbezahlten Rechnungen",
    hideAgingPreview: "Vorschlag ausblenden",
    totalProvisions: "Rückstellungen",
    activeBalance: "Noch zurückgestellt",
    totalUtilized: "Verbraucht",
    totalReleased: "Nicht mehr nötig",
    reconciliationTitle: "Stimmt die Liste mit den Büchern überein?",
    registerRemaining: "In dieser Liste",
    glNetCredit: "In den Büchern",
    variance: "Unterschied",
    agingPreviewTitle: "Vorschlag aus unbezahlten Rechnungen",
    agingDisclaimer:
      "Je älter eine Rechnung ist, desto mehr wird zurückgestellt. Fragen Sie Ihre Steuerberatung, was das Finanzamt anerkennt.",
    agingTiersTitle: "Altersstufen",
    agingInvoicesTitle: "Überfällige offene Forderungen",
    agingEmpty:
      "Keine Rechnung ist mehr als 90 Tage überfällig. Sie müssen nichts zurückstellen.",
    createFromAgingAction: "Diesen Betrag zurückstellen",
    eventsHistoryTitle: "Verlauf",
    noEvents: "Ein Entwurf. Er steht noch nicht in den Büchern.",
    actionPost: "Buchen",
    actionIncrease: "Erhöhen",
    actionUtilize: "Verbrauchen",
    actionRelease: "Auflösen",
    openJournal: "Journaleintrag öffnen",
    basisLabel: "So berechnet",
    counterpartyLabel: "Kunde oder Lieferant",
    sourceDocLabel: "Belegnummer",
    reviewDateLabel: "Wieder prüfen am",
    effectiveDateLabel: "Gebucht am",
  },
  create: {
    title: "Neue Rückstellung",
    titleShort: "Neue Rückstellung",
    description:
      "Legen Sie Geld für erwartete Kosten zurück. Es bleibt ein Entwurf, bis Sie es buchen.",
    success: "Rückstellungsentwurf erstellt",
    createdNotice:
      "{{provisionNumber}} ist ein Entwurf. Prüfen Sie ihn und buchen Sie ihn dann.",
    submitAction: "Entwurf speichern",
    detailsSection: "Angaben zur Rückstellung",
    accountsSection: "Konten",
    datesSection: "Betrag und Daten",
    selectAccount: "Konto auswählen",
    viewProvisions: "Alle Rückstellungen",
    postNowAction: "Jetzt buchen",
    readOnlyNotice:
      "Sie haben nur Lesezugriff auf das Hauptbuch dieses Unternehmens.",
    back: "Zurück",
  },
  action: {
    title: "Rückstellung buchen oder ändern",
    titleShort: "Rückstellungsaktion",
    description:
      "Die Änderung wird sofort gebucht: Kosten sind eingetreten, Sie legen mehr zurück oder brauchen den Betrag nicht mehr.",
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
      "Wohin der Betrag geht. Nötig, wenn Sie die Rückstellung verbrauchen. Beim Auflösen gilt ohne Angabe das ursprüngliche Aufwandskonto.",
    viewProvisions: "Alle Rückstellungen",
    openJournal: "Journaleintrag öffnen",
    readOnlyNotice:
      "Sie haben nur Lesezugriff auf das Hauptbuch dieses Unternehmens.",
    back: "Zurück",
    generateKeyAction: "Neuer Schlüssel",
  },
  kind: {
    BAD_DEBT_ALLOWANCE: "Einzel-/Pauschalwertberichtigung Forderungen",
    INVENTORY_IMPAIRMENT: "Vorratswertberichtigung",
    ASSET_IMPAIRMENT: "Anlagenwertberichtigung",
    LEGAL_PROVISION: "Prozess-/Rechtsrückstellung",
    WARRANTY_PROVISION: "Gewährleistungsrückstellung",
    TAX_PROVISION: "Steuerrückstellung",
    UNUSED_VACATION_PROVISION: "Urlaubsrückstellung",
    OTHER_PROVISION: "Sonstige Rückstellung",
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
    provisionAccountId: "Rückstellungs-/Wertberichtigungskonto",
    effectiveDate: "Buchen am",
    reviewDate: "Wieder prüfen am",
    includeAgingPreview: "Forderungsalter-Vorschau einbeziehen",
    asOfDate: "Stichtag Vorschau (JJJJ-MM-TT)",
    tier91To180RatePercent: "Satz 91–180 T. (%)",
    tier181To365RatePercent: "Satz 181–365 T. (%)",
    tierOver365RatePercent: "Satz >365 T. (%)",
    eventType: "Was ist passiert",
    eventDate: "Buchungsdatum",
    amountCents: "Betrag (Cent)",
    counterAccountId: "Gegenkonto",
    notes: "Notizen",
    idempotencyKey: "Idempotenzschlüssel",
    journalEntryNumber: "Buchungsnummer",
    total: "Gesamt",
    provisions: "Rückstellungen",
    reconciliationByCurrency: "Abstimmung nach Währung",
    agingPreview: "Forderungsalter-Vorschau",
    agingTier: "Überfällig seit",
    daysOverdue: "Tage überfällig",
    ratePercent: "Satz (%)",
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
    remainingAmount: "Restbetrag",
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
    asOfDate: "2026-12-31",
    notes: "Optionale Buchungsnotiz oder Vergleichsreferenz",
    idempotencyKey: "z. B. prv-post-2026-0001",
  },
  errors: {
    unauthorized: {
      title: "Anmeldung erforderlich",
      description:
        "Melden Sie sich an, um Rückstellungen und Wertberichtigungen zu verwalten.",
    },
    validation: {
      title: "Ungültige Angaben",
      description:
        "Prüfen Sie Konten, Beträge, Datumsangaben und Pflichtfelder.",
    },
    forbidden: {
      title: "Zugriff verweigert",
      description:
        "Sie haben keine Berechtigung für diese Aktion in diesem Unternehmen.",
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
    invalidDate: "Geben Sie ein gültiges Datum im Format JJJJ-MM-TT ein.",
    reviewBeforeEffective: "Das Prüfdatum darf nicht vor dem Stichtag liegen.",
    invalidCurrency:
      "Die Währung muss ein 3-stelliger ISO-Code in Großbuchstaben sein.",
    currencyMismatch:
      "Die Währung der Rückstellung muss der Funktionswährung des Unternehmens entsprechen.",
    invalidAmount: "Geben Sie einen Betrag über 0 ein.",
    amountRequired: "Geben Sie einen Betrag über 0 ein.",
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
