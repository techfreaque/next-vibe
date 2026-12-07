import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Abrechnung",
  tags: {
    payment: "zahlung",
    creditControl: "kreditkontrolle",
    receivables: "forderungen",
    instalments: "ratenzahlung",
    lateCharges: "verzugszinsen",
  },
  common: {
    back: "Zurück",
    saveAction: "Speichern",
    pickCompany: "Wählen Sie ein Unternehmen für die Forderungskontrolle",
    openLimits: "Kreditlimits",
    openInstalments: "Ratenzahlungspläne",
    openLateCharges: "Verzugszins-Entwürfe",
    notAvailable: "-",
    otherCurrenciesNote:
      "{{count}} Rechnung(en) in anderen Währungen ausgeschlossen",
  },
  limits: {
    title: "Kunden-Kreditlimits",
    titleShort: "Kreditlimits",
    description:
      "Überwachen Sie offene Forderungen je Kunde, Auslastungsschwellen, Limitüberschreitungen und Kreditsperren.",
    loadSuccess: "Kunden-Kreditlimits geladen",
    saveTitle: "Kunden-Kreditlimit verwalten",
    saveTitleShort: "Kreditlimit speichern",
    saveDescription:
      "Legen Sie ein Kunden-Kreditlimit und eine Warnschwelle fest oder aktivieren/heben Sie eine Kreditsperre mit Begründung auf.",
    saveSuccess: "Kunden-Kreditlimit aktualisiert",
    addAction: "Kreditlimit festlegen",
    editAction: "Bearbeiten",
    placeHoldAction: "Sperre setzen",
    releaseHoldAction: "Sperre aufheben",
    deleteAction: "Entfernen",
    tableSection: "Konfigurierte Kunden-Kreditlimits",
    empty:
      "Für dieses Unternehmen sind noch keine Kunden-Kreditlimits eingerichtet.",
    summaryTotal: "Überwachte Kunden",
    summaryBreached: "Limit überschritten",
    summaryWarning: "Warnschwelle erreicht",
    summaryOnHold: "Kreditsperre aktiv",
    formSection: "Kreditlimit-Details",
    holdSection: "Kreditsperre",
    utilizationLabel: "{{percent}}% ausgelastet",
    invalidEmail: "Eine gültige Kunden-E-Mail-Adresse ist erforderlich.",
    invalidCurrency:
      "Geben Sie einen 3-stelligen ISO-Währungscode ein (z. B. EUR, USD).",
    invalidAmount:
      "Das Kreditlimit muss ein gültiger nicht-negativer Betrag sein.",
    holdReasonRequired:
      "Geben Sie beim Setzen einer Kreditsperre einen Grund an.",
    limitNotFound:
      "Das Kunden-Kreditlimit wurde für dieses Unternehmen nicht gefunden.",
  },
  limitActions: {
    upsert_limit: "Kreditlimit anlegen oder ändern",
    set_credit_hold: "Kreditsperre setzen",
    release_credit_hold: "Kreditsperre aufheben",
    delete_limit: "Kreditlimit entfernen",
  },
  alertStatus: {
    OK: "Im Limit",
    WARNING: "Warnung",
    BREACHED: "Überschritten",
    HOLD: "Kreditsperre",
  },
  instalments: {
    title: "Ratenzahlungsvereinbarungen",
    titleShort: "Ratenzahlungen",
    description:
      "Teilen Sie offene Rechnungsbeträge centgenau in terminierte Raten auf und verfolgen Sie bezahlte, offene und überfällige Raten.",
    loadSuccess: "Ratenzahlungspläne geladen",
    saveTitle: "Ratenzahlungsvereinbarung verwalten",
    saveTitleShort: "Ratenplan speichern",
    saveDescription:
      "Erstellen Sie einen neuen Ratenplan, erfassen Sie eine Ratenzahlung, verhandeln Sie Restbeträge neu oder stornieren/melden Sie Ausfälle.",
    saveSuccess: "Ratenzahlungsvereinbarung aktualisiert",
    createAction: "Neuer Ratenplan",
    recordPaymentAction: "Zahlung erfassen",
    renegotiateAction: "Neu verhandeln",
    markDefaultedAction: "Als ausgefallen markieren",
    cancelAction: "Plan stornieren",
    plansSection: "Ratenzahlungsvereinbarungen",
    scheduleSection: "Ratenplan",
    previewSection: "Centgenaue Raten-Vorschau",
    empty:
      "Für dieses Unternehmen wurden noch keine Ratenzahlungsvereinbarungen erfasst.",
    summaryActive: "Aktive Pläne",
    summaryCompleted: "Abgeschlossen",
    summaryOverdueItems: "Überfällige Raten",
    summaryDefaulted: "Ausgefallen",
    progressLabel: "{{paid}} / {{total}} Raten bezahlt",
    instalmentNumber: "Rate #{{index}}",
    invoiceRequired: "Wählen Sie eine offene Rechnung dieses Unternehmens aus.",
    planRequired:
      "Wählen Sie einen bestehenden Ratenplan dieses Unternehmens aus.",
    invoiceNotFound:
      "Die Rechnung wurde im ausgewählten Unternehmen nicht gefunden.",
    planNotFound:
      "Der Ratenplan wurde im ausgewählten Unternehmen nicht gefunden.",
    invoiceNotOpen:
      "Ratenpläne können nur für OFFENE Rechnungen erstellt werden.",
    invoiceAlreadySettled: "Die Rechnung weist keinen offenen Restbetrag auf.",
    duplicateActivePlan:
      "Für diese Rechnung besteht bereits eine aktive Ratenzahlungsvereinbarung.",
    amountExceedsOpenBalance:
      "Der vereinbarte Gesamtbetrag darf den offenen Rechnungsbetrag nicht überschreiten.",
    invalidSchedule:
      "Aus diesen Angaben konnte kein gültiger centgenauer Ratenplan erstellt werden.",
    invalidPayment: "Geben Sie einen gültigen positiven Zahlungsbetrag ein.",
    overpaymentBlocked:
      "Die Zahlung übersteigt den offenen Restbetrag der Rate oder des Plans.",
    planNotModifiable:
      "Dieser Ratenplan kann im aktuellen Status nicht geändert werden.",
    noRemainingToRenegotiate:
      "Dieser Ratenplan hat keinen offenen Restbetrag zur Neuverhandlung.",
  },
  instalmentActions: {
    create_plan: "Ratenplan erstellen",
    record_payment: "Ratenzahlung erfassen",
    renegotiate_plan: "Restplan neu verhandeln",
    mark_defaulted: "Als ausgefallen markieren",
    cancel_plan: "Plan stornieren",
  },
  instalmentPlanStatus: {
    ACTIVE: "Aktiv",
    COMPLETED: "Abgeschlossen",
    DEFAULTED: "Ausgefallen",
    CANCELLED: "Storniert",
  },
  instalmentItemStatus: {
    PENDING: "Ausstehend",
    PAID: "Bezahlt",
    OVERDUE: "Überfällig",
  },
  cadence: {
    MONTHLY: "Monatlich",
    BIWEEKLY: "Alle 2 Wochen",
    WEEKLY: "Wöchentlich",
    CUSTOM_DAYS: "Benutzerdefiniert (Tage)",
  },
  lateCharges: {
    title: "Entwurf Verzugszinsen & Vertragsstrafen",
    titleShort: "Verzugszinsen",
    description:
      "Berechnen Sie nachvollziehbare Entwürfe für tägliche Verzugszinsen, konfigurierbare B2B-Verzugspauschalen und Vertragsstrafen.",
    loadSuccess: "Verzugszins-Entwürfe geladen",
    saveTitle: "Verzugszins-Entwurf berechnen oder prüfen",
    saveTitleShort: "Entwurf berechnen",
    saveDescription:
      "Erstellen Sie eine Entwurfsberechnung für eine überfällige offene Rechnung oder geben Sie einen Entwurf frei bzw. erlassen Sie ihn.",
    saveSuccess: "Verzugszins-Entwurf gespeichert",
    calculateAction: "Entwurf berechnen",
    approveAction: "Als geprüft markieren",
    waiveAction: "Entwurf erlassen",
    disclaimerTitle: "Steuer- & Rechtsprüfung erforderlich (Nur Entwurf)",
    disclaimer:
      "Entwurfsberechnung von Verzugszinsen und Vertragsstrafen auf Basis konfigurierter Sätze. Prüfen Sie den gesetzlichen Zinssatz, die B2B-Anwendbarkeit und die Vertragsbedingungen mit Ihrem Steuerberater oder Rechtsbeistand, bevor Sie eine Forderung stellen.",
    draftsSection: "Gespeicherte Entwurfsberechnungen",
    overdueInvoicesSection: "Überfällige offene Rechnungen",
    calculationSection: "Zins- & Strafparameter",
    breakdownSection: "Aufschlüsselung des Entwurfs",
    emptyDrafts: "Noch keine Verzugszins-Entwürfe gespeichert.",
    emptyOverdue:
      "Keine überfälligen offenen Rechnungen für dieses Unternehmen gefunden.",
    summaryDrafts: "Entwürfe zur Prüfung",
    summaryApproved: "Geprüfte Entwürfe",
    summaryWaived: "Erlassene Entwürfe",
    summaryOverdueInvoices: "Überfällige offene Rechnungen",
    invoiceNotOpen:
      "Verzugszinsen können nur für OFFENE Rechnungen berechnet werden.",
    invoiceNotOverdue:
      "Die Rechnung ist zum gewählten Stichtag noch nicht überfällig (oder hat kein Fälligkeitsdatum).",
    invoiceAlreadySettled:
      "Die Rechnung weist keinen offenen Restbetrag auf und kann keine Verzugszinsen erzeugen.",
    invalidParameters:
      "Prüfen Sie Zinssatz, Zinstagebasis, Verzugspauschale und Vertragsstrafen-Werte.",
    draftNotFound:
      "Der Verzugszins-Entwurf wurde im ausgewählten Unternehmen nicht gefunden.",
    draftAlreadyWaived: "Ein erlassener Entwurf kann nicht freigegeben werden.",
    daysOverdueLabel: "{{days}} Tage überfällig",
  },
  lateChargeActions: {
    calculate_draft: "Neuen Entwurf berechnen",
    approve_draft: "Entwurf zur Abrechnung freigeben",
    waive_draft: "Entwurf erlassen",
  },
  lateChargeRegime: {
    STATUTORY_B2B_DRAFT: "Gesetzlicher B2B-Entwurf (Zinsen + Pauschale)",
    CONTRACTUAL_PERCENT: "Vertragliche Prozentstrafe",
    CONTRACTUAL_FIXED: "Vertragliche Feststrafe",
  },
  lateChargeStatus: {
    DRAFT: "Entwurf",
    APPROVED: "Geprüft",
    WAIVED: "Erlassen",
  },
  fields: {
    companyId: "Unternehmen",
    action: "Vorgang",
    customerEmail: "Kunden-E-Mail",
    customerName: "Kundenname",
    currency: "Währung",
    creditLimit: "Kreditlimit",
    warningThresholdPercent: "Warnschwelle (%)",
    creditHold: "Kreditsperre",
    holdReason: "Sperrgrund",
    openExposure: "Offene Forderungen",
    overdueExposure: "Überfällige Forderungen",
    availableCredit: "Verfügbares Limit",
    excessAmount: "Überschreitung",
    utilizationPercent: "Auslastung",
    alertStatus: "Status",
    onlyAlerts: "Nur Warnungen anzeigen",
    canManage: "Verwaltungsberechtigung",
    summary: "Zusammenfassung",
    items: "Einträge",
    saved: "Gespeichert",
    invoiceId: "Rechnung",
    invoiceNumber: "Rechnungsnummer",
    planId: "Ratenplan",
    planNumber: "Plannummer",
    totalAgreedAmount: "Vereinbarter Betrag",
    instalmentCount: "Anzahl Raten",
    firstDueDate: "Erste Fälligkeit (JJJJ-MM-TT)",
    cadence: "Zahlungsrhythmus",
    intervalDays: "Intervall (Tage)",
    instalmentIndex: "Rate Nr.",
    paymentAmount: "Zahlungsbetrag",
    paidAt: "Zahlungsdatum (JJJJ-MM-TT)",
    asOfDate: "Stichtag (JJJJ-MM-TT)",
    dueDate: "Fälligkeitsdatum",
    amount: "Betrag",
    paidAmount: "Bezahlt",
    status: "Status",
    revision: "Revision",
    note: "Notiz",
    draftId: "Verzugszins-Entwurf",
    regime: "Berechnungsmodus",
    annualInterestRatePercent: "Jahreszinssatz (%)",
    dayCountBasis: "Zinstagebasis",
    flatRecoveryAmount: "B2B-Verzugspauschale",
    contractualPenaltyPercent: "Vertragsstrafe (%)",
    contractualPenaltyFixed: "Vertragsstrafe (Festbetrag)",
    principalAmount: "Offener Hauptbetrag",
    daysOverdue: "Tage überfällig",
    interestAmount: "Aufgelaufene Zinsen",
    contractualPenaltyAmount: "Vertragsstrafe",
    totalChargeAmount: "Gesamtbetrag Entwurf",
    disclaimer: "Rechtlicher Prüfhinweis",
    drafts: "Entwurfsberechnungen",
    overdueInvoices: "Überfällige Rechnungen",
    openAmount: "Offener Betrag",
  },
  errors: {
    validation: {
      title: "Eingabe prüfen",
      description: "Prüfen Sie Beträge, Daten, Zinssätze und Pflichtfelder.",
    },
    network: {
      title: "Netzwerkfehler",
      description: "Prüfen Sie Ihre Verbindung und versuchen Sie es erneut.",
    },
    unauthorized: {
      title: "Anmeldung erforderlich",
      description: "Melden Sie sich an, um die Kreditkontrolle zu verwalten.",
    },
    forbidden: {
      title: "Zugriff verweigert",
      description: "Ihre Unternehmensrolle erlaubt diese Aktion nicht.",
    },
    notFound: {
      title: "Eintrag nicht gefunden",
      description:
        "Das angeforderte Unternehmen, die Rechnung oder der Datensatz wurde nicht gefunden.",
    },
    server: {
      title: "Vorgang fehlgeschlagen",
      description:
        "Ein unerwarteter Fehler ist aufgetreten. Bitte versuchen Sie es erneut.",
    },
    unknown: {
      title: "Unerwarteter Fehler",
      description:
        "Ein unerwarteter Fehler ist aufgetreten. Bitte versuchen Sie es erneut.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Ihre Änderungen befinden sich noch in diesem Formular.",
    },
    conflict: {
      title: "Aktion blockiert",
      description:
        "Der aktuelle Status von Rechnung, Ratenplan oder Entwurf verhindert diese Änderung.",
    },
  },
};
