import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Abrechnung",
  tags: {
    payment: "zahlung",
    invoice: "rechnung",
    reminders: "mahnungen",
    dunning: "mahnwesen",
  },
  cron: {
    name: "Zahlungserinnerungs-Lauf für Rechnungen",
    description:
      "Prüft überfällige offene Rechnungen für freigeschaltete Unternehmen und versendet gestufte Zahlungserinnerungen.",
  },
  policy: {
    title: "Zahlungserinnerungen",
    titleShort: "Erinnerungen",
    description:
      "Wann Kunden an eine offene Rechnung erinnert werden, wer keine Erinnerung bekommt und was schon hinausging.",
    loadSuccess: "Zahlungserinnerungen geladen",
    saveTitle: "Zahlungserinnerungen ändern",
    saveTitleShort: "Erinnerungen ändern",
    saveDescription:
      "Tage für alle Kunden festlegen, eine Regel für einen Kunden anlegen oder eine einzelne Rechnung pausieren.",
    saveSuccess: "Gespeichert",
    companySection: "Für alle Kunden",
    scheduleSection: "Wann eine Erinnerung hinausgeht",
    customTextSection: "Eigener Text in der E-Mail (freiwillig)",
    overridesSection: "Kunden mit eigener Regel",
    holdsSection: "Pausierte Rechnungen",
    upcomingSection: "Heute fällig",
    deliveriesSection: "Bisher gesendet",
    editAction: "Ändern",
    addOverrideAction: "Kunde hinzufügen",
    addHoldAction: "Rechnung pausieren",
    placeDisputeHold: "Pausieren",
    releaseHold: "Wieder erinnern",
    removeOverride: "Entfernen",
    runRemindersAction: "Lesen und senden",
    saveAction: "Speichern",
    back: "Zurück",
    retry: "Erneut versuchen",
    pickCompany:
      "Wählen Sie ein Unternehmen, um seine Zahlungserinnerungen zu sehen",
    enabledLabel: "An",
    disabledLabel: "Aus",
    excludedLabel: "Keine Erinnerungen",
    releasedLabel: "Pause beendet",
    notConfigured: "Keiner",
    daysBeforeDue: "{{days}} Tage vor Fälligkeit",
    daysAfterDue: "{{days}} Tage nach Fälligkeit",
    noOverrides: "Für alle Kunden gilt die Regel oben.",
    noHolds: "Keine Rechnung ist pausiert.",
    noUpcoming: "Heute ist keine Erinnerung fällig.",
    noDeliveries: "Noch nichts gesendet.",
    disabledBanner:
      "Von selbst geht keine Erinnerung hinaus. In jeder Rechnung können Sie weiterhin eine senden.",
    stageOrderInvalid: "Jede Erinnerung muss später kommen als die vorige.",
    customerEmailRequired: "Wählen Sie einen Kunden mit E-Mail-Adresse.",
    invoiceIdRequired: "Wählen Sie eine Rechnung.",
    invoiceNotInCompany: "Diese Rechnung gehört zu einem anderen Unternehmen.",
    ownDays: "{{first}}, {{second}} und {{third}} Tage nach Fälligkeit",
    pausedLabel: "Pausiert",
    noUpcomingOff:
      "Schalten Sie die Erinnerungen ein, dann stehen hier die Rechnungen, die an der Reihe sind.",
  },
  run: {
    title: "Zahlungserinnerungen senden",
    titleShort: "Jetzt erinnern",
    description:
      "Lesen Sie erst jede Nachricht. Vor dem Senden geht nichts hinaus.",
    success: "Erinnerungen gesendet",
    previewRun: "Nachrichten anzeigen",
    applyRun: "Alle senden ({{count}})",
    openPolicy: "Einstellungen",
    empty: "An diesem Tag ist keine Erinnerung fällig",
    reviewAgain:
      "Einige Erinnerungen haben sich inzwischen geändert und wurden nicht gesendet. Zeigen Sie die Nachrichten neu an und lesen Sie sie.",
    single: {
      title: "Zahlungserinnerung",
      hint: "Lesen Sie die Nachricht und senden Sie sie dann ab. Vorher geht nichts hinaus.",
      subject: "Betreff",
      send: "Erinnerung senden",
      sent: "Erinnerung gesendet",
      sentHint: "Sie ging an {{email}}.",
      failed: "Die Erinnerung wurde nicht gesendet",
      changed:
        "Rechnung oder Kunde haben sich inzwischen geändert. Lesen Sie die Nachricht noch einmal, bevor Sie sie senden.",
      showAgain: "Nachricht neu anzeigen",
      allSent: "Die letzte Mahnung ist schon draußen",
      nothing:
        "Zu dieser Rechnung gingen bereits alle drei Erinnerungen hinaus. Rufen Sie den Kunden an oder vereinbaren Sie einen neuen Termin.",
      notNeeded: "Hier ist keine Erinnerung nötig",
      noEmail:
        "Beim Kunden fehlt die E-Mail-Adresse. Tragen Sie sie dort ein und kommen Sie dann zurück.",
      disputed: "Diese Rechnung ist strittig. Klären Sie das zuerst.",
      excluded:
        "Dieser Kunde oder diese Rechnung bekommt keine Erinnerungen. Das ändern Sie in den Einstellungen für Erinnerungen.",
      paid: "Diese Rechnung ist schon bezahlt.",
      cancelled: "Diese Rechnung wurde storniert.",
    },
    emptyHint:
      "Entweder ist keine Rechnung lange genug überfällig oder die automatischen Erinnerungen sind aus. Die Tage stehen in den Einstellungen.",
  },
  stages: {
    pre_due: "Hinweis vor Fälligkeit",
    stage_1: "1. Zahlungserinnerung",
    stage_2: "2. Mahnung",
    stage_3: "3. Mahnung",
  },
  deliveryStatus: {
    pending: "Ausstehend",
    sent: "Gesendet",
    failed: "Fehlgeschlagen",
    stopped: "Nicht gesendet",
    preview: "Noch nicht gesendet",
    skipped: "Übersprungen",
  },
  stopReasons: {
    paid: "Schon bezahlt",
    disputed: "Kunde bestreitet sie",
    excluded: "Bekommt keine Erinnerungen",
    cancelled: "Storniert",
    no_recipient: "Keine E-Mail-Adresse",
  },
  holdReasons: {
    disputed: "Der Kunde bestreitet die Rechnung",
    excluded: "Diese Rechnung soll nicht erinnert werden",
    arrangement: "Spätere Zahlung vereinbart",
  },
  actions: {
    save_policy: "Erinnerungen für alle Kunden",
    upsert_customer_override: "Regel für einen Kunden",
    delete_customer_override: "Regel eines Kunden entfernen",
    set_hold: "Erinnerungen für eine Rechnung pausieren",
    release_hold: "Wieder an eine Rechnung erinnern",
  },
  fields: {
    companyId: "Unternehmen",
    action: "Was möchten Sie tun?",
    enabled: "Erinnerungen automatisch senden",
    excluded: "Gar keine Erinnerungen senden",
    preDueDays: "Hinweis, Tage vor Fälligkeit (leer: keiner)",
    stage1Days: "1. Erinnerung, Tage nach Fälligkeit",
    stage2Days: "2. Mahnung, Tage nach Fälligkeit",
    stage3Days: "3. Mahnung, Tage nach Fälligkeit",
    customStage1Text: "Zusatztext in der 1. Erinnerung",
    customStage2Text: "Zusatztext in der 2. Mahnung",
    customStage3Text: "Zusatztext in der 3. Mahnung",
    customerEmail: "Kunde",
    invoiceId: "Rechnung",
    invoiceNumber: "Rechnungsnummer",
    holdReason: "Grund",
    holdNote: "Notiz für Sie",
    asOfDate: "Fällig am",
    dryRun: "Nur anzeigen, nichts senden",
    stage: "Erinnerung",
    status: "Status",
    stopReason: "Warum nicht gesendet",
    openAmount: "Noch offen",
    dueDate: "Fälligkeitsdatum",
    daysOverdue: "Tage überfällig",
    attemptCount: "Versuche",
    sentAt: "Gesendet am",
    scheduledForDate: "Datum",
    recipientEmail: "An",
    processedCount: "Geprüfte Rechnungen",
    sentCount: "Gesendet",
    previewCount: "Bereit zum Senden",
    stoppedCount: "Nicht gesendet",
    failedCount: "Fehlgeschlagen",
    skippedCount: "Übersprungen",
    items: "Ergebnisse",
    saved: "Gespeichert",
    canManage: "Verwaltungsberechtigung",
    policy: "Für alle Kunden",
    customerOverrides: "Kunden mit eigener Regel",
    holds: "Pausierte Rechnungen",
    recentDeliveries: "Bisher gesendet",
    upcomingPreview: "Heute fällig",
  },
  email: {
    templateName: "Zahlungserinnerung für Rechnung",
    templateDescription:
      "Gestufte Zahlungserinnerung mit offenem Betrag, Überweisungsdaten und Rechnungslink.",
    templateCategory: "Abrechnung",
    preview: {
      companyName: {
        label: "Rechnungssteller",
        description: "Name des Unternehmens, das die Erinnerung versendet",
      },
      invoiceNumber: {
        label: "Rechnungsnummer",
        description: "Referenznummer der Rechnung",
      },
      stage: {
        label: "Mahnstufe",
        description: "pre_due, stage_1, stage_2 oder stage_3",
      },
      openAmountFormatted: {
        label: "Offener Betrag",
        description: "Verbleibender offener Betrag mit Währung",
      },
      dueDate: {
        label: "Fälligkeitsdatum",
        description: "Ursprüngliches Fälligkeitsdatum der Rechnung",
      },
    },
    subject: {
      pre_due:
        "Bevorstehende Fälligkeit der Rechnung {{invoiceNumber}} ({{companyName}})",
      stage_1:
        "Zahlungserinnerung zur Rechnung {{invoiceNumber}} ({{companyName}})",
      stage_2:
        "Zweite Zahlungserinnerung zur Rechnung {{invoiceNumber}} ({{companyName}})",
      stage_3:
        "Letzte Zahlungserinnerung zur Rechnung {{invoiceNumber}} ({{companyName}})",
    },
    headline: {
      pre_due: "Bevorstehende Rechnungsfälligkeit",
      stage_1: "Zahlungserinnerung",
      stage_2: "Zweite Zahlungserinnerung",
      stage_3: "Letzte Zahlungserinnerung",
    },
    previewText:
      "Rechnung {{invoiceNumber}}: offener Betrag {{amount}}, fällig am {{dueDate}}.",
    greeting: "Hallo {{customerName}},",
    greetingFallback: "Guten Tag,",
    intro: {
      pre_due:
        "dies ist eine freundliche Erinnerung, dass die Rechnung {{invoiceNumber}} von {{companyName}} am {{dueDate}} fällig ist. Der verbleibende offene Betrag beträgt {{amount}}.",
      stage_1:
        "nach unseren Unterlagen war die Rechnung {{invoiceNumber}} von {{companyName}} am {{dueDate}} fällig und weist einen offenen Restbetrag von {{amount}} auf.",
      stage_2:
        "wir erinnern erneut an die Rechnung {{invoiceNumber}} von {{companyName}} mit Fälligkeit am {{dueDate}}. Der offene Restbetrag beträgt {{amount}}.",
      stage_3:
        "für die Rechnung {{invoiceNumber}} von {{companyName}} (fällig am {{dueDate}}) ist weiterhin ein Betrag von {{amount}} offen. Bitte veranlassen Sie die Zahlung oder kontaktieren Sie uns bei Rückfragen.",
    },
    detailsHeading: "Rechnungs- und Zahlungsdaten",
    invoiceLabel: "Rechnungsnummer: {{invoiceNumber}}",
    dueDateLabel: "Fälligkeitsdatum: {{dueDate}}",
    openAmountLabel: "Offener Betrag: {{amount}}",
    referenceLabel: "Verwendungszweck: {{reference}}",
    variableSymbolLabel: "Variables Symbol: {{variableSymbol}}",
    accountHolderLabel: "Kontoinhaber: {{accountHolder}}",
    ibanLabel: "IBAN: {{iban}}",
    bicLabel: "BIC / SWIFT: {{bic}}",
    viewInvoiceCta: "Rechnung und Zahlungsoptionen anzeigen",
    viewInvoiceLinkLine: "Rechnung online anzeigen: {{paymentUrl}}",
    alreadyPaidNote:
      "Sollten Sie die Zahlung bereits veranlasst haben, betrachten Sie diese Nachricht bitte als gegenstandslos.",
    signoff: "Mit freundlichen Grüßen\n{{companyName}}",
  },
  errors: {
    validation: {
      title: "Eingabe prüfen",
      description:
        "Überprüfen Sie Daten, Mahnstufen-Abstände und Pflichtfelder.",
    },
    network: {
      title: "Netzwerkfehler",
      description: "Prüfen Sie Ihre Verbindung und versuchen Sie es erneut.",
    },
    unauthorized: {
      title: "Anmeldung erforderlich",
      description: "Melden Sie sich an, um Zahlungserinnerungen zu verwalten.",
    },
    forbidden: {
      title: "Zugriff verweigert",
      description: "Ihre Unternehmensrolle erlaubt diese Aktion nicht.",
    },
    notFound: {
      title: "Eintrag nicht gefunden",
      description:
        "Das angeforderte Unternehmen oder die Rechnung wurde nicht gefunden.",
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
      description: "Der Erinnerungsstatus hat diese Änderung verhindert.",
    },
  },
  actionHints: {
    save_policy: "Gilt für alle Kunden ohne eigene Regel.",
    upsert_customer_override:
      "Diesem Kunden gar keine Erinnerungen senden oder an anderen Tagen.",
    delete_customer_override: "Danach gilt wieder die Regel für alle Kunden.",
    set_hold:
      "Zu dieser Rechnung geht keine Erinnerung hinaus, bis Sie die Pause beenden.",
    release_hold: "Ab jetzt wird an diese Rechnung wieder erinnert.",
  },
};
