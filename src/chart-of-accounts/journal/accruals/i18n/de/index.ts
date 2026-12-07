import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    journal: "buchungsjournal",
    accruals: "abgrenzungen",
    recurring: "wiederkehrend",
  },
  cron: {
    name: "Lauf für Abgrenzungen und wiederkehrende Buchungen",
    description:
      "Bucht fällige monatliche Abgrenzungs-, Rechnungsabgrenzungs- und Dauerbuchungsraten für freigeschaltete aktive Pläne.",
  },
  list: {
    title: "Abgrenzungen & wiederkehrende Buchungspläne",
    titleShort: "Abgrenzungspläne",
    description:
      "Verwalten Sie aktive/passive Rechnungsabgrenzungen, Rückstellungen und wiederkehrende monatliche Buchungspläne.",
    success: "Abgrenzungspläne geladen",
    empty:
      "Für dieses Unternehmen wurden noch keine Abgrenzungs- oder Dauerbuchungspläne erstellt.",
    createAction: "Neuer Plan",
    runDueAction: "Fällige Raten buchen",
    allKinds: "Alle Planarten",
    allStatuses: "Alle Status",
    back: "Zurück",
    pickCompany:
      "Wählen Sie ein Unternehmen aus, um Abgrenzungspläne anzuzeigen.",
    activeSchedules: "Aktive Pläne",
    postedInstallments: "Gebuchte Raten",
    pendingInstallments: "Offene Raten",
    autoPostOn: "Auto-Buchung aktiv",
    autoPostOff: "Nur manueller Lauf",
    progress: "{{posted}} / {{total}} gebucht",
    installmentsTitle: "Monatliche Raten",
    openJournal: "Journaleintrag öffnen",
  },
  create: {
    title: "Abgrenzungs- oder Dauerbuchungsplan erstellen",
    titleShort: "Neuer Plan",
    description:
      "Definieren Sie einen monatlichen Abgrenzungs-, Rechnungsabgrenzungs-, Schätzposten- oder Dauerbuchungsplan mit centgenauen Raten.",
    success: "Plan erstellt",
    createdNotice:
      "Plan {{scheduleNumber}} mit {{count}} monatlichen Raten erstellt.",
    submitAction: "Plan erstellen",
    detailsSection: "Plandetails",
    accountsSection: "Soll- und Habenkonto",
    previewSection: "Vorschau der Monatsraten",
    previewEmpty:
      "Geben Sie einen positiven Gesamtbetrag, Startmonat (JJJJ-MM) und die Ratenanzahl (1–120) ein, um die exakten Monatsraten anzuzeigen.",
    previewTotal: "Summe aus {{count}} Raten: {{total}}",
    autoPostHint:
      "Opt-in: standardmäßig deaktiviert. Bei Aktivierung bucht der tägliche Cron-Job fällige Monatsraten automatisch.",
    selectAccount: "Konto auswählen",
    viewSchedules: "Alle Pläne",
    runDueAction: "Fällige Raten buchen",
    readOnlyNotice:
      "Sie haben nur Lesezugriff auf das Hauptbuch dieses Unternehmens.",
    back: "Zurück",
  },
  run: {
    title: "Fällige Abgrenzungsraten ausführen",
    titleShort: "Abgrenzungen ausführen",
    description:
      "Prüfen oder buchen Sie fällige monatliche Abgrenzungs- und Dauerbuchungsraten.",
    success: "Abgrenzungslauf abgeschlossen",
    previewRun: "Fällige Raten prüfen",
    applyRun: "Fällige Raten buchen",
    openSchedules: "Pläne anzeigen",
    empty: "Keine fälligen offenen Raten bis zum gewählten Stichtagsmonat.",
    back: "Zurück",
  },
  kind: {
    PREPAID_EXPENSE: "Aktive Rechnungsabgrenzung",
    DEFERRED_REVENUE: "Passive Rechnungsabgrenzung",
    ACCRUED_EXPENSE: "Sonstige Verbindlichkeit / Aufwandsabgrenzung",
    ACCRUED_REVENUE: "Antizipativer Ertrag",
    ESTIMATED_ITEM: "Schätzposten",
    RECURRING: "Wiederkehrende Buchung",
  },
  scheduleStatus: {
    ACTIVE: "Aktiv",
    COMPLETED: "Abgeschlossen",
    PAUSED: "Pausiert",
    CANCELLED: "Storniert",
  },
  installmentStatus: {
    PENDING: "Offen",
    POSTED: "Gebucht",
    SKIPPED: "Übersprungen",
    FAILED: "Fehlgeschlagen",
  },
  runOutcome: {
    POSTED: "Gebucht",
    PREVIEW: "Vorschau",
    SKIPPED: "Übersprungen",
    FAILED: "Fehlgeschlagen",
  },
  fields: {
    companyId: "Unternehmen",
    scheduleId: "Plan-ID",
    scheduleNumber: "Plannummer",
    kind: "Planart",
    name: "Planname",
    description: "Beschreibung",
    evidenceReference: "Belegreferenz",
    debitAccountId: "Sollkonto",
    creditAccountId: "Habenkonto",
    currency: "Währung",
    totalAmount: "Gesamtbetrag",
    startMonth: "Startmonat (JJJJ-MM)",
    installmentCount: "Raten (Monate)",
    autoPost: "Automatisch per täglichem Cron buchen",
    status: "Status",
    asOfMonth: "Stichtagsmonat (JJJJ-MM)",
    dryRun: "Vorschaulauf",
    installmentIndex: "#",
    periodMonth: "Monat",
    postingDate: "Buchungsdatum",
    amount: "Betrag",
    journalEntryNumber: "Journaleintrag",
    lastError: "Letzter Fehler",
    postedAt: "Gebucht am",
    total: "Gesamt",
    schedules: "Pläne",
    installments: "Raten",
    processedCount: "Verarbeitet",
    postedCount: "Gebucht",
    previewCount: "Vorschau",
    skippedCount: "Übersprungen",
    failedCount: "Fehlgeschlagen",
    completedScheduleCount: "Abgeschlossene Pläne",
    items: "Positionen",
  },
  placeholders: {
    name: "z. B. Jahresversicherung Abgrenzung",
    description: "Monatliche Auflösung der vorausbezahlten Versicherung",
    evidenceReference: "z. B. POL-2026-88 / Vertrag Nr. 4",
    startMonth: "2026-01",
    asOfMonth: "2026-03",
  },
  errors: {
    unauthorized: {
      title: "Anmeldung erforderlich",
      description: "Melden Sie sich an, um auf Abgrenzungspläne zuzugreifen.",
    },
    validation: {
      title: "Ungültige Plandaten",
      description: "Prüfen Sie Konten, Betrag, Startmonat und Ratenanzahl.",
    },
    forbidden: {
      title: "Zugriff verweigert",
      description:
        "Sie haben keine Berechtigung für diese Aktion in diesem Unternehmen.",
    },
    notFound: {
      title: "Nicht gefunden",
      description:
        "Der angeforderte Plan oder das Unternehmen wurde nicht gefunden.",
    },
    conflict: {
      title: "Buchungskonflikt",
      description:
        "Eine Buchungsperiode für diese Rate ist geschlossen oder gesperrt.",
    },
    server: {
      title: "Serverfehler",
      description: "Abgrenzungspläne können derzeit nicht verarbeitet werden.",
    },
    unknown: {
      title: "Unerwarteter Fehler",
      description:
        "Bei der Verarbeitung der Abgrenzungspläne ist ein Fehler aufgetreten.",
    },
    network: {
      title: "Netzwerkfehler",
      description: "Die Verbindung wurde bei der Verarbeitung unterbrochen.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Sie haben ungespeicherte Änderungen in diesem Formular.",
    },
    sameAccounts: "Soll- und Habenkonto müssen unterschiedlich sein.",
    invalidAccounts:
      "Soll- und Habenkonto müssen aktive, bebuchbare Konten dieses Unternehmens sein.",
    invalidAmount:
      "Der Gesamtbetrag muss positiv sein (max. 2 Nachkommastellen) und mindestens 0,01 pro Rate betragen.",
    invalidMonth: "Geben Sie einen gültigen Monat im Format JJJJ-MM ein.",
    periodClosed:
      "Keine offene Buchungsperiode deckt das Buchungsdatum dieser Rate ab.",
    scheduleNotFound: "Plan für dieses Unternehmen nicht gefunden.",
  },
};
