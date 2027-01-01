import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Contatti",
  tags: {
    contacts: "contatti",
    partner: "contatto",
    customer: "cliente",
    vendor: "fornitore",
  },
  enums: {
    partnerSalutation: {
      ms: "Signora",
      mr: "Signor",
      none: "Nessun titolo",
    },
    partnerKind: {
      company: "Azienda",
      person: "Persona",
    },
    partnerAddressType: {
      contact: "Referente",
      invoice: "Indirizzo di fatturazione",
      delivery: "Indirizzo di consegna",
      other: "Altro indirizzo",
    },
    partnerRoleFilter: {
      all: "Tutti i contatti",
      customer: "Clienti",
      vendor: "Fornitori",
      user: "Altri contatti",
    },
    partnerSubscription: {
      active: "Abbonato",
      canceled: "Disdetto",
      none: "Nessun abbonamento",
    },
    partnerStatusFilter: {
      active: "Attivi",
      archived: "Archiviati",
      all: "Tutti",
    },
  },
  fields: {
    invoiceName: {
      label: "Destinatario",
      description:
        "Sulla fattura compare sotto il nome del contatto, per esempio un reparto o una persona.",
      placeholder: "Rossi S.r.l., amministrazione",
    },
    lastName: {
      label: "Cognome",
      description: "Cognome della persona.",
      placeholder: "Rossi",
    },
    firstName: {
      label: "Nome",
      description: "Nome della persona.",
      placeholder: "Anna",
    },
    salutation: {
      label: "Titolo",
      description: "Così lettere ed e-mail si rivolgono a questa persona.",
    },
    invoiceAddress: {
      description: "Via dell’indirizzo di fatturazione",
    },
    invoiceEmail: {
      description:
        "Le fatture vanno a questo indirizzo. Vuoto usa l’e-mail del contatto.",
      label: "E-mail per le fatture",
    },
    ids: { label: "Contatti" },
    customFilters: { label: "Filtri dei campi personalizzati" },
    companyId: {
      label: "Azienda",
      description: "L'azienda nella cui rubrica si trova questo contatto.",
    },
    openSection: {
      label: "Si apre su",
      description: "La parte del modulo aperta per prima.",
    },
    partnerId: {
      label: "Contatto",
      description: "Il contatto da aprire.",
    },
    parentId: {
      label: "Collegato a",
      description:
        "Per il referente di un'azienda o per un altro indirizzo di un contatto.",
      placeholder: "Nessuna azienda collegata",
    },
    kind: {
      label: "Tipo",
      description: "Un'azienda o una persona.",
    },
    addressType: {
      label: "Tipo di indirizzo",
      description:
        "Indica se è un referente, un indirizzo di fatturazione, di consegna o di altro tipo.",
    },
    name: {
      required: "Inserisci il nome del contatto.",
      label: "Nome",
      description:
        "Ragione sociale dell'azienda o nome e cognome della persona.",
      placeholder: "Commercio Nord S.r.l.",
    },
    code: {
      label: "Codice",
      description:
        "Il codice con cui identifichi il cliente o il fornitore. Usa ogni codice una sola volta nella tua azienda.",
      placeholder: "C-1001",
    },
    jobTitle: {
      label: "Ruolo",
      description: "Mansione della persona, ad esempio responsabile acquisti.",
      placeholder: "Responsabile acquisti",
    },
    email: {
      label: "E-mail",
      description: "Indirizzo a cui inviare fatture e preventivi.",
      placeholder: "amministrazione@example.com",
    },
    phone: {
      label: "Telefono",
      description: "Numero di telefono principale.",
      placeholder: "+39 02 1234567",
    },
    website: {
      label: "Sito web",
      description: "Sito internet dell'azienda.",
      placeholder: "https://example.com",
    },
    vatNumber: {
      label: "Partita IVA",
      description:
        "Inserisci la partita IVA UE come compare sui documenti del contatto.",
      placeholder: "IT12345678901",
    },
    taxId: {
      label: "Codice fiscale",
      description: "Codice fiscale, se diverso dalla partita IVA.",
      placeholder: "RSSMRA80A01H501U",
    },
    registrationNumber: {
      label: "Numero REA",
      description: "Numero di iscrizione al registro delle imprese.",
      placeholder: "MI-1234567",
    },
    eInvoiceReference: {
      label: "Riferimento sulle fatture elettroniche",
      description:
        "Ciò che questo cliente vuole vedere sulle fatture elettroniche. Gli enti pubblici tedeschi forniscono un Leitweg-ID, le aziende spesso un numero d'ordine.",
      placeholder: "04011000-12345-03",
    },
    addressLine1: {
      label: "Indirizzo",
      description: "Via e numero civico.",
      placeholder: "Via Roma 12",
    },
    addressLine2: {
      label: "Indirizzo (riga 2)",
      description: "Edificio, piano o c/o.",
      placeholder: "3° piano",
    },
    city: {
      label: "Città",
      description: "Città o comune.",
      placeholder: "Milano",
    },
    region: {
      label: "Regione",
      description: "Regione, provincia o stato.",
      placeholder: "Lombardia",
    },
    postalCode: {
      label: "CAP",
      description: "Codice di avviamento postale.",
      placeholder: "20121",
    },
    country: {
      label: "Paese",
      description: "Scegli il Paese in cui si trova l’indirizzo.",
      placeholder: "Scegli un paese",
    },
    language: {
      label: "Lingua dei documenti",
      description: "Lingua di preventivi e fatture inviati a questo contatto.",
      placeholder: "Scegli una lingua",
    },
    isCustomer: {
      label: "Cliente",
      description: "Vendi a questo contatto.",
    },
    isVendor: {
      label: "Fornitore",
      description: "Acquisti da questo contatto.",
    },
    defaultCurrency: {
      label: "Valuta",
      description: "Valuta predefinita dei documenti con questo contatto.",
      placeholder: "EUR",
    },
    customerPaymentTermsDays: {
      label: "Termine di pagamento del cliente (giorni)",
      description:
        "Giorni entro cui il cliente deve pagare. Se lasci vuota la scadenza, si applica questo termine.",
      placeholder: "14",
    },
    vendorPaymentTermsDays: {
      label: "Termine di pagamento al fornitore (giorni)",
      description:
        "Giorni a disposizione per pagare le fatture di questo fornitore.",
      placeholder: "30",
    },
    pricelistId: {
      label: "Listino prezzi",
      description:
        "Listino da applicare alle nuove righe di preventivi, ordini e fatture del cliente. Se lo lasci vuoto, si usa il listino aziendale.",
      placeholder: "Listino predefinito",
    },
    customerPaymentTermsId: {
      label: "Condizioni di pagamento del cliente",
      description:
        "Scadenze e sconto per pagamento anticipato. Si applicano al posto del termine in giorni.",
      placeholder: "Termine in giorni",
    },
    vendorPaymentTermsId: {
      label: "Condizioni di pagamento al fornitore",
      description:
        "Determinano la scadenza delle nuove fatture di questo fornitore al posto del termine in giorni.",
      placeholder: "Termine in giorni",
    },
    iban: {
      label: "IBAN",
      description:
        "Conto per incassi, pagamenti e rimborsi. Viene verificato al salvataggio.",
      placeholder: "IT60 X054 2811 1010 0000 0123 456",
    },
    bic: {
      label: "BIC",
      description: "Codice identificativo della banca.",
      placeholder: "BCITITMMXXX",
    },
    tags: {
      label: "Etichette",
      description:
        "Etichette libere per raggruppare i contatti, ad esempio ingrosso.",
      placeholder: "ingrosso",
    },
    notes: {
      label: "Note interne",
      description: "Solo il tuo team può vederle.",
      placeholder: "Consegne solo entro mezzogiorno.",
    },
    isActive: {
      label: "Attivo",
      description:
        "I contatti archiviati conservano lo storico ma non compaiono più negli elenchi di selezione.",
    },
    restore: {
      label: "Ripristina",
      description: "Riattiva un contatto archiviato.",
    },
    search: {
      label: "Cerca",
      description: "Nome, codice, e-mail o partita IVA.",
      placeholder: "Cerca",
    },
    subscription: {
      label: "Abbonamento",
      description: "Abbonamento attuale dell'account utente.",
    },
    role: {
      label: "Clienti o fornitori",
      description: "Mostra clienti, fornitori o entrambi.",
    },
    status: {
      label: "Stato",
      description: "Contatti attivi, archiviati o tutti.",
    },
    topLevelOnly: {
      label: "Solo aziende e persone",
      description: "Nasconde indirizzi e referenti collegati a un'azienda.",
    },
    page: {
      label: "Pagina",
      description: "Numero di pagina.",
    },
    pageSize: {
      label: "Per pagina",
      description: "Contatti per pagina.",
    },
  },
  response: {
    custom: "Campi personalizzati",
    customFields: "Definizioni dei campi personalizzati",
    results: "Esito per contatto",
    updated: "Modificati",
    failed: "Non modificati",
    subscription: "Abbonamento",
    source: "Scheda",
    partnerId: "Scheda contatto",
    userId: "Account utente",
    id: "ID contatto",
    displayName: "Contatto",
    parentName: "Azienda",
    partner: "Contatto",
    children: "Referenti e indirizzi",
    total: "Contatti",
    dealCount: "Opportunità",
    quoteCount: "Preventivi",
    invoiceCount: "Fatture",
    billCount: "Fatture fornitori",
    vendorId: "Scheda fornitore",
    createdAt: "Creato il",
    updatedAt: "Modificato il",
    canEdit: "Modificabile",
    selectedCompanyId: "Azienda",
    currentPage: "Pagina",
    pageSizeApplied: "Per pagina",
    pageCount: "Pagine",
    roleCounts: "Contatti per ruolo",
  },
  errors: {
    bulkNotContact:
      "Questo account non ha una scheda contatto. Modificalo in «Utenti».",
    bulkNoChange: "Scegli il campo da modificare.",
    validation: {
      title: "Controlla i dati del contatto",
      description: "Alcuni campi mancano o hanno un formato errato.",
    },
    network: {
      title: "Connessione persa",
      description: "La richiesta non è arrivata al server. Riprova.",
    },
    unauthorized: {
      title: "Accesso richiesto",
      description: "Accedi per gestire i contatti.",
    },
    forbidden: {
      title: "Nessun accesso a questa azienda",
      description:
        "Non fai parte di questa azienda o hai accesso in sola lettura.",
    },
    notFound: {
      title: "Contatto non trovato",
      description: "Non esiste o appartiene a un'altra azienda.",
    },
    server: {
      title: "Impossibile salvare i contatti",
      description: "Errore del server. Riprova tra poco.",
    },
    unknown: {
      title: "Si è verificato un errore",
      description:
        "La richiesta non è andata a buon fine per un motivo sconosciuto.",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Prima salva o scarta le modifiche.",
    },
    conflict: {
      title: "Codice già in uso",
      description: "Un altro contatto di questa azienda ha già questo codice.",
    },
    invalidVat:
      "La partita IVA {{value}} non ha il formato previsto per il suo Paese.",
    invalidLeitweg:
      "Il Leitweg-ID {{value}} contiene un errore di battitura: le cifre di controllo non tornano. Ricopialo dall'ordine del cliente.",
    invalidIban:
      "L'IBAN {{value}} non è valido. Controlla di averlo scritto bene.",
    invalidEmail: "{{value}} non è un indirizzo e-mail valido.",
    invalidParent:
      "Scegli un contatto della stessa azienda che non sia a sua volta collegato a un altro contatto.",
    personParent:
      "Un privato può avere altri indirizzi, ma non referenti. Scegli indirizzo di fatturazione, di consegna o altro indirizzo.",
    duplicateCode:
      "Il codice {{code}} è già assegnato a un altro contatto di questa azienda.",
    partnerCompany:
      "Questo contatto appartiene a un'azienda diversa da quella del documento.",
    partnerNotCustomer: "Questo contatto non è registrato come cliente.",
    invalidTermsReference:
      "Il listino o i termini di pagamento non esistono in questa azienda.",
  },
  create: {
    title: "Nuovo contatto",
    titleShort: "Nuovo contatto",
    description:
      "Aggiungi un cliente, un fornitore, un referente o un indirizzo alla rubrica della tua azienda.",
    success: {
      title: "Contatto salvato",
      description: "Ora puoi selezionarlo in preventivi, fatture e ordini.",
    },
  },
  list: {
    customers: "Clienti",
    findCustomer: "Cerca un cliente per nome, email o numero di telefono.",
    title: "Contatti",
    titleShort: "Contatti",
    description:
      "Tutti i clienti e i fornitori della tua azienda in un'unica rubrica. Cerca per nome, codice, email o partita IVA.",
    success: {
      title: "Contatti caricati",
      description: "La rubrica è aggiornata.",
    },
  },
  get: {
    title: "Contatto",
    titleShort: "Contatto",
    description: "Un contatto con i suoi referenti, indirizzi e documenti.",
    success: {
      title: "Contatto caricato",
      description: "Ecco i dati salvati.",
    },
  },
  update: {
    title: "Modifica contatto",
    titleShort: "Modifica",
    description:
      "Nome, indirizzi, dati fiscali, coordinate bancarie e termini di pagamento.",
    success: {
      title: "Contatto aggiornato",
      description:
        "I nuovi documenti usano i dati aggiornati. Quelli già emessi restano invariati.",
    },
  },
  bulkUpdate: {
    title: "Modifica i contatti selezionati",
    titleShort: "Modifica contatti",
    description:
      "Modifica lo stesso campo per più contatti: cliente o fornitore, valuta, termini di pagamento, listino, paese o lingua.",
    success: {
      title: "Contatti aggiornati",
      description:
        "Consulta nell'elenco l'esito per ogni contatto selezionato.",
    },
  },
  archive: {
    title: "Archivia contatto",
    titleShort: "Archivia",
    description:
      "Una volta archiviato, il contatto resta nei preventivi e nelle fatture esistenti, ma non puoi più selezionarlo per i nuovi documenti.",
    success: {
      title: "Contatto archiviato",
      description:
        "Il contatto non compare più negli elenchi di selezione. Puoi ripristinarlo quando vuoi.",
    },
    restored: {
      title: "Contatto ripristinato",
      description: "Compare di nuovo negli elenchi di selezione.",
    },
  },
  widget: {
    noPayable: "Nessuna fattura da pagare",
    historyCreated: "Contatto creato",
    historyChanged: "Ultima modifica del contatto",
    payable: "Lei deve",
    newForContact: "Nuova persona o indirizzo",
    addDeliveryAddress: "Aggiungi indirizzo di consegna",
    changeInvoiceAddress: "Modifica indirizzo di fatturazione",
    invoiceAddressHint:
      "Compare sulle fatture al posto dell’indirizzo principale. Lasci vuoto per usare quello principale.",
    invoiceAddress: "Indirizzo di fatturazione diverso",
    pickSupplier: "Scegli o aggiungi un fornitore",
    pickChange: "Cambia",
    pickNone: "Nessun cliente",
    pickNewCustomer: "Aggiungi cliente",
    pickNewSupplier: "Aggiungi fornitore",
    pickNewNamed: "Aggiungi «{{name}}» come nuovo contatto",
    pickSearch: "Nome, email o partita IVA",
    pickCustomer: "Scegli o aggiungi un cliente",
    openBalance: "Quanto ti deve ancora il cliente",
    noOpenBalance: "Nessuna fattura da pagare",
    toBill: "Importo per cui devi ancora emettere fattura",
    noToBill: "Nulla da fatturare",
    unpaidInvoices: "Le deve",
    notYetInvoiced: "Ancora da fatturare",
    openOrder: "Apri l’ordine",
    noOrders: "Non ci sono ancora ordini",
    noInvoices: "Non ci sono ancora fatture",
    orders: "Ordini",
    relationship: "Panoramica",
    supplierRelationship:
      "Trovi le fatture di questo fornitore nella sezione Documenti.",
    noRelationship: "Ancora nessuna vendita a questo contatto",
    reviewInvoice: "Controlla la fattura scaduta",
    documentMail: "E-mail inviate",
    noDocumentMail: "Ancora niente di inviato",
    writeMail: "Scrivi email",
    mailSent: "Inviata",
    mailFailed: "Invio non riuscito",
    tickets: "Richieste di assistenza",
    back: "Indietro",
    cancel: "Annulla",
    save: "Salva contatto",
    nextFirstSale:
      "Il contatto è pronto. Ora puoi preparare il suo preventivo.",
    nextFirstQuote: "Questo contatto non ha ancora preventivi né fatture.",
    nextDeal: "L’opportunità «{{title}}» è in corso.",
    openDeal: "Apri opportunità",
    newInvoice: "Nuova fattura",
    newQuote: "Nuovo preventivo",
    newOrder: "Nuovo ordine",
    newBill: "Nuova fattura fornitore",
    import: "Importa",
    newContact: "Nuovo contatto",
    addPerson: "Aggiungi referente o indirizzo",
    addAddress: "Aggiungi indirizzo di fatturazione",
    edit: "Modifica",
    archive: "Archivia",
    restore: "Ripristina",
    openContact: "Apri contatto",
    allContacts: "Tutti i contatti",
    loading: "Caricamento contatti",
    loadingOne: "Caricamento contatto",
    loadFailed: "Impossibile caricare il contatto",
    retry: "Riprova",
    empty: "Ancora nessun contatto",
    emptyHint:
      "Aggiungi il tuo primo cliente o fornitore. Potrai sceglierlo nei preventivi e nelle fatture.",
    noMatch: "Nessun contatto corrisponde ai filtri",
    clearFilters: "Rimuovi filtri",
    select: "Apri",
    sectionIdentity: "Anagrafica",
    sectionContact: "Recapiti",
    mainAddress: "Indirizzo principale",
    mainAddressHint:
      "Le fatture per il cliente riportano questo indirizzo, salvo che tu ne indichi uno di fatturazione diverso.",
    sectionAddress: "Indirizzo",
    sectionTax: "Dati fiscali e registro imprese",
    sectionTerms: "Condizioni di pagamento e coordinate bancarie",
    sectionMore: "Altri dati",
    sectionNotes: "Note",
    customerBadge: "Cliente",
    vendorBadge: "Fornitore",
    userBadge: "Utente",
    archivedBadge: "Archiviato",
    activeBadge: "Attivo",
    colName: "Nome",
    colReach: "E-mail e telefono",
    colPlace: "Città",
    colRole: "Ruolo",
    address: "Indirizzo",
    terms: "Termini di pagamento",
    netDays: "Pagamento a {{days}} giorni",
    dueOnReceipt: "Pagamento alla ricezione della fattura",
    noChildren: "Nessun referente o indirizzo aggiuntivo.",
    childrenTitle: "Referenti e indirizzi",
    documentsTitle: "Documenti",
    quotes: "Preventivi",
    invoices: "Fatture",
    bills: "Fatture fornitori",
    supplierSettings: "Impostazioni acquisti",
    archiveTitle: "Archiviare {{name}}?",
    archiveMessage:
      "Il contatto resta nei preventivi e nelle fatture esistenti. Non potrai più selezionarlo nei nuovi documenti.",
    archiveFailed: "Impossibile archiviare il contatto",
    alreadyArchived: "Questo contatto è già archiviato",
    restoreHint: "Ripristinalo per usarlo di nuovo nei nuovi documenti.",
    count: "{{shown}} di {{total}}",
    pageOf: "Pagina {{page}} di {{pages}}",
    previous: "Precedente",
    next: "Successiva",
    vatLabel: "P. IVA",
    allOrders: "Tutti gli ordini",
    allInvoices: "Tutte le fatture",
    allBills: "Tutte le fatture fornitore",
    noBills: "Ancora nessuna fattura da questo fornitore",
  },
};
