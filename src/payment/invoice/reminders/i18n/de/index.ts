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
    title: "Mahnrichtlinie",
    titleShort: "Mahnrichtlinie",
    description:
      "Konfigurieren Sie automatische Mahnstufen, Kundenausschlüsse, Mahnsperren und prüfen Sie den Versandverlauf.",
    loadSuccess: "Mahnrichtlinie geladen",
    saveTitle: "Mahnrichtlinie aktualisieren",
    saveTitleShort: "Richtlinie aktualisieren",
    saveDescription:
      "Speichern Sie den Mahnzeitplan, kundenbezogene Ausnahmen oder Mahnsperren für Rechnungen.",
    saveSuccess: "Mahnrichtlinie aktualisiert",
    companySection: "Unternehmens-Standardrichtlinie",
    scheduleSection: "Zeitplan der Mahnstufen",
    customTextSection: "Optionale Stufentexte",
    overridesSection: "Kundenausnahmen und Ausschlüsse",
    holdsSection: "Mahnsperren für Rechnungen",
    upcomingSection: "Vorschau fälliger Erinnerungen",
    deliveriesSection: "Letzte Erinnerungszustellungen",
    editAction: "Richtlinie bearbeiten",
    addOverrideAction: "Kundenausnahme hinzufügen",
    addHoldAction: "Mahnsperre setzen",
    placeDisputeHold: "Streitsperre",
    releaseHold: "Sperre aufheben",
    removeOverride: "Ausnahme entfernen",
    runRemindersAction: "Mahnungen ausführen",
    saveAction: "Änderungen speichern",
    back: "Zurück",
    retry: "Erneut versuchen",
    pickCompany: "Wählen Sie ein Unternehmen, um Mahnrichtlinien zu verwalten",
    enabledLabel: "Automatische Erinnerungen aktiviert",
    disabledLabel: "Automatische Erinnerungen deaktiviert",
    excludedLabel: "Ausgeschlossen",
    activeLabel: "Aktiv",
    releasedLabel: "Aufgehoben",
    notConfigured: "Nicht konfiguriert",
    daysBeforeDue: "{{days}} Tage vor Fälligkeit",
    daysAfterDue: "{{days}} Tage überfällig",
    noOverrides: "Keine Kundenausnahmen oder Ausschlüsse konfiguriert.",
    noHolds: "Keine Mahnsperren erfasst.",
    noUpcoming: "Derzeit sind keine Rechnungen für eine Erinnerung fällig.",
    noDeliveries: "Noch keine Erinnerungszustellungen vorhanden.",
    disabledBanner:
      "Automatische Erinnerungen sind für dieses Unternehmen deaktiviert. Aktivieren Sie sie in der Richtlinie, sobald Sie bereit sind.",
    stageOrderInvalid:
      "Die Mahnstufen müssen streng aufsteigend sein (Stufe 1 < Stufe 2 < Stufe 3).",
    customerEmailRequired:
      "Für eine Kundenausnahme ist eine gültige Kunden-E-Mail erforderlich.",
    invoiceIdRequired:
      "Wählen Sie eine Rechnung dieses Unternehmens aus, um die Sperre zu aktualisieren.",
    invoiceNotInCompany:
      "Die Rechnung wurde im ausgewählten Unternehmen nicht gefunden.",
  },
  run: {
    title: "Zahlungserinnerungen ausführen",
    titleShort: "Erinnern",
    description:
      "Vorschau anzeigen oder gestufte Zahlungserinnerungen für überfällige offene Rechnungen versenden.",
    success: "Zahlungserinnerungs-Lauf abgeschlossen",
    previewRun: "Nachrichten prüfen",
    applyRun: "Geprüfte Erinnerungen senden",
    openPolicy: "Mahnrichtlinie",
    empty: "Für dieses Datum waren keine Erinnerungsaktionen erforderlich.",
    companyDisabled:
      "Automatische Erinnerungen sind für dieses Unternehmen derzeit deaktiviert.",
    reviewAgain:
      "Einige Erinnerungen haben sich geändert oder können nicht mehr gesendet werden. Prüfe die aktuellen Nachrichten vor dem Senden erneut.",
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
        "Dieser Kunde oder diese Rechnung ist von Erinnerungen ausgenommen. Das ändern Sie in den Mahnregeln.",
      paid: "Diese Rechnung ist schon bezahlt.",
      cancelled: "Diese Rechnung wurde storniert.",
    },
  },
  stages: {
    pre_due: "Vorfälligkeitserinnerung",
    stage_1: "1. Zahlungserinnerung",
    stage_2: "2. Mahnung",
    stage_3: "3. Mahnung",
  },
  deliveryStatus: {
    pending: "Ausstehend",
    sent: "Gesendet",
    failed: "Fehlgeschlagen",
    stopped: "Gestoppt",
    preview: "Vorschau",
    skipped: "Übersprungen",
  },
  stopReasons: {
    paid: "Bezahlt / ausgeglichen",
    disputed: "Bestritten",
    excluded: "Ausgeschlossen",
    cancelled: "Storniert",
    no_recipient: "Keine Empfänger-E-Mail",
  },
  holdReasons: {
    disputed: "Bestrittene Rechnung",
    excluded: "Von Erinnerungen ausgeschlossen",
    arrangement: "Zahlungsvereinbarung",
  },
  actions: {
    save_policy: "Unternehmensrichtlinie",
    upsert_customer_override: "Kundenausnahme / Ausschluss",
    delete_customer_override: "Kundenausnahme entfernen",
    set_hold: "Mahnsperre setzen",
    release_hold: "Mahnsperre aufheben",
  },
  fields: {
    companyId: "Unternehmen",
    action: "Vorgang",
    enabled: "Automatische Erinnerungen aktivieren",
    excluded: "Von automatischen Erinnerungen ausschließen",
    preDueDays: "Vorfälligkeitserinnerung (Tage vor Fälligkeit)",
    stage1Days: "1. Erinnerung (Tage überfällig)",
    stage2Days: "2. Mahnung (Tage überfällig)",
    stage3Days: "3. Mahnung (Tage überfällig)",
    customStage1Text: "Eigener Hinweis für 1. Erinnerung",
    customStage2Text: "Eigener Hinweis für 2. Mahnung",
    customStage3Text: "Eigener Hinweis für 3. Mahnung",
    customerEmail: "Kunden-E-Mail",
    invoiceId: "Rechnung",
    invoiceNumber: "Rechnungsnummer",
    holdReason: "Sperrgrund",
    holdNote: "Sperrnotiz",
    asOfDate: "Stichtag (JJJJ-MM-TT)",
    dryRun: "Nur Testlauf-Vorschau",
    stage: "Stufe",
    status: "Status",
    stopReason: "Stoppgrund",
    openAmount: "Offener Betrag",
    dueDate: "Fälligkeitsdatum",
    daysOverdue: "Tage überfällig",
    attemptCount: "Versuche",
    sentAt: "Gesendet am",
    scheduledForDate: "Geplantes Datum",
    recipientEmail: "Empfänger",
    processedCount: "Geprüft",
    sentCount: "Gesendet",
    previewCount: "Vorschau",
    stoppedCount: "Gestoppt",
    failedCount: "Fehlgeschlagen",
    skippedCount: "Übersprungen",
    items: "Ergebnisse",
    saved: "Gespeichert",
    canManage: "Verwaltungsberechtigung",
    policy: "Unternehmens-Standardrichtlinie",
    customerOverrides: "Kundenausnahmen",
    holds: "Rechnungssperren",
    recentDeliveries: "Letzte Zustellungen",
    upcomingPreview: "Vorschau fälliger Erinnerungen",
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
};
