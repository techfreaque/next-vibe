import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  lineShape: {
    positionNumber: "Position",
    positionNumberHelp: "Nummer der Position, zum Beispiel 01.020.",
    section: "Abschnitt",
    sectionHelp: "Überschrift, unter der die Zeile steht.",
    unit: "Einheit",
    unitHelp:
      "Einheit der Menge als UN/ECE-Code: H87 Stück, HUR Stunde, DAY Tag, MTR Meter, MTK Quadratmeter, MTQ Kubikmeter, KGM kg, TNE Tonne, LTR Liter, KMT km, SET Satz, LS pauschal, C62 Einheit.",
  },
  category: "Abrechnung",
  tags: {
    payment: "zahlung",
    invoice: "rechnung",
    lines: "positionen",
  },
  post: {
    title: "Rechnungsposition hinzufügen",
    titleShort: "Zeile hinzufügen",
    description: "Eine Position zu einer Entwurfsrechnung hinzufügen",
    form: {
      title: "Rechnungsposition",
      description: "Abrechenbare Position definieren",
    },
    response: {
      success: "Position hinzugefügt",
      message: "Statusmeldung",
      line: {
        currency: "Währung",
        title: "Positionsdetails",
        subtitle: "Erstellte Rechnungsposition",
        id: "Positions-ID",
        invoiceId: "Rechnungs-ID",
        lineDescription: "Beschreibung",
        productId: "Produkt-ID",
        quantity: "Menge",
        unitPrice: "Stückpreis",
        taxRate: "Steuersatz",
        taxAmount: "Steuerbetrag",
        lineTotal: "Positionssumme",
        sortOrder: "Sortierreihenfolge",
        createdAt: "Erstellt am",
        updatedAt: "Aktualisiert am",
      },
    },
    errors: {
      unauthorized: {
        title: "Nicht autorisiert",
        description: "Authentifizierung erforderlich",
      },
      validation: {
        title: "Validierungsfehler",
        description: "Ungültige Positionsparameter",
      },
      server: {
        title: "Serverfehler",
        description: "Interner Serverfehler",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Ein unbekannter Fehler ist aufgetreten",
      },
      network: {
        title: "Netzwerkfehler",
        description: "Netzwerkfehler aufgetreten",
      },
      forbidden: {
        title: "Verboten",
        description: "Zugriff verboten",
      },
      notFound: {
        title: "Nicht gefunden",
        description: "Rechnung nicht gefunden",
      },
      conflict: {
        title: "Konflikt",
        description: "Rechnung ist kein Entwurf",
      },
      unsavedChanges: {
        title: "Ungespeicherte Änderungen",
        description: "Es gibt ungespeicherte Änderungen",
      },
    },
    success: {
      title: "Erfolg",
      description: "Position zur Rechnung hinzugefügt",
    },
  },
  invoiceId: {
    label: "Rechnungs-ID",
    description: "Die Entwurfsrechnung, zu der diese Position gehört",
    placeholder: "Rechnungs-ID eingeben",
  },
  description: {
    label: "Beschreibung",
    description: "Was diese Position darstellt",
    placeholder: "z.B. Webentwicklung – 10 Stunden",
  },
  productId: {
    label: "Produkt-ID",
    description: "Optionale Produktreferenz",
    placeholder: "Produkt-ID eingeben",
  },
  quantity: {
    label: "Menge",
    description: "Anzahl der Einheiten",
    placeholder: "1",
  },
  unitPrice: {
    label: "Stückpreis",
    description:
      "Nettopreis pro Einheit. Nach der Produktwahl leer lassen, dann gilt der Preis aus der Preisliste des Kunden.",
    placeholder: "0,00",
  },
  taxRate: {
    label: "Steuersatz",
    description: "Steuersatz als Dezimalzahl (z.B. 0,23 für 23%)",
    placeholder: "0,00",
  },
  revenueAccountId: {
    label: "Erlöskonto",
    description:
      "Bucht den Nettobetrag dieser Position auf dieses Konto. Leer bedeutet: Standard-Erlöskonto des Unternehmens.",
    placeholder: "Standard-Erlöskonto",
  },
  dimensionId: {
    label: "Kostenstelle / Projekt",
    description:
      "Kostenstelle, Projekt oder Abteilung, der diese Position in der GuV nach Dimensionen zugerechnet wird.",
    placeholder: "Keine Zuordnung",
  },
  widget: {
    accounting: "Kontierung",
    accountingHint:
      "Optional. Nur ausfüllen, wenn die Position auf ein anderes Konto gebucht wird oder zu einer Kostenstelle oder einem Projekt gehört.",
    searchProduct: "Produktkatalog durchsuchen",
    searchPlaceholder: "Name oder SKU…",
    searchButton: "Suchen",
    clearProduct: "Löschen",
    noProductResults: "Keine Treffer. Gib die Artikeldaten unten ein.",
    orManual: "Oder manuell eingeben",
    multiplier: "×",
    taxLabel: "Steuer",
    manualTaxRate: "Anderer Satz",
    linePreview: "Positionssumme",
    lineAdded: "Position hinzugefügt",
    addAnotherLine: "Weitere Position hinzufügen",
    viewInvoice: "Rechnung anzeigen",
    submit: "Position hinzufügen",
  },
};
