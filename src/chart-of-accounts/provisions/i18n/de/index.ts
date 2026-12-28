import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    provisions: "rueckstellungen",
    impairment: "wertberichtigungen",
    accounting: "buchhaltung",
  },
  list: {
    title: "Rückstellungen & Wertberichtigungen",
    titleShort: "Rückstellungen",
    description:
      "Verwalten Sie Rechts-, Garantie-, Steuer-, Urlaubsrückstellungen und Wertberichtigungen mit Hauptbuch-Buchung, Verbrauch, Auflösung und Forderungsalter-Vorschau.",
    success: "Rückstellungsregister geladen",
    empty:
      "Für dieses Unternehmen wurden noch keine Rückstellungen oder Wertberichtigungen erfasst.",
    createAction: "Neue Rückstellung",
    allKinds: "Alle Arten",
    allStatuses: "Alle Status",
    back: "Zurück",
    pickCompany:
      "Wählen Sie ein Unternehmen aus, um Rückstellungen und Wertberichtigungen anzuzeigen.",
    showAgingPreview: "Forderungsalter-Vorschau anzeigen",
    hideAgingPreview: "Forderungsalter-Vorschau ausblenden",
    totalProvisions: "Rückstellungen gesamt",
    activeBalance: "Aktiver Restbetrag",
    totalUtilized: "Verbraucht",
    totalReleased: "Aufgelöst",
    reconciliationTitle: "Hauptbuch-Abstimmung nach Währung",
    registerRemaining: "Offener Registerbestand",
    glNetCredit: "Hauptbuch-Habensaldo",
    variance: "Abweichung",
    agingPreviewTitle: "Wertberichtigungsvorschau (Forderungsalter)",
    agingDisclaimer:
      "Nur Entwurfsvorschlag nach Fälligkeitsalter: Die steuerliche Abzugsfähigkeit von Wertberichtigungen und Rückstellungen hängt vom jeweiligen Recht ab und erfordert eine Prüfung durch den Steuerberater.",
    agingTiersTitle: "Altersstufen",
    agingInvoicesTitle: "Überfällige offene Forderungen",
    agingEmpty:
      "Keine offenen Forderungen entsprechen den überfälligen Altersstufen.",
    createFromAgingAction: "Entwurf aus Vorschau erstellen",
    eventsHistoryTitle: "Ereignisverlauf & Buchungssätze",
    noEvents: "Nur Entwurf - noch nicht im Hauptbuch verbucht.",
    actionPost: "Buchen",
    actionIncrease: "Erhöhen",
    actionUtilize: "Verbrauchen",
    actionRelease: "Auflösen",
    openJournal: "Journaleintrag öffnen",
    basisLabel: "Bewertungsgrundlage",
    counterpartyLabel: "Geschäftspartner",
    sourceDocLabel: "Belegreferenz",
    reviewDateLabel: "Prüfdatum",
    effectiveDateLabel: "Stichtag",
  },
  create: {
    title: "Rückstellung oder Wertberichtigung erstellen",
    titleShort: "Neue Rückstellung",
    description:
      "Erfassen Sie einen Entwurf für eine Rückstellung oder Wertberichtigung vor der Hauptbuch-Buchung.",
    success: "Rückstellungsentwurf erstellt",
    createdNotice:
      "Entwurf {{provisionNumber}} wurde erstellt. Prüfen Sie die Angaben und buchen Sie ihn bei Bedarf im Hauptbuch.",
    submitAction: "Entwurf erstellen",
    detailsSection: "Angaben zur Rückstellung",
    accountsSection: "Aufwands- & Rückstellungskonten",
    datesSection: "Daten & Währung",
    selectAccount: "Konto auswählen",
    viewProvisions: "Alle Rückstellungen",
    postNowAction: "Im Hauptbuch buchen",
    readOnlyNotice:
      "Sie haben nur Lesezugriff auf das Hauptbuch dieses Unternehmens.",
    back: "Zurück",
  },
  action: {
    title: "Rückstellung buchen oder anpassen",
    titleShort: "Rückstellungsaktion",
    description:
      "Führen Sie eine atomare, idempotente Buchung, Erhöhung, Inanspruchnahme oder Auflösung im Hauptbuch aus.",
    success: "Rückstellungsereignis verbucht",
    idempotentNotice:
      "Ereignis {{eventType}} war bereits verbucht (idempotente Wiederholung, Buchung {{journalEntryNumber}}).",
    appliedNotice:
      "{{eventType}} auf {{provisionNumber}} angewendet und Buchung {{journalEntryNumber}} erstellt.",
    submitAction: "Ereignis buchen",
    detailsSection: "Ereignisdetails",
    accountingSection: "Gegenkonto & Idempotenz",
    selectCounterAccount: "Gegenkonto auswählen",
    counterAccountHint:
      "Erforderlich für Verbrauch (z. B. Forderungsausfall- oder Verrechnungskonto). Optional für Auflösung (Standard: ursprüngliches Aufwandskonto).",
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
    POST: "Erstbuchung",
    INCREASE: "Zuführung / Erhöhung",
    UTILIZE: "Inanspruchnahme / Verbrauch",
    RELEASE: "Auflösung / Umkehrung",
  },
  fields: {
    companyId: "Unternehmen",
    provisionId: "Rückstellungs-ID",
    provisionNumber: "Rückstellungsnummer",
    kind: "Art",
    status: "Status",
    title: "Titel",
    description: "Beschreibung",
    basisSummary: "Berechnungsgrundlage",
    counterpartyName: "Geschäftspartner",
    sourceDocumentRef: "Belegreferenz",
    currency: "Währung",
    originalAmountCents: "Ursprungsbetrag (Cent)",
    releasedAmountCents: "Aufgelöst (Cent)",
    utilizedAmountCents: "Verbraucht (Cent)",
    remainingAmountCents: "Restbetrag (Cent)",
    expenseAccountId: "Aufwandskonto",
    provisionAccountId: "Rückstellungs-/Wertberichtigungskonto",
    effectiveDate: "Stichtag",
    reviewDate: "Prüfdatum",
    includeAgingPreview: "Forderungsalter-Vorschau einbeziehen",
    asOfDate: "Stichtag Vorschau (JJJJ-MM-TT)",
    tier91To180RatePercent: "Satz 91–180 T. (%)",
    tier181To365RatePercent: "Satz 181–365 T. (%)",
    tierOver365RatePercent: "Satz >365 T. (%)",
    eventType: "Ereignisart",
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
    agingTier: "Altersstufe",
    daysOverdue: "Tage überfällig",
    ratePercent: "Satz (%)",
    overdueAmount: "Überfälliger Betrag",
    suggestedAllowance: "Vorgeschlagene Wertberichtigung",
    invoiceNumber: "Rechnung",
    dueDate: "Fälligkeitsdatum",
    invoiceCount: "Rechnungen",
    actions: "Aktionen",
    originalAmount: "Ursprungsbetrag",
    amount: "Betrag",
    releasedAmount: "Aufgelöst",
    utilizedAmount: "Verbraucht",
    remainingAmount: "Restbetrag",
  },
  placeholders: {
    title: "z. B. Wertberichtigung überfälliger Forderungen GJ 2026",
    description: "Optionale Prüfnotizen oder Erläuterung",
    basisSummary: "z. B. Forderungsalter > 180 Tage mit 50 %",
    counterpartyName: "z. B. Muster Industrie GmbH",
    sourceDocumentRef: "z. B. OPOS-2026-Q4 / AKTE-42",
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
