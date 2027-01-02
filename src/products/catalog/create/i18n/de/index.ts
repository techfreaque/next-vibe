import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    productType: {
      service: "Dienstleistung",
      physical: "Ware",
      digital: "Digitales Produkt",
    },
  },
  variants: {
    title: "Größen und Preise",
    add: "Größen hinzufügen",
    name: "Größe",
    price: "Preis pro Stück",
    addMore: "Weitere Größe hinzufügen",
    remove: "Größe entfernen",
    single: "Einen Preis verwenden",
    nameError: "Gib jeder Größe einen eigenen Namen.",
    priceError: "Gib einen Preis ab 0 ein.",
    saved:
      "{{count}} Größen sind gespeichert, jede mit ihrem eigenen Verkaufspreis. Jetzt kannst du den Bestand je Größe eintragen.",
  },
  tags: {
    products: "Produkte",
    catalog: "Katalog",
    create: "Erstellen",
  },
  opening: {
    piece: "Stück",
    quantity: "Anfangsbestand",
    warehouse: "Lager für den Anfangsbestand",
    more: "Weitere Angaben",
    saved: "{{quantity}} auf Lager. Das Produkt ist gespeichert.",
    viewStock: "Bestand ansehen",
    warehouseError:
      "Der Anfangsbestand braucht ein aktives Lager in deinem Unternehmen.",
    quantityError:
      "Gib eine Menge ab 0 mit höchstens vier Nachkommastellen ein.",
    priceHint: "Pro Stück, ohne Mehrwertsteuer",
    nameExample: "z. B. Keramikbecher",
  },
  post: {
    title: "Neues Produkt",
    titleShort: "Neues Produkt",
    description:
      "Füge deinem Katalog ein Produkt oder eine Dienstleistung hinzu.",
    name: {
      label: "Produktname",
      description: "Name des Produkts oder der Dienstleistung",
      placeholder: "Webdesign-Paket",
    },
    productDescription: {
      label: "Beschreibung",
      description:
        "Kurze Beschreibung des Produkt- oder Dienstleistungsumfangs",
      placeholder: "Vollständiges Webdesign inklusive bis zu 5 Seiten",
    },
    sku: {
      label: "Artikelnummer",
      description: "Deine eigene Nummer für das Produkt",
      placeholder: "WD-001",
    },
    ean: {
      label: "EAN",
      description: "Die Nummer des Barcodes auf dem Artikel (EAN/GTIN)",
      placeholder: "4012345678901",
    },
    type: {
      label: "Was verkaufst du?",
      description: "Dienstleistung, physisches Produkt oder digitales Gut",
      placeholder: "Typ wählen",
    },
    unit: {
      label: "Einheit",
      description: "Wofür der Preis gilt: Stunde, Stück, Lizenz",
      placeholder: "Stunde",
    },
    basePrice: {
      label: "Verkaufspreis",
      description: "Preis pro Einheit, ohne Mehrwertsteuer",
      placeholder: "150,00",
    },
    currency: {
      label: "Währung",
      description: "Währung, in der du den Preis angibst",
      placeholder: "Währung wählen",
    },
    defaultTaxRate: {
      label: "Mehrwertsteuer",
      description:
        "Steht so auf neuen Angeboten und Rechnungen. Als Dezimalzahl: 0,19 für 19 %",
      placeholder: "0,19",
    },
    companyId: {
      label: "Unternehmen",
      description: "Dieses Produkt einem Unternehmen zuordnen",
    },
    categoryId: {
      label: "Produktgruppe",
      description: "Gruppiert deine Produkte in Listen",
    },
    imageUrl: {
      label: "Bild-URL",
      description: "URL zu einem Produktbild",
      placeholder: "https://example.com/produkt.jpg",
    },
    isSubscription: {
      label: "Abonnement-Produkt",
      description: "Kunden werden regelmäßig abgerechnet",
    },
    billingInterval: {
      label: "Abrechnungsrhythmus",
      description: "Wie oft Kunden belastet werden",
      placeholder: "Rhythmus wählen",
      monthly: "Monatlich",
      yearly: "Jährlich",
    },
    errors: {
      validation: {
        title: "Validierungsfehler",
        description: "Prüfe die Felder und versuch es noch einmal",
      },
      unauthorized: {
        title: "Nicht angemeldet",
        description: "Melde dich an, um ein Produkt anzulegen",
      },
      forbidden: {
        title: "Kein Zugriff",
        description: "Du hast keine Berechtigung, dieses Produkt anzulegen",
      },
      conflict: {
        title: "Bereits vorhanden",
        description: "Ein Produkt mit dieser Artikelnummer existiert bereits",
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
        description: "Ressource nicht gefunden",
      },
      unsavedChanges: {
        title: "Ungespeicherte Änderungen",
        description: "Du hast deine Änderungen noch nicht gespeichert",
      },
    },
    success: {
      title: "Produkt erstellt",
      description: "Dein Produkt ist jetzt im Katalog.",
    },
    response: {
      id: "Produkt-ID",
      name: "Produktname",
    },
    widget: {
      save: "Produkt speichern",
      otherRate: "Anderer Satz",
      viewProduct: "Produkt anzeigen",
      backToList: "Zurück zu Produkten",
      back: "Zurück",
    },
  },
};
