import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    products: "Produkte",
    category: "Kategorie",
    list: "Liste",
  },
  get: {
    title: "Produktgruppen",
    titleShort: "Produktgruppen",
    description:
      "Gruppen für deine Produkte, zum Beispiel Dienstleistungen oder Fanartikel.",
    companyId: {
      label: "Unternehmen",
      description: "Kategorien dieses Unternehmens filtern",
    },
    page: {
      label: "Seite",
      description: "Seitennummer (beginnt bei 1)",
    },
    pageSize: {
      label: "Pro Seite",
      description: "Ergebnisse pro Seite (max. 100)",
    },
    errors: {
      validation: {
        title: "Validierungsfehler",
        description: "Filterparameter prüfen und erneut versuchen",
      },
      unauthorized: {
        title: "Nicht angemeldet",
        description: "Melde dich an, um die Kategorien zu sehen",
      },
      forbidden: {
        title: "Kein Zugriff",
        description: "Du hast keine Berechtigung, diese Kategorien zu sehen",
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
        description: "Keine Kategorien gefunden",
      },
      unsavedChanges: {
        title: "Ungespeicherte Änderungen",
        description: "Du hast deine Änderungen noch nicht gespeichert",
      },
    },
    success: {
      title: "Kategorien abgerufen",
      description: "Produktkategorien sind unten aufgelistet.",
    },
    response: {
      id: "Kategorie-ID",
      name: "Kategoriename",
      parentId: "Übergeordnete Kategorie",
      sortOrder: "Sortierreihenfolge",
      isActive: "Aktiv",
      createdAt: "Erstellt",
      total: "Gesamt",
      productCount: "Produkte",
      parentName: "Gehört zu",
      canWrite: "Kategorie bearbeiten",
    },
    widget: {
      search: "Produktgruppe suchen",
      addCategory: "Produktgruppe anlegen",
      active: "Aktiv",
      inactive: "Inaktiv",
      emptyTitle: "Noch keine Kategorien",
      empty:
        "Kategorien gruppieren Produkte und machen den Katalog schneller filterbar.",
    },
  },
};
