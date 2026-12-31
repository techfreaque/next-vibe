import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    prepaidMovements: "Bewegungen des Guthabens pro Monat",
    prepaidDifference: "Vorausbezahltes Guthaben: Abweichung vom Hauptbuch",
    prepaidLedger: "Vorausbezahltes Guthaben laut Hauptbuch",
    stockProductValues: "Lagerwert je Produkt",
    stockCurrencyTotals: "Lagerwert je Währung",
  },
  tags: {
    inventory: "Lager",
  },
  get: {
    title: "Lagerzahlen",
    titleShort: "Zahlen",
    description:
      "Produkte auf Lager, knapp oder ausverkauft, Umlagerungen und Lager als Zahlen für Dashboards.",
    fields: {
      companyId: {
        label: "Firma",
        description: "Unternehmen für die Übersicht",
      },
      range: "Zeitraum",
      figures: "Nur diese Zahlen",
    },
    figures: {
      productsInStock: {
        label: "Produkte auf Lager",
      },
      productsOutOfStock: {
        label: "Ausverkaufte Produkte",
      },
      productsLowOnStock: {
        label: "Produkte mit wenig Bestand",
      },
      transfersInTransit: {
        label: "Umlagerungen unterwegs",
      },
      warehouses: {
        label: "Lager",
      },
      stockToWatch: {
        label: "Heute knapp oder ausverkauft",
      },
      stockValue: {
        label: "Lagerwert",
        description:
          "Einkaufswert der Ware auf Lager, älteste Ware zuerst verbraucht",
      },
      expiringValue: {
        label: "Wert mit nahem Ablaufdatum",
        description: "Einkaufswert der Chargen, die in 30 Tagen ablaufen",
      },
      expiredValue: {
        label: "Abgelaufener Wert",
        description: "Einkaufswert der Chargen, deren Datum vorbei ist",
      },
      stockByAge: {
        label: "Bestand nach Alter",
        description: "Wie lange die Ware schon auf Lager liegt",
      },
      prepaidValue: {
        label: "Guthaben bei Lieferanten",
        description: "Was auf im Voraus bezahlten Konten übrig ist",
      },
      prepaidLow: {
        label: "Guthaben zum Aufladen",
        description: "Im Voraus bezahlte Konten, die knapp oder leer sind",
      },
      prepaidBalances: {
        label: "Guthaben je Lieferant",
        description: "Das größte Guthaben zuerst",
      },
    },
    columns: {
      reorder: "Nachbestellen",
      supplier: "Lieferant",
      age: "Alter",
      quantity: "Menge",
      value: "Wert",
      product: "Produkt",
      warehouse: "Lager",
      available: "Verfügbar",
    },
    reorder: {
      noRule: "Kein Mindestbestand festgelegt",
      covered: "Mindestbestand nach Lieferungen gedeckt",
      needed: "Nachbestellung nötig",
      inactive: "Produkt nicht aktiv",
    },
    unnamedProduct: "Produkt ohne Namen",
    actions: {
      newOrder: "Bestellung von Hand anlegen",
    },
    links: {
      valuation: "Lagerbewertung",
      stock: "Lagerbestände",
      transfers: "Umlagerungen",
      warehouses: "Lager",
      reorder: "Was nachbestellt werden muss",
    },
    errors: {
      validation: {
        title: "Validierungsfehler",
        description: "Ungültige Anfrageparameter",
      },
      network: {
        title: "Netzwerkfehler",
        description: "Netzwerkverbindungsfehler",
      },
      unauthorized: {
        title: "Nicht autorisiert",
        description: "Melde dich an, um fortzufahren",
      },
      forbidden: {
        title: "Verboten",
        description: "Du musst zu dieser Firma gehören",
      },
      notFound: {
        title: "Nicht gefunden",
        description: "Firma nicht gefunden",
      },
      server: {
        title: "Serverfehler",
        description: "Interner Serverfehler aufgetreten",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Ein unbekannter Fehler ist aufgetreten",
      },
      unsavedChanges: {
        title: "Ungespeicherte Änderungen",
        description: "Es gibt ungespeicherte Änderungen",
      },
      conflict: {
        title: "Konflikt",
        description: "Ein Konflikt ist aufgetreten",
      },
    },
    success: {
      title: "Erfolg",
      description: "Übersichtsdaten geladen",
    },
  },
};
