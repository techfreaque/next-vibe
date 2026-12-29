import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    products: "Produkte",
    catalog: "Katalog",
    deactivate: "Deaktivieren",
  },
  post: {
    title: "Produkt deaktivieren",
    titleShort: "Deaktivieren",
    description:
      "Katalogprodukt als inaktiv markieren. Die Produktdaten bleiben erhalten.",
    productId: {
      label: "Produkt-ID",
      description: "ID des zu deaktivierenden Produkts",
    },
    errors: {
      validation: {
        title: "Validierungsfehler",
        description: "Produkt-ID prüfen und erneut versuchen",
      },
      unauthorized: {
        title: "Nicht angemeldet",
        description: "Melde dich an, um ein Produkt zu deaktivieren",
      },
      forbidden: {
        title: "Kein Zugriff",
        description:
          "Du hast keine Berechtigung, dieses Produkt zu deaktivieren",
      },
      conflict: {
        title: "Konflikt",
        description: "Ein Konflikt ist aufgetreten",
      },
      server: {
        title: "Serverfehler",
        description: "Etwas ist schiefgelaufen. Bitte erneut versuchen.",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Ein unerwarteter Fehler ist aufgetreten",
      },
      network: {
        title: "Netzwerkfehler",
        description: "Verbindung prüfen und erneut versuchen",
      },
      notFound: {
        title: "Nicht gefunden",
        description: "Produkt nicht gefunden",
      },
      unsavedChanges: {
        title: "Ungespeicherte Änderungen",
        description: "Du hast deine Änderungen noch nicht gespeichert",
      },
    },
    success: {
      title: "Produkt deaktiviert",
      description: "Das Produkt wurde aus dem aktiven Katalog entfernt.",
    },
    response: {
      id: "Produkt-ID",
      isActive: "Aktivstatus",
    },
    widget: {
      backToList: "Zurück zu Produkten",
      cancel: "Abbrechen",
      back: "Zurück",
      warning:
        "Das Produkt wird deaktiviert und aus dem aktiven Katalog entfernt. Die Daten bleiben erhalten.",
    },
  },
};
