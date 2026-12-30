import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "zahlung",
    bill: "rechnung",
    ap: "kreditorenbuchhaltung",
  },
  enums: {
    billStatus: {
      DRAFT: "Entwurf",
      RECEIVED: "Eingegangen",
      APPROVED: "Freigegeben",
      PAID: "Bezahlt",
      DISPUTED: "Strittig",
      VOIDED: "Storniert",
    },
  },
  post: {
    title: "Neue Lieferantenrechnung",
    titleShort: "Neue Lieferantenrechnung",
    description:
      "Wähle den Beleg, gib den Lieferanten ein und prüfe die Rechnungssumme.",
    form: {
      title: "Neue Lieferantenrechnung",
      description: "Rechnungsdaten des Lieferanten eingeben",
    },
    errors: {
      purchaseOrder:
        "Die Bestellung gehört zu einem anderen Unternehmen, Lieferanten oder einer anderen Währung oder ist noch nicht bestätigt.",
      purchaseOrderLine:
        "Eine Rechnungsposition verweist auf eine Position einer anderen Bestellung.",
      vendor: "Wähle einen aktiven Lieferanten dieses Unternehmens.",
      supplier:
        "Gib den Namen des Lieferanten ein oder wähle einen Lieferanten aus.",
      dates: "Gib gültige Daten für Rechnung und Fälligkeit ein.",
      amounts: "Prüfe die Positionen und den zulässigen Rechnungsbetrag.",
      expenseAccount: "Wähle ein aktives Aufwandskonto dieses Unternehmens.",

      validation: {
        title: "Validierungsfehler",
        description: "Felder prüfen und erneut versuchen",
      },
      unauthorized: {
        title: "Nicht angemeldet",
        description: "Anmelden um Rechnungen zu erfassen",
      },
      forbidden: {
        title: "Zugriff verweigert",
        description: "Buchhaltungs- oder Adminrolle erforderlich",
      },
      conflict: {
        title: "Konflikt",
        description:
          "Für diesen Lieferanten und diese Rechnungsnummer gibt es bereits eine Rechnung. Prüfe den vorhandenen Beleg.",
      },
      server: {
        title: "Serverfehler",
        description:
          "Die Rechnung konnte nicht erstellt werden. Versuch es noch einmal.",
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
        description: "Es gibt ungespeicherte Änderungen",
      },
    },
    success: {
      title: "Rechnung erfasst",
      description: "Lieferantenrechnung erfolgreich gespeichert",
    },
    widget: {
      more: "Mehr",
      original: "Rechnungsbeleg (optional)",
      chooseOriginal: "Datei oder Foto wählen",
      replaceOriginal: "Andere Datei wählen",
      viewOriginal: "Beleg ansehen",
      originalHint:
        "Zieh ein PDF, XML, JPG oder PNG bis {{size}} MB hierher oder gib die Rechnung unten ein.",
      originalError:
        "Wähle ein PDF, XML, JPG oder PNG bis {{size}} MB mit gültigem Dateinamen.",
      removeOriginal: "Datei entfernen",
      originalNumber:
        "Gib die Rechnungsnummer ein, damit der Beleg bei der Rechnung gespeichert wird.",
      linePlaceholder: "Was hast du gekauft?",
      supplierMissing: "Wähle den Lieferanten, von dem die Rechnung kommt.",
      supplier: "Lieferant",
      dates: "Rechnungsdaten und Währung",
      items: "Positionen",
      itemsDescription:
        "Die Positionen sind optional. Gib den Steuersatz als Dezimalzahl von 0 bis 1 ein.",
      itemsHint: "Füge die berechneten Waren oder Leistungen hinzu.",
      item: "Beschreibung",
      quantity: "Menge",
      unitPrice: "Stückpreis ohne Steuer",
      category: "Wofür war das?",
      categoryPlaceholder: "Kategorie wählen (optional)",
      manualTaxRate: "Anderer Satz",
      taxRate: "Umsatzsteuer (%)",
      lineTotal: "Positionssumme",
      addItem: "Position hinzufügen",
      removeItem: "Position entfernen",
      supplierTotalReview:
        "Vergleiche die Summe mit der Lieferantenrechnung. Weicht sie ab, prüfe den Originalbeleg, bevor du speicherst.",
      summary: "Rechnungsübersicht",
      net: "Netto",
      tax: "Umsatzsteuer",
      total: "Gesamt",
      chooseVendor: "Lieferanten auswählen",
      vendorSource: "Aus dem Lieferantenverzeichnis",
      terms: "Zahlungsziel des Lieferanten übernehmen",
      manualVendor: "Lieferanten manuell eingeben",
      selectCompanyFirst: "Wähle zuerst ein Unternehmen.",

      back: "Zurück",
      submit: "Entwurf speichern",
      viewButton: "Rechnung ansehen",
      addAnotherButton: "Weitere erfassen",
    },
    response: {
      id: "Rechnungs-ID",
      companyId: "Unternehmens-ID",
      supplierName: "Lieferant",
      billNumber: "Rechnungsnummer",
      billDate: "Rechnungsdatum",
      dueDate: "Fälligkeitsdatum",
      currency: "Währung",
      subtotal: "Nettobetrag",
      taxAmount: "Umsatzsteuer",
      total: "Gesamtbetrag",
      status: "Status",
      createdAt: "Erstellt",
      updatedAt: "Aktualisiert",
    },
  },
  companyId: {
    label: "Unternehmen",
    description: "Das Unternehmen, das diese Rechnung erhält",
    placeholder: "Unternehmens-UUID",
  },
  purchaseOrderId: {
    label: "Bestellung",
    description:
      "Rechnung mit einer Bestellung verknüpfen, damit sie gegen den Wareneingang geprüft wird.",
  },
  vendorId: {
    label: "Lieferanten auswählen",
    description: "Aus dem Lieferantenverzeichnis",
  },
  supplierName: {
    label: "Lieferantenname",
    description: "Name des Lieferanten, der diese Rechnung geschickt hat",
    placeholder: "Mustermann GmbH",
  },
  supplierVatNumber: {
    label: "Umsatzsteuer-Identifikationsnummer des Lieferanten",
    description: "Umsatzsteuer-Identifikationsnummer des Lieferanten",
    placeholder: "DE123456789",
  },
  billNumber: {
    label: "Rechnungsnummer",
    description: "Rechnungsnummer des Lieferanten",
    placeholder: "RE-2024-001",
  },
  billDate: {
    label: "Rechnungsdatum",
    description: "Datum der Rechnungsstellung",
    placeholder: "Rechnungsdatum auswählen",
  },
  dueDate: {
    label: "Fälligkeitsdatum",
    description: "Zahlungsfrist",
    placeholder: "Datum wählen",
  },
  currency: {
    code: "{{code}}",
    label: "Währung",
    description: "Rechnungswährung",
    placeholder: "EUR",
  },
  notes: {
    label: "Notizen",
    description: "Interne Notizen zur Rechnung",
    placeholder: "Optionale Notizen",
  },
};
