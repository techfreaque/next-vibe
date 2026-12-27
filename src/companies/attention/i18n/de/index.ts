import type { translations as enTranslations } from "../en";

/** Labels for a count: one, a few (Slavic plural) and many. */
const itemsOne = {
  overdueInvoices: "Überfällige Kundenrechnung",
  billsToApprove: "Lieferantenrechnung zur Freigabe",
  billsToPay: "Freigegebene Rechnung zur Zahlung",
  bankLinesToBook: "Ungebuchter Bankumsatz",
  documentsToReview: "Lieferantenbeleg zur Prüfung",
  mailBillsToReview: "Rechnung aus dem Postfach zur Prüfung",
  expenseReportsToApprove: "Spesenabrechnung zur Genehmigung",
  draftJournalEntries: "Buchungsentwurf",
  taxFilingsDue: "Fällige Steuermeldung",
  unresolvedErrors: "Offener Fehler",
  openSupportTickets: "Supportanfrage ohne Antwort",
  subscriptionsCanceledToday: "Heute gekündigtes Abo",
};

const items = {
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
};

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
  items,
  itemsFew: items,
  itemsOne,
  widget: {
    empty: "Gerade ist nichts zu tun.",
    nextDue: "Nächste Frist {{date}}",
    overdueSince: "Überfällig seit {{date}}",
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
