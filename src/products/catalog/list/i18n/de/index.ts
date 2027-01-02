import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  sales: {
    title: "Verkäufe und Gewinn",
    period: "Zeitraum",
    description:
      "Sieh, mit welchem Produkt du nach dem Einkauf am meisten verdienst.",
    noCompany:
      "Wähl ein Unternehmen, um zu sehen, wie viel du mit jedem Produkt eingenommen hast.",
  },
  tags: {
    products: "Produkte",
    catalog: "Katalog",
    list: "Liste",
  },
  enums: {
    productType: {
      service: "Dienstleistung",
      physical: "Ware",
      digital: "Digital",
    },
  },
  get: {
    title: "Produkte",
    titleShort: "Produkte",
    description:
      "Zeig alle Produkte in deinem Katalog an. Filtere nach Unternehmen, Produktgruppe, Typ oder Status.",
    companyId: {
      label: "Unternehmen",
      description: "Produkte dieses Unternehmens filtern",
    },
    categoryId: {
      label: "Produktgruppe",
      description: "Produkte in dieser Produktgruppe filtern",
    },
    type: {
      label: "Produkttyp",
      description: "Nach Dienstleistung, physisch oder digital filtern",
      placeholder: "Alle Typen",
    },
    isActive: {
      label: "Nur aktive",
      description: "Nur aktive Produkte anzeigen",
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
        description: "Melde dich an, um deinen Katalog zu sehen",
      },
      forbidden: {
        title: "Kein Zugriff",
        description: "Du hast keine Berechtigung, diesen Katalog zu sehen",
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
        description: "Keine Produkte gefunden",
      },
      unsavedChanges: {
        title: "Ungespeicherte Änderungen",
        description: "Du hast deine Änderungen noch nicht gespeichert",
      },
    },
    success: {
      title: "Produkte abgerufen",
      description: "Unten findest du die Produkte aus deinem Katalog.",
    },
    customFilters: "Filter für eigene Felder",
    response: {
      defaultTaxRate: "Umsatzsteuer für dieses Produkt",
      custom: "Eigene Felder",
      customFields: "Definitionen eigener Felder",
      id: "Produkt-ID",
      name: "Produktname",
      type: "Typ",
      sku: "Artikelnummer",
      basePrice: "Verkaufspreis",
      currency: "Währung",
      unit: "Einheit",
      isActive: "Aktiv",
      isSubscription: "Abonnement",
      billingInterval: "Abrechnungsrhythmus",
      categoryId: "Produktgruppe",
      createdAt: "Erstellt",
      total: "Gesamt",
    },
    widget: {
      checkout: "Zahlungsangebote der Plattform",
      checkoutHint:
        "Hier findest du die Tarife und Guthabenpakete für diesen Markt. Wähle unten ein Firmenprodukt, um das Angebot des Zahlungsanbieters mit deiner Buchhaltung zu verknüpfen.",
      checkoutReference: "Angebotsnummer",
      checkoutCredits: "Enthaltenes Guthaben",
      oneTime: "Einmalpreis",
      searchPage: "Name, Artikelnummer oder Verkaufspreis",
      noMatches: "Keine passenden Produkte auf dieser Seite",
      retry: "Erneut versuchen",
      previous: "Zurück",
      next: "Weiter",
      status: "Status",
      import: "Importieren",
      addProduct: "Produkt anlegen",
      active: "Aktiv",
      inactive: "Inaktiv",
      empty:
        "Keine Produkte gefunden. Filter anpassen oder neues Produkt anlegen.",
      columnProduct: "Produkt",
      columnTypePrice: "Typ / Preis / Status",
      filterLoad: "Laden",
      filterAllTypes: "Alle Typen",
      filterActiveOnly: "Nur aktive",
      filterAllStatus: "Alle Status",
      recurring: "Wiederkehrend",
      billingMonthly: "Monatlich",
      billingYearly: "Jährlich",
      navCategories: "Produktgruppen",
      navTaxRates: "Steuersätze",
      back: "Zurück",
      count: "{{count}} Produkte",
      countOne: "1 Produkt",
      columnSku: "Artikelnr.",
      columnPrice: "Preis",
      emptyTitle: "Noch keine Produkte",
      emptyMessage:
        "Hier findest du die Produkte und Leistungen, die du verkaufst. Rechnungen, Kasse und Einkauf übernehmen Preis, Einheit und Steuersatz.",
      clearFilters: "Filter zurücksetzen",
    },
  },
};
