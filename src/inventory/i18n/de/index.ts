import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    stockValueByCurrency: "Lagerwert über alle Lager",
  },
  category: "Lagerverwaltung",
  shared: {
    search: "Suche",
    clearFilters: "Filter zurücksetzen",
    errors: {
      failedToRecordMovement: "Lagerbewegung konnte nicht erfasst werden",
      failedToApplyMovement: "Lagerbewegung konnte nicht angewendet werden",
    },
  },
  tags: {
    cancel: "Stornieren",
    inventory: "Lager",
    warehouse: "Lagerhaus",
    stock: "Bestand",
    transfer: "Umlagerung",
    create: "Erstellen",
    list: "Liste",
    get: "Abrufen",
    update: "Aktualisieren",
    adjust: "Anpassen",
    receive: "Einbuchen",
    issue: "Ausbuchen",
    dispatch: "Versenden",
  },
  endpointCategories: {
    inventory: "Lagerverwaltung",
    warehouses: "Lagerhäuser",
    stock: "Lagerbestände",
    transfers: "Umlagerungen",
  },
  enums: {
    stockStatus: {
      inStock: "Auf Lager",
      low: "Wird knapp",
      out: "Nicht vorrätig",
    },
    movementType: {
      receipt: "Wareneingang",
      issue: "Warenausgang",
      transferIn: "Umlagerung Eingang",
      transferOut: "Umlagerung Ausgang",
      adjustment: "Bestandskorrektur",
      sale: "Verkauf",
      return: "Rückgabe",
    },
    transferStatus: {
      draft: "Entwurf",
      inTransit: "Unterwegs",
      received: "Empfangen",
      cancelled: "Storniert",
    },
    valuationSkipReason: {
      missingAccounts:
        "Im Kontenplan fehlt ein Bestandskonto für Waren oder das passende Gegenkonto.",
      noValue: "Die Bewegung hat keinen Wert, es gibt nichts zu buchen.",
      noOpenPeriod: "Für dieses Datum gibt es keine Buchungsperiode.",
    },
    negativeStockPolicy: {
      block: "Negativbestand sperren",
      warn: "Mit Warnung erlauben",
      allow: "Negativbestand erlauben",
    },
  },

  warehouseCreate: {
    post: {
      title: "Lagerhaus erstellen",
      titleShort: "Neues Lager",
      description: "Neues Lagerhaus für ein Unternehmen anlegen.",
      widget: {
        additionalDetails: "Weitere Angaben zum Lager",
        openWarehouse: "Lager öffnen",
        createAnother: "Weiteres anlegen",
        backToList: "Zurück zur Lagerhausliste",
        active: "Aktiv",
        inactive: "Inaktiv",
        default: "Standard",
      },
      companyId: {
        label: "Unternehmen",
        description: "Zugehöriges Unternehmen",
      },
      name: {
        label: "Lagerhausname",
        description: "Vollständiger Name des Lagerhauses",
        placeholder: "Hauptlager",
      },
      code: {
        label: "Kürzel",
        description:
          "Lass das Feld frei, wenn das Kürzel automatisch vergeben werden soll.",
        placeholder: "WH-01",
      },
      address: {
        label: "Adresse",
        description: "Physische Adresse des Lagerhauses",
        placeholder: "Lagerstraße 1",
      },
      isActive: {
        label: "Aktiv",
        description: "Gibt an, ob das Lagerhaus in Betrieb ist",
      },
      isDefault: {
        label: "Standardlager",
        description: "Als Standardlagerhaus für dieses Unternehmen festlegen",
      },
      negativeStockPolicy: {
        label: "Negativbestand-Regel",
        description:
          "Verhalten bei Kassenverkäufen und Warenausgängen, wenn der Bestand nicht ausreicht",
      },
      errors: {
        validation: {
          title: "Validierungsfehler",
          description: "Prüfe die Pflichtfelder",
        },
        unauthorized: {
          title: "Nicht angemeldet",
          description: "Melde dich an, um Lager anzulegen",
        },
        forbidden: {
          title: "Adminrechte erforderlich",
          description: "Nur Admins können Lagerhäuser erstellen",
        },
        conflict: {
          title: "Kürzel bereits vergeben",
          description: "Ein Lagerhaus mit diesem Kürzel existiert bereits",
        },
        server: {
          title: "Serverfehler",
          description:
            "Das Lager konnte nicht angelegt werden. Versuche es erneut.",
        },
        unknown: {
          title: "Unbekannter Fehler",
          description: "Ein unerwarteter Fehler ist aufgetreten",
        },
        network: {
          title: "Netzwerkfehler",
          description: "Prüfe deine Verbindung und versuche es erneut",
        },
        notFound: {
          title: "Nicht gefunden",
          description: "Unternehmen nicht gefunden",
        },
        unsavedChanges: {
          title: "Nicht gespeicherte Änderungen",
          description: "Du hast ungespeicherte Änderungen",
        },
      },
      success: {
        title: "Lagerhaus erstellt",
        description: "Lagerhaus erfolgreich angelegt",
      },
      response: {
        id: "Lagerhaus-ID",
        name: "Lagerhausname",
        code: "Kürzel",
        companyId: "Unternehmens-ID",
        isActive: "Aktiv",
        isDefault: "Standard",
        negativeStockPolicy: "Negativbestand-Regel",
      },
    },
  },

  warehouseList: {
    get: {
      title: "Lager",
      titleShort: "Lager",
      description: "Alle Lagerhäuser eines Unternehmens auflisten.",
      widget: {
        subtitle:
          "Hier liegt dein Bestand. Öffne ein Lager für Bestand und Wert.",
        status: "Status",
        active: "Aktiv",
        inactive: "Inaktiv",
        default: "Standard",
        total: "Lagerhäuser",
        createWarehouse: "Neues Lagerhaus",
        empty: "Noch keine Lagerhäuser.",
        emptyHint: "Lege dein erstes Lager an, um deine Bestände zu verwalten.",
        emptyIcon: "🏭",
        back: "Zurück",
        loading: "Lagerhäuser werden geladen…",
        load: "Laden",
        viewStock: "Bestand anzeigen",
        selectCompany: "Gib die Unternehmens-ID ein, um die Lager zu laden.",
      },
      search: {
        placeholder: "Nach Name, Lagercode oder Adresse suchen",
        empty: "Zu deiner Suche passen keine Lager.",
      },
      companyId: {
        label: "Unternehmen",
        description: "Unternehmen, dessen Lagerhäuser aufgelistet werden",
      },
      errors: {
        validation: {
          title: "Validierungsfehler",
          description: "Prüfe die Pflichtfelder",
        },
        unauthorized: {
          title: "Nicht angemeldet",
          description: "Melde dich an, um Lager zu sehen",
        },
        forbidden: {
          title: "Zugriff verweigert",
          description: "Kein Zugriff auf dieses Unternehmen",
        },
        conflict: { title: "Konflikt", description: "Datenkonflikt" },
        server: {
          title: "Serverfehler",
          description: "Lagerhäuser konnten nicht geladen werden",
        },
        unknown: {
          title: "Unbekannter Fehler",
          description: "Ein unerwarteter Fehler ist aufgetreten",
        },
        network: {
          title: "Netzwerkfehler",
          description: "Prüfe deine Verbindung und versuche es erneut",
        },
        notFound: {
          title: "Nicht gefunden",
          description: "Unternehmen nicht gefunden",
        },
        unsavedChanges: {
          title: "Nicht gespeicherte Änderungen",
          description: "Du hast ungespeicherte Änderungen",
        },
      },
      success: {
        title: "Lagerhäuser geladen",
        description: "Lagerhausliste abgerufen",
      },
      response: {
        id: "Lagerhaus-ID",
        name: "Name",
        code: "Kürzel",
        address: "Adresse",
        isActive: "Aktiv",
        isDefault: "Standard",
        createdAt: "Erstellt am",
      },
    },
  },

  warehouseGet: {
    get: {
      title: "Lagerhaus abrufen",
      titleShort: "Lagerhaus",
      description: "Details eines bestimmten Lagerhauses abrufen.",
      widget: {
        companyName: "Unternehmen",
        stockedProducts: "Produkte auf Lager",
        companyInventory: "Lagerübersicht des Unternehmens",
        missingValuation: "Einstandspreis fehlt",
        details: "Lagerdetails",
        related: "Bestand",
        backToList: "Zurück zur Lagerliste",
        back: "Zurück",
        edit: "Lagerhaus bearbeiten",
        viewStock: "Bestand anzeigen",
        select: "Wähle ein Lager",
      },
      warehouseId: {
        label: "Lager",
        description: "Abzurufendes Lagerhaus",
      },
      errors: {
        validation: {
          title: "Validierungsfehler",
          description: "Ungültige Lagerhaus-ID",
        },
        unauthorized: {
          title: "Nicht angemeldet",
          description: "Melde dich an, um Lager zu sehen",
        },
        forbidden: {
          title: "Zugriff verweigert",
          description: "Kein Zugriff auf dieses Lagerhaus",
        },
        conflict: { title: "Konflikt", description: "Datenkonflikt" },
        server: {
          title: "Serverfehler",
          description: "Lagerhaus konnte nicht geladen werden",
        },
        unknown: {
          title: "Unbekannter Fehler",
          description: "Ein unerwarteter Fehler ist aufgetreten",
        },
        network: {
          title: "Netzwerkfehler",
          description: "Prüfe deine Verbindung und versuche es erneut",
        },
        notFound: {
          title: "Lagerhaus nicht gefunden",
          description: "Lagerhaus existiert nicht",
        },
        unsavedChanges: {
          title: "Nicht gespeicherte Änderungen",
          description: "Du hast ungespeicherte Änderungen",
        },
      },
      success: {
        title: "Lagerhaus geladen",
        description: "Lagerhausdetails abgerufen",
      },
      response: {
        id: "Lagerhaus-ID",
        companyId: "Unternehmens-ID",
        name: "Name",
        code: "Kürzel",
        address: "Adresse",
        isActive: "Aktiv",
        isDefault: "Standard",
        negativeStockPolicy: "Negativbestand-Regel",
        createdAt: "Erstellt am",
        updatedAt: "Aktualisiert am",
      },
    },
  },

  warehouseUpdate: {
    patch: {
      title: "Lagerhaus aktualisieren",
      titleShort: "Lager bearbeiten",
      description: "Lagerhausdetails bearbeiten.",
      widget: {
        backToWarehouse: "Zurück zum Lagerhaus",
        active: "Aktiv",
        inactive: "Inaktiv",
      },
      warehouseId: {
        label: "Lager",
        description: "Zu aktualisierendes Lagerhaus",
      },
      name: {
        label: "Lagerhausname",
        description: "Vollständiger Name des Lagerhauses",
        placeholder: "Hauptlager",
      },
      code: {
        label: "Kürzel",
        description: "Kurzbezeichnung",
        placeholder: "WH-01",
      },
      address: {
        label: "Adresse",
        description: "Physische Adresse",
        placeholder: "Lagerstraße 1",
      },
      isActive: {
        label: "Aktiv",
        description: "Gibt an, ob das Lagerhaus in Betrieb ist",
      },
      isDefault: {
        label: "Standardlager",
        description: "Als Standardlagerhaus festlegen",
      },
      negativeStockPolicy: {
        label: "Negativbestand-Regel",
        description:
          "Verhalten bei Kassenverkäufen und Warenausgängen, wenn der Bestand nicht ausreicht",
      },
      errors: {
        validation: {
          title: "Validierungsfehler",
          description: "Prüfe die Pflichtfelder",
        },
        unauthorized: {
          title: "Nicht angemeldet",
          description: "Melde dich an, um Lager zu bearbeiten",
        },
        forbidden: {
          title: "Adminrechte erforderlich",
          description: "Nur Admins können Lagerhäuser bearbeiten",
        },
        conflict: {
          title: "Kürzelkonflikt",
          description: "Dieses Kürzel ist bereits vergeben",
        },
        server: {
          title: "Serverfehler",
          description: "Lagerhaus konnte nicht aktualisiert werden",
        },
        unknown: {
          title: "Unbekannter Fehler",
          description: "Ein unerwarteter Fehler ist aufgetreten",
        },
        network: {
          title: "Netzwerkfehler",
          description: "Prüfe deine Verbindung und versuche es erneut",
        },
        notFound: {
          title: "Lagerhaus nicht gefunden",
          description: "Lagerhaus existiert nicht",
        },
        unsavedChanges: {
          title: "Nicht gespeicherte Änderungen",
          description: "Du hast ungespeicherte Änderungen",
        },
      },
      success: {
        title: "Lagerhaus aktualisiert",
        description: "Lagerhaus erfolgreich aktualisiert",
      },
      response: {
        id: "Lagerhaus-ID",
        name: "Name",
        code: "Kürzel",
        isActive: "Aktiv",
        isDefault: "Standard",
        negativeStockPolicy: "Negativbestand-Regel",
      },
    },
  },

  stockList: {
    get: {
      search: {
        label: "Suche",
        description: "Produkt, Artikelnummer, Lager oder Stückkosten",
        placeholder: "Produkt, Artikelnummer, Lager oder Stückkosten",
      },
      status: {
        label: "Bestandsstatus",
        description: "Nur Bestände in diesem Zustand zeigen",
      },
      title: "Lagerbestände",
      titleShort: "Lagerbestände",
      description:
        "Lagerbestände eines Lagerhauses mit Verfügbarkeit und Mindestbestandsindikatoren anzeigen.",
      widget: {
        unnamedProduct: "Produktname nicht verfügbar",
        search: "Produkt, Artikelnummer, Lager oder Stückkosten",
        stockStatus: "Bestandsstatus",
        actions: "Aktionen",
        noMatches: "Keine passenden Bestände",
        loadMore: "Mehr anzeigen",

        back: "Zurück",
        defaultLowStockRule:
          "Niedrig bei weniger als {{threshold}} verfügbaren Einheiten",
        reorderPointRule:
          "Niedrig bei höchstens {{threshold}} verfügbaren Einheiten",
        valueMissing:
          "Du hast Waren auf Lager. Trag ein, was du pro Stück bezahlt hast, damit du hier den Wert siehst.",
        stockValuePrecision:
          "Der Lagerwert entspricht der Lagermenge × den ungerundeten Stückkosten. Angezeigte Kosten sind auf zwei Nachkommastellen gerundet.",
        lowStock: "Mindestbestand unterschritten",
        available: "Verfügbar",
        onHand: "Auf Lager",
        reserved: "Reserviert",
        onOrder: "Bestellt",
        reorderPoint: "Meldebestand",
        empty: "Noch keine Bestandsdatensätze.",
        emptyHint: "Buche den Wareneingang, damit du hier den Bestand siehst.",
        emptyIcon: "📦",
        loading: "Bestände werden geladen…",
        filterProduct: "Nach Produkt filtern",
        load: "Laden",
        selectWarehouse: "Gib die Lager-ID ein, um die Bestände zu sehen.",
        total: "Einträge",
        adjust: "Anpassen",
        transfer: "Umlagern",
        outOfStock: "nicht vorrätig",
        belowReorderPoint: "unter Meldebestand",
        bulletSeparator: "·",
        stockValue: "Bestandswert",
        statusOk: "Auf Lager",
      },
      warehouseId: {
        label: "Lager",
        description: "Lagerhaus, dessen Bestand abgefragt wird",
      },
      productId: {
        label: "Produkt",
        description: "Auf ein bestimmtes Produkt filtern (optional)",
      },
      errors: {
        validation: {
          title: "Validierungsfehler",
          description: "Prüfe die Pflichtfelder",
        },
        unauthorized: {
          title: "Nicht angemeldet",
          description: "Melde dich an, um Bestände zu sehen",
        },
        forbidden: {
          title: "Zugriff verweigert",
          description: "Kein Zugriff auf dieses Lagerhaus",
        },
        conflict: { title: "Konflikt", description: "Datenkonflikt" },
        server: {
          title: "Serverfehler",
          description: "Lagerbestände konnten nicht geladen werden",
        },
        unknown: {
          title: "Unbekannter Fehler",
          description: "Ein unerwarteter Fehler ist aufgetreten",
        },
        network: {
          title: "Netzwerkfehler",
          description: "Prüfe deine Verbindung und versuche es erneut",
        },
        notFound: {
          title: "Lagerhaus nicht gefunden",
          description: "Lagerhaus existiert nicht",
        },
        unsavedChanges: {
          title: "Nicht gespeicherte Änderungen",
          description: "Du hast ungespeicherte Änderungen",
        },
      },
      success: {
        title: "Bestand geladen",
        description: "Lagerbestände abgerufen",
      },
      response: {
        sku: "Artikelnummer",
        currency: "Währung",
        id: "Bestandsdatensatz-ID",
        warehouseId: "Lagerhaus-ID",
        warehouseName: "Lagerhaus",
        productId: "Produkt-ID",
        productName: "Produkt",
        quantityOnHand: "Auf Lager",
        quantityReserved: "Reserviert",
        quantityOnOrder: "Bestellt",
        quantityAvailable: "Verfügbar",
        reorderPoint: "Meldebestand",
        reorderQuantity: "Bestellmenge",
        unitCost: "Stückkosten",
        isLowStock: "Mindestbestand",
        updatedAt: "Aktualisiert am",
      },
    },
  },

  valuation: {
    quantityOnly:
      "Die Menge wurde gespeichert. Ohne Einkaufspreis ändert sich der Wert in deiner Buchhaltung nicht.",
    accountHelp:
      "Für die Buchhaltung: Wo soll der Wert zusätzlich erfasst werden?",
    shortfallCatchUp:
      "Kostennachbuchung für Einheiten, die vor dem Wareneingang ausgegeben wurden",
    booked: "Der Warenwert steht auch in deiner Buchhaltung",
    notBooked:
      "Die Menge wurde gespeichert. Der Wert in deiner Buchhaltung ist noch offen.",
    openChart: "Buchhaltung öffnen (Liste der Konten)",
    fields: {
      counterAccountId: {
        label: "Zweites Konto für den Warenwert",
        description:
          "Lass das Feld frei, wenn du den Einkauf oder Verlust wie üblich in deiner Buchhaltung erfassen willst.",
      },
      posted: "Gebucht",
      journalEntryId: "Buchungssatz",
      reason: "Nicht gebucht, weil",
    },
    errors: {
      noPeriod:
        "Für dieses Datum gibt es keine Buchungsperiode. Lege zuerst die Periode an und buche dann die Lagerbewegung.",
      periodClosed:
        "Die Buchungsperiode für dieses Datum ist abgeschlossen. Öffne sie wieder oder wähle ein anderes Datum.",
      invalidAccount:
        "Das Gegenkonto gehört nicht zu diesem Unternehmen oder ist nicht bebuchbar.",
      postingFailed:
        "Der Bestandswert konnte nicht gebucht werden. Es wurde nichts gespeichert.",
      missingRate:
        "Für diese Währung und dieses Datum fehlt ein Wechselkurs. Erfasse den Wechselkurs und versuche es erneut.",
    },
  },
  stockWrite: {
    more: "Weitere Angaben",
    onHandNow: "Jetzt auf Lager:",
    viewStock: "Bestand ansehen",
    again: "Weitere Menge erfassen",
  },
  stockAdjust: {
    post: {
      title: "Bestand korrigieren",
      titleShort: "Bestand korrigieren",
      description:
        "Korrigiere den Bestand auf die Menge, die tatsächlich da ist.",
      widget: {
        backToStock: "Zurück zum Bestand",
        reserved: "Reserviert",
        preview: "Vorschau",
        quantityChange: "Mengenänderung",
        positiveHint: "Positive Menge fügt Bestand hinzu",
        negativeHint: "Negative Menge reduziert den Bestand",
      },
      warehouseId: {
        label: "Lager",
        description: "Lagerhaus, in dem der Bestand korrigiert wird",
      },
      productId: {
        label: "Produkt",
        description: "Zu korrigierendes Produkt",
      },
      quantity: {
        label: "Mehr oder weniger",
        description: "5 bucht fünf dazu, -5 nimmt fünf weg.",
        placeholder: "10",
      },
      reason: {
        label: "Grund",
        description: "Begründung für die Korrektur",
        placeholder: "Inventurkorrektur",
      },
      unitCost: {
        label: "Einkaufspreis je Stück",
        description: "Kosten pro Einheit (optional)",
        placeholder: "0,00",
      },
      errors: {
        validation: {
          title: "Validierungsfehler",
          description: "Prüfe die Pflichtfelder",
        },
        unauthorized: {
          title: "Nicht angemeldet",
          description: "Melde dich an, um den Bestand zu korrigieren",
        },
        forbidden: {
          title: "Zugriff verweigert",
          description: "Kein Zugriff auf dieses Lagerhaus",
        },
        conflict: {
          title: "Unzureichender Bestand",
          description: "Nicht genug Bestand für diese Korrektur",
        },
        server: {
          title: "Serverfehler",
          description: "Bestandskorrektur fehlgeschlagen",
        },
        unknown: {
          title: "Unbekannter Fehler",
          description: "Ein unerwarteter Fehler ist aufgetreten",
        },
        network: {
          title: "Netzwerkfehler",
          description: "Prüfe deine Verbindung und versuche es erneut",
        },
        notFound: {
          title: "Nicht gefunden",
          description: "Lagerhaus oder Produkt nicht gefunden",
        },
        unsavedChanges: {
          title: "Nicht gespeicherte Änderungen",
          description: "Du hast ungespeicherte Änderungen",
        },
      },
      success: {
        title: "Bestand korrigiert",
        description: "Bestandskorrektur erfasst",
      },
      response: {
        movementId: "Bewegungs-ID",
        productId: "Produkt-ID",
        warehouseId: "Lagerhaus-ID",
        quantityOnHand: "Neuer Lagerbestand",
        quantityAvailable: "Verfügbar",
      },
    },
  },

  stockReceive: {
    post: {
      title: "Wareneingang buchen",
      titleShort: "Wareneingang",
      description:
        "Trag ein, wie viel angekommen ist. Wenn du den Einkaufspreis kennst, kannst du ihn dazuschreiben.",
      widget: {
        backToStock: "Zurück zum Bestand",
      },
      warehouseId: {
        label: "Lager",
        description: "Empfangendes Lagerhaus",
      },
      productId: { label: "Produkt", description: "Empfangenes Produkt" },
      quantity: {
        label: "Menge",
        description: "Anzahl empfangener Einheiten",
        placeholder: "100",
      },
      unitCost: {
        label: "Einkaufspreis je Stück",
        description:
          "Den Preis findest du auf der Rechnung deines Lieferanten.",
        placeholder: "0,00",
      },
      reference: {
        label: "Referenz",
        description: "Bestellnummer oder Lieferschein",
        placeholder: "z. B. Lieferschein 15",
      },
      errors: {
        validation: {
          title: "Validierungsfehler",
          description: "Prüfe die Pflichtfelder",
        },
        unauthorized: {
          title: "Nicht angemeldet",
          description: "Melde dich an, um Wareneingänge zu buchen",
        },
        forbidden: {
          title: "Zugriff verweigert",
          description: "Kein Zugriff auf dieses Lagerhaus",
        },
        conflict: { title: "Konflikt", description: "Datenkonflikt" },
        server: {
          title: "Serverfehler",
          description: "Wareneingang konnte nicht gebucht werden",
        },
        unknown: {
          title: "Unbekannter Fehler",
          description: "Ein unerwarteter Fehler ist aufgetreten",
        },
        network: {
          title: "Netzwerkfehler",
          description: "Prüfe deine Verbindung und versuche es erneut",
        },
        notFound: {
          title: "Nicht gefunden",
          description: "Lagerhaus oder Produkt nicht gefunden",
        },
        unsavedChanges: {
          title: "Nicht gespeicherte Änderungen",
          description: "Du hast ungespeicherte Änderungen",
        },
      },
      success: {
        title: "Wareneingang gebucht",
        description: "Wareneingangsbuchung erfasst",
      },
      response: {
        movementId: "Bewegungs-ID",
        productId: "Produkt-ID",
        warehouseId: "Lagerhaus-ID",
        quantityOnHand: "Neuer Lagerbestand",
        unitCost: "Neue Stückkosten",
      },
    },
  },

  breakage: {
    title: "Bruch melden",
    quantity: "Wie viel ist kaputt?",
    saved: "Bruch erfasst",
    result: "{{removed}} abgezogen. Jetzt auf Lager: {{remaining}}.",
    quantityError: "Gib eine Menge über 0 ein, die du auf Lager hast.",
  },
  stockIssue: {
    post: {
      title: "Warenausgang buchen",
      titleShort: "Warenausgang",
      description:
        "Ware aus einem Lagerhaus ausbuchen. Prüft ausreichende Verfügbarkeit.",
      widget: {
        backToStock: "Zurück zum Bestand",
      },
      warehouseId: {
        label: "Lager",
        description: "Auslagerndes Lagerhaus",
      },
      productId: { label: "Produkt", description: "Auszulagendes Produkt" },
      quantity: {
        label: "Menge",
        description: "Anzahl auszulagernder Einheiten",
        placeholder: "10",
      },
      reference: {
        label: "Referenz",
        description: "Fertigungsauftrag, Jobnummer oder andere Referenz",
        placeholder: "WO-2024-001",
      },
      unitCost: {
        label: "Einkaufspreis je Stück",
        description:
          "Kosten pro Einheit (Standard: aktueller gewichteter Durchschnitt)",
        placeholder: "0,00",
      },
      errors: {
        validation: {
          title: "Validierungsfehler",
          description: "Prüfe die Pflichtfelder",
        },
        unauthorized: {
          title: "Nicht angemeldet",
          description: "Melde dich an, um Warenausgänge zu buchen",
        },
        forbidden: {
          title: "Zugriff verweigert",
          description: "Kein Zugriff auf dieses Lagerhaus",
        },
        conflict: {
          title: "Unzureichender Bestand",
          description: "Nicht genug Bestand zum Auslagern",
        },
        server: {
          title: "Serverfehler",
          description: "Warenausgang konnte nicht gebucht werden",
        },
        unknown: {
          title: "Unbekannter Fehler",
          description: "Ein unerwarteter Fehler ist aufgetreten",
        },
        network: {
          title: "Netzwerkfehler",
          description: "Prüfe deine Verbindung und versuche es erneut",
        },
        notFound: {
          title: "Nicht gefunden",
          description: "Lagerhaus oder Produkt nicht gefunden",
        },
        unsavedChanges: {
          title: "Nicht gespeicherte Änderungen",
          description: "Du hast ungespeicherte Änderungen",
        },
      },
      success: {
        title: "Warenausgang gebucht",
        description: "Ware erfolgreich ausgelagert",
      },
      response: {
        movementId: "Bewegungs-ID",
        productId: "Produkt-ID",
        warehouseId: "Lagerhaus-ID",
        quantityOnHand: "Neuer Lagerbestand",
        quantityAvailable: "Verfügbar",
      },
    },
  },

  transferCreate: {
    post: {
      title: "Umlagerung erstellen",
      titleShort: "Neue Umlagerung",
      description: "Umlagerungsauftrag erstellen. Startet im Status Entwurf.",
      widget: {
        itemsTitle: "Zu verschiebende Artikel",
        pickSource: "Wähle das Quelllager, um seinen Bestand zu sehen.",
        noStock: "Dieses Lager hat keinen Bestand zum Umlagern.",
        available: "{{quantity}} verfügbar",
        itemsRequired: "Gib für mindestens ein Produkt eine Menge ein.",
        backToList: "Zurück zu Umlagerungen",
        viewTransfer: "Umlagerung ansehen",
        browseWarehouses: "Lager durchsuchen",
      },
      companyId: {
        label: "Unternehmen",
        description: "Zugehöriges Unternehmen",
      },
      fromWarehouseId: {
        label: "Ausgangslager",
        description: "Lagerhaus, das Ware sendet",
      },
      toWarehouseId: {
        label: "Ziellager",
        description: "Lagerhaus, das Ware empfängt",
      },
      reference: {
        label: "Referenz",
        description: "Referenznummer der Umlagerung",
        placeholder: "TR-2024-001",
      },
      notes: {
        label: "Hinweise",
        description: "Zusätzliche Informationen zur Umlagerung",
        placeholder: "Saisonale Auffüllung",
      },
      items: {
        label: "Positionen",
        description: "Produkte und Mengen für die Umlagerung",
      },
      errors: {
        validation: {
          title: "Validierungsfehler",
          description: "Prüfe die Pflichtfelder",
        },
        unauthorized: {
          title: "Nicht angemeldet",
          description: "Melde dich an, um Umlagerungen anzulegen",
        },
        forbidden: {
          title: "Zugriff verweigert",
          description: "Kein Zugriff auf dieses Unternehmen",
        },
        conflict: {
          invalidWarehouses:
            "Beide Lager müssen aktiv sein und zu diesem Unternehmen gehören.",
          invalidItems:
            "Jedes Produkt nur einmal und mit einer Menge über null (bis 4 Nachkommastellen).",
          title: "Gleiches Lagerhaus",
          description: "Ausgangs- und Ziellager müssen verschieden sein",
        },
        server: {
          title: "Serverfehler",
          description: "Umlagerung konnte nicht erstellt werden",
        },
        unknown: {
          title: "Unbekannter Fehler",
          description: "Ein unerwarteter Fehler ist aufgetreten",
        },
        network: {
          title: "Netzwerkfehler",
          description: "Prüfe deine Verbindung und versuche es erneut",
        },
        notFound: {
          title: "Nicht gefunden",
          description: "Lagerhaus nicht gefunden",
        },
        unsavedChanges: {
          title: "Nicht gespeicherte Änderungen",
          description: "Du hast ungespeicherte Änderungen",
        },
      },
      success: {
        title: "Umlagerung erstellt",
        description: "Umlagerungsentwurf erstellt",
      },
      response: {
        id: "Umlagerungs-ID",
        status: "Status",
        reference: "Referenz",
        fromWarehouseId: "Ausgangslager",
        toWarehouseId: "Ziellager",
      },
    },
  },

  transferList: {
    get: {
      title: "Umlagerungen",
      titleShort: "Umlagerungen",
      description: "Umlagerungen eines Unternehmens auflisten.",
      widget: {
        back: "Zurück",
        newTransfer: "Neue Umlagerung",
        empty: "Noch keine Umlagerungen.",
        emptyHint:
          "Lege eine Umlagerung an, um Ware von einem Lager ins andere zu verschieben.",
        emptyIcon: "🔄",
        loading: "Umlagerungen werden geladen…",
        load: "Laden",
        selectCompany:
          "Gib die Unternehmens-ID ein, um die Umlagerungen zu laden.",
        total: "Umlagerungen",
        view: "Ansehen",
        draft: "Entwurf",
        inTransit: "Unterwegs",
        viewTransfer: "Umlagerung ansehen",
        tabAll: "Alle",
        tabDraft: "Ausstehend",
        tabInTransit: "Unterwegs",
        tabReceived: "Abgeschlossen",
        tabCancelled: "Storniert",
        arrowSeparator: "→",
      },
      search: {
        placeholder: "Nach Referenz, Lagername oder Lagercode suchen",
        empty: "Keine Umlagerungen entsprechen den Filtern.",
      },
      companyId: {
        label: "Unternehmen",
        description: "Unternehmen, dessen Umlagerungen aufgelistet werden",
      },
      errors: {
        validation: {
          title: "Validierungsfehler",
          description: "Prüfe die Pflichtfelder",
        },
        unauthorized: {
          title: "Nicht angemeldet",
          description: "Melde dich an, um Umlagerungen zu sehen",
        },
        forbidden: {
          title: "Zugriff verweigert",
          description: "Kein Zugriff auf dieses Unternehmen",
        },
        conflict: { title: "Konflikt", description: "Datenkonflikt" },
        server: {
          title: "Serverfehler",
          description: "Umlagerungen konnten nicht geladen werden",
        },
        unknown: {
          title: "Unbekannter Fehler",
          description: "Ein unerwarteter Fehler ist aufgetreten",
        },
        network: {
          title: "Netzwerkfehler",
          description: "Prüfe deine Verbindung und versuche es erneut",
        },
        notFound: {
          title: "Nicht gefunden",
          description: "Unternehmen nicht gefunden",
        },
        unsavedChanges: {
          title: "Nicht gespeicherte Änderungen",
          description: "Du hast ungespeicherte Änderungen",
        },
      },
      success: {
        title: "Umlagerungen geladen",
        description: "Umlagerungsliste abgerufen",
      },
      response: {
        id: "Umlagerungs-ID",
        fromWarehouseId: "Von Lagerhaus-ID",
        fromWarehouseName: "Von",
        toWarehouseId: "Nach Lagerhaus-ID",
        toWarehouseName: "Nach",
        status: "Status",
        reference: "Referenz",
        createdAt: "Erstellt am",
        completedAt: "Abgeschlossen am",
      },
    },
  },

  transferGet: {
    get: {
      title: "Umlagerung abrufen",
      titleShort: "Umlagerung",
      description: "Umlagerung mit allen Positionen abrufen.",
      widget: {
        cancel: "Umlagerung stornieren",
        retry: "Erneut versuchen",
        noItems: "Diese Umlagerung enthält keine Positionen.",
        noItemsHint:
          "Füge beim Anlegen der Umlagerung die Produkte hinzu, die du bewegen willst. Ohne Positionen kannst du sie nicht versenden.",
        receivedOf: "{{received}} von {{requested}} erhalten",
        newTransfer: "Neue Umlagerung",
        back: "Zurück",
        dispatch: "Umlagerung versenden",
        receive: "Als empfangen markieren",
        status: "Status",
        select: "Wähle eine Umlagerung",
      },
      transferId: {
        label: "Umlagerung",
        description: "Abzurufende Umlagerung",
      },
      errors: {
        validation: {
          title: "Validierungsfehler",
          description: "Ungültige Umlagerungs-ID",
        },
        unauthorized: {
          title: "Nicht angemeldet",
          description: "Melde dich an, um Umlagerungen zu sehen",
        },
        forbidden: {
          title: "Zugriff verweigert",
          description: "Kein Zugriff auf diese Umlagerung",
        },
        conflict: { title: "Konflikt", description: "Datenkonflikt" },
        server: {
          title: "Serverfehler",
          description: "Umlagerung konnte nicht geladen werden",
        },
        unknown: {
          title: "Unbekannter Fehler",
          description: "Ein unerwarteter Fehler ist aufgetreten",
        },
        network: {
          title: "Netzwerkfehler",
          description: "Prüfe deine Verbindung und versuche es erneut",
        },
        notFound: {
          title: "Umlagerung nicht gefunden",
          description: "Umlagerung existiert nicht",
        },
        unsavedChanges: {
          title: "Nicht gespeicherte Änderungen",
          description: "Du hast ungespeicherte Änderungen",
        },
      },
      success: {
        title: "Umlagerung geladen",
        description: "Umlagerungsdetails abgerufen",
      },
      response: {
        id: "Umlagerungs-ID",
        companyId: "Unternehmens-ID",
        fromWarehouseId: "Ausgangslager",
        fromWarehouseName: "Ausgangslager",
        toWarehouseId: "Ziellager",
        toWarehouseName: "Ziellager",
        status: "Status",
        reference: "Referenz",
        notes: "Hinweise",
        createdAt: "Erstellt",
        completedAt: "Abgeschlossen",
        items: "Positionen",
        itemId: "Positions-ID",
        productId: "Produkt-ID",
        productName: "Produkt",
        quantityRequested: "Angefordert",
        quantityReceived: "Empfangen",
      },
    },
  },

  transferCancel: {
    post: {
      title: "Umlagerung stornieren",
      titleShort: "Umlagerung stornieren",
      description:
        "Stoppt diese Umlagerung. Bereits versendete Ware geht zurück ins Quelllager.",
      widget: {
        backToTransfer: "Zurück zur Umlagerung",
      },
      transferId: {
        label: "Umlagerung",
        description: "Zu stornierende Umlagerung",
      },
      errors: {
        validation: {
          title: "Ungültige Eingabe",
          description: "Ungültige Umlagerung",
        },
        unauthorized: {
          title: "Nicht angemeldet",
          description: "Melde dich an, um Umlagerungen zu stornieren",
        },
        forbidden: {
          title: "Zugriff verweigert",
          description: "Kein Zugriff auf diese Umlagerung",
        },
        conflict: {
          title: "Stornierung nicht möglich",
          description:
            "Nur Entwürfe und Umlagerungen unterwegs lassen sich stornieren",
        },
        server: {
          title: "Serverfehler",
          description: "Umlagerung konnte nicht storniert werden",
        },
        unknown: {
          title: "Unbekannter Fehler",
          description: "Ein unerwarteter Fehler ist aufgetreten",
        },
        network: {
          title: "Netzwerkfehler",
          description: "Prüfe deine Verbindung und versuche es erneut",
        },
        notFound: {
          title: "Umlagerung nicht gefunden",
          description: "Diese Umlagerung existiert nicht",
        },
        unsavedChanges: {
          title: "Ungespeicherte Änderungen",
          description: "Du hast ungespeicherte Änderungen",
        },
      },
      success: {
        title: "Umlagerung storniert",
        description: "Aus dieser Umlagerung ist nichts mehr unterwegs.",
      },
      response: {
        id: "Umlagerung",
        status: "Status",
      },
    },
  },
  transferDispatch: {
    post: {
      title: "Umlagerung versenden",
      titleShort: "Versenden",
      description:
        "Umlagerung als unterwegs markieren. Ware verlässt das Ausgangslager.",
      widget: {
        backToTransfer: "Zurück zur Umlagerung",
      },
      transferId: {
        label: "Umlagerung",
        description: "Zu versendende Umlagerung",
      },
      errors: {
        validation: {
          title: "Validierungsfehler",
          description: "Ungültige Umlagerungs-ID",
        },
        unauthorized: {
          title: "Nicht angemeldet",
          description: "Melde dich an, um Umlagerungen zu versenden",
        },
        forbidden: {
          title: "Zugriff verweigert",
          description: "Kein Zugriff auf diese Umlagerung",
        },
        conflict: {
          insufficientStock:
            "Im Quelllager ist nicht für jeden Artikel genug Bestand.",
          title: "Kein Entwurf",
          description: "Nur Entwürfe können versendet werden",
        },
        server: {
          title: "Serverfehler",
          description: "Umlagerung konnte nicht versendet werden",
        },
        unknown: {
          title: "Unbekannter Fehler",
          description: "Ein unerwarteter Fehler ist aufgetreten",
        },
        network: {
          title: "Netzwerkfehler",
          description: "Prüfe deine Verbindung und versuche es erneut",
        },
        notFound: {
          title: "Umlagerung nicht gefunden",
          description: "Umlagerung existiert nicht",
        },
        unsavedChanges: {
          title: "Nicht gespeicherte Änderungen",
          description: "Du hast ungespeicherte Änderungen",
        },
      },
      success: {
        title: "Umlagerung versendet",
        description: "Umlagerung ist jetzt unterwegs",
      },
      response: {
        id: "Umlagerungs-ID",
        status: "Status",
      },
    },
  },

  transferReceive: {
    post: {
      title: "Umlagerung empfangen",
      titleShort: "Umlagerung empfangen",
      description:
        "Umlagerung als empfangen markieren. Erstellt Lagerbewegungen und aktualisiert Bestände.",
      widget: {
        backToTransfer: "Zurück zur Umlagerung",
      },
      transferId: {
        label: "Umlagerung",
        description: "Zu empfangende Umlagerung",
      },
      errors: {
        validation: {
          title: "Validierungsfehler",
          description: "Ungültige Umlagerungs-ID",
        },
        unauthorized: {
          title: "Nicht angemeldet",
          description:
            "Melde dich an, um den Eingang einer Umlagerung zu buchen",
        },
        forbidden: {
          title: "Zugriff verweigert",
          description: "Kein Zugriff auf diese Umlagerung",
        },
        conflict: {
          title: "Nicht unterwegs",
          description: "Nur Sendungen in Zustellung können empfangen werden",
        },
        server: {
          title: "Serverfehler",
          description: "Umlagerung konnte nicht empfangen werden",
        },
        unknown: {
          title: "Unbekannter Fehler",
          description: "Ein unerwarteter Fehler ist aufgetreten",
        },
        network: {
          title: "Netzwerkfehler",
          description: "Prüfe deine Verbindung und versuche es erneut",
        },
        notFound: {
          title: "Umlagerung nicht gefunden",
          description: "Umlagerung existiert nicht",
        },
        unsavedChanges: {
          title: "Nicht gespeicherte Änderungen",
          description: "Du hast ungespeicherte Änderungen",
        },
      },
      success: {
        title: "Umlagerung empfangen",
        description: "Lagerbewegungen erstellt und Bestände aktualisiert",
      },
      response: {
        id: "Umlagerungs-ID",
        status: "Status",
        completedAt: "Abgeschlossen am",
      },
    },
  },

  company: {
    label: "Unternehmen",
    description:
      "Unternehmen, dessen Lagerstatistiken angezeigt werden sollen (optional)",
  },
};
