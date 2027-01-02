import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    purchasing: "einkauf",
    vendorPrice: "lieferantenpreis",
  },
  fields: {
    companyId: {
      label: "Unternehmen",
      description: "Die Firma, deren Lieferantenpreise du pflegst.",
      placeholder: "Unternehmen wählen",
    },
    vendorId: {
      label: "Lieferant",
      description: "Der Lieferant, bei dem du dieses Produkt kaufst.",
      placeholder: "Lieferant wählen",
    },
    productId: {
      label: "Produkt",
      description: "Das Produkt, das du bei diesem Lieferanten kaufst.",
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
      description: "Der Lieferantenpreis, den du änderst.",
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
      import: "DATANORM importieren",
      add: "Lieferantenpreis hinzufügen",
      edit: "Bearbeiten",
      archive: "Archivieren",
      empty:
        "Noch keine Lieferantenpreise. Lege einen an, dann füllen Bestellungen und Nachbestellungen den Preis selbst aus.",
      preferred: "Bevorzugt",
      archived: "Archiviert",
      expired: "Abgelaufen",
      fromQuantity: "ab {{quantity}}",
      leadTime: "{{days}} Tage",
      validRange: "{{from}} bis {{to}}",
      validFromOnly: "ab {{from}}",
      validToOnly: "bis {{to}}",
      always: "Unbefristet",
      noCompany: "Du gehörst noch zu keiner Firma.",
      panelTitle: "Lieferantenpreise",
    },
  },
  create: {
    title: "Lieferantenpreis hinzufügen",
    titleShort: "Neuer Lieferantenpreis",
    description:
      "Trage ein, was ein Lieferant für ein Produkt verlangt. Bestellungen und Nachbestellungen rechnen damit.",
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
  datanorm: {
    title: "DATANORM-Katalog importieren",
    titleShort: "DATANORM",
    description:
      "Übernehmen Sie Artikel, Preise und Warengruppen Ihres Großhändlers. Sie sehen vorher, was sich ändert.",
    enter: "Importieren",
    entered: "Importiert",
    version: "DATANORM-Version",
    articles: "Artikel",
    changeNew: "Neu",
    changePrice: "Neuer Preis",
    changeSame: "Unverändert",
    changeArchived: "Archiviert",
    changeNumber: "Neue Artikelnummer",
    charset: "Zeichensatz",
    charsets: {
      utf8: "UTF-8",
      windows1252: "Windows (ANSI)",
      dos: "DOS (850/437)",
    },
    noteCharset:
      "Gelesen als {{charset}}. Prüfen Sie die Umlaute in der Liste unten.",
    tiers: "Staffelpreise",
    categories: "Warengruppen",
    unknown: "Unbekannte Artikel",
    withoutPrice: "Ohne Preis",
    withoutListPrice: "Ohne Listenpreis",
    withoutDiscount: "Ohne Rabatt",
    missingGroups: "Rabattgruppen ohne Rabatt",
    unreadable: "Unlesbare Zeilen",
    choose: "Dateien wählen",
    other: "Andere Dateien wählen",
    done: "Der Katalog ist importiert.",
    show: "Lieferantenpreise ansehen",
    summary: "Ergebnis",
    check: "Das ändert sich",
    nothing: "Es ändert sich nichts.",
    noteDiscount:
      "Mit Listenpreis, aber ohne Rabatt, neue werden zum Listenpreis gespeichert: {{count}} (Gruppen: {{groups}}). Mit der .RAB-Datei erhalten Sie Ihren Einkaufspreis.",
    noteListPrice:
      "Neue Artikel ohne Listenpreis, ihr Verkaufspreis bleibt 0, bis Sie ihn eintragen: {{count}}.",
    notePrice: "Neue Artikel ohne Preis, ausgelassen: {{count}}.",
    noteUnknown:
      "Preiszeilen zu Artikeln, die dieser Lieferant noch nicht geschickt hat: {{count}}. Importieren Sie zuerst DATANORM.001.",
    noteUnreadable: "Nicht lesbare Zeilen, ausgelassen: {{count}} ({{lines}})",
    noteKept:
      "Namen und Verkaufspreise vorhandener Produkte bleiben, wie sie sind.",
    unit: "Einheit",
    listPrice: "Listenpreis",
    yourPrice: "Ihr Preis",
    change: "Änderung",
    more: "Angezeigt werden die ersten {{count}} Artikel.",
    import: "Jetzt importieren",
    entering: "Wird importiert…",
    files: {
      label: "DATANORM-Dateien",
      description:
        "Die Dateien vom Großhandel: DATANORM.001 und, falls vorhanden, .RAB, .WRG und DATPREIS. Wählen Sie alle zusammen aus.",
    },
    success: {
      title: "Dateien gelesen",
      description: "Das Ergebnis zeigt, was sich geändert hat.",
    },
    errors: {
      tooLarge:
        "Die Dateien sind zu groß oder zu viele. Importieren Sie weniger auf einmal.",
      notDatanorm: "Das sind keine DATANORM-4- oder -5-Dateien.",
      noArticles: "Die Dateien enthalten weder Artikel noch Preise.",
      partial:
        "Der Import ist mittendrin abgebrochen. Importieren Sie dieselben Dateien noch einmal: Es wird nichts doppelt angelegt.",
      tooMany:
        "Mehr als {{max}} Artikel. Importieren Sie den Katalog in Teilen.",
    },
  },
  errors: {
    validation: {
      title: "Preis prüfen",
      description: "Mindestens ein Feld fehlt oder ist ungültig.",
    },
    network: {
      title: "Verbindungsproblem",
      description: "Der Server ist nicht erreichbar. Versuche es noch einmal.",
    },
    unauthorized: {
      title: "Anmeldung erforderlich",
      description: "Melde dich an, um Lieferantenpreise zu pflegen.",
    },
    forbidden: {
      title: "Kein Zugriff",
      description: "Dafür brauchst du Schreibrechte im Einkauf dieser Firma.",
    },
    notFound: {
      title: "Lieferantenpreis nicht gefunden",
      description:
        "Diesen Lieferantenpreis gibt es nicht, oder er gehört zu einem anderen Unternehmen.",
    },
    server: {
      title: "Serverfehler",
      description:
        "Der Lieferantenpreis wurde nicht gespeichert. Versuche es noch einmal.",
    },
    unknown: {
      title: "Unerwarteter Fehler",
      description: "Etwas ist schiefgelaufen. Versuche es noch einmal.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Speichere oder verwirf zuerst deine Änderungen.",
    },
    conflict: {
      title: "Konflikt",
      description:
        "Jemand hat den Lieferantenpreis inzwischen geändert. Lade neu und versuche es noch einmal.",
    },
    vendorNotFound:
      "Diesen Lieferanten gibt es nicht, er ist inaktiv oder gehört zu einem anderen Unternehmen.",
    productNotFound:
      "Dieses Produkt gibt es nicht, oder es gehört zu einem anderen Unternehmen.",
    invalidValidity: "Das Enddatum darf nicht vor dem Startdatum liegen.",
    noCompany: "Du gehörst noch zu keiner Firma.",
  },
};
