import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    inventory: "Lager",
    dashboard: "übersicht",
  },
  get: {
    title: "Lagerübersicht",
    titleShort: "Übersicht",
    description:
      "Was auf Lager ist, was knapp wird und welche Umlagerungen unterwegs sind.",
    companyId: {
      label: "Firma",
      description: "Unternehmen für die Übersicht",
    },
    period: "Zeitraum",
    noCompany:
      "Du gehörst noch zu keinem Unternehmen. Leg eines an oder lass dich einladen.",
    noWarehouses: {
      title: "Noch keine Lager",
      message: "Leg ein Lager an, um Ware zu erfassen oder umzulagern.",
    },
    actions: {
      createProduct: "Produkt anlegen",
      reorder: "Nachbestellen",
      newTransfer: "Neue Umlagerung",
      receiveStock: "Wareneingang buchen",
      createWarehouse: "Lager anlegen",
    },
    links: {
      stock: "Lagerbestände",
      transfers: "Umlagerungen",
      warehouses: "Lager",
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
