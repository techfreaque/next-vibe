import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Vertrieb",
  tags: {
    sales: "Vertrieb",
    pricelist: "Preisliste",
  },
  fields: {
    companyId: {
      label: "Unternehmen",
      description: "Das Unternehmen, zu dem diese Preisliste gehört.",
      placeholder: "Unternehmen wählen",
    },
    pricelistId: {
      label: "Preisliste",
      description: "Die Preisliste, die Sie öffnen oder ändern möchten.",
    },
    itemId: {
      label: "Preisregel",
      description: "Die Preisregel, die entfernt werden soll.",
    },
    name: {
      label: "Name",
      description: "Zum Beispiel Großhandel oder VIP-Kunden.",
      placeholder: "Großhandel",
    },
    currency: {
      label: "Währung",
      description:
        "Gilt nur für Angebote, Aufträge und Rechnungen in dieser Währung.",
      placeholder: "EUR",
    },
    isDefault: {
      label: "Standard des Unternehmens",
      description:
        "Gilt für alle Kunden ohne eigene Preisliste. Pro Währung gibt es genau einen Standard.",
    },
    productId: {
      label: "Artikel",
      description: "Leer lassen, damit die Regel für alle Artikel gilt.",
      placeholder: "Alle Artikel",
    },
    minQuantity: {
      label: "Ab Menge",
      description: "Die Regel greift ab dieser Menge pro Position.",
      placeholder: "1",
    },
    fixedPrice: {
      label: "Fester Stückpreis",
      description:
        "Nettopreis pro Stück. Entweder diesen Preis oder einen Rabatt angeben.",
      placeholder: "80,00",
    },
    discountPercent: {
      label: "Rabatt auf den Listenpreis (%)",
      description: "Prozentualer Nachlass auf den Listenpreis des Artikels.",
      placeholder: "10",
    },
    validFrom: {
      label: "Gültig ab",
      description:
        "Erster Tag, an dem die Regel gilt. Ohne Angabe gilt sie sofort.",
      placeholder: "Datum wählen",
    },
    validTo: {
      label: "Gültig bis",
      description:
        "Letzter Tag, an dem die Regel gilt. Ohne Angabe gilt sie unbefristet.",
      placeholder: "Datum wählen",
    },
    sortOrder: {
      label: "Reihenfolge",
      description:
        "Entscheidet bei gleichwertigen Regeln: Die niedrigere Zahl gewinnt.",
      placeholder: "0",
    },
  },
  response: {
    id: "ID",
    name: "Name",
    currency: "Währung",
    isDefault: "Standard",
    isActive: "Aktiv",
    itemCount: "Regeln",
    canWrite: "Bearbeitbar",
    items: "Preisregeln",
    product: "Artikel",
    allProducts: "Alle Artikel",
    minQuantity: "Ab Menge",
    price: "Preis",
    validity: "Gültigkeit",
    always: "Unbefristet",
  },
  prices: {
    title: "Was ein Kunde zahlt",
    titleShort: "Preis prüfen",
    description:
      "Der Preis, den eine Position in Angebot, Auftrag oder Rechnung bekommt, mit Preisliste und Mengenrabatt des Kunden.",
    customer: "Kunde",
    customerHint: "Leer = der Preis ohne Kunde.",
    items: "Produkte",
    itemsHint: "Produkt und Menge jeder Position.",
    quantity: "Menge",
    none: "Kein Preis hinterlegt",
  },
  list: {
    title: "Preislisten",
    titleShort: "Preislisten",
    description:
      "Kunden- und Staffelpreise. Neue Positionen in Angeboten, Aufträgen und Rechnungen übernehmen den Preis aus der Preisliste des Kunden.",
    success: {
      title: "Preislisten geladen",
      description: "Die Preislisten des Unternehmens werden angezeigt.",
    },
    widget: {
      add: "Neue Preisliste",
      empty:
        "Noch keine Preislisten. Positionen verwenden den Listenpreis des Artikels.",
      defaultBadge: "Standard",
    },
  },
  get: {
    title: "Preisliste",
    titleShort: "Preisliste",
    description: "Die Preisregeln einer Preisliste.",
    success: {
      title: "Preisliste geladen",
      description: "Die Preisliste und ihre Regeln werden angezeigt.",
    },
    widget: {
      addItem: "Preisregel hinzufügen",
      edit: "Bearbeiten",
      archive: "Archivieren",
      remove: "Entfernen",
      noItems: "Noch keine Preisregeln.",
      discount: "{{percent}} % Rabatt auf den Listenpreis",
      fromTo: "{{from}} bis {{to}}",
      from: "ab {{date}}",
      until: "bis {{date}}",
      archived: "Archiviert",
    },
  },
  create: {
    title: "Neue Preisliste",
    titleShort: "Neue Preisliste",
    description:
      "Name und Währung festlegen. Die Preisregeln folgen im nächsten Schritt.",
    success: {
      title: "Preisliste angelegt",
      description:
        "Fügen Sie Preisregeln hinzu und weisen Sie die Liste dann Kunden zu.",
    },
    widget: {
      openPricelist: "Preisliste öffnen",
    },
  },
  update: {
    title: "Preisliste bearbeiten",
    titleShort: "Bearbeiten",
    description: "Umbenennen oder als Standard des Unternehmens festlegen.",
    success: {
      title: "Preisliste gespeichert",
      description: "Neue Positionen verwenden die geänderte Preisliste.",
    },
  },
  archive: {
    title: "Preisliste archivieren",
    titleShort: "Archivieren",
    description: "Diese Preisliste nicht mehr für neue Positionen verwenden.",
    success: {
      title: "Preisliste archiviert",
      description:
        "Neue Positionen verwenden den Listenpreis oder den Standard des Unternehmens.",
    },
    widget: {
      consequence:
        "Bestehende Angebote, Aufträge und Rechnungen behalten ihre Preise. Kunden mit dieser Preisliste erhalten künftig die Standard-Preisliste des Unternehmens.",
    },
  },
  itemAdd: {
    title: "Preisregel hinzufügen",
    titleShort: "Regel hinzufügen",
    description:
      "Ein Festpreis oder ein Rabatt auf den Listenpreis, für einen Artikel oder alle.",
    success: {
      title: "Preisregel hinzugefügt",
      description: "Ab sofort gilt sie für neue Positionen.",
    },
  },
  itemRemove: {
    title: "Preisregel entfernen",
    titleShort: "Regel entfernen",
    description: "Diese Regel aus der Preisliste löschen.",
    success: {
      title: "Preisregel entfernt",
      description: "Bestehende Belege behalten ihre Preise.",
    },
    widget: {
      consequence:
        "Bestehende Angebote, Aufträge und Rechnungen behalten ihre Preise.",
    },
  },
  widget: {
    back: "Zurück",
    cancel: "Abbrechen",
    create: "Anlegen",
    save: "Speichern",
  },
  errors: {
    noCompany: "Sie gehören noch keinem Unternehmen an.",
    pricelistNotFound: "Diese Preisliste gibt es in diesem Unternehmen nicht.",
    itemNotFound: "Diese Preisregel gibt es in dieser Preisliste nicht.",
    priceOrDiscount:
      "Geben Sie entweder einen Festpreis oder einen Rabatt an, nicht beides.",
    validity: "Das Enddatum darf nicht vor dem Startdatum liegen.",
    productNotFound: "Diesen Artikel gibt es in diesem Unternehmen nicht.",
    archived: "Archivierte Preislisten lassen sich nicht mehr ändern.",
    invalidCurrency: "Diese Währung wird nicht unterstützt.",
    validation: {
      title: "Bitte Eingaben prüfen",
      description:
        "Einige Werte fehlen oder liegen außerhalb des zulässigen Bereichs.",
    },
    network: {
      title: "Netzwerkfehler",
      description:
        "Der Server ist nicht erreichbar. Bitte versuchen Sie es erneut.",
    },
    unauthorized: {
      title: "Anmeldung erforderlich",
      description: "Melden Sie sich an, um Preislisten zu verwalten.",
    },
    forbidden: {
      title: "Kein Zugriff",
      description:
        "Mit Ihrer Rolle in diesem Unternehmen können Sie keine Preislisten ändern.",
    },
    notFound: {
      title: "Nicht gefunden",
      description: "Diese Preisliste gibt es in diesem Unternehmen nicht.",
    },
    server: {
      title: "Serverfehler",
      description: "Die Preisliste konnte nicht verarbeitet werden.",
    },
    unknown: {
      title: "Unerwarteter Fehler",
      description: "Etwas ist schiefgelaufen. Bitte versuchen Sie es erneut.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Speichern oder verwerfen Sie zuerst Ihre Änderungen.",
    },
    conflict: {
      title: "Konflikt",
      description:
        "Die Preisliste wurde zwischenzeitlich geändert. Laden Sie die Seite neu und versuchen Sie es noch einmal.",
    },
  },
};
