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
        description:
          "Wähle das Unternehmen, dessen Verkäufe du sehen möchtest.",
      },
      range: "Zeitraum",
      figures: "Nur diese Zahlen",
    },
    figures: {
      commissionAttribution: "Provision je Verkäufer",
      commissionSummary: "Summe",
      productProfit: {
        unknown:
          "Für keinen Artikel ist der Wareneinsatz für alle Verkäufe und Erstattungen erfasst. Deshalb lässt sich der Rohertrag hier nicht berechnen.",
        label: "Rohertrag nach Wareneinsatz",
        description:
          "Verkaufserlöse vor Steuern nach Gutschriften abzüglich des erfassten Wareneinsatzes. Der Rohertrag erscheint nur, wenn für alle Kassenverkäufe und Erstattungen eines Produkts passende Lagerbewegungen in Firmenwährung vorliegen. Rechnungspositionen fehlt die direkte Kostenzuordnung. Gemeinkosten bleiben außen vor.",
        sales: "Nettoerlöse",
        cost: "Erfasster Wareneinsatz",
        missing: "Verkäufe oder Erstattungen ohne zugeordnete Kosten",
      },
      productRevenue: {
        label: "Verkaufserlöse vor Steuern nach Gutschriften",
        description:
          "Sortiert Produkte je Währung nach gebuchten Rechnungs- und Kassenumsätzen im gewählten Zeitraum, abzüglich Gutschriften und Erstattungen. Kosten bleiben außen vor. Gutschriften ohne Produkt stehen separat.",
        product: "Produkt",
        rank: "Rang",
        unallocated: "Gutschriften ohne Produkt",
      },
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
        label: "Rechnung fehlt",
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
        label: "Rechnung fehlt",
      },
      latestDocuments: {
        label: "Neueste Aufträge und Angebote",
      },
      commission: {
        label: "Provision",
        description: "Das haben deine Verkäufer im Zeitraum verdient",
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
        title: "Melde dich zuerst an",
        description: "Melde dich an, um deine Verkäufe zu sehen.",
      },
      forbidden: {
        title: "Kein Zugriff auf dieses Unternehmen",
        description: "Du bist kein Mitglied dieses Unternehmens.",
      },
      conflict: {
        title: "Daten haben sich geändert",
        description:
          "Die Daten haben sich beim Laden geändert. Lade die Übersicht neu.",
      },
      server: {
        title: "Verkäufe nicht geladen",
        description:
          "Der Server konnte die Übersicht nicht laden. Versuche es erneut.",
      },
      unknown: {
        title: "Etwas ist schiefgelaufen",
        description: "Die Übersicht ließ sich nicht laden. Versuche es erneut.",
      },
      network: {
        title: "Keine Verbindung",
        description: "Prüfe deine Internetverbindung und versuche es erneut.",
      },
      notFound: {
        title: "Unternehmen nicht gefunden",
        description: "Dieses Unternehmen gibt es nicht oder es wurde gelöscht.",
      },
      unsavedChanges: {
        title: "Ungespeicherte Änderungen",
        description: "Speichere oder verwirf zuerst deine Änderungen.",
      },
    },
    success: {
      title: "Verkaufsübersicht geladen",
      description: "Deine aktuellen Angebote und Aufträge.",
    },
  },
};
