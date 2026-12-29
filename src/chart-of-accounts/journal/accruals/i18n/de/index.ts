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
    title: "Kosten und Erlöse auf Monate verteilt",
    titleShort: "Auf Monate verteilt",
    description:
      "Zum Beispiel eine Jahresversicherung, die zu zwölf Monaten gehört, oder eine Buchung, die jeden Monat wiederkehrt.",
    success: "Abgrenzungspläne geladen",
    empty: "Noch ist nichts auf Monate verteilt.",
    createAction: "Betrag verteilen",
    runDueAction: "Fälliges buchen",
    activeSchedules: "Laufend",
    postedInstallments: "Gebuchte Monate",
    pendingInstallments: "Offene Monate",
    autoPostOn: "Wird automatisch gebucht",
    autoPostOff: "Du buchst selbst",
    progress: "{{posted}} von {{total}} gebucht",
    installmentsTitle: "Monat für Monat",
  },
  get: {
    title: "Auf Monate verteilter Betrag",
    titleShort: "Verteilter Betrag",
    description:
      "Ein Betrag, seine Konten und was Monat für Monat gebucht ist.",
  },
  create: {
    title: "Betrag auf Monate verteilen",
    titleShort: "Betrag verteilen",
    description:
      "Jeder Monat bekommt seinen Anteil in den Büchern. Beim Speichern wird noch nichts gebucht.",
    success: "Gespeichert",
    createdNotice: "{{scheduleNumber}}, {{count}} Monate.",
    submitAction: "Speichern",
    detailsSection: "Was möchtest du verteilen?",
    accountsSection: "Konten für jeden Monat",
    previewSection: "Monat für Monat",
    previewEmpty:
      "Gib den Betrag, die Anzahl der Monate und den ersten Monat ein. Dann siehst du den Betrag je Monat.",
    previewTotal: "{{count}} Monate, zusammen {{total}}",
    autoPostHint:
      'Bei ausgeschalteter Automatik buchst du die Monatsbeträge über "Fälliges buchen".',
    selectAccount: "Konto auswählen",
    viewSchedules: "Zurück zur Liste",
    runDueAction: "Fälliges buchen",
    readOnlyNotice:
      "Du hast nur Lesezugriff auf das Hauptbuch dieses Unternehmens.",
    back: "Zurück",
  },
  run: {
    title: "Fällige Monate buchen",
    titleShort: "Fälliges buchen",
    description: "Prüfe die Buchungen, bevor du sie festschreibst.",
    success: "Fertig",
    previewRun: "Erst ansehen",
    applyRun: "Jetzt buchen",
    openSchedules: "Zurück zur Liste",
    empty: "Bis zu diesem Monat ist nichts fällig.",
    back: "Zurück",
    previewTitle:
      "Noch nicht gebucht. Prüfe die Liste und wähle dann „Jetzt buchen“.",
    summary: "Gebucht: {{booked}}. Fehlgeschlagen: {{failed}}.",
  },
  kind: {
    PREPAID_EXPENSE: "Im Voraus bezahlt (z. B. Versicherung)",
    DEFERRED_REVENUE: "Im Voraus erhalten (z. B. Jahresabo)",
    ACCRUED_EXPENSE: "Kosten, Rechnung kommt noch",
    ACCRUED_REVENUE: "Erlös, Rechnung folgt noch",
    ESTIMATED_ITEM: "Geschätzter Betrag",
    RECURRING: "Jeden Monat dieselbe Buchung",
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
    scheduleNumber: "Nummer",
    kind: "Art",
    name: "Bezeichnung",
    description: "Buchungstext",
    evidenceReference: "Vertrags- oder Rechnungsnummer",
    debitAccountId: "Sollkonto",
    creditAccountId: "Habenkonto",
    currency: "Währung",
    totalAmount: "Gesamtbetrag",
    postedAmount: "Bisher gebucht",
    remainingAmount: "Noch zu buchen",
    createdAt: "Angelegt",
    startMonth: "Erster Monat",
    installmentCount: "Anzahl der Monate",
    autoPost: "Jeden Monat automatisch buchen",
    status: "Status",
    asOfMonth: "Bis einschließlich",
    dryRun: "Vorschaulauf",
    installmentIndex: "#",
    periodMonth: "Monat",
    postingDate: "Buchungsdatum",
    amount: "Betrag",
    journalEntryNumber: "Journaleintrag",
    lastError: "Letzter Fehler",
    postedAt: "Gebucht am",
    total: "Gesamt",
    schedules: "Einträge",
    installments: "Monate",
    processedCount: "Verarbeitet",
    postedCount: "Gebucht",
    previewCount: "Vorschau",
    skippedCount: "Übersprungen",
    failedCount: "Fehlgeschlagen",
    completedScheduleCount: "Abgeschlossene Pläne",
    items: "Positionen",
  },
  placeholders: {
    name: "Büroversicherung 2027",
    description: "Anteil Büroversicherung",
    evidenceReference: "POL-2027-88",
    startMonth: "2026-01",
    asOfMonth: "2026-03",
  },
  errors: {
    unauthorized: {
      title: "Anmeldung erforderlich",
      description: "Melde dich an, um auf Abgrenzungspläne zuzugreifen.",
    },
    validation: {
      title: "Ungültige Plandaten",
      description: "Prüfe Konten, Betrag, Startmonat und Ratenanzahl.",
    },
    forbidden: {
      title: "Zugriff verweigert",
      description:
        "Du hast keine Berechtigung für diese Aktion in diesem Unternehmen.",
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
      description: "Du hast ungespeicherte Änderungen in diesem Formular.",
    },
    sameAccounts: "Soll- und Habenkonto müssen unterschiedlich sein.",
    invalidAccounts:
      "Soll- und Habenkonto müssen aktive, bebuchbare Konten dieses Unternehmens sein.",
    invalidAmount:
      "Der Gesamtbetrag muss positiv sein (max. 2 Nachkommastellen) und mindestens 0,01 pro Rate betragen.",
    invalidMonth: "Wähle Monat und Jahr.",
    periodClosed:
      "Keine offene Buchungsperiode deckt das Buchungsdatum dieser Rate ab.",
    scheduleNotFound: "Plan für dieses Unternehmen nicht gefunden.",
  },
};
