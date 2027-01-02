import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    productType: {
      service: "Dienstleistung",
      physical: "Ware",
      digital: "Digitales Produkt",
    },
  },
  tags: {
    products: "Produkte",
    catalog: "Katalog",
    update: "Aktualisieren",
  },
  patch: {
    title: "Produkt bearbeiten",
    titleShort: "Produkt bearbeiten",
    description: "Felder eines bestehenden Katalogprodukts aktualisieren.",
    purchasePrice: {
      title: "Einkaufspreis",
      label: "Einkaufspreis pro Einheit",
      description:
        "Trag ein, was du pro Einheit ohne Umsatzsteuer zahlst. Damit schätzen wir fehlende Einkaufskosten in der Rangliste.",
      invalid: "Gib einen gültigen Einkaufspreis ab null ein.",
      currencyChanged:
        "Die Währung des Produkts hat sich geändert. Öffne die Auswertung erneut und trag den Preis noch einmal ein.",
      save: "Einkaufspreis speichern",
      saved: "Einkaufspreis gespeichert",
      next: "Schau dir die neue Rangfolge an. Ergänze bei Bedarf die Einkaufspreise der übrigen Produkte.",
      back: "Rangliste ansehen",
    },
    productId: {
      label: "Produkt-ID",
      description: "ID des zu aktualisierenden Produkts",
    },
    name: {
      label: "Produktname",
      description: "Neuer Name des Produkts",
      placeholder: "Webdesign-Paket",
    },
    productDescription: {
      label: "Beschreibung",
      description: "Aktualisierte Produktbeschreibung",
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
      label: "Produkttyp",
      description: "Aktualisierter Produkttyp",
      placeholder: "Typ wählen",
    },
    unit: {
      label: "Einheit",
      description: "Wofür der Preis gilt: Stunde, Stück, Lizenz",
      placeholder: "Stunde",
    },
    basePrice: {
      label: "Preis netto",
      description: "Ohne Umsatzsteuer, je Einheit",
      placeholder: "150,00",
    },
    currency: {
      label: "Währung",
      description: "Aktualisierter 3-stelliger ISO-Währungscode",
      placeholder: "EUR",
    },
    defaultTaxRate: {
      label: "Umsatzsteuer",
      description:
        "Steht so auf neuen Angeboten und Rechnungen. Als Dezimalzahl: 0,19 für 19 %",
      placeholder: "0,19",
    },
    categoryId: {
      label: "Produktgruppe",
      description: "Gruppiert deine Produkte in Listen",
    },
    imageUrl: {
      label: "Bild-URL",
      description: "Aktualisierte Produktbild-URL",
      placeholder: "https://example.com/produkt.jpg",
    },
    isActive: {
      label: "Aktiv",
      description: "Ob das Produkt im Katalog verfügbar ist",
    },
    errors: {
      validation: {
        title: "Validierungsfehler",
        description: "Felder prüfen und erneut versuchen",
      },
      unauthorized: {
        title: "Nicht angemeldet",
        description: "Melde dich an, um ein Produkt zu bearbeiten",
      },
      forbidden: {
        title: "Kein Zugriff",
        description: "Du hast keine Berechtigung, dieses Produkt zu bearbeiten",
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
      title: "Die Änderungen sind gespeichert.",
      description: "Produktdetails wurden gespeichert.",
    },
    response: {
      id: "Produkt-ID",
      name: "Produktname",
    },
    widget: {
      save: "Änderungen speichern",
      catalogCompany: "Katalogunternehmen",
      billingCadence: "Abrechnungsintervall",
      oneTime: "Einmalkauf",
      personalCatalog: "Persönlicher Katalog",
      companyUnavailable: "Unternehmensname nicht verfügbar",
      couldNotLoad: "Das Produkt konnte nicht geladen werden.",
      retry: "Erneut versuchen",
      backToList: "Zurück zu Produkten",
      back: "Zurück",
    },
  },
};
