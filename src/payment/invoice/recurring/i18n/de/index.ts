import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "zahlung",
    recurring: "wiederkehrend",
  },
  checkout: {
    title: "Stripe-Zahlungslink erstellen",
    description:
      "Stripe-Checkout-Link für diese ausgestellte Rechnung vorbereiten oder erneuern.",
    success: "Stripe-Zahlungslink bereit",
    paymentUrl: "Zahlungslink",
    sessionId: "Checkout-Sitzung",
    amountCents: "Offener Betrag (Cent)",
    reused: "Vorhandener Link wiederverwendet",
    action: "Zahlungslink erstellen",
    openPay: "Online bezahlen",
  },
  enums: {
    status: {
      active: "Aktiv",
      paused: "Pausiert",
      ended: "Beendet",
    },
  },
  recurring: {
    listTitle: "Wiederkehrende Rechnungen",
    listDescription:
      "Rechnungen, die sich jeden Monat, jedes Quartal oder jedes Jahr selbst schreiben.",
    listSuccess: "Wiederkehrende Rechnungen geladen",
    createTitle: "Neue wiederkehrende Rechnung",
    createDescription:
      "Einmal festlegen, wer was wie oft bezahlt. Die Rechnung entsteht an jedem Termin von selbst.",
    createSuccess: "Wiederkehrende Rechnung gespeichert",
    open: "Öffnen",
    getTitle: "Wiederkehrende Rechnung",
    getDescription:
      "Was berechnet wird, wann die nächste Rechnung kommt und welche es schon gibt.",
    getSuccess: "Wiederkehrende Rechnung geladen",
    updateTitle: "Wiederkehrende Rechnung bearbeiten",
    updateDescription:
      "Änderungen gelten ab der nächsten Rechnung. Bestehende Rechnungen bleiben unverändert.",
    updateSuccess: "Änderungen gespeichert",
    save: "Speichern",
    saving: "Wird gespeichert …",
    edit: "Bearbeiten",
    moreOptions: "Weitere Angaben",
    fewerOptions: "Weniger Angaben",
    toggleTitle: "Wiederkehrende Rechnung pausieren oder fortsetzen",
    toggleDescription:
      "Während der Pause entstehen keine Rechnungen. Verstrichene Termine entfallen.",
    toggleSuccess: "Gespeichert",
    pauseAction: "Pausieren",
    resumeAction: "Fortsetzen",
    pauseQuestion: "Diese wiederkehrende Rechnung pausieren?",
    pauseConsequence:
      "Solange du pausierst, entstehen keine Rechnungen. Termine während der Pause entfallen.",
    resumeQuestion: "Diese wiederkehrende Rechnung fortsetzen?",
    resumeConsequence: "Die nächste Rechnung entsteht am {{date}}.",
    nextOn: "Nächste Rechnung am {{date}}",
    pausedNow: "Pausiert. Es entstehen keine Rechnungen.",
    endedNow: "Beendet. Der letzte Termin ist vorbei.",
    missing: "Die Rechnung vom {{date}} fehlt",
    missingHint:
      "Lass die Rechnung jetzt erstellen, um zu sehen, warum sie fehlt.",
    noInvoices: "Noch keine Rechnungen",
    noInvoicesHint: "Sie erscheinen hier, sobald der erste Termin da ist.",
    daysToPay: "{{days}} Tage",
    companyOff: "Wiederkehrende Rechnungen sind für diese Firma ausgeschaltet",
    companyOffHint:
      "Es entsteht nichts, auch nicht bei aktiven. Ein Admin der Firma schaltet sie in den Zahlungseinstellungen ein.",
    openSettings: "Zahlungseinstellungen",
    runTitle: "Fällige Rechnungen jetzt schreiben",
    runDescription:
      "Die Rechnungen werden jeden Morgen automatisch erstellt. Mit dieser Aktion kannst du sie sofort erstellen lassen.",
    runSuccess: "Fertig",
    runDone: "Geschriebene Rechnungen: {{count}}",
    runFailed: "Nicht geschrieben: {{count}}",
    runStart: "Prüfen, was fällig ist",
    runStartHint: "Dabei entsteht keine Rechnung und nichts wird verschickt.",
    runNothing: "Heute ist nichts fällig",
    runDue: "Fällige schreiben",
    previewRun: "Erneut prüfen",
    applyRun: "Diese Rechnungen schreiben",
    empty: "Noch keine wiederkehrenden Rechnungen",
    emptyHint:
      "Für Miete, Pauschalen und Abos: einmal einrichten, dann kommt die Rechnung jedes Mal.",
    frequency: {
      MONTHLY: "Monatlich",
      QUARTERLY: "Quartalsweise",
      YEARLY: "Jährlich",
    },
    delivery: {
      DRAFT: "Entwurf für mich vorbereiten",
      ISSUE: "Rechnung ausstellen",
      ISSUE_AND_EMAIL: "Ausstellen und dem Kunden mailen",
    },
    status: {
      preview: "Fällig",
      created: "Entwurf angelegt",
      issued: "Ausgestellt",
      skipped_ended: "Beendet",
      failed: "Nicht geschrieben",
    },
    cronName: "Wiederkehrende Rechnungen",
    cronDescription:
      "Stellt fällige wiederkehrende Rechnungen für aktivierte Firmen automatisch aus.",
  },
  fields: {
    companyId: "Firma",
    search: "Kunde oder Name suchen",
    invoiceId: "Rechnung",
    invoices: "Bisherige Rechnungen",
    scheduleId: "Wiederkehrende Rechnung",
    title: "Bezeichnung",
    titleHint:
      "Den Titel siehst nur du. Lässt du ihn leer, wird die erste Position als Titel verwendet.",
    partnerId: "Kunde",
    lineItems: "Was du berechnest",
    lineItemsHint:
      "Preis ohne USt. USt. als Anteil: 0.19 sind 19 %. Ohne Preis gilt bei einem Produkt der Listenpreis.",
    frequency: "Wie oft",
    nextRunDate: "Nächste Rechnung",
    firstRunDate: "Erste Rechnung",
    nextRunDateHint: "Ein Datum ab heute, als JJJJ-MM-TT.",
    endDate: "Endet am",
    endDateHint: "Ohne Enddatum läuft der Plan weiter, bis du ihn pausierst.",
    noEnd: "Ohne Ende",
    delivery: "Was am Termin passiert",
    dueDays: "Zahlungsziel in Tagen",
    dueDaysHint: "Leer gilt, was mit dem Kunden vereinbart ist.",
    vatTreatment: "Umsatzsteuerfall",
    currency: "Währung",
    notes: "Hinweis auf der Rechnung",
    isEnabled: "Aktiv",
    isEnabledHint: "Aus heißt: wird pausiert gespeichert.",
    total: "Gesamt",
    status: "Status",
    runDate: "Datum",
    dryRun: "Nur ansehen, nichts schreiben",
    asOfDate: "Fällig bis (JJJJ-MM-TT)",
    companyEnabled: "Für die Firma eingeschaltet",
    processedCount: "Geprüft",
    issuedCount: "Ausgestellt",
    failedCount: "Nicht geschrieben",
    items: "Ergebnis",
  },
  errors: {
    pastDate: "Wähle das heutige Datum oder einen späteren Tag.",
    endBeforeStart: "Das Ende liegt vor der nächsten Rechnung.",
    customerMissing: "Wähle einen Kunden aus deinen Kontakten.",
    customerEmail:
      "Für {{name}} fehlt die E-Mail-Adresse. Ergänze sie beim Kontakt oder lass die Rechnung nur ausstellen.",
    ended:
      "Das Enddatum ist vorbei. Verschiebe es, bevor du den Plan fortsetzt.",
    noActor:
      "Wer das eingerichtet hat, ist nicht mehr da. Öffnen und neu speichern.",
    validation: {
      title: "Eingabe prüfen",
      description: "Prüfe Daten, Beträge und Pflichtfelder.",
    },
    network: {
      title: "Netzwerkfehler",
      description: "Verbindung prüfen und erneut versuchen.",
    },
    unauthorized: {
      title: "Anmeldung erforderlich",
      description: "Melde dich an, um Zahlungseinstellungen zu verwalten.",
    },
    forbidden: {
      title: "Zugriff verweigert",
      description: "Deine Rolle im Unternehmen erlaubt diese Aktion nicht.",
    },
    notFound: {
      title: "Eintrag nicht gefunden",
      description: "Firma, Rechnung oder Zeitplan existiert nicht.",
    },
    server: {
      title: "Vorgang fehlgeschlagen",
      description: "Bitte erneut versuchen.",
    },
    unknown: {
      title: "Unerwarteter Fehler",
      description: "Bitte erneut versuchen.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Deine Änderungen stehen noch im Formular.",
    },
    conflict: {
      title: "Aktion blockiert",
      description: "Prüfe den Status der Rechnung oder die Einstellungen.",
    },
  },
};
