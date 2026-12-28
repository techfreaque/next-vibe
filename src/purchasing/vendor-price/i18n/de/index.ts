import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    purchasing: "einkauf",
    vendorPrice: "lieferantenpreis",
  },
  fields: {
    companyId: {
      label: "Unternehmen",
      description: "Das Unternehmen, dessen Lieferantenpreise Sie pflegen.",
      placeholder: "Unternehmen wählen",
    },
    vendorId: {
      label: "Lieferant",
      description: "Der Lieferant, bei dem Sie dieses Produkt beziehen.",
      placeholder: "Lieferant wählen",
    },
    productId: {
      label: "Produkt",
      description: "Das Produkt, das Sie bei diesem Lieferanten einkaufen.",
      placeholder: "Produkt wählen",
    },
    vendorProductCode: {
      label: "Artikelnummer des Lieferanten",
      description:
        "Die eigene Artikelnummer des Lieferanten. Sie steht auf der Bestellung.",
      placeholder: "z. B. ACM-4711",
    },
    vendorProductName: {
      label: "Artikelbezeichnung des Lieferanten",
      description: "So nennt der Lieferant dieses Produkt.",
      placeholder: "z. B. Bürostuhl, schwarz",
    },
    currency: {
      label: "Währung",
      description:
        "Währung des Preises. Standard ist die Währung des Lieferanten.",
      placeholder: "EUR",
    },
    price: {
      label: "Stückpreis",
      description: "Nettopreis je Einheit ab dieser Menge.",
      placeholder: "0.00",
    },
    minQuantity: {
      label: "Mindestmenge",
      description:
        "Der Preis gilt ab dieser Menge. Die Disposition bestellt nie weniger.",
      placeholder: "1",
    },
    leadTimeDays: {
      label: "Lieferzeit (Tage)",
      description: "Tage von der Bestellung bis zur Lieferung.",
      placeholder: "0",
    },
    isPreferred: {
      label: "Bevorzugter Lieferant",
      description:
        "Die Disposition bestellt zuerst bei diesem Lieferanten. Je Produkt kann nur ein Lieferant bevorzugt sein.",
    },
    validFrom: {
      label: "Gültig ab",
      description:
        "Erster Tag, an dem der Preis gilt. Leer heißt: gilt bereits.",
    },
    validTo: {
      label: "Gültig bis",
      description:
        "Letzter Tag, an dem der Preis gilt. Leer heißt: unbefristet.",
    },
    search: {
      label: "Suche",
      description: "Lieferant, Produkt oder Artikelnummer des Lieferanten.",
      placeholder: "Preise durchsuchen",
    },
    includeArchived: {
      label: "Archivierte anzeigen",
      description: "Archivierte Preise mit auflisten.",
    },
    priceId: {
      label: "Lieferantenpreis",
      description: "Der Lieferantenpreis, den Sie ändern.",
    },
  },
  response: {
    id: "ID",
    vendorName: "Lieferant",
    productName: "Produkt",
    isActive: "Aktiv",
    canWrite: "Bearbeitbar",
    total: "Preise",
  },
  list: {
    title: "Lieferantenpreise",
    titleShort: "Lieferantenpreise",
    description:
      "Was jeder Lieferant pro Produkt verlangt, ab welcher Menge und wie schnell er liefert.",
    success: {
      title: "Lieferantenpreise geladen",
      description: "Die Lieferantenpreise sind aktuell.",
    },
    widget: {
      add: "Lieferantenpreis hinzufügen",
      edit: "Bearbeiten",
      archive: "Archivieren",
      empty:
        "Noch keine Lieferantenpreise. Legen Sie einen an, damit Bestellungen und Disposition wissen, was sie zahlen.",
      preferred: "Bevorzugt",
      archived: "Archiviert",
      expired: "Abgelaufen",
      fromQuantity: "ab {{quantity}}",
      leadTime: "{{days}} Tage",
      validRange: "{{from}} bis {{to}}",
      validFromOnly: "ab {{from}}",
      validToOnly: "bis {{to}}",
      always: "Unbefristet",
      noCompany: "Sie sind noch keinem Unternehmen zugeordnet.",
      panelTitle: "Lieferantenpreise",
    },
  },
  create: {
    title: "Lieferantenpreis hinzufügen",
    titleShort: "Neuer Lieferantenpreis",
    description:
      "Erfassen Sie, was ein Lieferant für ein Produkt verlangt. Bestellpositionen und Disposition greifen darauf zu.",
    success: {
      title: "Lieferantenpreis gespeichert",
      description:
        "Neue Bestellpositionen für dieses Produkt übernehmen diesen Preis.",
    },
  },
  update: {
    title: "Lieferantenpreis bearbeiten",
    titleShort: "Preis bearbeiten",
    description: "Preis, Menge, Lieferzeit oder Gültigkeit ändern.",
    success: {
      title: "Lieferantenpreis aktualisiert",
      description: "Die Änderung gilt für neue Bestellpositionen.",
    },
  },
  archive: {
    title: "Lieferantenpreis archivieren",
    titleShort: "Archivieren",
    description: "Diesen Preis für neue Bestellungen nicht mehr verwenden.",
    consequence:
      "Bestehende Bestellungen behalten ihre Preise. Neue Positionen und die Disposition ignorieren diesen Preis.",
    success: {
      title: "Lieferantenpreis archiviert",
      description: "Neue Bestellungen verwenden diesen Preis nicht mehr.",
    },
  },
  widget: {
    back: "Zurück",
    cancel: "Abbrechen",
    create: "Preis speichern",
    save: "Änderungen speichern",
    more: "Artikelnummer, Mindestmenge und Gültigkeit",
  },
  errors: {
    validation: {
      title: "Preis prüfen",
      description: "Mindestens ein Feld fehlt oder ist ungültig.",
    },
    network: {
      title: "Verbindungsproblem",
      description: "Der Server ist nicht erreichbar. Versuchen Sie es erneut.",
    },
    unauthorized: {
      title: "Anmeldung erforderlich",
      description: "Melden Sie sich an, um Lieferantenpreise zu pflegen.",
    },
    forbidden: {
      title: "Kein Zugriff",
      description:
        "Dafür brauchen Sie Schreibrechte im Einkauf dieses Unternehmens.",
    },
    notFound: {
      title: "Lieferantenpreis nicht gefunden",
      description:
        "Diesen Lieferantenpreis gibt es nicht, oder er gehört zu einem anderen Unternehmen.",
    },
    server: {
      title: "Serverfehler",
      description:
        "Der Lieferantenpreis konnte nicht gespeichert werden. Versuchen Sie es erneut.",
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
        "Der Lieferantenpreis wurde inzwischen geändert. Laden Sie neu und versuchen Sie es erneut.",
    },
    vendorNotFound:
      "Diesen Lieferanten gibt es nicht, er ist inaktiv oder gehört zu einem anderen Unternehmen.",
    productNotFound:
      "Dieses Produkt gibt es nicht, oder es gehört zu einem anderen Unternehmen.",
    invalidValidity: "Das Enddatum darf nicht vor dem Startdatum liegen.",
    noCompany: "Sie sind noch keinem Unternehmen zugeordnet.",
  },
};
