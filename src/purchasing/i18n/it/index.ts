import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    orderTotalsByCurrency: "Ordini d'acquisto per valuta",
    overdueOrders: "Ordini d'acquisto oltre la data di consegna",
  },
  spend: {
    paidYear: "Pagato nel {{year}}",
    paid: "Pagato nell'anno",
    billsYear: "Fatture {{year}}",
    withoutBill: "Pagamenti senza fattura",
    colBills: "Fatture",
    colMissing: "Senza fattura",
    colDate: "Data",
    colNumber: "Numero",
    colTotal: "Importo",
    colStatus: "Stato",
    colText: "Causale bancaria",
    colAmount: "Importo",
    year: "Anno",
    yearHint: "Anno solare per spese e fatture. Vuoto indica l'anno in corso.",
    billCount: "Fatture",
    billTotals: "Fatturato",
    paidFromBank: "Pagato dal conto",
    lastBillDate: "Ultima fattura",
    bills: "Fatture",
    bankPayments: "Pagamenti bancari",
    sortName: "Nome",
    sortSpend: "Spesa",
    noBills: "Nessuna fattura da questo fornitore per ora.",
    noPayments: "Nessun pagamento bancario abbinato a questo fornitore.",
    noPaymentsHint:
      "I pagamenti vengono abbinati tramite i nomi dell'estratto conto salvati sul fornitore.",
    billLinked: "Fattura allegata",
    billMissing: "Senza fattura",
    openBill: "Apri fattura",
    billStatus: {
      DRAFT: "Bozza",
      RECEIVED: "Ricevuta",
      APPROVED: "Approvata",
      PAID: "Pagata",
      DISPUTED: "Contestata",
      VOIDED: "Annullata",
    },
  },
  reverseChargeServices:
    "Applica il reverse charge tedesco ai servizi del fornitore ad aliquota ordinaria",
  bankCounterpartyNames: {
    label: "Nomi sull'estratto conto",
    description:
      "Come compare questo fornitore come controparte nei movimenti bancari. Un movimento con uno di questi nomi appartiene a questo fornitore.",
    placeholder: "es. OPENROUTER INC",
  },
  defaultTaxRate: {
    label: "IVA applicata dal fornitore",
    description:
      "L'IVA che il fornitore indica in fattura, già compresa in quanto gli paghi. Lascia vuoto se non applica IVA.",
    placeholder: "Senza IVA",
  },
  category: "Acquisti",
  orderAction: {
    backToOrder: "Torna all'ordine",
    keepOrder: "Mantieni ordine",
    openOrder: "Apri ordine",
    expected: "Previsto",
    total: "Totale ordine",
    notAvailable: "Non disponibile per questo ordine",
  },
  tags: {
    purchasing: "Acquisti",
    vendor: "Fornitore",
    order: "Ordine di acquisto",
    receipt: "Ricevimento",
    create: "Creare",
    list: "Elenco",
    get: "Consulta",
    update: "Aggiornamento",
    deactivate: "Disattivare",
    send: "Invia",
    confirm: "Conferma",
    receive: "Ricevi",
    cancel: "Annulla",
    convertToBill: "Crea fattura fornitore",
    addLine: "Aggiungi riga",
    removeLine: "Rimuovi riga",
  },
  endpointCategories: {
    purchasing: "Acquisti",
    vendors: "Fornitori",
    purchaseOrders: "Ordini di acquisto",
    purchasingOrders: "Ordini di acquisto",
    purchasingVendors: "Fornitori",
  },
  enums: {
    poStatus: {
      draft: "Bozza",
      sent: "Inviato",
      confirmed: "Confermato",
      partiallyReceived: "Ricevuto in parte",
      received: "Ricevuto",
      billed: "Fatturato",
      cancelled: "Annullato",
    },
  },

  // Vendor create
  vendorCreate: {
    post: {
      title: "Creare il Fornitore",
      titleShort: "Creare il Fornitore",
      description: "Registra un nuovo fornitore per la tua azienda.",
      widget: {
        back: "Indietro",
        viewVendor: "Fornitore aperto",
        createAnother: "Crea un altro",
        subtitle:
          "Inserisci il fornitore per selezionarlo per nome negli ordini e nelle fatture fornitori.",
        cancel: "Annulla",
        allVendors: "Tutti i fornitori",
      },
      errors: {
        validation: {
          title: "Errore di convalida",
          description: "Controlla tutti i campi e riprova",
        },
        unauthorized: {
          title: "Accedi",
          description: "Accedi per creare fornitori",
        },
        forbidden: {
          title: "Accesso negato",
          description: "Hai bisogno di un ruolo membro o superiore",
        },
        conflict: {
          title: "Codice già esistente",
          description: "Un fornitore con questo codice esiste già",
        },
        server: {
          title: "Errore del server",
          description: "Non è stato possibile creare il fornitore. Riprova.",
        },
        unknown: {
          title: "Errore sconosciuto",
          description: "Si è verificato un errore imprevisto",
        },
        network: {
          title: "Errore di rete",
          description: "Controlla la connessione e riprova.",
        },
        notFound: { title: "Non trovato", description: "Società non trovata" },
        unsavedChanges: {
          title: "Modifiche non salvate",
          description: "Hai modifiche non salvate",
        },
      },
      success: {
        title: "Creato da Fornitore",
        description: "Venditore registrato con successo",
      },
      response: {
        id: "Venditore ID",
        name: "Nome",
        code: "Codice",
        email: "Email",
        isActive: "Attivo",
        createdAt: "Creato",
      },
    },
    partnerId: {
      label: "Da contatto",
      description:
        "Scegli un contatto esistente come fornitore. Verranno copiati il nome, l’indirizzo e i codici fiscali.",
      nameRequired: "Inserisci il nome del fornitore o scegli un contatto.",
    },
    companyId: {
      label: "Società",
      description: "Azienda questo fornitore appartiene a",
      placeholder: "Società UUID",
    },
    name: {
      label: "Nome del fornitore",
      description: "Nome legale del fornitore",
      placeholder: "Acme GmbH",
    },
    code: {
      label: "Codice",
      description: "Identificatore interno breve (opzionale)",
      placeholder: "ACM-001",
    },
    email: {
      label: "Email",
      description: "Contatto email del venditore",
      placeholder: "orders@acme.com",
    },
    phone: {
      label: "Telefono",
      description: "Telefono del fornitore",
      placeholder: "+49 30 12345678",
    },
    website: {
      label: "Sito web",
      description: "Sito web del venditore",
      placeholder: "https://acme.com",
    },
    vatNumber: {
      label: "Numero di VAT",
      description: "Partita IVA del fornitore",
      placeholder: "DE123456789",
    },
    taxId: {
      label: "Tassa fiscale ID",
      description: "Numero di identificazione fiscale del venditore",
      placeholder: "12345678",
    },
    addressLine1: {
      label: "Indirizzo Linea 1",
      description: "Via e numero",
      placeholder: "Via Roma 123",
    },
    addressLine2: {
      label: "Indirizzo Linea 2",
      description: "Suite, pavimento, ecc.",
      placeholder: "Piano 2",
    },
    city: { label: "Città", description: "Città", placeholder: "Berlin" },
    region: {
      label: "Regione / Stato",
      description: "Regione o stato",
      placeholder: "Berlin",
    },
    postalCode: {
      label: "Codice Postale",
      description: "Codice postale o ZIP",
      placeholder: "10115",
    },
    country: {
      label: "Paese",
      description: "Codice paese (ISO 3166 -1 alpha-2)",
      placeholder: "DE",
    },
    defaultCurrency: {
      label: "Valuta di default",
      description: "Valuta degli ordini di acquisto per questo fornitore",
      placeholder: "EUR",
    },
    defaultPaymentTermsDays: {
      label: "Termini di pagamento (giorni)",
      description: "Termini di pagamento predefiniti in giorni",
      placeholder: "30",
    },
    notes: {
      label: "Osservazioni",
      description: "Note interne su questo venditore",
      placeholder: "Preferito fornitore per elettronica",
    },
  },

  // Vendor list
  vendorList: {
    get: {
      title: "Fornitori",
      titleShort: "Fornitori",
      description: "Elenca tutti i fornitori per una società.",
      widget: {
        back: "Indietro",
        active: "Attivo",
        inactive: "Inattivo",
        total: "totale totale",
        createVendor: "Nuovo fornitore",
        empty: "Nessun fornitore",
        vatLabel: "P. IVA",
        vatPrefix: "IVA:",
        paymentTerms: "Pagamento a {{days}} giorni",
        paymentTermsPrefix: "A",
        paymentTermsSuffix: "giorni",
        loading: "Caricamento…",
        subtitle: "I fornitori da cui acquisti, con condizioni e contatto.",
        filterAll: "Tutti",
        statusFilter: "Stato fornitore",
        search: "Nome, codice, e-mail, telefono o partita IVA",
        colVendor: "Fornitore",
        colContact: "Email",
        colCurrency: "Valuta",
        colStatus: "Stato",
        emptyHint:
          "Inserisci i tuoi fornitori per selezionarli per nome negli ordini e nelle fatture.",
        noMatch: "Nessun fornitore corrisponde al filtro",
        clearFilters: "Azzera filtri",
        count: "{{shown}} di {{total}} fornitori",
      },
      errors: {
        validation: {
          title: "Errore di convalida",
          description: "Controlla i campi obbligatori.",
        },
        unauthorized: {
          title: "Accedi",
          description: "Accedi per elencare i fornitori",
        },
        forbidden: {
          title: "Accesso negato",
          description: "Nessun accesso a questa azienda",
        },
        conflict: { title: "Conflitto", description: "Conflittuale dei dati" },
        server: {
          title: "Errore del server",
          description: "Non elencare i fornitori",
        },
        unknown: {
          title: "Errore sconosciuto",
          description: "Si è verificato un errore imprevisto",
        },
        network: {
          title: "Errore di rete",
          description: "Controlla la connessione e riprova.",
        },
        notFound: { title: "Non trovato", description: "Società non trovata" },
        unsavedChanges: {
          title: "Modifiche non salvate",
          description: "Hai modifiche non salvate",
        },
      },
      success: {
        title: "Venditori Caricati",
        description: "Elenco dei fornitori recuperati",
      },
      response: {
        id: "Venditore ID",
        name: "Nome",
        code: "Codice",
        email: "Email",
        vatNumber: "IVA",
        defaultCurrency: "Valuta",
        defaultPaymentTermsDays: "Termini di pagamento",
        isActive: "Attivo",
        createdAt: "Creato",
      },
    },
    companyId: {
      label: "Società",
      description: "Azienda di cui vuoi consultare i fornitori",
    },
  },

  // Vendor get
  vendorGet: {
    get: {
      title: "Ottenere il venditore",
      titleShort: "Dettagli del fornitore",
      description: "Consulta tutti i dati di un fornitore.",
      widget: {
        companyName: "Azienda",
        orderCount: "Ordini di acquisto",
        receivingCount: "In attesa di ricezione",
        details: "Dati del fornitore",
        related: "Gestisci fornitore",
        backToList: "Fornitori",
        back: "Indietro",
        edit: "Modifica del fornitore",
        createOrder: "Nuovo ordine d'acquisto",
        uploadInvoice: "Carica fattura",
        viewOrders: "Visualizza gli ordini",
        deactivate: "Disattivare",
        select: "Scegli il fornitore.",
        paymentTerms: "Termini di pagamento",
        dueOnReceipt: "Pagamento alla ricezione",
        netDays: "{{days}} giorni netti",
        address: "Indirizzo",
        loadFailed: "Impossibile caricare questo fornitore",
        retry: "Riprova",
        loading: "Caricamento fornitore",
      },
      vendorId: {
        label: "Venditore ID",
        description: "Fornitore da consultare",
      },
      errors: {
        validation: {
          title: "Errore di convalida",
          description: "Venditore non valido ID",
        },
        unauthorized: {
          title: "Accedi",
          description: "Accedi per visualizzare i fornitori",
        },
        forbidden: {
          title: "Accesso negato",
          description: "Nessun accesso a questo fornitore",
        },
        conflict: { title: "Conflitto", description: "Conflittuale dei dati" },
        server: {
          title: "Errore del server",
          description: "Impossibile caricare i dati del fornitore",
        },
        unknown: {
          title: "Errore sconosciuto",
          description: "Si è verificato un errore imprevisto",
        },
        network: {
          title: "Errore di rete",
          description: "Controlla la connessione e riprova.",
        },
        notFound: {
          title: "Fornitore non trovato",
          description: "Il venditore non esiste",
        },
        unsavedChanges: {
          title: "Modifiche non salvate",
          description: "Hai modifiche non salvate",
        },
      },
      success: {
        title: "Venditore caricato",
        description: "Dati del fornitore disponibili",
      },
      response: {
        id: "Venditore ID",
        companyId: "ID azienda",
        name: "Nome",
        code: "Codice",
        email: "Email",
        phone: "Telefono",
        website: "Sito web",
        vatNumber: "Numero di VAT",
        taxId: "Tassa fiscale ID",
        addressLine1: "Indirizzo",
        addressLine2: "Indirizzo Linea 2",
        city: "Città",
        region: "Regione",
        postalCode: "Codice Postale",
        country: "Paese",
        defaultCurrency: "Valuta di default",
        defaultPaymentTermsDays: "Termini di pagamento (giorni)",
        isActive: "Attivo",
        notes: "Osservazioni",
        createdAt: "Creato",
        updatedAt: "Aggiornato",
      },
    },
  },

  // Vendor update
  vendorUpdate: {
    patch: {
      title: "Modifica fornitore",
      titleShort: "Modifica fornitore",
      description: "Aggiorna i dettagli del fornitore.",
      isActive: {
        label: "Attivo",
        description:
          "I fornitori attivi si possono scegliere nei nuovi ordini.",
      },
      widget: {
        backToVendor: "Torna al fornitore",
        viewVendor: "Visualizza venditore",
        sectionStatus: "Stato",
        title: "Modifica fornitore",
        cancel: "Annulla",
        save: "Salva modifiche",
        sectionCompany: "Azienda e fisco",
        sectionContact: "Contatto",
        sectionAddress: "Indirizzo",
        sectionTerms: "Condizioni di acquisto",
      },
      vendorId: {
        label: "Venditore ID",
        description: "Venditore per aggiornare",
      },
      name: {
        label: "Nome del fornitore",
        description: "Nome legale del fornitore",
        placeholder: "Acme GmbH",
      },
      code: {
        label: "Codice",
        description: "Identificazione interna corta",
        placeholder: "ACM-001",
      },
      email: {
        label: "Email",
        description: "Contatto email del venditore",
        placeholder: "orders@acme.com",
      },
      phone: {
        label: "Telefono",
        description: "Telefono del fornitore",
        placeholder: "+49 30 12345678",
      },
      website: {
        label: "Sito web",
        description: "Sito web del venditore",
        placeholder: "https://acme.com",
      },
      vatNumber: {
        label: "Numero di VAT",
        description: "Partita IVA del fornitore",
        placeholder: "DE123456789",
      },
      taxId: {
        label: "Tassa fiscale ID",
        description: "Numero di identificazione fiscale",
        placeholder: "12345678",
      },
      addressLine1: {
        label: "Indirizzo Linea 1",
        description: "Via e numero",
        placeholder: "Via Roma 123",
      },
      addressLine2: {
        label: "Indirizzo Linea 2",
        description: "Suite, pavimento, ecc.",
        placeholder: "Piano 2",
      },
      city: { label: "Città", description: "Città", placeholder: "Berlin" },
      region: {
        label: "Regione / Stato",
        description: "Regione o stato",
        placeholder: "Berlin",
      },
      postalCode: {
        label: "Codice Postale",
        description: "Codice postale o ZIP",
        placeholder: "10115",
      },
      country: {
        label: "Paese",
        description: "Codice paese (ISO 3166 -1 alpha-2)",
        placeholder: "DE",
      },
      defaultCurrency: {
        label: "Valuta di default",
        description: "Valuta degli ordini di acquisto per questo fornitore",
        placeholder: "EUR",
      },
      defaultPaymentTermsDays: {
        label: "Termini di pagamento (giorni)",
        description: "Termini di pagamento predefiniti in giorni",
        placeholder: "30",
      },
      notes: {
        label: "Osservazioni",
        description: "Note interne su questo venditore",
        placeholder: "Preferito fornitore",
      },
      errors: {
        validation: {
          title: "Errore di convalida",
          description: "Controlla i campi obbligatori.",
        },
        unauthorized: {
          title: "Accedi",
          description: "Accedi per aggiornare i fornitori",
        },
        forbidden: {
          title: "Accesso negato",
          description: "Nessun accesso a questo fornitore",
        },
        conflict: {
          title: "Codice Conflitto",
          description: "Quel codice del fornitore è già preso",
        },
        server: {
          title: "Errore del server",
          description: "Impossibile aggiornare il fornitore",
        },
        unknown: {
          title: "Errore sconosciuto",
          description: "Si è verificato un errore imprevisto",
        },
        network: {
          title: "Errore di rete",
          description: "Controlla la connessione e riprova.",
        },
        notFound: {
          title: "Fornitore non trovato",
          description: "Il venditore non esiste",
        },
        unsavedChanges: {
          title: "Modifiche non salvate",
          description: "Hai modifiche non salvate",
        },
      },
      success: {
        title: "Fornitore aggiornato",
        description: "Venditore aggiornato con successo",
      },
      response: {
        id: "Venditore ID",
        name: "Nome",
        isActive: "Attivo",
        updatedAt: "Aggiornato",
      },
    },
  },

  // Vendor deactivate
  vendorDeactivate: {
    post: {
      title: "Disattivare il Fornitore",
      titleShort: "Disattivare",
      description:
        "Disattiva il fornitore per escluderlo dai nuovi ordini. Potrai continuare a consultare gli ordini già registrati.",
      vendorId: {
        label: "Venditore ID",
        description: "Venditore per disattivare",
      },
      widget: {
        warning:
          "I nuovi ordini non possono più scegliere questo fornitore. Ordini, ricevimenti e fatture esistenti restano invariati. Puoi riattivarlo più tardi da Modifica fornitore.",
        backToList: "Torna ai venditori",
        backToVendor: "Torna al fornitore",
        subtitle: "Non ordinare più da questo fornitore.",
        cancel: "Annulla",
        openVendor: "Apri fornitore",
        alreadyInactive: "Questo fornitore è già inattivo",
        reactivateHint:
          "Per ordinare di nuovo, apri il fornitore, scegli Modifica fornitore e riattivalo.",
      },
      errors: {
        validation: {
          title: "Errore di convalida",
          description: "Venditore non valido ID",
        },
        unauthorized: {
          title: "Accedi",
          description: "Accedi per disattivare i fornitori",
        },
        forbidden: {
          title: "Accesso negato",
          description: "Nessun accesso a questo fornitore",
        },
        conflict: { title: "Conflitto", description: "Conflittuale dei dati" },
        server: {
          title: "Errore del server",
          description: "Impossibile disattivare il fornitore",
        },
        unknown: {
          title: "Errore sconosciuto",
          description: "Si è verificato un errore imprevisto",
        },
        network: {
          title: "Errore di rete",
          description: "Controlla la connessione e riprova.",
        },
        notFound: {
          title: "Fornitore non trovato",
          description: "Il venditore non esiste",
        },
        unsavedChanges: {
          title: "Modifiche non salvate",
          description: "Hai modifiche non salvate",
        },
      },
      success: {
        title: "Venditore disattivato",
        description: "Il venditore è ora inattivo",
      },
      response: {
        id: "Venditore ID",
        isActive: "Attivo",
      },
    },
  },

  // PO create
  deliveryProgress: {
    priceIncomplete: "Il totale appare quando ogni articolo ha un prezzo.",
    openItems: "Articoli da ricevere",
    moreItems: "altri articoli",
    openShort: "In attesa",
    lateShort: "In ritardo",
    billShort: "Fattura mancante",
    prepareEmail: "Prepara email",
    emailAddress: "Indirizzo email del fornitore",
    emailSubject: "Ordine {{order}}",
    emailIntro: "Buongiorno, vorrei ordinare questi articoli ({{order}}):",
    emailItem:
      "{{quantity}} × {{description}} a {{unitPrice}} l’uno, tasse escluse",
    emailTotal: "Totale tasse incluse: {{total}}",
    emailDelivery: "Consegna richiesta: {{date}}",
    draftSaved:
      "Bozza salvata. Ordina dal fornitore e poi segna qui che hai inviato l’ordine.",
    supplierAccepted:
      "Conferma del fornitore registrata. Registra la consegna quando arriva la merce.",
    arrived: "{{quantity}} ricevuti",
    stillComing: "Ne mancano {{quantity}} · {{amount}} tasse incluse",
    allArrived: "È arrivato tutto.",
    openAmount: "Merce ancora da ricevere, tasse incluse",
    saveReceipt: "Salva consegna",
    quantityTooHigh: "Inserisci una quantità da 0 a {{maximum}}.",
    quantityPrecision: "Usa al massimo quattro cifre decimali.",
    details: "Consegna, valuta e note",
    sentRecorded:
      "Ordine segnato come inviato. Registra la consegna appena arriva la merce.",
    saveDraft: "Salva bozza",
    receiptQuantity: "Quantità ricevuta oggi",
    openDeliveries: "Consegne in attesa",
  },

  orderCreate: {
    post: {
      title: "Nuovo ordine d'acquisto",
      titleShort: "Nuovo ordine",
      description: "Crea una bozza di ordine di acquisto.",
      errors: {
        linePrice:
          "Per «{{line}}» non è salvato alcun prezzo fornitore. Inserisci un prezzo unitario.",
        lineAmount:
          "«{{line}}»: la quantità o il prezzo ha più di quattro decimali o è troppo alto.",
        validation: {
          title: "Errore di convalida",
          description: "Controlla tutti i campi e riprova",
        },
        unauthorized: {
          title: "Accedi",
          description: "Accedi per creare ordini di acquisto",
        },
        forbidden: {
          title: "Accesso negato",
          description: "Hai bisogno di un ruolo membro o superiore",
        },
        conflict: { title: "Conflitto", description: "Conflittuale dei dati" },
        server: {
          title: "Errore del server",
          description:
            "Non è stato possibile creare l’ordine di acquisto. Riprova.",
        },
        unknown: {
          title: "Errore sconosciuto",
          description: "Si è verificato un errore imprevisto",
        },
        network: {
          title: "Errore di rete",
          description: "Controlla la connessione e riprova.",
        },
        notFound: {
          title: "Non trovato",
          description: "Venditore o società non trovata",
        },
        unsavedChanges: {
          title: "Modifiche non salvate",
          description: "Hai modifiche non salvate",
        },
      },
      success: {
        title: "Ordine di acquisto creato",
        description: "L’ordine di acquisto è stato salvato come bozza.",
      },
      widget: {
        submit: "Salva ordine",
        browseVendors: "Sfoglia i fornitori",
        browseWarehouses: "Sfoglia i Magazzini",
        viewOrder: "Apri ordine di acquisto",
        backToList: "Torna alla lista",
        subtitle:
          "Da chi ordini, cosa e dove va consegnato. Resta una bozza finché non lo invii.",
        cancel: "Annulla",
        nextStep:
          "La bozza è salvata. Segnala come inviata quando il fornitore l'ha ricevuta.",
        sectionSupplier: "Fornitore",
        sectionDelivery: "Consegna",
      },
      response: {
        id: "ID ordine di acquisto",
        poNumber: "Numero d'ordine di acquisto",
        status: "Stato",
        subtotal: "Totale parziale",
        taxAmount: "Imposte",
        total: "Totale",
        createdAt: "Creato",
      },
    },
    companyId: {
      label: "Società",
      description: "Società che emette questo ordine di acquisto",
      placeholder: "Società UUID",
    },
    vendorId: {
      label: "Fornitore",
      description: "Fornitore che riceve questo ordine di acquisto",
      placeholder: "Venditore UUID",
    },
    currency: {
      label: "Valuta",
      description: "Valuta dell’ordine di acquisto",
      placeholder: "EUR",
    },
    expectedDeliveryDate: {
      label: "Consegna prevista",
      description: "Quando dovrebbe arrivare la merce.",
      placeholder: "Scegli una data",
    },
    deliveryWarehouseId: {
      label: "Magazzino di consegna",
      description: "Magazzino per ricevere merci (facoltativo)",
      placeholder: "Magazzino UUID",
    },
    notes: {
      label: "Osservazioni",
      description: "Note interne per questo ordine di acquisto",
      placeholder: "Facoltativo",
    },
    lines: {
      label: "Righe dell’ordine",
      description: "Prodotti e quantità per l'ordine",
    },
    lineDescription: {
      label: "Designazione",
      description: "Descrizione dell'oggetto",
      placeholder: "Sedie da ufficio",
    },
    lineProductId: {
      label: "Prodotto ID",
      description: "Prodotto catalogo (opzionale)",
      placeholder: "Prodotto UUID",
    },
    lineQuantity: {
      label: "Quantità",
      description: "Numero di unità",
      placeholder: "10",
    },
    lineUnitPrice: {
      label: "Prezzo unitario",
      description: "Prezzo per unità",
      placeholder: "99.00",
    },
    lineTaxRate: {
      label: "Tasso d'imposta",
      description: "Tasso d'imposta come decimale (ad esempio 0,19 = 19%)",
      placeholder: "0.19",
    },
    lineSortOrder: {
      label: "Ordinare",
      description: "Visualizza l'ordine di questa linea",
      placeholder: "0",
    },
  },

  // PO list
  orderList: {
    get: {
      title: "Ordini di acquisto",
      titleShort: "Ordini",
      description:
        "Elenca gli ordini di acquisto per un'azienda con filtro di stato opzionale.",
      lateDeliveries: "Consegne in ritardo",
      widget: {
        newOrder: "Nuovo ordine di acquisto",
        empty: "Nessun ordine di acquisto trovato.",
        statusAll: "Tutti",
        orders: "ordini di acquisto",
        order: "ordine di acquisto",
        colPoVendor: "Ordine di acquisto / fornitore",
        colDate: "Data",
        colAmount: "Importo",
        colStatus: "Stato",
        deliveryArrow: "→",
        overdue: "in ritardo",
        readyToBill: "Ricevuti, pronti per la fatturazione",
        openAttentionOrder: "Apri l’ordine {{reference}}",
        attentionTitle: "Ordini d'acquisto da seguire",
        actionNeeded: "ordini di acquisto da controllare",
        back: "Indietro",
        loading: "Caricamento…",
      },
      companyId: {
        label: "Società",
        description: "Società di cui vedere gli ordini di acquisto",
      },
      search: {
        label: "Cerca",
        description: "Numero d'ordine o nome del fornitore",
        placeholder: "Cerca ordine o fornitore",
      },
      status: {
        label: "Filtro di stato",
        description: "Filtra gli ordini per stato",
      },
      errors: {
        validation: {
          title: "Errore di convalida",
          description: "Controlla i campi obbligatori.",
        },
        unauthorized: {
          title: "Accedi",
          description: "Accedi per elencare gli ordini di acquisto",
        },
        forbidden: {
          title: "Accesso negato",
          description: "Nessun accesso a questa azienda",
        },
        conflict: { title: "Conflitto", description: "Conflittuale dei dati" },
        server: {
          title: "Errore del server",
          description: "Non elencare gli ordini di acquisto",
        },
        unknown: {
          title: "Errore sconosciuto",
          description: "Si è verificato un errore imprevisto",
        },
        network: {
          title: "Errore di rete",
          description: "Controlla la connessione e riprova.",
        },
        notFound: { title: "Non trovato", description: "Società non trovata" },
        unsavedChanges: {
          title: "Modifiche non salvate",
          description: "Hai modifiche non salvate",
        },
      },
      success: {
        title: "Ordini di acquisto caricati",
        description: "Elenco degli ordini di acquisto disponibile",
      },
      response: {
        id: "ID ordine di acquisto",
        poNumber: "Numero d'ordine di acquisto",
        vendorId: "Fornitore",
        vendorName: "Fornitore",
        status: "Stato",
        currency: "Valuta",
        total: "Totale",
        expectedDeliveryDate: "Consegna prevista",
        createdAt: "Creato",
      },
    },
  },

  // PO get
  orderGet: {
    get: {
      title: "Vedi ordine di acquisto",
      titleShort: "Ordinare dettagli",
      description:
        "Consulta l’ordine di acquisto, le sue righe e lo storico dei ricevimenti.",
      widget: {
        vendorTierDifference:
          "Il prezzo unitario dell’ordine ({{order}}) differisce dal prezzo attuale per fascia di quantità del fornitore ({{tier}}).",
        precision:
          "I totali delle righe usano il prezzo unitario del fornitore prima dell’arrotondamento.",
        back: "Indietro",
        send: "Segna come inviato",
        confirm: "Mark confermato",
        receive: "Ricevere beni",
        convertToBill: "Crea fattura fornitore",
        viewBill: "Visualizza fattura fornitore",
        addLine: "+ Aggiungi riga",
        cancel: "Annullare l'Ordine",
        edit: "Modifica",
        select: "Scegli l’ordine di acquisto.",
        linesHeader: "Righe dell’ordine",
        receiptsHeader: "Ricezione della storia",
        noLines: "Nessuna riga.",
        noReceipts: "Nessun ricevimento registrato.",
        colDescription: "Designazione",
        colQtyPrice: "Prezzo di ×",
        colLineTotal: "Totale",
        delivery: "Consegna prevista:",
        overdue: "(in ritardo)",
        received: "ricevuto",
        billCreated:
          "Da questo ordine è già stata creata una fattura fornitore.",
        vendorLabel: "Venditore:",
      },
      poId: {
        label: "ID ordine di acquisto",
        description: "Ordine di acquisto per recuperare",
      },
      errors: {
        validation: {
          title: "Errore di convalida",
          description: "Ordine di acquisto non valido ID",
        },
        unauthorized: {
          title: "Accedi",
          description: "Accedi per visualizzare gli ordini di acquisto",
        },
        forbidden: {
          title: "Accesso negato",
          description: "Nessun accesso a questo ordine di acquisto",
        },
        conflict: { title: "Conflitto", description: "Conflittuale dei dati" },
        server: {
          title: "Errore del server",
          description: "Non caricare l'ordine di acquisto",
        },
        unknown: {
          title: "Errore sconosciuto",
          description: "Si è verificato un errore imprevisto",
        },
        network: {
          title: "Errore di rete",
          description: "Controlla la connessione e riprova.",
        },
        notFound: {
          title: "Ordine di acquisto non trovato",
          description: "Ordine di acquisto non esiste",
        },
        unsavedChanges: {
          title: "Modifiche non salvate",
          description: "Hai modifiche non salvate",
        },
      },
      success: {
        title: "Acquistare Ordine Caricato",
        description: "Acquista i dettagli dell'ordine recuperati",
      },
      response: {
        id: "ID ordine di acquisto",
        companyId: "ID azienda",
        vendorId: "Venditore ID",
        poNumber: "Numero d'ordine di acquisto",
        status: "Stato",
        currency: "Valuta",
        expectedDeliveryDate: "Consegna prevista",
        deliveryWarehouseId: "Magazzino di consegna",
        notes: "Osservazioni",
        subtotal: "Totale parziale",
        taxAmount: "Imposte",
        total: "Totale",
        billId: "ID fattura fornitore",
        confirmedAt: "Confermato",
        receivedAt: "Ricevuto",
        createdAt: "Creato",
        updatedAt: "Aggiornato",
        lines: "Linee",
        lineId: "ID riga",
        lineProductId: "Prodotto ID",
        lineDescription: "Designazione",
        lineQuantity: "Quantità",
        lineUnitPrice: "Prezzo unitario",
        lineTaxRate: "Tasso d'imposta",
        lineTaxAmount: "Imposte",
        lineTotal: "Totale",
        lineQuantityReceived: "Ricevuto",
        receipts: "Ricevimenti",
        receiptId: "Ricezione di ID",
        receiptReceivedAt: "Ricevuto",
        receiptNotes: "Osservazioni",
      },
    },
  },

  // PO update
  orderUpdate: {
    patch: {
      title: "Aggiornare l'ordine di acquisto",
      titleShort: "Modifica ordine",
      description:
        "Modifica i campi e le righe di un ordine di acquisto in bozza.",
      widget: {
        backToPO: "Torna all'acquisto",
        title: "Modifica ordine",
        cancel: "Annulla",
        save: "Salva modifiche",
        lockedTitle: "Solo le bozze sono modificabili",
        lockedMessage:
          "Questo ordine è già stato inviato. Annullalo e creane uno nuovo per cambiare fornitore, valuta o consegna.",
      },
      poId: {
        label: "ID ordine di acquisto",
        description: "Ordine di acquisto per l'aggiornamento",
      },
      vendorId: {
        label: "Fornitore",
        description: "Cambia venditore (opzionale)",
        placeholder: "Venditore UUID",
      },
      currency: {
        label: "Valuta",
        description: "Valuta dell’ordine di acquisto",
        placeholder: "EUR",
      },
      expectedDeliveryDate: {
        label: "Consegna prevista",
        description: "Quando dovrebbe arrivare la merce.",
        placeholder: "Scegli una data",
      },
      deliveryWarehouseId: {
        label: "Magazzino di consegna",
        description: "Magazzino per ricevere merci",
        placeholder: "Magazzino UUID",
      },
      notes: {
        label: "Osservazioni",
        description: "Note interne per questo ordine di acquisto",
        placeholder: "Facoltativo",
      },
      lines: {
        label: "Righe dell’ordine",
        description: "Sostituisci tutti gli elementi della linea (opzionale)",
      },
      lineDescription: {
        label: "Designazione",
        description: "Descrizione dell'oggetto",
        placeholder: "Sedie da ufficio",
      },
      lineProductId: {
        label: "Prodotto ID",
        description: "Prodotto catalogo (opzionale)",
        placeholder: "Prodotto UUID",
      },
      lineQuantity: {
        label: "Quantità",
        description: "Numero di unità",
        placeholder: "10",
      },
      lineUnitPrice: {
        label: "Prezzo unitario",
        description: "Prezzo per unità",
        placeholder: "99.00",
      },
      lineTaxRate: {
        label: "Tasso d'imposta",
        description: "Tasso di imposta come decimale",
        placeholder: "0.19",
      },
      lineSortOrder: {
        label: "Ordinare",
        description: "Visualizza l'ordine di questa linea",
        placeholder: "0",
      },
      errors: {
        validation: {
          title: "Errore di convalida",
          description: "Controlla i campi obbligatori.",
        },
        unauthorized: {
          title: "Accedi",
          description: "Accedi per aggiornare gli ordini di acquisto",
        },
        forbidden: {
          title: "Accesso negato",
          description: "Nessun accesso a questo ordine di acquisto",
        },
        conflict: {
          title: "L’ordine non è in bozza",
          description: "Puoi modificare solo gli ordini di acquisto in bozza.",
        },
        server: {
          title: "Errore del server",
          description: "Non è possibile aggiornare l'ordine di acquisto",
        },
        unknown: {
          title: "Errore sconosciuto",
          description: "Si è verificato un errore imprevisto",
        },
        network: {
          title: "Errore di rete",
          description: "Controlla la connessione e riprova.",
        },
        notFound: {
          title: "Ordine di acquisto non trovato",
          description: "Ordine di acquisto non esiste",
        },
        unsavedChanges: {
          title: "Modifiche non salvate",
          description: "Hai modifiche non salvate",
        },
      },
      success: {
        title: "Ordine di acquisto aggiornato",
        description: "Ordine di acquisto aggiornato",
      },
      response: {
        id: "ID ordine di acquisto",
        status: "Stato",
        subtotal: "Totale parziale",
        taxAmount: "Imposte",
        total: "Totale",
        updatedAt: "Aggiornato",
      },
    },
  },

  // PO send
  orderSend: {
    post: {
      title: "Contrassegna l’ordine come inviato",
      titleShort: "Segna come inviato",
      description: "Registra l’invio dell’ordine di acquisto.",
      poId: {
        label: "ID ordine di acquisto",
        description: "Ordine di acquisto per l'invio",
      },
      widget: {
        back: "Indietro",
        consequence:
          "L'ordine passa a inviato. Confermalo dopo la risposta del fornitore, poi ricevi la merce.",
        blocked: "Solo le bozze possono essere segnate come inviate.",
        noLines: "Aggiungi almeno una riga prima di inviare l'ordine.",
        backToPO: "Torna all'acquisto",
        warning:
          "Lo stato dell’ordine passa a Inviato in questo spazio di lavoro.",
      },
      errors: {
        validation: {
          title: "Errore di convalida",
          description: "Ordine di acquisto non valido ID",
        },
        unauthorized: {
          title: "Accedi",
          description: "Iscriviti per inviare ordini di acquisto",
        },
        forbidden: {
          title: "Accesso negato",
          description: "Nessun accesso a questo ordine di acquisto",
        },
        conflict: {
          title: "L’ordine non è in bozza",
          description:
            "Solo gli ordini di acquisto di bozza possono essere inviati",
        },
        server: {
          title: "Errore del server",
          description: "Non inviare l'ordine di acquisto",
        },
        unknown: {
          title: "Errore sconosciuto",
          description: "Si è verificato un errore imprevisto",
        },
        network: {
          title: "Errore di rete",
          description: "Controlla la connessione e riprova.",
        },
        notFound: {
          title: "Ordine di acquisto non trovato",
          description: "Ordine di acquisto non esiste",
        },
        unsavedChanges: {
          title: "Modifiche non salvate",
          description: "Hai modifiche non salvate",
        },
      },
      success: {
        title: "Ordine contrassegnato come inviato",
        description: "L’ordine di acquisto ora è nello stato Inviato.",
      },
      response: {
        id: "ID ordine di acquisto",
        status: "Stato",
      },
    },
  },

  // PO confirm
  orderConfirm: {
    post: {
      title: "Confermare l'ordine di acquisto",
      titleShort: "Confermare l'ordine",
      description:
        "Segna l’ordine di acquisto come confermato quando il fornitore lo accetta.",
      poId: {
        label: "ID ordine di acquisto",
        description: "Ordine di acquisto per confermare",
      },
      widget: {
        back: "Indietro",
        consequence:
          "Il fornitore ha accettato l'ordine. Resta aperto al ricevimento finché arriva tutta la merce.",
        blocked: "Solo gli ordini inviati possono essere confermati.",
        backToPO: "Torna all'acquisto",
      },
      errors: {
        validation: {
          title: "Errore di convalida",
          description: "Ordine di acquisto non valido ID",
        },
        unauthorized: {
          title: "Accedi",
          description: "Iscriviti per confermare gli ordini di acquisto",
        },
        forbidden: {
          title: "Accesso negato",
          description: "Nessun accesso a questo ordine di acquisto",
        },
        conflict: {
          title: "Stato non valido",
          description:
            "Solo gli ordini di acquisto inviati possono essere confermati",
        },
        server: {
          title: "Errore del server",
          description: "Impossibile confermare l’ordine di acquisto",
        },
        unknown: {
          title: "Errore sconosciuto",
          description: "Si è verificato un errore imprevisto",
        },
        network: {
          title: "Errore di rete",
          description: "Controlla la connessione e riprova.",
        },
        notFound: {
          title: "Ordine di acquisto non trovato",
          description: "Ordine di acquisto non esiste",
        },
        unsavedChanges: {
          title: "Modifiche non salvate",
          description: "Hai modifiche non salvate",
        },
      },
      success: {
        title: "Ordine di acquisto Confermato",
        description: "Ordine di acquisto contrassegnato come confermato",
      },
      response: {
        id: "ID ordine di acquisto",
        status: "Stato",
        confirmedAt: "Confermato",
      },
    },
  },

  // PO receive
  orderReceive: {
    post: {
      title: "Ricevere i beni",
      titleShort: "Ricevere i beni",
      description:
        "Registra la merce ricevuta per un ordine di acquisto. Verranno creati i movimenti di magazzino.",
      widget: {
        retry: "Riprova",
        loading: "Caricamento dell’ordine…",
        remaining: "Quantità rimanente: {{quantity}}",
        noOpenLines: "Sono state ricevute tutte le quantità ordinate.",
        backToPO: "Torna all'acquisto",
      },
      poId: {
        label: "ID ordine di acquisto",
        description: "Ordine di acquisto per ricevere contro",
      },
      warehouseId: {
        label: "magazzino",
        description: "Magazzino che riceve la merce (opzionale)",
        placeholder: "Magazzino UUID",
      },
      notes: {
        label: "Osservazioni",
        description: "Note su questa consegna",
        placeholder: "Nota di consegna #12345",
      },
      lines: {
        label: "Articoli ricevuti",
        description: "Quantitativi ricevuti per ogni linea",
      },
      linePoLineId: { label: "ID riga", description: "Linea di acquisto" },
      lineQuantityReceived: {
        label: "Quantità ricevuta",
        description: "Quantità ricevuta per questa riga",
      },
      errors: {
        validation: {
          title: "Errore di convalida",
          description: "Controlla tutti i campi e le quantità",
        },
        unauthorized: {
          title: "Accedi",
          description: "Accedi per ricevere merci",
        },
        forbidden: {
          title: "Accesso negato",
          description: "Nessun accesso a questo ordine di acquisto",
        },
        conflict: {
          title: "Stato non valido",
          description:
            "L'ordine di acquisto deve essere confermato o inviato per ricevere le merci",
        },
        server: {
          title: "Errore del server",
          description: "Non è stato possibile registrare la merce ricevuta.",
        },
        unknown: {
          title: "Errore sconosciuto",
          description: "Si è verificato un errore imprevisto",
        },
        network: {
          title: "Errore di rete",
          description: "Controlla la connessione e riprova.",
        },
        notFound: {
          title: "Ordine di acquisto non trovato",
          description: "Ordine di acquisto o linea non trovata",
        },
        unsavedChanges: {
          title: "Modifiche non salvate",
          description: "Hai modifiche non salvate",
        },
      },
      success: {
        title: "Beni ricevuti",
        description: "Ricevimento registrato e aggiornato stock",
      },
      response: {
        receiptId: "Ricezione di ID",
        status: "Stato dell'ordine di acquisto",
        receivedAt: "Ricevuto",
        valuation: "Registrazione contabile",
      },
    },
  },

  // PO convert to bill
  orderConvertToBill: {
    post: {
      title: "Crea fattura fornitore",
      titleShort: "Crea fattura fornitore",
      description:
        "Crea una fattura fornitore per tutto ciò che è stato ricevuto e non ancora fatturato. Il debito si registra solo all'approvazione.",
      widget: {
        back: "Indietro",
        consequence:
          "Crea una fattura fornitore non registrata per le quantità ricevute non ancora fatturate. Controllala e approvala tra le fatture.",
        blocked:
          "Per creare la fattura, l’ordine deve avere merce ricevuta ancora da fatturare.",
        viewBill: "Visualizza fattura fornitore",
      },
      poId: {
        label: "ID ordine di acquisto",
        description: "Ordine da cui creare la fattura fornitore",
      },
      errors: {
        validation: {
          title: "Controlla valuta e righe d'ordine",
          description:
            "La valuta della fattura deve essere supportata e ogni riga d'ordine deve avere importi coerenti.",
        },
        unauthorized: {
          title: "Accedi",
          description: "Accedi per creare fatture",
        },
        forbidden: {
          title: "Accesso negato",
          description: "Nessun accesso a questo ordine di acquisto",
        },
        conflict: {
          title: "Niente da fatturare",
          description:
            "Tutte le quantità ricevute di questo ordine sono già fatturate, oppure non è ancora arrivato nulla.",
        },
        server: {
          title: "Errore del server",
          description: "Impossibile creare la fattura fornitore",
        },
        unknown: {
          title: "Errore sconosciuto",
          description: "Si è verificato un errore imprevisto",
        },
        network: {
          title: "Errore di rete",
          description: "Controlla la connessione e riprova.",
        },
        notFound: {
          title: "Ordine di acquisto non trovato",
          description: "Ordine di acquisto non esiste",
        },
        unsavedChanges: {
          title: "Modifiche non salvate",
          description: "Hai modifiche non salvate",
        },
      },
      success: {
        title: "Fattura fornitore creata",
        description:
          "Fattura fornitore creata a partire dall’ordine di acquisto",
      },
      response: {
        billId: "ID fattura fornitore",
        billNumber: "Numero della fattura",
        poId: "ID ordine di acquisto",
        lineCount: "Righe fatturate",
        fullyBilled: "Ordine interamente fatturato",
      },
    },
  },

  // PO line add
  orderLineAdd: {
    post: {
      widget: {
        productSearch: "Cerca prodotti per nome o codice",
        clearProduct: "Rimuovi prodotto",
        backToOrder: "Torna all'ordine",
        lineAdded: "Articolo di linea aggiunto",
      },
      title: "Aggiungi articolo",
      titleShort: "Aggiungi riga",
      description: "Aggiungi una voce di linea a un ordine di acquisto.",
      poId: {
        label: "ID ordine di acquisto",
        description: "Ordine di acquisto per aggiungere una linea a",
      },
      productId: {
        label: "Prodotto",
        description: "Prodotto catalogo (opzionale)",
        placeholder: "Prodotto UUID",
      },
      itemDescription: {
        label: "Designazione",
        description: "Descrizione dell'oggetto",
        placeholder: "Sedie da ufficio",
      },
      quantity: {
        label: "Quantità",
        description: "Numero di unità",
        placeholder: "10",
      },
      unitPrice: {
        label: "Prezzo unitario",
        description:
          "Prezzo unitario. Lascia vuoto il campo per usare il prezzo del fornitore per questo prodotto.",
        placeholder: "99.00",
      },
      taxRate: {
        label: "Tasso d'imposta",
        description: "Tasso d'imposta come decimale (ad esempio 0,19 = 19%)",
        placeholder: "0.19",
      },
      errors: {
        validation: {
          title: "Errore di convalida",
          description: "Controlla tutti i campi e riprova",
        },
        unauthorized: {
          title: "Accedi",
          description: "Accedi per aggiungere righe",
        },
        forbidden: {
          title: "Accesso negato",
          description: "Nessun accesso a questo ordine di acquisto",
        },
        conflict: {
          title: "L’ordine non è in bozza",
          description: "Puoi modificare solo gli ordini di acquisto in bozza.",
        },
        server: {
          title: "Errore del server",
          description: "Non è possibile aggiungere la voce di riga",
        },
        unknown: {
          title: "Errore sconosciuto",
          description: "Si è verificato un errore imprevisto",
        },
        network: {
          title: "Errore di rete",
          description: "Controlla la connessione e riprova.",
        },
        notFound: {
          title: "Ordine di acquisto non trovato",
          description: "Ordine di acquisto non esiste",
        },
        unsavedChanges: {
          title: "Modifiche non salvate",
          description: "Hai modifiche non salvate",
        },
      },
      success: {
        title: "Linea Aggiunto",
        description: "Riga aggiunta all’ordine di acquisto",
      },
      response: {
        lineId: "ID riga",
        subtotal: "Totale parziale",
        taxAmount: "Imposte",
        total: "Totale",
      },
    },
  },

  // PO line remove
  orderLineRemove: {
    post: {
      title: "Rimuovi l'articolo",
      titleShort: "Rimuovi riga",
      description: "Togli una riga dall’ordine di acquisto.",
      poId: {
        label: "ID ordine di acquisto",
        description: "Ordine di acquisto per rimuovere una linea da",
      },
      lineId: {
        label: "ID riga",
        description: "Riga da rimuovere",
      },
      widget: {
        updatedOrderTotals: "Totali aggiornati dell’ordine",
        cancel: "Annulla",
        verifying: "Verifica della riga selezionata…",
        unavailable:
          "Riapri l’ordine in bozza e seleziona la riga da rimuovere.",
        backToOrder: "Torna all'ordine di acquisto",
        warning:
          "La riga verrà rimossa definitivamente dall’ordine di acquisto.",
      },
      errors: {
        validation: {
          title: "Errore di convalida",
          description: "ID non validi",
        },
        unauthorized: {
          title: "Accedi",
          description: "Accedi per rimuovere gli elementi della linea",
        },
        forbidden: {
          title: "Accesso negato",
          description: "Nessun accesso a questo ordine di acquisto",
        },
        conflict: {
          title: "L’ordine non è in bozza",
          description: "Puoi modificare solo gli ordini di acquisto in bozza.",
        },
        server: {
          title: "Errore del server",
          description: "Non rimosso l'elemento di linea",
        },
        unknown: {
          title: "Errore sconosciuto",
          description: "Si è verificato un errore imprevisto",
        },
        network: {
          title: "Errore di rete",
          description: "Controlla la connessione e riprova.",
        },
        notFound: {
          title: "Non trovato",
          description: "Ordine di acquisto o articolo di linea non trovato",
        },
        unsavedChanges: {
          title: "Modifiche non salvate",
          description: "Hai modifiche non salvate",
        },
      },
      success: {
        title: "Rimozione della linea",
        description: "Riga rimossa dall’ordine di acquisto",
      },
      response: {
        subtotal: "Totale parziale",
        taxAmount: "Imposte",
        total: "Totale",
      },
    },
  },

  // Purchasing Dashboard

  // PO cancel
  orderCancel: {
    post: {
      title: "Annulla l'ordine di acquisto",
      titleShort: "Annullare l'Ordine",
      description: "Annulla un ordine di acquisto in bozza o già inviato.",
      poId: {
        label: "ID ordine di acquisto",
        description: "Ordine di acquisto per annullare",
      },
      widget: {
        back: "Indietro",
        blocked: "Solo bozze e ordini inviati possono essere annullati.",
        warning:
          "L'ordine viene chiuso definitivamente. Poi non si potrà più ricevere merce né fatturare.",
      },
      errors: {
        validation: {
          title: "Errore di convalida",
          description: "Ordine di acquisto non valido ID",
        },
        unauthorized: {
          title: "Accedi",
          description: "Accedi per annullare gli ordini di acquisto",
        },
        forbidden: {
          title: "Accesso negato",
          description: "Nessun accesso a questo ordine di acquisto",
        },
        conflict: {
          title: "Cannone Annulla",
          description:
            "Possono essere annullati solo gli ordini di acquisto o di acquisto inviati",
        },
        server: {
          title: "Errore del server",
          description: "Non è stato possibile annullare l’ordine di acquisto.",
        },
        unknown: {
          title: "Errore sconosciuto",
          description: "Si è verificato un errore imprevisto",
        },
        network: {
          title: "Errore di rete",
          description: "Controlla la connessione e riprova.",
        },
        notFound: {
          title: "Ordine di acquisto non trovato",
          description: "Ordine di acquisto non esiste",
        },
        unsavedChanges: {
          title: "Modifiche non salvate",
          description: "Hai modifiche non salvate",
        },
      },
      success: {
        title: "Ordine di acquisto Annullato",
        description: "Ordine di acquisto annullato",
      },
      response: {
        id: "ID ordine di acquisto",
        status: "Stato",
      },
    },
  },
};
