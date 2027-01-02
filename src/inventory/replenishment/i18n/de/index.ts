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
      description: "Das Unternehmen, für das du Ware nachbestellst.",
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
    onOrder: "Nachbestellt oder unterwegs",
    projected: "Voraussichtlicher Bestand",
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
    title: "Nachbestellen",
    titleShort: "Nachbestellen",
    description:
      "Artikel unter dem Mindestbestand, wie viel zu bestellen ist und bei wem.",
    success: {
      title: "Bestellvorschläge geladen",
      description: "Diese Produkte müssen nachbestellt werden.",
    },
    widget: {
      configuredQuantity: "Eingestellte Bestellmenge: {{quantity}}",
      orderAll: "Alle bestellen",
      order: "Bestellen",
      empty:
        "Nichts nachzubestellen. Alle Produkte mit Regel liegen über ihrem Mindestbestand.",
      noVendor: "Kein Lieferant",
      noCompany: "Du bist noch keinem Unternehmen zugeordnet.",
      onOrderNote:
        "Nur Produkte mit einem Mindestbestand erscheinen hier. Offene Bestellungen, Entwürfe und Umlagerungen zählen mit.",
      presetNoVendor: "Ohne Lieferant",
      rules: "Mindestbestände",
      vendorPrices: "Lieferantenpreise",
      leadTime: "{{days}} Tage",
      addPrice: "Lieferantenpreis eintragen",
    },
  },
  order: {
    title: "Diese Artikel bestellen",
    titleShort: "Bestellen",
    description: "Du bekommst einen Bestellentwurf je Lieferant und Lager.",
    consequence:
      "Bestellentwürfe werden nicht versendet. Prüfe und versende sie im Einkauf.",
    success: {
      title: "Bestellentwürfe angelegt",
      description: "Weiter geht es im Einkauf: prüfen, dann versenden.",
    },
    response: {
      orders: "Bestellentwürfe",
      poId: "Bestellung",
      poNumber: "Bestellnummer",
      vendorName: "Lieferant",
      warehouseName: "Lager",
      lineCount: "Artikel",
      total: "Summe",
      currency: "Währung",
      withoutVendor: "Nicht bestellt: kein Lieferant",
    },
    widget: {
      net: "{{amount}} netto",
      gross: "{{amount}} mit Steuer",
      createdOne: "Ein Bestellentwurf liegt bereit",
      created: "{{count}} Bestellentwürfe liegen bereit",
      none: "Nichts zu bestellen. Alle Produkte mit Regel sind gedeckt.",
      open: "Öffnen",
      skipped: "Übersprungen, zuerst Lieferantenpreis anlegen:",
      submit: "Bestellentwürfe anlegen",
      submitOne: "Bestellentwurf anlegen",
      products: {
        one: "{{count}} Artikel",
        few: "{{count}} Artikel",
        many: "{{count}} Artikel",
        other: "{{count}} Artikel",
      },
    },
  },
  reorderRuleList: {
    title: "Mindestbestände",
    titleShort: "Mindestbestände",
    description:
      "Mindestbestand und Bestellmenge je Produkt und Lager. Daraus schlägt die Disposition Bestellungen vor.",
    success: {
      title: "Mindestbestände geladen",
      description: "Die Mindestbestände sind aktuell.",
    },
    widget: {
      add: "Regel hinzufügen",
      edit: "Bearbeiten",
      remove: "Entfernen",
      empty:
        "Noch keine Mindestbestände. Lege einen an, damit die Disposition weiß, wann sie nachbestellen soll.",
      noCompany: "Du bist noch keinem Unternehmen zugeordnet.",
      below: "Unter Mindestbestand",
    },
  },
  reorderRuleSet: {
    title: "Meldebestand festlegen",
    titleShort: "Meldebestand",
    description:
      "Lege Mindestbestand und Bestellmenge für ein Produkt im Lager fest.",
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
      description: "Der Server ist nicht erreichbar. Versuche es erneut.",
    },
    unauthorized: {
      title: "Anmeldung erforderlich",
      description: "Melde dich an, um die Disposition zu verwalten.",
    },
    forbidden: {
      title: "Kein Zugriff",
      description:
        "Dafür brauchst du Schreibrechte im Lager dieses Unternehmens.",
    },
    notFound: {
      title: "Nicht gefunden",
      description:
        "Diesen Datensatz gibt es nicht, oder er gehört zu einem anderen Unternehmen.",
    },
    server: {
      title: "Serverfehler",
      description: "Die Anfrage ist fehlgeschlagen. Versuche es erneut.",
    },
    unknown: {
      title: "Unerwarteter Fehler",
      description: "Etwas ist schiefgelaufen. Versuche es erneut.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Speichere oder verwirf zuerst deine Änderungen.",
    },
    conflict: {
      title: "Konflikt",
      description:
        "Die Daten wurden inzwischen geändert. Lade die Daten neu und versuche es erneut.",
    },
    noVendor:
      "Kein Lieferantenpreis für: {{products}}. Hinterlege zuerst einen Lieferantenpreis und versuche dann erneut zu bestellen.",
    warehouseNotFound:
      "Dieses Lager gibt es nicht, es ist inaktiv oder gehört zu einem anderen Unternehmen.",
    productNotFound:
      "Dieses Produkt gibt es nicht, oder es gehört zu einem anderen Unternehmen.",
    invalidRule: "Eine Bestellmenge braucht einen Mindestbestand.",
    noCompany: "Du bist noch keinem Unternehmen zugeordnet.",
    orderFailed:
      "Der Bestellentwurf für {{vendor}} konnte nicht angelegt werden: {{reason}}",
  },
};
