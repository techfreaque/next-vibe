import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    inventory: "lager",
    replenishment: "nachschub",
    reorderRule: "meldebestand",
  },
  fields: {
    companyId: {
      label: "Unternehmen",
      description: "Das Unternehmen, dessen Bestand Sie nachbestellen.",
      placeholder: "Unternehmen wählen",
    },
    warehouseId: {
      label: "Lager",
      description: "Das Lager, für das die Ware bestellt wird.",
      placeholder: "Lager wählen",
    },
    productId: {
      label: "Produkt",
      description: "Das Produkt, für das die Regel gilt.",
      placeholder: "Produkt wählen",
    },
    vendorId: {
      label: "Lieferant",
      description:
        "Nur Produkte zeigen, die bei diesem Lieferanten bestellt werden.",
      placeholder: "Lieferant wählen",
    },
    noVendor: {
      label: "Ohne Lieferant",
      description: "Nur Produkte ohne gültigen Lieferantenpreis zeigen.",
    },
    search: {
      label: "Suche",
      description: "Produktname, Artikelnummer oder Lager.",
      placeholder: "Produkte durchsuchen",
    },
    reorderPoint: {
      label: "Mindestbestand",
      description:
        "Nachbestellen, sobald der Prognosebestand (Lagerbestand minus reserviert plus bestellt) darunter fällt. Leer löscht die Regel.",
      placeholder: "20",
    },
    reorderQuantity: {
      label: "Bestellmenge",
      description:
        "So viel wird mindestens bestellt. Ist die Lücke zum Mindestbestand größer, bestellt die Disposition mehr.",
      placeholder: "50",
    },
    stockLevelIds: {
      label: "Zu bestellende Zeilen",
      description:
        "Die Berichtszeilen, die bestellt werden. Leer bestellt jede Zeile mit Lieferant.",
    },
  },
  response: {
    id: "ID",
    productName: "Produkt",
    sku: "Artikelnr.",
    warehouseName: "Lager",
    onHand: "Auf Lager",
    reserved: "Reserviert",
    onOrder: "Bestellt",
    projected: "Prognose",
    reorderPoint: "Mindestbestand",
    reorderQuantity: "Bestellmenge",
    suggestedQuantity: "Zu bestellen",
    vendorName: "Lieferant",
    unitPrice: "Stückpreis",
    currency: "Währung",
    leadTimeDays: "Lieferzeit (Tage)",
    expectedDate: "Voraussichtlicher Eingang",
    noVendor: "Kein Lieferant",
    canWrite: "Bearbeitbar",
    hasRule: "Regel vorhanden",
  },
  report: {
    title: "Disposition",
    titleShort: "Disposition",
    description:
      "Produkte, deren Prognosebestand unter dem Mindestbestand liegt, mit Bestellmenge, Lieferant und voraussichtlichem Eingang.",
    success: {
      title: "Disposition geladen",
      description: "Diese Produkte müssen nachbestellt werden.",
    },
    widget: {
      orderAll: "Alle bestellen",
      order: "Bestellen",
      empty:
        "Nichts nachzubestellen. Alle Produkte mit Regel liegen über ihrem Mindestbestand.",
      noVendor: "Kein Lieferant",
      noCompany: "Sie sind noch keinem Unternehmen zugeordnet.",
      onOrderNote:
        "„Bestellt“ zählt offene Bestellungen samt Entwürfen. Wer zweimal bestellt, verdoppelt die Menge also nicht.",
      presetNoVendor: "Ohne Lieferant",
      rules: "Meldebestände",
      vendorPrices: "Lieferantenpreise",
      leadTime: "{{days}} Tage",
    },
  },
  order: {
    title: "Nachschub bestellen",
    titleShort: "Bestellen",
    description:
      "Legt Bestellentwürfe für die vorgeschlagenen Mengen an: je Lieferant, Lager und Währung einen, zum Lieferantenpreis.",
    consequence:
      "Bestellentwürfe werden nicht versendet. Prüfen und versenden Sie sie im Einkauf.",
    success: {
      title: "Bestellentwürfe angelegt",
      description: "Prüfen und versenden Sie sie im Einkauf.",
    },
    response: {
      orders: "Bestellentwürfe",
      poId: "Bestellung",
      poNumber: "Bestellnummer",
      vendorName: "Lieferant",
      warehouseName: "Lager",
      lineCount: "Positionen",
      total: "Summe",
      currency: "Währung",
      withoutVendor: "Nicht bestellt: kein Lieferant",
    },
    widget: {
      created: "{{count}} Bestellentwürfe angelegt",
      none: "Nichts zu bestellen. Alle Produkte mit Regel sind gedeckt.",
      open: "Öffnen",
      skipped: "Übersprungen, zuerst Lieferantenpreis anlegen:",
    },
  },
  reorderRuleList: {
    title: "Meldebestände",
    titleShort: "Meldebestände",
    description:
      "Mindestbestand und Bestellmenge je Produkt und Lager. Daraus schlägt die Disposition Bestellungen vor.",
    success: {
      title: "Meldebestände geladen",
      description: "Die Meldebestände sind aktuell.",
    },
    widget: {
      add: "Regel hinzufügen",
      edit: "Bearbeiten",
      remove: "Entfernen",
      empty:
        "Noch keine Meldebestände. Legen Sie einen an, damit die Disposition weiß, wann bestellt werden muss.",
      noCompany: "Sie sind noch keinem Unternehmen zugeordnet.",
      below: "Unter Mindestbestand",
    },
  },
  reorderRuleSet: {
    title: "Meldebestand festlegen",
    titleShort: "Meldebestand",
    description:
      "Legen Sie Mindestbestand und Bestellmenge eines Produkts in einem Lager fest.",
    success: {
      title: "Meldebestand gespeichert",
      description:
        "Die Disposition rechnet mit dem neuen Mindestbestand und der neuen Bestellmenge.",
    },
  },
  widget: {
    back: "Zurück",
    cancel: "Abbrechen",
    save: "Regel speichern",
  },
  errors: {
    validation: {
      title: "Eingabe prüfen",
      description: "Mindestens ein Feld fehlt oder ist ungültig.",
    },
    network: {
      title: "Verbindungsproblem",
      description: "Der Server ist nicht erreichbar. Versuchen Sie es erneut.",
    },
    unauthorized: {
      title: "Anmeldung erforderlich",
      description: "Melden Sie sich an, um die Disposition zu verwalten.",
    },
    forbidden: {
      title: "Kein Zugriff",
      description:
        "Dafür brauchen Sie Schreibrechte im Lager dieses Unternehmens.",
    },
    notFound: {
      title: "Nicht gefunden",
      description:
        "Diesen Datensatz gibt es nicht, oder er gehört zu einem anderen Unternehmen.",
    },
    server: {
      title: "Serverfehler",
      description: "Die Anfrage ist fehlgeschlagen. Versuchen Sie es erneut.",
    },
    unknown: {
      title: "Unerwarteter Fehler",
      description: "Etwas ist schiefgelaufen. Versuchen Sie es erneut.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Speichern oder verwerfen Sie zuerst Ihre Änderungen.",
    },
    conflict: {
      title: "Konflikt",
      description:
        "Die Daten wurden inzwischen geändert. Laden Sie neu und versuchen Sie es erneut.",
    },
    noVendor:
      "Kein Lieferantenpreis für: {{products}}. Legen Sie zuerst einen Lieferantenpreis an und bestellen Sie dann erneut.",
    warehouseNotFound:
      "Dieses Lager gibt es nicht, es ist inaktiv oder gehört zu einem anderen Unternehmen.",
    productNotFound:
      "Dieses Produkt gibt es nicht, oder es gehört zu einem anderen Unternehmen.",
    invalidRule: "Eine Bestellmenge braucht einen Mindestbestand.",
    noCompany: "Sie sind noch keinem Unternehmen zugeordnet.",
    orderFailed:
      "Der Bestellentwurf für {{vendor}} konnte nicht angelegt werden: {{reason}}",
  },
};
