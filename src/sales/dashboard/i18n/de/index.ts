import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Verkauf",
  tags: {
    sales: "Verkauf",
    dashboard: "Übersicht",
  },
  get: {
    title: "Verkaufsübersicht",
    titleShort: "Übersicht",
    description:
      "Offene Angebote, Aufträge zum Ausliefern und Abrechnen und Ihr Umsatz in diesem Monat.",
    companyId: {
      label: "Unternehmen",
      description: "Das Unternehmen, dessen Verkäufe Sie sehen möchten.",
    },
    response: {
      selectedCompanyId: "Unternehmen",
      canWrite: "Darf Angebote und Aufträge anlegen",
      openQuoteCount: "Offene Angebote",
      toDeliverCount: "Noch auszuliefern",
      toInvoiceCount: "Noch abzurechnen",
      confirmedThisMonthCount: "Aufträge diesen Monat",
      moneyByCurrency: "Beträge je Währung",
      salesByMonth: "Verkäufe je Monat in diesem Jahr",
      recent: "Neueste Aufträge und Angebote",
    },
    widget: {
      workQueue: "Offene Arbeit",
      invoiceWork: "{{count}} Aufträge abzurechnen",
      invoiceWorkHelp: "Auftrag prüfen und Rechnung erstellen.",
      reviewOrders: "Aufträge prüfen",
      invoices: "Rechnungen",
      requests: "Anfragen",
      drafts: "Auftragsentwürfe",
      openRequest: "Anfrage öffnen",
      allRequests: "Alle Anfragen",
      reviewOrder: "Auftrag prüfen",
      loading: "Verkäufe werden geladen...",
      noCompany:
        "Sie gehören noch keinem Unternehmen an. Legen Sie eines an oder lassen Sie sich einladen.",
      kpiOpenQuotes: "Offene Angebote",
      kpiToDeliver: "Noch auszuliefern",
      kpiToInvoice: "Noch abzurechnen",
      kpiConfirmedThisMonth: "Aufträge diesen Monat",
      openQuotesValue: "Angeboten, noch nicht bestellt",
      salesThisMonth: "Umsatz diesen Monat",
      recent: "Neueste Aufträge und Angebote",
      noRecent:
        "Noch keine Angebote oder Aufträge. Fangen Sie mit einem Angebot an.",
      colNumber: "Nummer",
      colKind: "Art",
      colCustomer: "Kunde",
      colDate: "Datum",
      colTotal: "Summe",
      kindQuote: "Angebot",
      kindOrder: "Auftrag",
      newQuote: "Neues Angebot",
      newOrder: "Neuer Auftrag",
      allOrders: "Alle Aufträge",
      allQuotes: "Alle Angebote",
      salesByMonth: "Verkäufe je Monat (dieses Jahr)",
      noSalesThisYear: "In diesem Jahr noch keine Verkäufe erfasst.",
      colMonth: "Monat",
      colSales: "Verkäufe",
      allSales: "Alle Verkäufe",
    },
    errors: {
      validation: {
        title: "Eingabe prüfen",
        description: "Die Unternehmens-ID ist ungültig.",
      },
      unauthorized: {
        title: "Bitte anmelden",
        description: "Melden Sie sich an, um Ihre Verkäufe zu sehen.",
      },
      forbidden: {
        title: "Kein Zugriff auf dieses Unternehmen",
        description: "Sie sind kein Mitglied dieses Unternehmens.",
      },
      conflict: {
        title: "Daten haben sich geändert",
        description:
          "Beim Laden hat sich etwas geändert. Laden Sie die Übersicht neu.",
      },
      server: {
        title: "Verkäufe nicht geladen",
        description:
          "Der Server konnte die Übersicht nicht laden. Versuchen Sie es erneut.",
      },
      unknown: {
        title: "Etwas ist schiefgelaufen",
        description:
          "Die Übersicht ließ sich nicht laden. Versuchen Sie es erneut.",
      },
      network: {
        title: "Keine Verbindung",
        description:
          "Prüfen Sie Ihre Internetverbindung und versuchen Sie es erneut.",
      },
      notFound: {
        title: "Unternehmen nicht gefunden",
        description: "Dieses Unternehmen gibt es nicht oder es wurde gelöscht.",
      },
      unsavedChanges: {
        title: "Ungespeicherte Änderungen",
        description: "Speichern oder verwerfen Sie zuerst Ihre Änderungen.",
      },
    },
    success: {
      title: "Verkaufsübersicht geladen",
      description: "Ihre aktuellen Angebote und Aufträge.",
    },
  },
};
