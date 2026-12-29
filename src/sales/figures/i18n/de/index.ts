import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    sales: "Verkauf",
  },
  get: {
    title: "Vertriebszahlen",
    titleShort: "Zahlen",
    description:
      "Offene Angebote, Aufträge, Verkäufe und wartende Belege als Zahlen für Übersichten.",
    fields: {
      companyId: {
        label: "Unternehmen",
        description: "Das Unternehmen, dessen Verkäufe Sie sehen möchten.",
      },
      range: "Zeitraum",
      figures: "Nur diese Zahlen",
    },
    figures: {
      openQuotes: {
        label: "Offene Angebote",
      },
      quotedAmount: {
        label: "Angeboten, noch nicht bestellt",
      },
      ordersToShip: {
        label: "Noch auszuliefern",
      },
      ordersToInvoice: {
        label: "Noch abzurechnen",
      },
      confirmedOrders: {
        label: "Aufträge",
      },
      soldAmount: {
        label: "Umsatz",
      },
      salesByMonth: {
        label: "Verkäufe je Monat",
      },
      requestList: {
        label: "Anfragen",
      },
      draftOrderList: {
        label: "Auftragsentwürfe",
      },
      orderToInvoiceList: {
        label: "Noch abzurechnen",
      },
      latestDocuments: {
        label: "Neueste Aufträge und Angebote",
      },
      commission: {
        label: "Provision",
        description: "Verdienen Ihre Verkäufer im Zeitraum",
      },
      commissionByPerson: {
        label: "Provision je Verkäufer",
        description: "Umsatz und Provision jeder Person im Zeitraum",
      },
    },
    columns: {
      salesperson: "Verkäufer",
      number: "Nummer",
      kind: "Art",
      customer: "Kunde",
      date: "Datum",
      total: "Summe",
      sales: "Verkäufe",
      request: "Anfrage",
      stage: "Phase",
      status: "Status",
      value: "Wert",
    },
    kinds: {
      quote: "Angebot",
      order: "Auftrag",
    },
    links: {
      quotes: "Alle Angebote",
      orders: "Alle Aufträge",
      sales: "Alle Verkäufe",
      requests: "Alle Anfragen",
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
