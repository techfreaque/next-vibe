import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Contatti",
  tags: {
    contacts: "contatti",
    partner: "partner",
    customer: "cliente",
    vendor: "fornitore",
  },
  enums: {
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
    ids: { label: "Contatti" },
    customFilters: { label: "Filtri dei campi personalizzati" },
    companyId: {
      label: "Azienda",
      description: "L'azienda nella cui rubrica si trova questo contatto.",
    },
    partnerId: {
      label: "Contatto",
      description: "Il contatto da aprire.",
    },
    parentId: {
      label: "Collegato a",
      description:
        "Da compilare per un referente o un indirizzo aggiuntivo di un'azienda.",
      placeholder: "Nessuna azienda, a sé stante",
    },
    kind: {
      label: "Tipo",
      description: "Un'azienda o una persona.",
    },
    addressType: {
      label: "Tipo di indirizzo",
      description:
        "Per referenti e indirizzi di un'azienda: chi sono, oppure dove vanno fatture e merce.",
    },
    name: {
      label: "Nome",
      description:
        "Ragione sociale dell'azienda o nome e cognome della persona.",
      placeholder: "Commercio Nord S.r.l.",
    },
    code: {
      label: "Codice",
      description:
        "Il tuo codice cliente o fornitore. Usa ogni codice una sola volta nella stessa azienda.",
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
        "Partita IVA UE con prefisso del Paese. Obbligatoria per le fatture in reverse charge.",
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
      description: "Paese dell'indirizzo, come codice ad esempio DE.",
      placeholder: "Scegli un paese",
    },
    language: {
      label: "Lingua dei documenti",
      description: "Lingua di preventivi e fatture inviati a questo contatto.",
      placeholder: "Scegli una lingua",
    },
    isCustomer: {
      label: "Cliente",
      description: "Vende a questo contatto.",
    },
    isVendor: {
      label: "Fornitore",
      description: "Acquista da questo contatto.",
    },
    defaultCurrency: {
      label: "Valuta",
      description: "Valuta predefinita dei documenti con questo contatto.",
      placeholder: "EUR",
    },
    customerPaymentTermsDays: {
      label: "Termini di pagamento cliente (giorni)",
      description:
        "Giorni entro cui il cliente deve pagare la fattura. Se lasci vuota la scadenza, viene calcolata in base a questo valore.",
      placeholder: "14",
    },
    vendorPaymentTermsDays: {
      label: "Termini di pagamento fornitore (giorni)",
      description:
        "Hai questo numero di giorni per pagare le fatture del fornitore.",
      placeholder: "30",
    },
    pricelistId: {
      label: "Listino prezzi",
      description:
        "Prezzi cliente per le nuove righe di offerte, ordini e fatture. Vuoto = listino predefinito dell'azienda.",
      placeholder: "Listino predefinito",
    },
    customerPaymentTermsId: {
      label: "Termini di pagamento cliente",
      description:
        "Rate e sconto sulle fatture a questo cliente. Sostituiscono i giorni indicati sopra.",
      placeholder: "Termine in giorni",
    },
    vendorPaymentTermsId: {
      label: "Termini di pagamento fornitore",
      description:
        "Fissano la scadenza delle nuove fatture di questo fornitore. Sostituiscono i giorni indicati sopra.",
      placeholder: "Termine in giorni",
    },
    iban: {
      label: "IBAN",
      description:
        "Conto per pagamenti e rimborsi. Viene verificato al salvataggio.",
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
      description: "Riattiva un contatto archiviato invece di archiviarlo.",
    },
    search: {
      label: "Cerca",
      description: "Nome, codice, e-mail o partita IVA.",
      placeholder: "Cerca contatti",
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
    quoteCount: "Preventivi",
    invoiceCount: "Fatture",
    billCount: "Fatture passive",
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
      "Account della piattaforma senza scheda contatto: lo modifichi in Utenti.",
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
    invalidIban:
      "L'IBAN {{value}} non è valido. Controlla di averlo scritto bene.",
    invalidEmail: "{{value}} non è un indirizzo e-mail valido.",
    invalidParent:
      "Il contatto principale deve essere un'azienda della stessa rubrica.",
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
      description: "Per ogni contatto selezionato vede se è cambiato.",
    },
  },
  archive: {
    title: "Archivia contatto",
    titleShort: "Archivia",
    description:
      "Toglie il contatto dagli elenchi di selezione. Preventivi e fatture restano invariati.",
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
    pickSupplier: "Scegli o aggiungi un fornitore",
    pickChange: "Cambia",
    pickNone: "Nessun cliente",
    pickNewNamed: "Aggiungi «{{name}}» come nuovo contatto",
    pickSearch: "Nome, email o partita IVA",
    pickCustomer: "Scegli o aggiungi un cliente",
    openBalance: "Saldo delle fatture aperte",
    noOpenBalance: "Nessun saldo aperto",
    orders: "Ordini",
    relationship: "Panoramica",
    noRelationship: "Nessuna vendita collegata",
    reviewInvoice: "Controlla la fattura scaduta",
    documentMail: "Email dei documenti",
    noDocumentMail: "Nessun invio di fatture registrato",
    writeMail: "Scrivi email",
    mailSent: "Inviata",
    mailFailed: "Invio non riuscito",
    tickets: "Richieste di assistenza",
    back: "Indietro",
    cancel: "Annulla",
    save: "Salva contatto",
    newInvoice: "Nuova fattura",
    newQuote: "Nuovo preventivo",
    newOrder: "Nuovo ordine",
    newBill: "Nuova fattura passiva",
    newContact: "Nuovo contatto",
    addPerson: "Aggiungi referente o indirizzo",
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
    sectionAddress: "Indirizzo",
    sectionTax: "Dati fiscali e registro imprese",
    sectionTerms: "Pagamenti e banca",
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
    netDays: "{{days}} giorni netti",
    dueOnReceipt: "Pagamento a vista",
    noChildren: "Nessun referente o indirizzo aggiuntivo.",
    childrenTitle: "Referenti e indirizzi",
    documentsTitle: "Documenti",
    quotes: "Preventivi",
    invoices: "Fatture",
    bills: "Fatture passive",
    supplierSettings: "Impostazioni acquisti",
    archiveTitle: "Archiviare {{name}}?",
    archiveMessage:
      "Sparisce dagli elenchi di selezione. Preventivi e fatture esistenti lo mantengono.",
    archiveFailed: "Impossibile archiviare il contatto",
    alreadyArchived: "Questo contatto è già archiviato",
    restoreHint: "Lo ripristini per usarlo di nuovo nei nuovi documenti.",
    count: "{{shown}} di {{total}}",
    pageOf: "Pagina {{page}} di {{pages}}",
    previous: "Precedente",
    next: "Successiva",
    vatLabel: "P. IVA",
  },
};
