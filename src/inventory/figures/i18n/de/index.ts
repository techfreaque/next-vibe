import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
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
        label: "Auf Lager",
      },
      productsOutOfStock: {
        label: "Nicht vorrätig",
      },
      productsLowOnStock: {
        label: "Niedriger Bestand",
      },
      transfersInTransit: {
        label: "Umlagerungen unterwegs",
      },
      warehouses: {
        label: "Lager",
      },
      stockToWatch: {
        label: "Kritische Bestände",
      },
    },
    columns: {
      product: "Produkt",
      warehouse: "Lager",
      available: "Verfügbar",
    },
    unnamedProduct: "Produkt ohne Namen",
    actions: {
      newOrder: "Neue Bestellung",
    },
    links: {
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
        description: "Authentifizierung erforderlich",
      },
      forbidden: {
        title: "Verboten",
        description: "Muss Mitglied dieser Firma sein",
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
