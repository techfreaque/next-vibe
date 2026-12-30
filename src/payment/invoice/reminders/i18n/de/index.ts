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
      "Wähle ein Unternehmen, um seine Zahlungserinnerungen zu sehen",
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
      "Es geht keine Erinnerung automatisch raus. Du kannst weiterhin direkt aus der Rechnung eine Erinnerung senden.",
    stageOrderInvalid: "Jede Erinnerung muss später kommen als die vorige.",
    customerEmailRequired: "Wähle einen Kunden mit E-Mail-Adresse.",
    invoiceIdRequired: "Wähle eine Rechnung.",
    invoiceNotInCompany: "Diese Rechnung gehört zu einem anderen Unternehmen.",
    ownDays: "{{first}}, {{second}} und {{third}} Tage nach Fälligkeit",
    pausedLabel: "Pausiert",
    noUpcomingOff:
      "Schalte Erinnerungen ein. Dann siehst du hier, für welche Rechnungen eine Erinnerung fällig ist.",
  },
  run: {
    title: "Zahlungserinnerungen senden",
    titleShort: "Jetzt erinnern",
    description:
      "Lies zuerst jede Nachricht. Sie geht erst raus, wenn du sie abschickst.",
    success: "Erinnerungen gesendet",
    previewRun: "Nachrichten anzeigen",
    applyRun: "Alle senden ({{count}})",
    openPolicy: "Einstellungen",
    empty: "An diesem Tag ist keine Erinnerung fällig",
    reviewAgain:
      "Einige Erinnerungen haben sich inzwischen geändert und wurden nicht gesendet. Lade die Nachrichten neu und lies sie noch einmal.",
    single: {
      title: "Zahlungserinnerung",
      hint: "Lies die Nachricht und schick sie dann ab. Vorher geht sie nicht raus.",
      subject: "Betreff",
      send: "Erinnerung senden",
      sent: "Erinnerung gesendet",
      sentHint: "Sie ging an {{email}}.",
      failed: "Die Erinnerung wurde nicht gesendet",
      changed:
        "Die Rechnung oder die Kundendaten haben sich inzwischen geändert. Lies die Nachricht noch einmal, bevor du sie sendest.",
      showAgain: "Nachricht neu anzeigen",
      allSent: "Die letzte Mahnung ist schon draußen",
      nothing:
        "Für diese Rechnung wurden schon alle drei Erinnerungen verschickt. Ruf den Kunden an oder vereinbare einen neuen Termin.",
      notNeeded: "Hier ist keine Erinnerung nötig",
      noEmail:
        "Beim Kunden fehlt die E-Mail-Adresse. Trage sie dort ein und komm dann hierher zurück.",
      disputed: "Diese Rechnung ist strittig. Kläre zuerst den Einwand.",
      excluded:
        "Für diesen Kunden oder diese Rechnung sind Erinnerungen ausgeschaltet. Du kannst das in den Einstellungen für Erinnerungen ändern.",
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
  arrangement: {
    action: "Zahlungszusage notieren",
    note: "Wann will der Kunde zahlen?",
    example: "Zum Beispiel nächsten Freitag",
    save: "Zusage speichern",
    saved: "Zahlungszusage gespeichert",
    remaining:
      "Die Rechnung ist noch offen. Du kannst die Erinnerungen wieder einschalten, wenn die Zahlung ausbleibt.",
    pause:
      "Für diese Rechnung bleiben Erinnerungen aus, bis du sie wieder einschaltest.",
    invoice: "Zur Rechnung",
    overdue: "Überfällige Rechnungen",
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
    action: "Was willst du tun?",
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
    holdNote: "Notiz für dich",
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
        "für die Rechnung {{invoiceNumber}} von {{companyName}} (fällig am {{dueDate}}) ist weiterhin ein Betrag von {{amount}} offen. Bitte überweise den Betrag oder melde dich, wenn du Fragen hast.",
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
    alreadyPaidNote: "Falls du schon bezahlt hast, vielen Dank!",
    signoff: "Mit freundlichen Grüßen\n{{companyName}}",
  },
  errors: {
    validation: {
      title: "Eingabe prüfen",
      description:
        "Prüfe die Daten, die Abstände zwischen den Mahnstufen und die Pflichtfelder.",
    },
    network: {
      title: "Netzwerkfehler",
      description: "Prüfe deine Verbindung und versuch es noch einmal.",
    },
    unauthorized: {
      title: "Anmeldung erforderlich",
      description: "Melde dich an, um Zahlungserinnerungen zu verwalten.",
    },
    forbidden: {
      title: "Zugriff verweigert",
      description: "Deine Rolle im Unternehmen erlaubt diese Aktion nicht.",
    },
    notFound: {
      title: "Eintrag nicht gefunden",
      description:
        "Das angeforderte Unternehmen oder die Rechnung wurde nicht gefunden.",
    },
    server: {
      title: "Vorgang fehlgeschlagen",
      description:
        "Ein unerwarteter Fehler ist aufgetreten. Versuch es noch einmal.",
    },
    unknown: {
      title: "Unerwarteter Fehler",
      description:
        "Ein unerwarteter Fehler ist aufgetreten. Versuch es noch einmal.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Deine Änderungen stehen noch in diesem Formular.",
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
      "Für diese Rechnung geht erst wieder eine Erinnerung raus, wenn du die Pause beendest.",
    release_hold: "Ab jetzt wird an diese Rechnung wieder erinnert.",
  },
};
