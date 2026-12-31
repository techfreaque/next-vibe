import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    commissionWarnings: "Provision: was zu prüfen ist",
    commission: "Verdiente Provision",
  },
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
      commissionAttribution: "Verkäufe hinter der Provision",
      commissionSummary: "Provision je Währung",
      productProfit: {
        label: "Was nach dem Einkauf übrig bleibt",
        unknown:
          "Noch lässt sich kein Produkt einordnen. Trag unten die fehlenden Einkaufspreise ein.",
        description:
          "Oben steht je Währung, womit du am meisten verdient hast. Wo erfasste Kosten fehlen, rechnen wir mit deinem Einkaufspreis pro Einheit. Produkte ohne Ergebnis stehen darunter. Miete und Löhne sind nicht abgezogen.",
        sales: "Verkäufe ohne Mehrwertsteuer",
        cost: "Erfasste Einkaufskosten",
        missing: "Einkaufspreis fehlt",
        amount: "Was übrig bleibt",
        basis: "Grundlage",
        estimated: "Geschätzt",
        recorded: "Erfasste Kosten",
        foreignCurrency: "Verkauf in anderer Währung",
        addPrice: "Einkaufspreis eintragen",
        editPrice: "Einkaufspreis ändern",
      },
      productRevenue: {
        label: "Geld aus Verkäufen",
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
        label: "Aufträge, noch abzurechnen",
      },
      confirmedOrders: {
        label: "Bestätigte Aufträge",
      },
      soldAmount: {
        label: "Verkaufter Betrag",
      },
      salesByMonth: {
        label: "Verkäufe je Monat",
      },
      requestList: {
        label: "Anfragen von Kunden",
      },
      draftOrderList: {
        label: "Aufträge im Entwurf",
      },
      orderToInvoiceList: {
        label: "Welche Aufträge abzurechnen sind",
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
