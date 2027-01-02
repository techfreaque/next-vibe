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
  category: "Angebote",
  tags: { payment: "zahlung", estimate: "angebot", lines: "positionen" },
  post: {
    title: "Angebotsposition hinzufügen",
    titleShort: "Zeile hinzufügen",
    description: "Dem Angebot eine Position hinzufügen",
    form: {
      title: "Angebotsposition hinzufügen",
      description: "Produkt oder Dienstleistung zum Angebot hinzufügen",
    },
    response: {
      success: "Erfolgreich",
      message: "Statusmeldung",
      line: {
        currency: "Währung",
        title: "Position",
        subtitle: "Hinzugefügte Position",
        id: "Positions-ID",
        estimateId: "Angebots-ID",
        lineDescription: "Beschreibung",
        productId: "Produkt-ID",
        quantity: "Menge",
        unitPrice: "Einzelpreis",
        taxRate: "Steuersatz",
        taxAmount: "Steuerbetrag",
        lineTotal: "Zeilensumme",
        sortOrder: "Reihenfolge",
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
        description: "Position prüfen",
      },
      server: { title: "Serverfehler", description: "Interner Serverfehler" },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Unbekannter Fehler aufgetreten",
      },
      network: {
        title: "Netzwerkfehler",
        description: "Netzwerkfehler aufgetreten",
      },
      forbidden: { title: "Zugriff verweigert", description: "Kein Zugriff" },
      notFound: {
        title: "Nicht gefunden",
        description: "Angebot nicht gefunden",
      },
      conflict: {
        title: "Konflikt",
        description: "Angebot muss im Entwurfsstatus sein",
      },
      unsavedChanges: {
        title: "Nicht gespeichert",
        description: "Nicht gespeicherte Änderungen",
      },
    },
    success: {
      title: "Position hinzugefügt",
      description: "Position wurde dem Angebot hinzugefügt",
    },
  },
  estimateId: {
    label: "Angebots-ID",
    description: "Das Angebot, dem eine Position hinzugefügt wird",
    placeholder: "Angebots-UUID",
  },
  description: {
    label: "Beschreibung",
    description: "Produkt- oder Dienstleistungsbeschreibung",
    placeholder: "z.B. Webentwicklung - 10 Stunden",
  },
  productId: {
    label: "Produkt-ID",
    description: "Optionale Produktreferenz",
    placeholder: "Produkt-UUID",
  },
  quantity: {
    label: "Menge",
    description: "Anzahl der Einheiten",
    placeholder: "1",
  },
  unitPrice: {
    label: "Einzelpreis",
    description:
      "Nettopreis pro Einheit. Nach der Produktwahl leer lassen, dann gilt der Preis aus der Preisliste des Kunden.",
    placeholder: "0,00",
  },
  taxRate: {
    label: "Steuersatz",
    description: "Steuersatz als Dezimalzahl (z.B. 0,23 für 23%)",
    placeholder: "0,23",
  },
  widget: {
    searchProduct: "Produkt suchen",
    searchPlaceholder: "Produktname oder SKU...",
    searchButton: "Suchen",
    clearProduct: "Entfernen",
    noProductResults: "Keine Produkte gefunden.",
    orManual: "oder manuell eingeben",
    multiplier: "×",
    taxLabel: "Steuer",
    linePreview: "Zeilensumme",
    addAnotherLine: "Weitere Position hinzufügen",
    viewEstimate: "Zurück zum Angebot",
    submit: "Position hinzufügen",
  },
};
