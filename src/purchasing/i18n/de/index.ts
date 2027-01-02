import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    orderTotalsByCurrency: "Bestellungen je Währung",
    overdueOrders: "Bestellungen über dem Liefertermin",
  },
  spend: {
    paidYear: "Bezahlt {{year}}",
    paid: "Bezahlt im Jahr",
    billsYear: "Rechnungen {{year}}",
    withoutBill: "Zahlungen ohne Beleg",
    colBills: "Rechnungen",
    colMissing: "Ohne Beleg",
    colDate: "Datum",
    colNumber: "Nummer",
    colTotal: "Betrag",
    colStatus: "Status",
    colText: "Buchungstext",
    colAmount: "Betrag",
    year: "Jahr",
    yearHint:
      "Kalenderjahr für Ausgaben und Rechnungen. Leer heißt laufendes Jahr.",
    billCount: "Rechnungen",
    billTotals: "Rechnungsbetrag",
    paidFromBank: "Vom Konto bezahlt",
    lastBillDate: "Letzte Rechnung",
    bills: "Rechnungen",
    bankPayments: "Bankzahlungen",
    sortName: "Name",
    sortSpend: "Ausgaben",
    noBills: "Von diesem Lieferanten liegt noch keine Rechnung vor.",
    noPayments: "Keine Bankzahlung diesem Lieferanten zugeordnet.",
    noPaymentsHint:
      "Zahlungen werden über die Namen auf Kontoauszügen zugeordnet, die beim Lieferanten hinterlegt sind.",
    billLinked: "Rechnung hinterlegt",
    billMissing: "Kein Beleg",
    openBill: "Rechnung öffnen",
    billStatus: {
      DRAFT: "Entwurf",
      RECEIVED: "Eingegangen",
      APPROVED: "Freigegeben",
      PAID: "Bezahlt",
      DISPUTED: "Beanstandet",
      VOIDED: "Storniert",
    },
  },
  reverseChargeServices:
    "Reverse Charge nach § 13b für Dienstleistungen zum Regelsatz anwenden",
  bankCounterpartyNames: {
    label: "Namen auf Kontoauszügen",
    description:
      "So erscheint dieser Lieferant als Gegenpartei auf deinen Bankumsätzen. Ein Umsatz mit einem dieser Namen gehört zu diesem Lieferanten.",
    placeholder: "z. B. OPENROUTER INC",
  },
  defaultTaxRate: {
    label: "Umsatzsteuer des Lieferanten",
    description:
      "Die Umsatzsteuer, die der Lieferant auf seinen Rechnungen ausweist und die in deiner Zahlung schon steckt. Leer lassen, wenn er keine Umsatzsteuer berechnet.",
    placeholder: "Keine Umsatzsteuer",
  },
  category: "Einkauf",
  orderAction: {
    backToOrder: "Zurück zur Bestellung",
    keepOrder: "Bestellung behalten",
    openOrder: "Bestellung öffnen",
    expected: "Erwartet",
    total: "Bestellsumme",
    notAvailable: "Für diese Bestellung nicht möglich",
  },
  tags: {
    purchasing: "Einkauf",
    vendor: "Lieferant",
    order: "Bestellung",
    receipt: "Wareneingang",
    create: "Erstellen",
    list: "Liste",
    get: "Abrufen",
    update: "Aktualisieren",
    deactivate: "Deaktivieren",
    send: "Senden",
    confirm: "Bestätigen",
    receive: "Annehmen",
    cancel: "Stornieren",
    convertToBill: "Lieferantenrechnung vorbereiten",
    addLine: "Position hinzufügen",
    removeLine: "Position entfernen",
  },
  endpointCategories: {
    purchasing: "Einkauf",
    vendors: "Lieferanten",
    purchaseOrders: "Bestellungen",
    purchasingOrders: "Bestellungen",
    purchasingVendors: "Lieferanten",
  },
  enums: {
    poStatus: {
      draft: "Entwurf",
      sent: "Gesendet",
      confirmed: "Bestätigt",
      partiallyReceived: "Teilweise geliefert",
      received: "Alles geliefert",
      billed: "Rechnung vorbereitet",
      cancelled: "Storniert",
    },
  },

  vendorCreate: {
    post: {
      title: "Lieferant anlegen",
      titleShort: "Lieferant erstellen",
      description: "Einen neuen Lieferanten für deine Firma anlegen.",
      widget: {
        back: "Zurück",
        viewVendor: "Lieferant öffnen",
        createAnother: "Weiteren anlegen",
        subtitle:
          "Lieferant einmal anlegen. Bestellungen und Rechnungen wählen ihn per Name.",
        cancel: "Abbrechen",
        allVendors: "Alle Lieferanten",
      },
      errors: {
        validation: {
          title: "Validierungsfehler",
          description: "Alle Felder prüfen und erneut versuchen",
        },
        unauthorized: {
          title: "Nicht angemeldet",
          description: "Anmelden um Lieferanten anzulegen",
        },
        forbidden: {
          title: "Zugriff verweigert",
          description: "Mitglieder-Rolle oder höher erforderlich",
        },
        conflict: {
          title: "Code bereits vergeben",
          description: "Ein Lieferant mit diesem Code existiert bereits",
        },
        server: {
          title: "Serverfehler",
          description:
            "Der Lieferant wurde nicht angelegt. Versuche es noch einmal.",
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
          description: "Unternehmen nicht gefunden",
        },
        unsavedChanges: {
          title: "Ungespeicherte Änderungen",
          description: "Du hast ungespeicherte Änderungen",
        },
      },
      success: {
        title: "Lieferant angelegt",
        description: "Lieferant erfolgreich registriert",
      },
      response: {
        id: "Lieferanten-ID",
        name: "Name",
        code: "Code",
        email: "E-Mail",
        isActive: "Aktiv",
        createdAt: "Erstellt",
      },
    },
    partnerId: {
      label: "Aus Kontakt",
      description:
        "Mach einen vorhandenen Kontakt zum Lieferanten. Name, Adresse und Steuernummern werden übernommen.",
      nameRequired:
        "Gib den Namen des Lieferanten ein oder wähle einen Kontakt.",
    },
    companyId: {
      label: "Unternehmen",
      description: "Unternehmen, dem dieser Lieferant zugeordnet ist",
      placeholder: "Unternehmens-UUID",
    },
    name: {
      label: "Lieferantenname",
      description: "Offizieller Name des Lieferanten",
      placeholder: "Acme GmbH",
    },
    code: {
      label: "Code",
      description: "Kurzes internes Kürzel (optional)",
      placeholder: "ACM-001",
    },
    email: {
      label: "E-Mail",
      description: "Kontakt-E-Mail des Lieferanten",
      placeholder: "bestellungen@acme.de",
    },
    phone: {
      label: "Telefon",
      description: "Telefonnummer des Lieferanten",
      placeholder: "+49 30 12345678",
    },
    website: {
      label: "Webseite",
      description: "Webseite des Lieferanten",
      placeholder: "https://acme.de",
    },
    vatNumber: {
      label: "USt-IdNr.",
      description: "Umsatzsteuer-Identifikationsnummer",
      placeholder: "DE123456789",
    },
    taxId: {
      label: "Steuernummer",
      description: "Steuernummer des Lieferanten",
      placeholder: "12345678",
    },
    addressLine1: {
      label: "Adresszeile 1",
      description: "Straße und Hausnummer",
      placeholder: "Musterstraße 1",
    },
    addressLine2: {
      label: "Adresszeile 2",
      description: "Etage, Büro usw.",
      placeholder: "2. OG",
    },
    city: { label: "Stadt", description: "Stadt", placeholder: "Berlin" },
    region: {
      label: "Bundesland",
      description: "Bundesland oder Region",
      placeholder: "Berlin",
    },
    postalCode: {
      label: "PLZ",
      description: "Postleitzahl",
      placeholder: "10115",
    },
    country: {
      label: "Land",
      description: "Länderkürzel (ISO 3166-1 alpha-2)",
      placeholder: "DE",
    },
    defaultCurrency: {
      label: "Standardwährung",
      description: "Währung für Bestellungen bei diesem Lieferanten",
      placeholder: "EUR",
    },
    defaultPaymentTermsDays: {
      label: "Zahlungsziel (Tage)",
      description: "Standard-Zahlungsziel in Tagen",
      placeholder: "30",
    },
    notes: {
      label: "Notizen",
      description: "Interne Notizen zu diesem Lieferanten",
      placeholder: "Bevorzugter Elektronikhändler",
    },
  },

  vendorList: {
    get: {
      title: "Lieferanten",
      titleShort: "Lieferanten",
      description: "Alle Lieferanten eines Unternehmens anzeigen.",
      widget: {
        back: "Zurück",
        active: "Aktiv",
        inactive: "Inaktiv",
        total: "gesamt",
        createVendor: "Neuer Lieferant",
        empty: "Noch keine Lieferanten",
        vatLabel: "USt-IdNr.",
        vatPrefix: "USt:",
        paymentTerms: "Zahlungsziel {{days}} Tage",
        paymentTermsPrefix: "Netto",
        paymentTermsSuffix: "T",
        loading: "Wird geladen…",
        subtitle: "Bei wem du einkaufst, wie viel und wann zuletzt.",
        filterAll: "Alle",
        statusFilter: "Lieferantenstatus",
        search: "Name, Kürzel, E-Mail, Telefon oder USt-IdNr.",
        colVendor: "Lieferant",
        colContact: "E-Mail",
        colCurrency: "Währung",
        colStatus: "Status",
        emptyHint:
          "Lege an, bei wem du einkaufst. In Bestellungen und Eingangsrechnungen wählst du sie dann nach Namen.",
        noMatch: "Kein Lieferant passt zu diesem Filter",
        clearFilters: "Filter zurücksetzen",
        count: "{{shown}} von {{total}} Lieferanten",
      },
      errors: {
        validation: {
          title: "Validierungsfehler",
          description: "Pflichtfelder prüfen",
        },
        unauthorized: {
          title: "Nicht angemeldet",
          description: "Anmelden um Lieferanten anzuzeigen",
        },
        forbidden: {
          title: "Zugriff verweigert",
          description: "Kein Zugriff auf dieses Unternehmen",
        },
        conflict: { title: "Konflikt", description: "Datenkonflikt" },
        server: {
          title: "Serverfehler",
          description: "Lieferanten konnten nicht geladen werden",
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
          description: "Unternehmen nicht gefunden",
        },
        unsavedChanges: {
          title: "Ungespeicherte Änderungen",
          description: "Du hast ungespeicherte Änderungen",
        },
      },
      success: {
        title: "Lieferanten geladen",
        description: "Lieferantenliste abgerufen",
      },
      response: {
        id: "Lieferanten-ID",
        name: "Name",
        code: "Code",
        email: "E-Mail",
        vatNumber: "USt-IdNr.",
        defaultCurrency: "Währung",
        defaultPaymentTermsDays: "Zahlungsziel",
        isActive: "Aktiv",
        createdAt: "Erstellt",
      },
    },
    companyId: {
      label: "Unternehmen",
      description: "Unternehmen, dessen Lieferanten angezeigt werden sollen",
    },
  },

  vendorGet: {
    get: {
      title: "Lieferant abrufen",
      titleShort: "Lieferantdetails",
      description: "Vollständige Details eines Lieferanten abrufen.",
      widget: {
        companyName: "Unternehmen",
        orderCount: "Bestellungen",
        receivingCount: "Lieferung offen",
        details: "Lieferantendetails",
        related: "Lieferant verwalten",
        backToList: "Lieferanten",
        back: "Zurück",
        edit: "Lieferant bearbeiten",
        createOrder: "Neue Bestellung",
        uploadInvoice: "Rechnung hochladen",
        viewOrders: "Bestellungen anzeigen",
        deactivate: "Deaktivieren",
        select: "Lieferant auswählen",
        paymentTerms: "Zahlungsziel",
        dueOnReceipt: "Sofort fällig",
        netDays: "{{days}} Tage netto",
        address: "Adresse",
        loadFailed: "Lieferant konnte nicht geladen werden",
        retry: "Erneut versuchen",
        loading: "Lieferant wird geladen",
      },
      vendorId: {
        label: "Lieferanten-ID",
        description: "Abzurufender Lieferant",
      },
      errors: {
        validation: {
          title: "Validierungsfehler",
          description: "Ungültige Lieferanten-ID",
        },
        unauthorized: {
          title: "Nicht angemeldet",
          description: "Anmelden um Lieferanten anzuzeigen",
        },
        forbidden: {
          title: "Zugriff verweigert",
          description: "Kein Zugriff auf diesen Lieferanten",
        },
        conflict: { title: "Konflikt", description: "Datenkonflikt" },
        server: {
          title: "Serverfehler",
          description: "Lieferant konnte nicht geladen werden",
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
          title: "Lieferant nicht gefunden",
          description: "Dieser Lieferant existiert nicht",
        },
        unsavedChanges: {
          title: "Ungespeicherte Änderungen",
          description: "Du hast ungespeicherte Änderungen",
        },
      },
      success: {
        title: "Lieferant geladen",
        description: "Lieferantendaten abgerufen",
      },
      response: {
        id: "Lieferanten-ID",
        companyId: "Unternehmens-ID",
        name: "Name",
        code: "Code",
        email: "E-Mail",
        phone: "Telefon",
        website: "Webseite",
        vatNumber: "USt-IdNr.",
        taxId: "Steuernummer",
        addressLine1: "Adresse",
        addressLine2: "Adresszeile 2",
        city: "Stadt",
        region: "Bundesland",
        postalCode: "PLZ",
        country: "Land",
        defaultCurrency: "Standardwährung",
        defaultPaymentTermsDays: "Zahlungsziel (Tage)",
        isActive: "Aktiv",
        notes: "Notizen",
        createdAt: "Erstellt",
        updatedAt: "Aktualisiert",
      },
    },
  },

  vendorUpdate: {
    patch: {
      title: "Lieferant aktualisieren",
      titleShort: "Lieferant aktualisieren",
      description: "Lieferantendaten bearbeiten.",
      isActive: {
        label: "Aktiv",
        description:
          "Aktive Lieferanten lassen sich in neuen Bestellungen wählen.",
      },
      widget: {
        backToVendor: "Zurück zum Lieferanten",
        viewVendor: "Lieferant anzeigen",
        sectionStatus: "Status",
        title: "Lieferant bearbeiten",
        cancel: "Abbrechen",
        save: "Änderungen speichern",
        sectionCompany: "Firma und Steuer",
        sectionContact: "Kontakt",
        sectionAddress: "Adresse",
        sectionTerms: "Einkaufskonditionen",
      },
      vendorId: {
        label: "Lieferanten-ID",
        description: "Zu bearbeitender Lieferant",
      },
      name: {
        label: "Lieferantenname",
        description: "Offizieller Name des Lieferanten",
        placeholder: "Acme GmbH",
      },
      code: {
        label: "Code",
        description: "Kurzes internes Kürzel",
        placeholder: "ACM-001",
      },
      email: {
        label: "E-Mail",
        description: "Kontakt-E-Mail",
        placeholder: "bestellungen@acme.de",
      },
      phone: {
        label: "Telefon",
        description: "Telefonnummer",
        placeholder: "+49 30 12345678",
      },
      website: {
        label: "Webseite",
        description: "Webseite des Lieferanten",
        placeholder: "https://acme.de",
      },
      vatNumber: {
        label: "USt-IdNr.",
        description: "Umsatzsteuer-Identifikationsnummer",
        placeholder: "DE123456789",
      },
      taxId: {
        label: "Steuernummer",
        description: "Steuernummer",
        placeholder: "12345678",
      },
      addressLine1: {
        label: "Adresszeile 1",
        description: "Straße und Hausnummer",
        placeholder: "Musterstraße 1",
      },
      addressLine2: {
        label: "Adresszeile 2",
        description: "Etage, Büro usw.",
        placeholder: "2. OG",
      },
      city: { label: "Stadt", description: "Stadt", placeholder: "Berlin" },
      region: {
        label: "Bundesland",
        description: "Bundesland oder Region",
        placeholder: "Berlin",
      },
      postalCode: {
        label: "PLZ",
        description: "Postleitzahl",
        placeholder: "10115",
      },
      country: {
        label: "Land",
        description: "Länderkürzel",
        placeholder: "DE",
      },
      defaultCurrency: {
        label: "Standardwährung",
        description: "Währung für Bestellungen",
        placeholder: "EUR",
      },
      defaultPaymentTermsDays: {
        label: "Zahlungsziel (Tage)",
        description: "Standard-Zahlungsziel",
        placeholder: "30",
      },
      notes: {
        label: "Notizen",
        description: "Interne Notizen",
        placeholder: "Bevorzugter Lieferant",
      },
      errors: {
        validation: {
          title: "Validierungsfehler",
          description: "Pflichtfelder prüfen",
        },
        unauthorized: {
          title: "Nicht angemeldet",
          description: "Anmelden um Lieferanten zu bearbeiten",
        },
        forbidden: {
          title: "Zugriff verweigert",
          description: "Kein Zugriff auf diesen Lieferanten",
        },
        conflict: {
          title: "Code-Konflikt",
          description: "Dieser Lieferantencode ist bereits vergeben",
        },
        server: {
          title: "Serverfehler",
          description: "Lieferant konnte nicht aktualisiert werden",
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
          title: "Lieferant nicht gefunden",
          description: "Dieser Lieferant existiert nicht",
        },
        unsavedChanges: {
          title: "Ungespeicherte Änderungen",
          description: "Du hast ungespeicherte Änderungen",
        },
      },
      success: {
        title: "Lieferant aktualisiert",
        description: "Lieferant erfolgreich gespeichert",
      },
      response: {
        id: "Lieferanten-ID",
        name: "Name",
        isActive: "Aktiv",
        updatedAt: "Aktualisiert",
      },
    },
  },

  vendorDeactivate: {
    post: {
      title: "Lieferant deaktivieren",
      titleShort: "Deaktivieren",
      description:
        "Lieferant als inaktiv markieren. Bestehende Bestellungen bleiben unverändert.",
      vendorId: {
        label: "Lieferanten-ID",
        description: "Zu deaktivierender Lieferant",
      },
      widget: {
        warning:
          "Neue Bestellungen können diesen Lieferanten nicht mehr wählen. Bestehende Bestellungen, Wareneingänge und Rechnungen bleiben unverändert. Unter Lieferant bearbeiten lässt er sich später wieder aktivieren.",
        backToList: "Zurück zu Lieferanten",
        backToVendor: "Zurück zum Lieferanten",
        subtitle: "Bei diesem Lieferanten nicht mehr bestellen.",
        cancel: "Abbrechen",
        openVendor: "Lieferant öffnen",
        alreadyInactive: "Dieser Lieferant ist bereits inaktiv",
        reactivateHint:
          "Willst du wieder bestellen, öffne den Lieferanten, wähle „Lieferant bearbeiten“ und stelle ihn auf aktiv.",
      },
      errors: {
        validation: {
          title: "Validierungsfehler",
          description: "Ungültige Lieferanten-ID",
        },
        unauthorized: {
          title: "Nicht angemeldet",
          description: "Anmelden um Lieferanten zu deaktivieren",
        },
        forbidden: {
          title: "Zugriff verweigert",
          description: "Kein Zugriff auf diesen Lieferanten",
        },
        conflict: { title: "Konflikt", description: "Datenkonflikt" },
        server: {
          title: "Serverfehler",
          description: "Lieferant konnte nicht deaktiviert werden",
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
          title: "Lieferant nicht gefunden",
          description: "Dieser Lieferant existiert nicht",
        },
        unsavedChanges: {
          title: "Ungespeicherte Änderungen",
          description: "Du hast ungespeicherte Änderungen",
        },
      },
      success: {
        title: "Lieferant deaktiviert",
        description: "Lieferant ist jetzt inaktiv",
      },
      response: {
        id: "Lieferanten-ID",
        isActive: "Aktiv",
      },
    },
  },

  deliveryProgress: {
    priceIncomplete:
      "Die Summe erscheint, sobald jeder Artikel einen Preis hat.",
    openItems: "Fehlende Artikel",
    moreItems: "weitere Artikel",
    openShort: "Offen",
    lateShort: "Überfällig",
    billShort: "Rechnung fehlt",
    prepareEmail: "E-Mail vorbereiten",
    emailAddress: "E-Mail-Adresse des Lieferanten",
    emailSubject: "Bestellung {{order}}",
    emailIntro:
      "Guten Tag, ich möchte mit der Bestellung {{order}} folgende Artikel bestellen:",
    emailItem: "{{quantity}} × {{description}} zu je {{unitPrice}} ohne Steuer",
    emailTotal: "Gesamt mit Steuer: {{total}}",
    emailDelivery: "Gewünschte Lieferung: {{date}}",
    draftSaved:
      "Dein Entwurf ist gespeichert. Gib die Bestellung an den Lieferanten weiter und vermerke dann den Versand.",
    supplierAccepted:
      "Die Zusage des Lieferanten ist gespeichert. Trag die Lieferung ein, sobald die Ware da ist.",
    arrived: "{{quantity}} angekommen",
    stillComing: "Noch zu liefern: {{quantity}} · {{amount}} mit Steuer",
    allArrived: "Alles ist angekommen.",
    openAmount: "Noch zu liefern (mit Steuer)",
    saveReceipt: "Lieferung speichern",
    quantityTooHigh: "Gib eine Menge von 0 bis {{maximum}} ein.",
    quantityPrecision: "Gib höchstens vier Nachkommastellen ein.",
    details: "Lieferung, Währung und Notizen",
    sentRecorded:
      "Du hast die Bestellung als verschickt erfasst. Trag die Lieferung ein, sobald die Ware da ist.",
    saveDraft: "Entwurf speichern",
    receiptQuantity: "Heute angekommene Menge",
    openDeliveries: "Offene Lieferungen",
  },

  orderCreate: {
    post: {
      title: "Neue Bestellung",
      titleShort: "Neue Bestellung",
      description: "Neue Bestellung im Entwurfsstatus anlegen.",
      errors: {
        linePrice:
          "Für „{{line}}“ fehlt ein Lieferantenpreis. Gib den Einzelpreis ein.",
        lineAmount:
          "„{{line}}“: Menge oder Preis hat mehr als vier Nachkommastellen oder ist zu groß.",
        validation: {
          title: "Validierungsfehler",
          description: "Alle Felder prüfen und erneut versuchen",
        },
        unauthorized: {
          title: "Nicht angemeldet",
          description: "Anmelden um Bestellungen anzulegen",
        },
        forbidden: {
          title: "Zugriff verweigert",
          description: "Mitglieder-Rolle oder höher erforderlich",
        },
        conflict: { title: "Konflikt", description: "Datenkonflikt" },
        server: {
          title: "Serverfehler",
          description:
            "Die Bestellung wurde nicht angelegt. Versuche es noch einmal.",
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
          description: "Lieferant oder Unternehmen nicht gefunden",
        },
        unsavedChanges: {
          title: "Ungespeicherte Änderungen",
          description: "Du hast ungespeicherte Änderungen",
        },
      },
      success: {
        title: "Bestellung erstellt",
        description: "Bestellung im Entwurfsstatus angelegt",
      },
      widget: {
        submit: "Bestellung speichern",
        browseVendors: "Lieferanten durchsuchen",
        browseWarehouses: "Lager durchsuchen",
        viewOrder: "Bestellung öffnen",
        backToList: "Zurück zur Liste",
        subtitle:
          "Bei wem du bestellst, was und wohin. Bis zum Versand bleibt es ein Entwurf.",
        cancel: "Abbrechen",
        nextStep:
          "Der Entwurf ist gespeichert. Markiere ihn als gesendet, sobald der Lieferant ihn hat.",
        sectionSupplier: "Lieferant",
        sectionDelivery: "Lieferung",
      },
      response: {
        id: "Bestell-ID",
        poNumber: "Bestellnummer",
        status: "Stand",
        subtotal: "Zwischensumme",
        taxAmount: "Umsatzsteuer",
        total: "Gesamt",
        createdAt: "Erstellt",
      },
    },
    companyId: {
      label: "Unternehmen",
      description: "Bestellendes Unternehmen",
      placeholder: "Unternehmens-UUID",
    },
    vendorId: {
      label: "Lieferant",
      description: "Empfangender Lieferant",
      placeholder: "Lieferanten-UUID",
    },
    currency: {
      label: "Währung",
      description: "Bestellwährung",
      placeholder: "EUR",
    },
    expectedDeliveryDate: {
      label: "Geplante Lieferung",
      description: "Wann die Ware ankommen soll.",
      placeholder: "Datum wählen",
    },
    deliveryWarehouseId: {
      label: "Lager für die Lieferung",
      description: "Wohin soll der Lieferant liefern?",
      placeholder: "Lager auswählen",
    },
    notes: {
      label: "Notizen",
      description: "Interne Notizen zur Bestellung",
      placeholder: "Optional",
    },
    lines: { label: "Positionen", description: "Bestellte Artikel und Mengen" },
    lineDescription: {
      label: "Beschreibung",
      description: "Artikelbeschreibung",
      placeholder: "Bürostühle",
    },
    lineProductId: {
      label: "Produkt-ID",
      description: "Katalogartikel (optional)",
      placeholder: "Produkt-UUID",
    },
    lineQuantity: {
      label: "Menge",
      description: "Anzahl der Einheiten",
      placeholder: "10",
    },
    lineUnitPrice: {
      label: "Einzelpreis",
      description: "Preis pro Einheit",
      placeholder: "99,00",
    },
    lineTaxRate: {
      label: "Steuersatz",
      description: "Steuersatz als Dezimalzahl (z. B. 0,19 = 19 %)",
      placeholder: "0,19",
    },
    lineSortOrder: {
      label: "Sortierung",
      description: "Anzeigereihenfolge dieser Position",
      placeholder: "0",
    },
  },

  orderList: {
    get: {
      title: "Bestellungen",
      titleShort: "Bestellungen",
      description:
        "Bestellungen eines Unternehmens mit optionalem Statusfilter anzeigen.",
      lateDeliveries: "Überfällige Lieferungen",
      widget: {
        newOrder: "Neue Bestellung",
        empty: "Keine Bestellungen gefunden.",
        statusAll: "Alle",
        orders: "Bestellungen",
        order: "Bestellung",
        colPoVendor: "Bestellung / Lieferant",
        colDate: "Datum",
        colAmount: "Betrag",
        colStatus: "Status",
        deliveryArrow: "→",
        overdue: "überfällig",
        readyToBill: "Geliefert, Lieferantenrechnung fehlt",
        openAttentionOrder: "Bestellung {{reference}} öffnen",
        attentionTitle: "Bestellungen, die Sie brauchen",
        actionNeeded: "Bestellungen benötigen Aufmerksamkeit",
        back: "Zurück",
        loading: "Wird geladen…",
      },
      companyId: {
        label: "Unternehmen",
        description: "Unternehmen, dessen Bestellungen angezeigt werden sollen",
      },
      search: {
        label: "Suchen",
        description: "Bestellnummer oder Name des Lieferanten",
        placeholder: "Bestellung, Artikel oder Lieferant suchen",
      },
      status: {
        label: "Statusfilter",
        description: "Nach Bestellstatus filtern (optional)",
      },
      errors: {
        validation: {
          title: "Validierungsfehler",
          description: "Pflichtfelder prüfen",
        },
        unauthorized: {
          title: "Nicht angemeldet",
          description: "Anmelden um Bestellungen anzuzeigen",
        },
        forbidden: {
          title: "Zugriff verweigert",
          description: "Kein Zugriff auf dieses Unternehmen",
        },
        conflict: { title: "Konflikt", description: "Datenkonflikt" },
        server: {
          title: "Serverfehler",
          description: "Bestellungen konnten nicht geladen werden",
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
          description: "Unternehmen nicht gefunden",
        },
        unsavedChanges: {
          title: "Ungespeicherte Änderungen",
          description: "Du hast ungespeicherte Änderungen",
        },
      },
      success: {
        title: "Bestellungen geladen",
        description: "Bestellliste abgerufen",
      },
      response: {
        id: "Bestell-ID",
        poNumber: "Bestellnummer",
        vendorId: "Lieferant",
        vendorName: "Lieferant",
        status: "Stand",
        currency: "Währung",
        total: "Gesamt",
        expectedDeliveryDate: "Geplante Lieferung",
        createdAt: "Erstellt",
      },
    },
  },

  orderGet: {
    get: {
      title: "Bestellung ansehen",
      titleShort: "Bestellungsdetails",
      description:
        "Bestellung mit allen Positionen und Wareneingangshistorie abrufen.",
      widget: {
        vendorTierDifference:
          "Der Bestellstückpreis {{order}} weicht vom aktuellen Lieferantenstaffelpreis {{tier}} ab.",
        precision:
          "Positionssummen basieren auf dem ungerundeten Einzelpreis des Lieferanten.",
        back: "Zurück",
        send: "Bestellung weitergeben",
        confirm: "Als bestätigt markieren",
        receive: "Lieferung eintragen",
        convertToBill: "Lieferantenrechnung vorbereiten",
        viewBill: "Rechnung anzeigen",
        addLine: "Artikel hinzufügen",
        cancel: "Bestellung stornieren",
        edit: "Bearbeiten",
        select: "Bestellung auswählen",
        linesHeader: "Positionen",
        receiptsHeader: "Bisherige Lieferungen",
        noLines: "Keine Positionen vorhanden.",
        noReceipts: "Noch keine Wareneingänge.",
        colDescription: "Artikel",
        colQtyPrice: "Menge × Preis",
        colLineTotal: "Gesamt",
        delivery: "Geplante Lieferung:",
        overdue: "(überfällig)",
        received: "eingegangen",
        billCreated: "Die Lieferantenrechnung ist vorbereitet.",
        vendorLabel: "Lieferanten-ID:",
      },
      poId: { label: "Bestell-ID", description: "Abzurufende Bestellung" },
      errors: {
        validation: {
          title: "Validierungsfehler",
          description: "Ungültige Bestell-ID",
        },
        unauthorized: {
          title: "Nicht angemeldet",
          description: "Anmelden um Bestellungen anzuzeigen",
        },
        forbidden: {
          title: "Zugriff verweigert",
          description: "Kein Zugriff auf diese Bestellung",
        },
        conflict: { title: "Konflikt", description: "Datenkonflikt" },
        server: {
          title: "Serverfehler",
          description: "Bestellung konnte nicht geladen werden",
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
          title: "Bestellung nicht gefunden",
          description: "Diese Bestellung existiert nicht",
        },
        unsavedChanges: {
          title: "Ungespeicherte Änderungen",
          description: "Du hast ungespeicherte Änderungen",
        },
      },
      success: {
        title: "Bestellung geladen",
        description: "Bestelldetails abgerufen",
      },
      response: {
        id: "Bestell-ID",
        companyId: "Unternehmens-ID",
        vendorId: "Lieferanten-ID",
        poNumber: "Bestellnummer",
        status: "Stand",
        currency: "Währung",
        expectedDeliveryDate: "Geplante Lieferung",
        deliveryWarehouseId: "Ziellager",
        notes: "Notizen",
        subtotal: "Zwischensumme",
        taxAmount: "Umsatzsteuer",
        total: "Gesamt",
        billId: "Rechnungs-ID",
        confirmedAt: "Bestätigt am",
        receivedAt: "Geliefert am",
        createdAt: "Erstellt",
        updatedAt: "Aktualisiert",
        lines: "Positionen",
        lineId: "Positions-ID",
        lineProductId: "Produkt-ID",
        lineDescription: "Beschreibung",
        lineQuantity: "Menge",
        lineUnitPrice: "Einzelpreis",
        lineTaxRate: "Steuersatz",
        lineTaxAmount: "Umsatzsteuer",
        lineTotal: "Gesamt",
        lineQuantityReceived: "Angekommen",
        receipts: "Wareneingänge",
        receiptId: "Eingangs-ID",
        receiptReceivedAt: "Eingegangen am",
        receiptNotes: "Notizen",
      },
    },
  },

  orderUpdate: {
    patch: {
      title: "Bestellung aktualisieren",
      titleShort: "Bestellung bearbeiten",
      description: "Ändere Daten und Positionen des Bestellentwurfs.",
      widget: {
        backToPO: "Zurück zur Bestellung",
        title: "Bestellung bearbeiten",
        cancel: "Abbrechen",
        save: "Änderungen speichern",
        lockedTitle: "Nur Entwürfe sind bearbeitbar",
        lockedMessage:
          "Diese Bestellung ist schon versendet. Um Lieferant, Währung oder Lieferung zu ändern, storniere sie und lege eine neue an.",
      },
      poId: { label: "Bestell-ID", description: "Zu bearbeitende Bestellung" },
      vendorId: {
        label: "Lieferant",
        description: "Lieferant ändern (optional)",
        placeholder: "Lieferanten-UUID",
      },
      currency: {
        label: "Währung",
        description: "Bestellwährung",
        placeholder: "EUR",
      },
      expectedDeliveryDate: {
        label: "Geplante Lieferung",
        description: "Wann die Ware ankommen soll.",
        placeholder: "Datum wählen",
      },
      deliveryWarehouseId: {
        label: "Lager für die Lieferung",
        description: "Lager für den Wareneingang",
        placeholder: "Lager auswählen",
      },
      notes: {
        label: "Notizen",
        description: "Interne Notizen zur Bestellung",
        placeholder: "Optional",
      },
      lines: {
        label: "Positionen",
        description: "Alle Positionen ersetzen (optional)",
      },
      lineDescription: {
        label: "Beschreibung",
        description: "Artikelbeschreibung",
        placeholder: "Bürostühle",
      },
      lineProductId: {
        label: "Produkt-ID",
        description: "Katalogartikel (optional)",
        placeholder: "Produkt-UUID",
      },
      lineQuantity: {
        label: "Menge",
        description: "Anzahl der Einheiten",
        placeholder: "10",
      },
      lineUnitPrice: {
        label: "Einzelpreis",
        description: "Preis pro Einheit",
        placeholder: "99,00",
      },
      lineTaxRate: {
        label: "Steuersatz",
        description: "Steuersatz als Dezimalzahl",
        placeholder: "0,19",
      },
      lineSortOrder: {
        label: "Sortierung",
        description: "Anzeigereihenfolge dieser Position",
        placeholder: "0",
      },
      errors: {
        validation: {
          title: "Validierungsfehler",
          description: "Pflichtfelder prüfen",
        },
        unauthorized: {
          title: "Nicht angemeldet",
          description: "Anmelden um Bestellungen zu bearbeiten",
        },
        forbidden: {
          title: "Zugriff verweigert",
          description: "Kein Zugriff auf diese Bestellung",
        },
        conflict: {
          title: "Kein Entwurf",
          description: "Nur Entwurfsbestellungen können bearbeitet werden",
        },
        server: {
          title: "Serverfehler",
          description: "Bestellung konnte nicht aktualisiert werden",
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
          title: "Bestellung nicht gefunden",
          description: "Diese Bestellung existiert nicht",
        },
        unsavedChanges: {
          title: "Ungespeicherte Änderungen",
          description: "Du hast ungespeicherte Änderungen",
        },
      },
      success: {
        title: "Bestellung aktualisiert",
        description: "Bestellung gespeichert",
      },
      response: {
        id: "Bestell-ID",
        status: "Stand",
        subtotal: "Zwischensumme",
        taxAmount: "Umsatzsteuer",
        total: "Gesamt",
        updatedAt: "Aktualisiert",
      },
    },
  },

  orderSend: {
    post: {
      title: "Versand vermerken",
      titleShort: "Als gesendet markieren",
      description: "Halte fest, dass die Bestellung beim Lieferanten ist.",
      poId: { label: "Bestell-ID", description: "Zu sendende Bestellung" },
      widget: {
        back: "Zurück",
        consequence:
          "Bestell per E-Mail oder wie gewohnt beim Lieferanten. Sobald du bestellt hast, halte es hier fest.",
        blocked: "Nur Entwürfe können als versendet markiert werden.",
        noLines: "Füge vor dem Versand mindestens eine Position hinzu.",
        backToPO: "Zur Bestellung",
        warning:
          "Der Status der Bestellung wechselt in diesem Arbeitsbereich zu Gesendet.",
      },
      errors: {
        validation: {
          title: "Validierungsfehler",
          description: "Ungültige Bestell-ID",
        },
        unauthorized: {
          title: "Nicht angemeldet",
          description: "Anmelden um Bestellungen zu senden",
        },
        forbidden: {
          title: "Zugriff verweigert",
          description: "Kein Zugriff auf diese Bestellung",
        },
        conflict: {
          title: "Kein Entwurf",
          description: "Nur Entwurfsbestellungen können gesendet werden",
        },
        server: {
          title: "Serverfehler",
          description: "Bestellung konnte nicht gesendet werden",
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
          title: "Bestellung nicht gefunden",
          description: "Diese Bestellung existiert nicht",
        },
        unsavedChanges: {
          title: "Ungespeicherte Änderungen",
          description: "Du hast ungespeicherte Änderungen",
        },
      },
      success: {
        title: "Versand der Bestellung erfasst",
        description: "Trag die Lieferung ein, sobald die Ware da ist.",
      },
      response: {
        id: "Bestell-ID",
        status: "Stand",
      },
    },
  },

  orderConfirm: {
    post: {
      title: "Bestellung bestätigen",
      titleShort: "Bestellung bestätigen",
      description:
        "Halte fest, dass der Lieferant die Bestellung bestätigt hat.",
      poId: { label: "Bestell-ID", description: "Zu bestätigende Bestellung" },
      widget: {
        back: "Zurück",
        consequence:
          "Halte fest, dass dein Lieferant zugesagt hat. Sobald die Ware da ist, kannst du die Lieferung eintragen.",
        blocked: "Nur versendete Bestellungen können bestätigt werden.",
        backToPO: "Zur Bestellung",
      },
      errors: {
        validation: {
          title: "Validierungsfehler",
          description: "Ungültige Bestell-ID",
        },
        unauthorized: {
          title: "Nicht angemeldet",
          description: "Anmelden um Bestellungen zu bestätigen",
        },
        forbidden: {
          title: "Zugriff verweigert",
          description: "Kein Zugriff auf diese Bestellung",
        },
        conflict: {
          title: "Ungültiger Status",
          description: "Nur gesendete Bestellungen können bestätigt werden",
        },
        server: {
          title: "Serverfehler",
          description: "Bestellung konnte nicht bestätigt werden",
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
          title: "Bestellung nicht gefunden",
          description: "Diese Bestellung existiert nicht",
        },
        unsavedChanges: {
          title: "Ungespeicherte Änderungen",
          description: "Du hast ungespeicherte Änderungen",
        },
      },
      success: {
        title: "Bestellung bestätigt",
        description:
          "Die Zusage ist gespeichert. Trag die Lieferung ein, sobald die Ware da ist.",
      },
      response: {
        id: "Bestell-ID",
        status: "Stand",
        confirmedAt: "Bestätigt am",
      },
    },
  },

  orderReceive: {
    post: {
      title: "Lieferung eintragen",
      titleShort: "Lieferung eintragen",
      description:
        "Wareneingang für eine Bestellung erfassen. Erstellt Lagerbuchungen.",
      widget: {
        retry: "Erneut versuchen",
        loading: "Bestellung wird geladen…",
        remaining: "Noch zu liefern: {{quantity}}",
        noOpenLines: "Alle bestellten Mengen wurden erfasst.",
        backToPO: "Zurück zur Bestellung",
      },
      poId: {
        label: "Bestell-ID",
        description: "Bestellung, gegen die gebucht wird",
      },
      warehouseId: {
        label: "Lager",
        description: "Empfangendes Lager (optional)",
        placeholder: "Lager auswählen",
      },
      notes: {
        label: "Notizen",
        description: "Notizen zu dieser Lieferung",
        placeholder: "Lieferschein #12345",
      },
      lines: {
        label: "Eingegangene Artikel",
        description: "Eingegangene Mengen je Position",
      },
      linePoLineId: { label: "Positions-ID", description: "Bestellposition" },
      lineQuantityReceived: {
        label: "Eingegangene Menge",
        description: "Eingegangene Menge für diese Position",
      },
      errors: {
        validation: {
          title: "Validierungsfehler",
          description: "Alle Felder und Mengen prüfen",
        },
        unauthorized: {
          title: "Nicht angemeldet",
          description: "Anmelden um Waren anzunehmen",
        },
        forbidden: {
          title: "Zugriff verweigert",
          description: "Kein Zugriff auf diese Bestellung",
        },
        conflict: {
          title: "Ungültiger Status",
          description: "Bestellung muss Bestätigt oder Gesendet sein",
        },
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
          description: "Verbindung prüfen und erneut versuchen",
        },
        notFound: {
          title: "Bestellung nicht gefunden",
          description: "Bestellung oder Position nicht gefunden",
        },
        unsavedChanges: {
          title: "Ungespeicherte Änderungen",
          description: "Du hast ungespeicherte Änderungen",
        },
      },
      success: {
        title: "Lieferung gespeichert",
        description: "Wareneingang gebucht und Lager aktualisiert",
      },
      response: {
        receiptId: "Eingangs-ID",
        status: "Bestellstatus",
        receivedAt: "Eingegangen am",
        valuation: "Buchung im Hauptbuch",
      },
    },
  },

  orderConvertToBill: {
    post: {
      title: "Lieferantenrechnung vorbereiten",
      titleShort: "Lieferantenrechnung vorbereiten",
      description:
        "Erstellt eine Eingangsrechnung für alles, was eingegangen und noch nicht berechnet ist. Erst die Freigabe bucht die Verbindlichkeit.",
      widget: {
        back: "Zurück",
        consequence:
          "Erstellt eine ungebuchte Eingangsrechnung über die eingegangenen, noch nicht berechneten Mengen. Prüfen und freigeben unter Eingangsrechnungen.",
        blocked:
          "Nur Bestellungen mit Wareneingang, der noch nicht berechnet ist, lassen sich umwandeln.",
        viewBill: "Rechnung anzeigen",
      },
      poId: { label: "Bestell-ID", description: "Umzuwandelnde Bestellung" },
      errors: {
        validation: {
          title: "Währung und Bestellpositionen prüfen",
          description:
            "Die Rechnungswährung muss unterstützt sein und jede Bestellposition stimmige Beträge haben.",
        },
        unauthorized: {
          title: "Nicht angemeldet",
          description: "Anmelden um Rechnungen zu erstellen",
        },
        forbidden: {
          title: "Zugriff verweigert",
          description: "Kein Zugriff auf diese Bestellung",
        },
        conflict: {
          title: "Nichts zu berechnen",
          description:
            "Alle eingegangenen Mengen dieser Bestellung sind bereits berechnet, oder es gab noch keinen Wareneingang.",
        },
        server: {
          title: "Serverfehler",
          description: "Rechnung konnte nicht erstellt werden",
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
          title: "Bestellung nicht gefunden",
          description: "Diese Bestellung existiert nicht",
        },
        unsavedChanges: {
          title: "Ungespeicherte Änderungen",
          description: "Du hast ungespeicherte Änderungen",
        },
      },
      success: {
        title: "Rechnung erstellt",
        description: "Eingangsrechnung aus Bestellung erstellt",
      },
      response: {
        billId: "Rechnungs-ID",
        billNumber: "Rechnungsnummer",
        poId: "Bestell-ID",
        lineCount: "Berechnete Positionen",
        fullyBilled: "Bestellung vollständig berechnet",
      },
    },
  },

  orderLineAdd: {
    post: {
      widget: {
        productSearch: "Produkte nach Name oder Artikelnummer suchen",
        clearProduct: "Produktauswahl aufheben",
        backToOrder: "Zurück zur Bestellung",
        lineAdded: "Position hinzugefügt",
      },
      title: "Position hinzufügen",
      titleShort: "Zeile hinzufügen",
      description: "Eine Position zur Bestellung hinzufügen.",
      poId: {
        label: "Bestell-ID",
        description: "Bestellung, der eine Position hinzugefügt wird",
      },
      productId: {
        label: "Produkt",
        description: "Katalogartikel (optional)",
        placeholder: "Produkt-UUID",
      },
      itemDescription: {
        label: "Beschreibung",
        description: "Artikelbeschreibung",
        placeholder: "Bürostühle",
      },
      quantity: {
        label: "Menge",
        description: "Anzahl der Einheiten",
        placeholder: "10",
      },
      unitPrice: {
        label: "Einzelpreis",
        description:
          "Preis pro Einheit. Leer lassen, dann gilt der Lieferantenpreis für dieses Produkt.",
        placeholder: "99,00",
      },
      taxRate: {
        label: "Steuersatz",
        description: "Steuersatz als Dezimalzahl (z. B. 0,19 = 19 %)",
        placeholder: "0,19",
      },
      errors: {
        validation: {
          title: "Validierungsfehler",
          description: "Alle Felder prüfen und erneut versuchen",
        },
        unauthorized: {
          title: "Nicht angemeldet",
          description: "Anmelden um Positionen hinzuzufügen",
        },
        forbidden: {
          title: "Zugriff verweigert",
          description: "Kein Zugriff auf diese Bestellung",
        },
        conflict: {
          title: "Kein Entwurf",
          description: "Nur Entwurfsbestellungen können bearbeitet werden",
        },
        server: {
          title: "Serverfehler",
          description: "Position konnte nicht hinzugefügt werden",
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
          title: "Bestellung nicht gefunden",
          description: "Diese Bestellung existiert nicht",
        },
        unsavedChanges: {
          title: "Ungespeicherte Änderungen",
          description: "Du hast ungespeicherte Änderungen",
        },
      },
      success: {
        title: "Position hinzugefügt",
        description: "Position zur Bestellung hinzugefügt",
      },
      response: {
        lineId: "Positions-ID",
        subtotal: "Zwischensumme",
        taxAmount: "Umsatzsteuer",
        total: "Gesamt",
      },
    },
  },

  orderLineRemove: {
    post: {
      title: "Position entfernen",
      titleShort: "Zeile entfernen",
      description: "Eine Position aus der Bestellung entfernen.",
      poId: {
        label: "Bestell-ID",
        description: "Bestellung, aus der eine Position entfernt wird",
      },
      lineId: { label: "Positions-ID", description: "Zu entfernende Position" },
      widget: {
        updatedOrderTotals: "Neue Bestellsummen",
        cancel: "Abbrechen",
        verifying: "Die ausgewählte Position wird geprüft…",
        unavailable:
          "Öffne den Bestellentwurf noch einmal und wähle die Position, die weg soll.",
        backToOrder: "Zurück zur Bestellung",
        warning:
          "Die Position wird unwiderruflich aus der Bestellung entfernt.",
      },
      errors: {
        validation: {
          title: "Validierungsfehler",
          description: "Ungültige IDs",
        },
        unauthorized: {
          title: "Nicht angemeldet",
          description: "Anmelden um Positionen zu entfernen",
        },
        forbidden: {
          title: "Zugriff verweigert",
          description: "Kein Zugriff auf diese Bestellung",
        },
        conflict: {
          title: "Kein Entwurf",
          description: "Nur Entwurfsbestellungen können bearbeitet werden",
        },
        server: {
          title: "Serverfehler",
          description: "Position konnte nicht entfernt werden",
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
          description: "Bestellung oder Position nicht gefunden",
        },
        unsavedChanges: {
          title: "Ungespeicherte Änderungen",
          description: "Du hast ungespeicherte Änderungen",
        },
      },
      success: {
        title: "Position entfernt",
        description: "Position aus Bestellung entfernt",
      },
      response: {
        subtotal: "Zwischensumme",
        taxAmount: "Umsatzsteuer",
        total: "Gesamt",
      },
    },
  },

  orderCancel: {
    post: {
      title: "Bestellung stornieren",
      titleShort: "Bestellung stornieren",
      description: "Entwurf- oder gesendete Bestellung stornieren.",
      poId: { label: "Bestell-ID", description: "Zu stornierende Bestellung" },
      widget: {
        back: "Zurück",
        blocked:
          "Nur Entwürfe und versendete Bestellungen können storniert werden.",
        warning:
          "Die Bestellung wird endgültig geschlossen. Danach sind kein Wareneingang und keine Rechnung mehr möglich.",
      },
      errors: {
        validation: {
          title: "Validierungsfehler",
          description: "Ungültige Bestell-ID",
        },
        unauthorized: {
          title: "Nicht angemeldet",
          description: "Anmelden um Bestellungen zu stornieren",
        },
        forbidden: {
          title: "Zugriff verweigert",
          description: "Kein Zugriff auf diese Bestellung",
        },
        conflict: {
          title: "Stornierung nicht möglich",
          description:
            "Nur Entwurf- oder gesendete Bestellungen können storniert werden",
        },
        server: {
          title: "Serverfehler",
          description: "Bestellung konnte nicht storniert werden",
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
          title: "Bestellung nicht gefunden",
          description: "Diese Bestellung existiert nicht",
        },
        unsavedChanges: {
          title: "Ungespeicherte Änderungen",
          description: "Du hast ungespeicherte Änderungen",
        },
      },
      success: {
        title: "Bestellung storniert",
        description: "Bestellung erfolgreich storniert",
      },
      response: {
        id: "Bestell-ID",
        status: "Stand",
      },
    },
  },
};
