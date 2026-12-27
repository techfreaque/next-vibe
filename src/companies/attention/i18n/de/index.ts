import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Offene Aufgaben",
  titleShort: "Aufgaben",
  description:
    "Was in Ihrem Unternehmen offen ist: überfällige Rechnungen, Lieferantenrechnungen zur Freigabe, ungebuchte Bankumsätze und fällige Meldungen.",
  tag: "Aufgaben",
  companyId: {
    label: "Unternehmen",
    description: "Unternehmen, dessen offene Aufgaben angezeigt werden",
  },
  response: {
    items: "Offene Punkte",
  },
  items: {
    failedPayments: "Heute fehlgeschlagene Zahlungen",
    overdueInvoices: "Überfällige Kundenrechnungen",
    billsToApprove: "Lieferantenrechnungen zur Freigabe",
    billsToPay: "Freigegebene Rechnungen zur Zahlung",
    bankLinesToBook: "Ungebuchte Bankumsätze",
    documentsToReview: "Lieferantenbelege zur Prüfung",
    mailBillsToReview: "Rechnungen aus dem Postfach zur Prüfung",
    expenseReportsToApprove: "Spesenabrechnungen zur Genehmigung",
    draftJournalEntries: "Buchungsentwürfe",
    taxFilingsDue: "Fällige Steuermeldungen",
    unresolvedErrors: "Offene Fehler",
    openSupportTickets: "Supportanfragen ohne Antwort",
    subscriptionsCanceledToday: "Heute gekündigte Abos",
  },
  widget: {
    review: "Prüfen",
    setup: "Erste Schritte",
    start: "Beginnen",
    setupSteps: {
      customer: "Kunden anlegen",
      invoice: "Erste Rechnung erstellen",
      bank: "Kontoauszug importieren",
    },
    performance: "Geschäft im Überblick",
    performanceRows: {
      revenue: "Umsatz",
      expenses: "Aufwendungen",
      profit: "Nettogewinn",
    },
    forecast: "Fällig in den nächsten Wochen",
    through: "Bis {{date}}",
    forecastRows: {
      incoming: "Offene Rechnungen",
      outgoing: "Genehmigte Lieferantenrechnungen",
      tax: "Nächste Steuererklärung",
    },
    noneDue: "Nichts fällig",
    actions: {
      overdueInvoices: "Rechnungen prüfen",
      billsToApprove: "Rechnungen prüfen",
      billsToPay: "Zahlungen prüfen",
      bankLinesToBook: "Abgleich starten",
      documentsToReview: "Dokumente prüfen",
      mailBillsToReview: "Rechnungen prüfen",
      expenseReportsToApprove: "Berichte prüfen",
      draftJournalEntries: "Buchungen prüfen",
      taxFilingsDue: "Kalender öffnen",
      unresolvedErrors: "Fehler prüfen",
      openSupportTickets: "Antworten",
      subscriptionsCanceledToday: "Kündigungen prüfen",
      failedPayments: "Zahlungen prüfen",
    },
    empty: "Gerade ist nichts zu tun.",
    nextDue: "Nächste Frist {{date}}",
    open: "Öffnen",
    loading: "Offene Aufgaben werden geladen…",
    selectCompany:
      "Wählen Sie ein Unternehmen, um seine offenen Aufgaben zu sehen.",
  },
  success: {
    title: "Offene Aufgaben geladen",
    description: "Alles, was Aufmerksamkeit braucht",
  },
  errors: {
    unauthorized: {
      title: "Nicht angemeldet",
      description: "Bitte zuerst anmelden",
    },
    validation: {
      title: "Ungültige Eingabe",
      description: "Prüfen Sie das Unternehmen",
    },
    forbidden: {
      title: "Kein Zugriff",
      description: "Sie sind kein Mitglied dieses Unternehmens",
    },
    server: {
      title: "Serverfehler",
      description: "Offene Aufgaben konnten nicht geladen werden",
    },
    unknown: {
      title: "Unbekannter Fehler",
      description: "Etwas ist schiefgelaufen",
    },
    conflict: { title: "Konflikt", description: "Datenkonflikt" },
    network: {
      title: "Netzwerkfehler",
      description: "Server nicht erreichbar",
    },
    notFound: {
      title: "Nicht gefunden",
      description: "Unternehmen nicht gefunden",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Sie haben ungespeicherte Änderungen",
    },
  },
};
