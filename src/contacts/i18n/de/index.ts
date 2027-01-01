import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Kontakte",
  tags: {
    contacts: "kontakte",
    partner: "geschäftspartner",
    customer: "kunde",
    vendor: "lieferant",
  },
  enums: {
    partnerSalutation: {
      ms: "Frau",
      mr: "Herr",
      none: "Ohne Anrede",
    },
    partnerKind: {
      company: "Unternehmen",
      person: "Person",
    },
    partnerAddressType: {
      contact: "Ansprechpartner",
      invoice: "Rechnungsadresse",
      delivery: "Lieferadresse",
      other: "Weitere Adresse",
    },
    partnerRoleFilter: {
      all: "Alle Kontakte",
      customer: "Kunden",
      vendor: "Lieferanten",
      user: "Weitere Kontakte",
    },
    partnerSubscription: {
      active: "Abonniert",
      canceled: "Gekündigt",
      none: "Kein Abo",
    },
    partnerStatusFilter: {
      active: "Aktiv",
      archived: "Archiviert",
      all: "Alle",
    },
  },
  fields: {
    invoiceName: {
      label: "Empfänger",
      description:
        "Steht auf der Rechnung unter dem Namen des Kontakts, zum Beispiel eine Abteilung oder Person.",
      placeholder: "Nordwind GmbH, Rechnungseingang",
    },
    lastName: {
      label: "Nachname",
      description: "Nachname der Person.",
      placeholder: "Berger",
    },
    firstName: {
      label: "Vorname",
      description: "Vorname der Person.",
      placeholder: "Anna",
    },
    salutation: {
      label: "Anrede",
      description: "So sprechen Briefe und E-Mails diese Person an.",
    },
    invoiceAddress: {
      description: "Straße der Rechnungsadresse",
    },
    invoiceEmail: {
      description:
        "Rechnungen gehen an diese Adresse. Leer nimmt die E-Mail des Kontakts.",
      label: "E-Mail für Rechnungen",
    },
    ids: { label: "Kontakte" },
    customFilters: { label: "Filter für eigene Felder" },
    companyId: {
      label: "Unternehmen",
      description:
        "Das Unternehmen, in dessen Adressbuch dieser Kontakt steht.",
    },
    openSection: {
      label: "Öffnet bei",
      description: "Der Teil des Formulars, der zuerst offen ist.",
    },
    partnerId: {
      label: "Kontakt",
      description: "Der Kontakt, der geöffnet wird.",
    },
    parentId: {
      label: "Gehört zu",
      description:
        "Für Ansprechpartner einer Firma oder für eine weitere Adresse eines Kontakts.",
      placeholder: "Keine Firma, eigenständig",
    },
    kind: {
      label: "Art",
      description: "Unternehmen oder Einzelperson.",
    },
    addressType: {
      label: "Adressart",
      description:
        "Bei Personen und Adressen eines Unternehmens: Ansprechpartner, Rechnungs- oder Lieferadresse.",
    },
    name: {
      required: "Trag den Namen ein.",
      label: "Name",
      description: "Trag den vollständigen Namen der Person oder Firma ein.",
      placeholder: "Anna Berger",
    },
    code: {
      label: "Kunden-/Lieferantennummer",
      description:
        "Deine interne Kunden- oder Lieferantennummer. Vergib jede Nummer pro Unternehmen nur einmal.",
      placeholder: "K-1001",
    },
    jobTitle: {
      label: "Position",
      description: "Funktion der Person, z. B. Leitung Einkauf.",
      placeholder: "Leitung Einkauf",
    },
    email: {
      label: "E-Mail",
      description: "An diese Adresse gehen Rechnungen und Angebote.",
      placeholder: "buchhaltung@example.com",
    },
    phone: {
      label: "Telefon",
      description: "Hauptnummer.",
      placeholder: "+49 30 1234567",
    },
    website: {
      label: "Website",
      description: "Website des Unternehmens.",
      placeholder: "https://example.com",
    },
    vatNumber: {
      label: "EU-Umsatzsteuernummer",
      description:
        "Trag die EU-Umsatzsteuernummer so ein, wie sie auf den Unterlagen des Kontakts steht.",
      placeholder: "DE123456789",
    },
    taxId: {
      label: "Steuernummer",
      description: "Die Nummer, die dir dein Finanzamt gegeben hat.",
      placeholder: "30/123/45678",
    },
    registrationNumber: {
      label: "Handelsregisternummer",
      description: "Nummer im Handels- oder Unternehmensregister.",
      placeholder: "HRB 12345",
    },
    eInvoiceReference: {
      label: "Referenz auf E-Rechnungen",
      description:
        "Was dieser Kunde auf E-Rechnungen sehen will. Behörden nennen Ihnen eine Leitweg-ID, Unternehmen oft eine Bestellnummer.",
      placeholder: "04011000-12345-03",
    },
    addressLine1: {
      label: "Straße",
      description: "Straße und Hausnummer.",
      placeholder: "Hauptstraße 12",
    },
    addressLine2: {
      label: "Adresszusatz",
      description: "Gebäude, Stockwerk oder c/o.",
      placeholder: "3. OG",
    },
    city: {
      label: "Ort",
      description: "Stadt oder Gemeinde.",
      placeholder: "Berlin",
    },
    region: {
      label: "Bundesland/Region",
      description: "Bundesland, Kanton oder Provinz.",
      placeholder: "Berlin",
    },
    postalCode: {
      label: "Postleitzahl",
      description: "Postleitzahl.",
      placeholder: "10115",
    },
    country: {
      label: "Land",
      description: "Wähle das Land, in dem die Adresse liegt.",
      placeholder: "Land wählen",
    },
    language: {
      label: "Belegsprache",
      description:
        "In dieser Sprache gehen Angebote und Rechnungen an den Kontakt.",
      placeholder: "Sprache wählen",
    },
    isCustomer: {
      label: "Kunde",
      description: "An diesen Kontakt verkaufst du.",
    },
    isVendor: {
      label: "Lieferant",
      description: "Bei diesem Kontakt kaufst du ein.",
    },
    defaultCurrency: {
      label: "Währung",
      description: "Standardwährung für Belege mit diesem Kontakt.",
      placeholder: "EUR",
    },
    customerPaymentTermsDays: {
      label: "Zahlungsziel Kunde (Tage)",
      description: "Tage bis zur Fälligkeit einer Rechnung an diesen Kunden.",
      placeholder: "14",
    },
    vendorPaymentTermsDays: {
      label: "Zahlungsziel Lieferant (Tage)",
      description:
        "So viele Tage hast du Zeit, die Rechnungen dieses Lieferanten zu bezahlen.",
      placeholder: "30",
    },
    pricelistId: {
      label: "Preisliste",
      description:
        "Kundenpreise für neue Angebots-, Auftrags- und Rechnungspositionen. Leer = Firmenstandard.",
      placeholder: "Firmenstandard",
    },
    customerPaymentTermsId: {
      label: "Zahlungsbedingungen Kunde",
      description:
        "Raten und Skonto auf Rechnungen an diesen Kunden. Ersetzt das Zahlungsziel in Tagen.",
      placeholder: "Zahlungsziel in Tagen",
    },
    vendorPaymentTermsId: {
      label: "Zahlungsbedingungen Lieferant",
      description:
        "Bestimmt die Fälligkeit neuer Eingangsrechnungen dieses Lieferanten. Ersetzt das Zahlungsziel in Tagen.",
      placeholder: "Zahlungsziel in Tagen",
    },
    iban: {
      label: "IBAN",
      description:
        "Bankkonto für Zahlungen und Erstattungen. Wird beim Speichern geprüft.",
      placeholder: "DE89 3704 0044 0532 0130 00",
    },
    bic: {
      label: "BIC",
      description: "Internationale Bankleitzahl.",
      placeholder: "COBADEFFXXX",
    },
    tags: {
      label: "Schlagwörter",
      description: "Freie Schlagwörter zum Gruppieren, z. B. großhandel.",
      placeholder: "großhandel",
    },
    notes: {
      label: "Interne Notizen",
      description: "Nur für dein Team sichtbar.",
      placeholder: "Anlieferung nur vormittags.",
    },
    isActive: {
      label: "Aktiv",
      description:
        "Archivierte Kontakte behalten ihre Historie, stehen aber nicht mehr zur Auswahl.",
    },
    restore: {
      label: "Wiederherstellen",
      description:
        "Holt einen archivierten Kontakt zurück, statt ihn zu archivieren.",
    },
    search: {
      label: "Suche",
      description:
        "Name, Kunden-/Lieferantennummer, E-Mail oder EU-Umsatzsteuernummer",
      placeholder: "Suchen",
    },
    subscription: {
      label: "Abo",
      description: "Aktuelles Abo des Nutzerkontos.",
    },
    role: {
      label: "Kunden oder Lieferanten",
      description: "Kunden, Lieferanten oder beide anzeigen.",
    },
    status: {
      label: "Status",
      description: "Aktive, archivierte oder alle Kontakte.",
    },
    topLevelOnly: {
      label: "Nur Unternehmen und Personen",
      description:
        "Blendet Adressen und Ansprechpartner aus, die unter einem Unternehmen hinterlegt sind.",
    },
    page: {
      label: "Seite",
      description: "Seitennummer.",
    },
    pageSize: {
      label: "Pro Seite",
      description: "Kontakte pro Seite.",
    },
  },
  response: {
    custom: "Eigene Felder",
    customFields: "Definitionen eigener Felder",
    results: "Ergebnis je Kontakt",
    updated: "Geändert",
    failed: "Nicht geändert",
    subscription: "Abo",
    source: "Datensatz",
    partnerId: "Kontaktdatensatz",
    userId: "Nutzerkonto",
    id: "Kontakt-ID",
    displayName: "Kontakt",
    parentName: "Unternehmen",
    partner: "Kontakt",
    children: "Ansprechpartner und Adressen",
    total: "Kontakte",
    dealCount: "Verkaufschancen",
    quoteCount: "Angebote",
    invoiceCount: "Rechnungen",
    billCount: "Eingangsrechnungen",
    vendorId: "Lieferantendatensatz",
    createdAt: "Angelegt",
    updatedAt: "Geändert",
    canEdit: "Bearbeitbar",
    selectedCompanyId: "Unternehmen",
    currentPage: "Seite",
    pageSizeApplied: "Pro Seite",
    pageCount: "Seiten",
    roleCounts: "Kontakte je Rolle",
  },
  errors: {
    bulkNotContact:
      "Plattformkonto ohne Kontaktdatensatz: bitte unter Benutzer ändern.",
    bulkNoChange: "Wähle ein Feld, das du ändern willst.",
    validation: {
      title: "Bitte Kontaktdaten prüfen",
      description: "Einige Felder fehlen oder haben ein falsches Format.",
    },
    network: {
      title: "Verbindung unterbrochen",
      description:
        "Die Anfrage hat den Server nicht erreicht. Bitte erneut versuchen.",
    },
    unauthorized: {
      title: "Anmeldung erforderlich",
      description: "Melde dich an, um Kontakte zu bearbeiten.",
    },
    forbidden: {
      title: "Kein Zugriff auf dieses Unternehmen",
      description:
        "Du bist kein Mitglied dieses Unternehmens oder hast nur Leserechte.",
    },
    notFound: {
      title: "Kontakt nicht gefunden",
      description:
        "Der Kontakt existiert nicht oder gehört zu einem anderen Unternehmen.",
    },
    server: {
      title: "Kontakte konnten nicht gespeichert werden",
      description: "Serverfehler. Versuch es gleich noch einmal.",
    },
    unknown: {
      title: "Etwas ist schiefgelaufen",
      description: "Die Anfrage ist aus unbekanntem Grund fehlgeschlagen.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Speichere oder verwirf zuerst deine Änderungen.",
    },
    conflict: {
      title: "Nummer bereits vergeben",
      description:
        "Ein anderer Kontakt in diesem Unternehmen hat bereits diese Nummer.",
    },
    invalidVat:
      "Die EU-Umsatzsteuernummer {{value}} passt nicht zum Format des Landes.",
    invalidLeitweg:
      "Die Leitweg-ID {{value}} enthält einen Tippfehler: Die Prüfziffern passen nicht. Übernimm sie noch einmal aus dem Auftrag des Kunden.",
    invalidIban:
      "Die Prüfziffer der IBAN {{value}} stimmt nicht. Bitte auf Tippfehler prüfen.",
    invalidEmail: "{{value}} ist keine gültige E-Mail-Adresse.",
    invalidParent:
      "Wähle einen Kontakt aus demselben Unternehmen, der selbst zu keinem anderen Kontakt gehört.",
    personParent:
      "Eine Privatperson kann weitere Adressen haben, aber keine Ansprechpartner. Wähle Rechnungsadresse, Lieferadresse oder Weitere Adresse.",
    duplicateCode:
      "Die Nummer {{code}} ist in diesem Unternehmen schon an einen anderen Kontakt vergeben.",
    partnerCompany:
      "Dieser Kontakt gehört zu einem anderen Unternehmen als der Beleg.",
    partnerNotCustomer: "Dieser Kontakt ist nicht als Kunde markiert.",
    invalidTermsReference:
      "Diese Preisliste oder Zahlungsbedingung gibt es in dieser Firma nicht.",
  },
  create: {
    title: "Neuer Kontakt",
    titleShort: "Neuer Kontakt",
    description:
      "Trag den Namen ein. E-Mail, Telefon und Adresse kannst du gleich oder später ergänzen.",
    success: {
      title: "Kontakt gespeichert",
      description:
        "Er steht ab sofort in Angeboten, Rechnungen und Aufträgen zur Auswahl.",
    },
  },
  list: {
    customers: "Kunden",
    findCustomer: "Finde Kunden nach Name, E-Mail oder Telefonnummer.",
    title: "Kontakte",
    titleShort: "Kontakte",
    description:
      "Alle Kunden und Lieferanten deines Unternehmens in einem Adressbuch. Suche nach Name, Nummer, E-Mail oder EU-Umsatzsteuernummer",
    success: {
      title: "Kontakte geladen",
      description: "Das Adressbuch ist aktuell.",
    },
  },
  get: {
    title: "Kontakt",
    titleShort: "Kontakt",
    description: "Ein Kontakt mit Ansprechpartnern, Adressen und Belegen.",
    success: {
      title: "Kontakt geladen",
      description: "Angezeigt werden die gespeicherten Daten.",
    },
  },
  update: {
    title: "Kontakt bearbeiten",
    titleShort: "Kontakt bearbeiten",
    description:
      "Name, Adressen, Steuernummern, Bankverbindung und Konditionen ändern.",
    success: {
      title: "Kontakt aktualisiert",
      description:
        "Neue Belege verwenden die neuen Daten. Bereits ausgestellte bleiben unverändert.",
    },
  },
  bulkUpdate: {
    title: "Ausgewählte Kontakte bearbeiten",
    titleShort: "Kontakte bearbeiten",
    description:
      "Ein Feld für viele Kontakte auf einmal setzen: Kunde oder Lieferant, Währung, Zahlungsziel, Preisliste, Land oder Sprache.",
    success: {
      title: "Kontakte aktualisiert",
      description:
        "Du siehst bei jedem ausgewählten Kontakt, ob er geändert wurde.",
    },
  },
  archive: {
    title: "Kontakt archivieren",
    titleShort: "Archivieren",
    description:
      "Nimmt einen Kontakt aus der Auswahl. Angebote, Rechnungen und Eingangsrechnungen bleiben unverändert.",
    success: {
      title: "Kontakt archiviert",
      description:
        "Der Kontakt steht nicht mehr zur Auswahl. Du kannst ihn jederzeit wiederherstellen.",
    },
    restored: {
      title: "Kontakt wiederhergestellt",
      description: "Er steht wieder zur Auswahl.",
    },
  },
  widget: {
    noPayable: "Keine offenen Eingangsrechnungen",
    historyCreated: "Kontakt angelegt",
    historyChanged: "Kontakt zuletzt geändert",
    payable: "Du schuldest",
    newForContact: "Neuer Ansprechpartner oder neue Adresse",
    addDeliveryAddress: "Lieferadresse hinzufügen",
    changeInvoiceAddress: "Rechnungsadresse ändern",
    invoiceAddressHint:
      "Steht statt der Hauptadresse auf Rechnungen. Leer lassen, wenn die Hauptadresse gelten soll.",
    invoiceAddress: "Abweichende Rechnungsadresse",
    pickSupplier: "Lieferanten auswählen oder neu anlegen",
    pickChange: "Ändern",
    pickNone: "Kein Kunde",
    pickNewCustomer: "Neuen Kunden anlegen",
    pickNewSupplier: "Neuen Lieferanten anlegen",
    pickNewNamed: "„{{name}}“ neu anlegen",
    pickSearch: "Name, E-Mail oder Umsatzsteuer-ID",
    pickCustomer: "Kunden auswählen oder neu anlegen",
    openBalance: "Was der Kunde dir noch zahlen muss",
    noOpenBalance: "Keine unbezahlten Rechnungen",
    toBill: "Wofür du noch eine Rechnung schreiben musst",
    noToBill: "Nichts mehr in Rechnung zu stellen",
    unpaidInvoices: "Schuldet dir",
    notYetInvoiced: "Noch in Rechnung zu stellen",
    openOrder: "Auftrag öffnen",
    noOrders: "Noch keine Aufträge",
    noInvoices: "Noch keine Rechnungen",
    orders: "Aufträge",
    relationship: "Übersicht",
    supplierRelationship:
      "Die Eingangsrechnungen dieses Lieferanten findest du unter Belege.",
    noRelationship: "Noch nichts an diesen Kontakt verkauft",
    reviewInvoice: "Überfällige Rechnung prüfen",
    documentMail: "Gesendete E-Mails",
    noDocumentMail: "Noch nichts verschickt",
    writeMail: "E-Mail schreiben",
    mailSent: "Gesendet",
    mailFailed: "Zustellung fehlgeschlagen",
    tickets: "Supportanfragen",
    back: "Zurück",
    cancel: "Abbrechen",
    save: "Kontakt speichern",
    nextFirstSale:
      "Der Kontakt ist angelegt. Du kannst jetzt ein Angebot schreiben.",
    nextFirstQuote:
      "Für diesen Kontakt gibt es noch kein Angebot und keine Rechnung.",
    nextDeal: "Die Verkaufschance „{{title}}“ läuft.",
    openDeal: "Verkaufschance öffnen",
    newInvoice: "Neue Rechnung",
    newQuote: "Neues Angebot",
    newOrder: "Neuer Auftrag",
    newBill: "Rechnung erfassen",
    import: "Importieren",
    newContact: "Neuer Kontakt",
    addPerson: "Ansprechpartner oder Adresse hinzufügen",
    addAddress: "Rechnungsadresse hinzufügen",
    edit: "Bearbeiten",
    archive: "Archivieren",
    restore: "Wiederherstellen",
    openContact: "Kontakt öffnen",
    allContacts: "Alle Kontakte",
    loading: "Kontakte werden geladen",
    loadingOne: "Kontakt wird geladen",
    loadFailed: "Kontakt konnte nicht geladen werden",
    retry: "Erneut versuchen",
    empty: "Noch keine Kontakte",
    emptyHint:
      "Lege deinen ersten Kunden oder Lieferanten an. Angebote und Rechnungen greifen auf diese Kontakte zu.",
    noMatch: "Kein Kontakt passt zu diesen Filtern",
    clearFilters: "Filter zurücksetzen",
    select: "Öffnen",
    sectionIdentity: "Stammdaten",
    sectionContact: "Kommunikation",
    mainAddress: "Hauptadresse",
    mainAddressHint:
      "Diese Adresse steht auf deinen Kundenrechnungen, wenn du keine eigene Rechnungsadresse hinterlegst.",
    sectionAddress: "Adresse",
    sectionTax: "Steuer und Register",
    sectionTerms: "Zahlungsfristen und Bankdaten",
    sectionMore: "Weitere Angaben",
    sectionNotes: "Notizen",
    customerBadge: "Kunde",
    vendorBadge: "Lieferant",
    userBadge: "Nutzer",
    archivedBadge: "Archiviert",
    activeBadge: "Aktiv",
    colName: "Name",
    colReach: "E-Mail und Telefon",
    colPlace: "Ort",
    colRole: "Rolle",
    address: "Adresse",
    terms: "Zahlungsbedingungen",
    netDays: "{{days}} Tage netto",
    dueOnReceipt: "Sofort fällig",
    noChildren: "Noch keine Ansprechpartner oder weiteren Adressen.",
    childrenTitle: "Ansprechpartner und Adressen",
    documentsTitle: "Belege",
    quotes: "Angebote",
    invoices: "Rechnungen",
    bills: "Eingangsrechnungen",
    supplierSettings: "Einkaufseinstellungen",
    archiveTitle: "{{name}} archivieren?",
    archiveMessage:
      "Der Kontakt verschwindet aus der Auswahl. Bestehende Angebote, Rechnungen und Eingangsrechnungen behalten ihn.",
    archiveFailed: "Kontakt konnte nicht archiviert werden",
    alreadyArchived: "Dieser Kontakt ist bereits archiviert",
    restoreHint:
      "Stelle den Kontakt wieder her, um ihn in neuen Belegen zu verwenden.",
    count: "{{shown}} von {{total}}",
    pageOf: "Seite {{page}} von {{pages}}",
    previous: "Zurück",
    next: "Weiter",
    vatLabel: "EU-Umsatzsteuernummer",
    allOrders: "Alle Aufträge",
    allInvoices: "Alle Rechnungen",
    allBills: "Alle Eingangsrechnungen",
    noBills: "Noch keine Rechnungen von diesem Lieferanten",
  },
};
