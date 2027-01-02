import type { translations as enTranslations } from "../en";
export const translations: typeof enTranslations = {
  lineShape: {
    positionNumber: "Posizione",
    positionNumberHelp: "Numero della posizione, per esempio 01.020.",
    section: "Sezione",
    sectionHelp: "Sezione sotto cui sta la riga.",
    unit: "Unità",
    unitHelp:
      "Unità della quantità come codice UN/ECE: H87 pezzo, HUR ora, DAY giorno, MTR metro, MTK metro quadro, MTQ metro cubo, KGM kg, TNE tonnellata, LTR litro, KMT km, SET set, LS a corpo, C62 unità.",
  },
  figureNames: {
    matchingOrders: "Numero di ordini di vendita",
  },
  category: "Vendite",
  tags: {
    sales: "Vendite",
    order: "Ordine di vendita",
    delivery: "Consegna",
    invoice: "Fattura",
  },
  enums: {
    deliveryKind: { delivery: "Consegna", return: "Reso" },
    returnSettlement: {
      credit: "Nota di credito",
      replace: "Invia una sostituzione",
      stockOnly: "Solo rientro a magazzino",
    },
    saleStep: {
      deal: "Opportunità",
      quote: "Preventivo",
      order: "Ordine",
      delivery: "Consegna",
      return: "Reso",
      invoice: "Fattura",
      creditNote: "Nota di credito",
    },
    saleStepStatus: {
      running: "In corso",
      won: "Vinta",
      lost: "Persa",
      draft: "Bozza",
      withCustomer: "Dal cliente",
      accepted: "Accettato",
      declined: "Rifiutato",
      expired: "Scaduto",
      unpaid: "Aperta",
      partlyPaid: "Pagata in parte",
      paid: "Pagata",
    },
    orderStatus: {
      draft: "Bozza",
      confirmed: "Confermato",
      partiallyDelivered: "Consegnato in parte",
      delivered: "Consegnato",
      cancelled: "Annullato",
    },
    invoiceStatus: {
      nothing: "Ancora niente da fatturare",
      toInvoice: "Da fatturare",
      partiallyInvoiced: "Fatturato in parte",
      invoiced: "Fatturato per intero",
    },
    invoiceKind: {
      regular: "Fattura",
      downPayment: "Fattura di acconto",
    },
    invoiceMode: {
      delivered: "Quantità consegnate",
      downPayment: "Acconto",
      lines: "Quantità scelte",
    },
  },
  errors: {
    stockShort:
      "{{product}}: vuoi consegnare {{needed}}, ma in {{warehouse}} ne sono disponibili solo {{available}}.",
    stockShortElsewhere:
      "{{product}}: vuoi consegnare {{needed}}, ma in {{warehouse}} ne sono disponibili solo {{available}}. In {{other}} ce ne sono {{otherAvailable}}. Scegli quel magazzino o consegna di meno.",
    overReturn:
      "Puoi riprendere solo ciò che il cliente ha ricevuto e non ha ancora reso.",
    returnReplay: "Questo ID del reso è già stato usato con altre quantità.",
    returnDraftInvoice:
      "Questa merce è su una bozza di fattura. Emetti prima la fattura o elimina la bozza.",
    returnNoInvoice:
      "Nessuna fattura corrisponde a questa merce. Scegli «Solo rientro a magazzino» e crea la nota di credito dalla fattura.",
    validation: {
      title: "Controlla l'ordine",
      description: "Alcuni valori mancano o non rientrano nei limiti.",
    },
    unauthorized: {
      title: "Accesso richiesto",
      description: "Accedi per gestire i tuoi ordini di vendita.",
    },
    forbidden: {
      title: "Accesso negato",
      description: "Il tuo ruolo in questa azienda non ti permette di farlo.",
    },
    notFound: {
      title: "Ordine non trovato",
      description: "L'ordine non esiste o appartiene a un'altra azienda.",
    },
    conflict: {
      title: "Non possibile in questo stato",
      description: "L'ordine è cambiato nel frattempo. Ricaricalo e riprova.",
    },
    server: {
      title: "Errore del server",
      description: "Non siamo riusciti a salvare l'ordine. Riprova.",
    },
    unknown: {
      title: "Errore imprevisto",
      description: "Qualcosa è andato storto. Riprova.",
    },
    network: {
      title: "Nessuna connessione",
      description: "Controlla la connessione e riprova.",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Prima salva o scarta le tue modifiche.",
    },
    invalidReference:
      "Cliente, indirizzo di consegna, magazzino o articolo non appartengono a questa azienda.",
    invalidLine:
      "Ogni riga richiede una descrizione, una quantità maggiore di 0, un prezzo pari o superiore a 0, uno sconto da 0 a 100 % e un'aliquota IVA da 0 a 100 %.",
    invalidCurrency: "Questa valuta non è supportata in fattura.",
    notDraft: "Si possono modificare solo gli ordini in bozza.",
    notOpen:
      "Conferma prima l'ordine. Se l'ordine è annullato, non puoi consegnarlo né fatturarlo.",
    noLines: "Aggiungi almeno una riga prima di confermare l'ordine.",
    cancelBlocked:
      "La merce è già stata consegnata o fatturata. L'annullamento non è più possibile.",
    overDelivery:
      "Puoi consegnare al massimo la quantità ancora da consegnare sulla riga.",
    noWarehouse: "Scegli il magazzino da cui parte la merce.",
    insufficientStock:
      "Giacenza insufficiente in magazzino per questa consegna.",
    noCogsAccounts:
      "Prima di consegnare merce da magazzino, configura un conto per il costo del venduto e uno per le rimanenze.",
    posting:
      "Non siamo riusciti a registrare il costo del venduto. Controlla che il periodo contabile sia aperto.",
    nothingToInvoice: "Su questo ordine non c'è ancora nulla da fatturare.",
    overInvoice:
      "Puoi fatturare al massimo la quantità ancora da fatturare sulla riga.",
    downPaymentInvalid:
      "Per l'acconto scegli una delle due opzioni: una percentuale maggiore di 0 o un importo fisso maggiore di 0.",
    downPaymentTooLarge:
      "Gli acconti supererebbero l'importo residuo dell'ordine.",
    finalNotPositive:
      "Detratti gli acconti, il totale della fattura sarebbe pari a 0 o meno. Fattura una quantità maggiore.",
    deliveryReplay:
      "Questo ID consegna è già stato usato con quantità diverse.",
  },
  fields: {
    returnId: {
      label: "ID del reso",
      description:
        "Invia lo stesso ID per ripetere un reso senza registrarlo due volte.",
    },
    returnLines: {
      label: "Quantità rese",
      description: "Riga dell’ordine e quantità che il cliente restituisce.",
    },
    returnReason: {
      label: "Motivo",
      description: "Compare sulla nota di credito.",
      placeholder: "es. Graffiato all’arrivo",
    },
    settlement: {
      label: "Che cosa riceve il cliente?",
      description: "Una nota di credito, una sostituzione o niente.",
    },
    returnWarehouseId: {
      label: "Rientra in",
      description:
        "Se lo lasci vuoto, la merce torna nel magazzino da cui è uscita.",
    },
    recordType: {
      label: "Tipo di documento",
      description: "Il documento da cui parti.",
    },
    recordId: {
      label: "Documento",
      description: "ID del documento da cui parti.",
    },
    companyId: {
      label: "Azienda",
      description: "L'azienda che vende.",
      placeholder: "Scegli l'azienda",
    },
    orderId: {
      label: "Ordine di vendita",
      description: "L'ordine che vuoi gestire.",
    },
    partnerId: {
      label: "Cliente",
      description: "Scegli il cliente tra i tuoi contatti.",
      placeholder: "Scegli il cliente",
    },
    deliveryPartnerId: {
      label: "Indirizzo di consegna",
      description:
        "Scegli un altro indirizzo di consegna del cliente. Se lasci il campo vuoto, vale l'indirizzo del cliente.",
      placeholder: "Come il cliente",
    },
    projectId: {
      label: "Progetto",
      description: "Il lavoro a cui appartiene",
      placeholder: "Scegli un progetto",
    },
    warehouseId: {
      label: "Spedito da",
      description: "Il magazzino da cui parte la merce.",
      placeholder: "Scegli il magazzino",
    },
    currency: {
      label: "Valuta",
      description:
        "Scegli la valuta dei prezzi e delle fatture. Se lasci il campo vuoto, vale la valuta dell'azienda.",
      placeholder: "Valuta aziendale",
    },
    commitmentDate: {
      label: "Data di consegna",
      description: "La data promessa al cliente.",
      placeholder: "Scegli una data",
    },
    customerReference: {
      label: "Riferimento cliente",
      description: "Il numero d'ordine del cliente, stampato in fattura.",
      placeholder: "es. Ordine 4711",
    },
    paymentTermsDays: {
      label: "Termini di pagamento (giorni)",
      description:
        "Indica fra quanti giorni scadono le fatture. Se lasci il campo vuoto, valgono i termini di pagamento del cliente.",
      placeholder: "es. 30",
    },
    notes: {
      label: "Note",
      description: "Note interne sull'ordine.",
      placeholder: "Facoltativo",
    },
    lines: {
      replaceDescription:
        "Inserisci il nuovo elenco completo delle righe. Omettilo per conservare le righe già salvate.",
      label: "Righe",
      description:
        "Articoli o servizi con quantità, prezzo, sconto e aliquota IVA.",
    },
    lineId: {
      label: "Riga",
      description: "La riga d'ordine.",
    },
    productId: {
      label: "Articolo",
      description:
        "Articolo del catalogo. Gli articoli fisici escono dal magazzino.",
      placeholder: "Riga a testo libero",
    },
    description: {
      label: "Descrizione",
      description: "Testo riportato su ordine e fattura.",
      placeholder: "es. Tavolo in rovere 180 cm",
    },
    quantity: {
      label: "Quantità",
      description: "Unità ordinate.",
      placeholder: "1",
    },
    unitPrice: {
      label: "Prezzo unitario",
      description:
        "Prezzo netto unitario prima dello sconto. Dopo aver scelto un prodotto, lascia il campo vuoto per usare il listino del cliente.",
      placeholder: "0.00",
    },
    discountPercent: {
      label: "Sconto %",
      description: "Sconto di riga in percentuale, applicato prima dell'IVA.",
      placeholder: "0",
    },
    taxRate: {
      label: "Aliquota IVA",
      description: "Aliquota IVA in decimali, es. 0.22 per il 22 %.",
      placeholder: "0.22",
    },
    status: {
      label: "Stato",
      description: "Stato di consegna dell'ordine.",
      placeholder: "Tutti gli stati",
    },
    invoiceStatus: {
      label: "Fatturazione",
      description: "Quanta parte dell'ordine è fatturata.",
      placeholder: "Tutti",
    },
    search: {
      label: "Cerca",
      description: "Numero d'ordine, cliente o riferimento cliente.",
      placeholder: "Cerca ordini",
    },
    page: { label: "Pagina", description: "Numero di pagina." },
    pageSize: { label: "Per pagina", description: "Ordini per pagina." },
    deliveryId: {
      label: "ID consegna",
      description:
        "Usa lo stesso ID per inviare di nuovo la consegna senza duplicarla.",
    },
    deliveryLines: {
      label: "Quantità da spedire",
      description: "Riga d'ordine e quantità spedita ora.",
    },
    mode: {
      label: "Cosa fatturare",
      description: "Quantità consegnate, un acconto o quantità scelte.",
    },
    downPaymentPercent: {
      label: "Acconto %",
      description: "Percentuale dell'imponibile dell'ordine.",
      placeholder: "es. 30",
    },
    downPaymentAmount: {
      label: "Importo dell'acconto",
      description:
        "Importo netto fisso prima dell'IVA, ripartito secondo le aliquote dell'ordine.",
      placeholder: "es. 500",
    },
    invoiceLines: {
      label: "Quantità da fatturare",
      description: "Riga d'ordine e quantità fatturata ora.",
    },
    dueDate: {
      label: "Data di scadenza",
      description:
        "Lascia il campo vuoto per usare i termini di pagamento dell'ordine.",
      placeholder: "Scegli una data",
    },
  },
  response: {
    returnNumber: "Reso",
    creditNotes: "Note di credito",
    steps: "Passaggi",
    id: "ID ordine",
    orderNumber: "Ordine",
    partnerName: "Cliente",
    status: "Stato",
    invoiceStatus: "Fatturazione",
    orderDate: "Data ordine",
    commitmentDate: "Data di consegna",
    currency: "Valuta",
    subtotal: "Imponibile",
    taxAmount: "IVA",
    total: "Totale",
    createdAt: "Creato il",
    customerReference: "Riferimento cliente",
    projectName: "Progetto",
    warehouseName: "Spedito da",
    deliveryPartnerName: "Indirizzo di consegna",
    paymentTermsDays: "Termini di pagamento (giorni)",
    estimateId: "Preventivo",
    lines: "Righe",
    deliveries: "Consegne",
    invoices: "Fatture",
    deliveryNumber: "DDT",
    deliveryId: "ID consegna",
    journalEntryId: "Registrazione contabile",
    totalCogs: "Costo del venduto",
    invoiceId: "ID fattura",
    invoiceAmount: "Totale fattura",
    invoiceKind: "Tipo",
    lineCount: "Righe",
    canWrite: "Può modificare",
    canInvoice: "Può fatturare",
  },
  orderCreate: {
    title: "Nuovo ordine",
    titleShort: "Nuovo ordine",
    description:
      "Inserisci ciò che ha ordinato il cliente, con prezzi, sconti e IVA. L'ordine resta in bozza finché non lo confermi.",
    success: {
      title: "Ordine creato",
      description: "La bozza dell'ordine è salvata.",
    },
    widget: {
      more: "Altri dettagli",
      addLine: "Aggiungi riga",
      removeLine: "Rimuovi",
      submit: "Crea ordine",
      openOrder: "Apri ordine",
      back: "Indietro",
      lineTotal: "Netto riga",
    },
  },
  orderList: {
    title: "Ordini di vendita",
    titleShort: "Ordini",
    description:
      "Consulta gli ordini di vendita per cliente, stato di consegna e stato di fatturazione.",
    success: {
      title: "Ordini caricati",
      description: "L'elenco ordini è aggiornato.",
    },
    widget: {
      newOrder: "Nuovo ordine",
      empty: "Ancora nessun ordine di vendita.",
      emptyFiltered: "Nessun ordine corrisponde a questi filtri.",
      clearFilters: "Azzera filtri",
      loading: "Caricamento ordini",
      back: "Indietro",
      order: "ordine",
      orders: "ordini",
      toInvoice: "Da fatturare",
      presetDrafts: "Bozze",
      presetToDeliver: "Da consegnare",
      presetToInvoice: "Da fatturare",
      colOrder: "Ordine",
      colDate: "Data",
      colTotal: "Totale",
      colStatus: "Stato",
      retry: "Riprova",
    },
  },
  orderGet: {
    title: "Ordine di vendita",
    titleShort: "Ordine",
    description: "Un ordine di vendita con righe, consegne e fatture.",
    success: {
      title: "Ordine caricato",
      description: "L'ordine è aggiornato.",
    },
    widget: {
      takeBack: "Riprendi la merce",
      colReturned: "Reso",
      openQuote: "Apri preventivo",
      nextConfirm: "Conferma l’ordine. Poi puoi consegnarlo e fatturarlo.",
      nextAddLine: "Aggiungi la prima riga.",
      nextDeliver: "C’è ancora merce da consegnare.",
      nextInvoice: "Il cliente ha merce che non è ancora su nessuna fattura.",
      nextIssue: "La bozza di fattura non è ancora stata emessa.",
      nextPayment: "Il cliente ti deve ancora {{amount}}.",
      select: "Apri ordine",
      back: "Indietro",
      edit: "Modifica",
      addLine: "Aggiungi riga",
      removeLine: "Rimuovi",
      confirm: "Conferma ordine",
      cancel: "Annulla ordine",
      deliver: "Consegna",
      invoice: "Crea fattura",
      tabLines: "Righe",
      tabDeliveries: "Consegne",
      tabInvoices: "Fatture",
      noLines:
        "Non ci sono ancora righe. Aggiungi il primo prodotto o servizio.",
      noDeliveries: "Ancora nulla di consegnato.",
      noInvoices: "Ancora nessuna fattura.",
      colDescription: "Descrizione",
      colQuantity: "Q.tà",
      colPrice: "Prezzo unitario",
      colDiscount: "Sconto",
      colTax: "IVA",
      colNet: "Netto",
      colDelivered: "Consegnato",
      colInvoiced: "Fatturato",
      customer: "Cliente e consegna",
      orderDetails: "Ordine",
      deliveryDetails: "Consegna",
      fromQuote: "Da preventivo",
      openInvoice: "Apri fattura",
      printDeliveryNote: "Stampa DDT",
      deliveryNote: "Documento di trasporto",
      deliveredOn: "Consegnato il",
      cogs: "Costo registrato",
      shipTo: "Destinatario",
      signature: "Ricevuto da (nome, firma, data)",
      noValue: "-",
    },
  },
  orderUpdate: {
    title: "Modifica ordine di vendita",
    titleShort: "Modifica ordine",
    description:
      "Modifica il cliente, le date, le condizioni o le note di un ordine in bozza.",
    success: {
      title: "Ordine salvato",
      description: "Le tue modifiche sono state salvate.",
    },
    widget: {
      submit: "Salva modifiche",
      back: "Torna all'ordine",
      blocked: "Si possono modificare solo gli ordini in bozza.",
    },
  },
  orderLineAdd: {
    title: "Aggiungi riga d'ordine",
    titleShort: "Aggiungi riga",
    description: "Aggiungi un prodotto o un servizio a un ordine in bozza.",
    success: {
      title: "Riga aggiunta",
      description: "I totali dell'ordine sono aggiornati.",
    },
    widget: {
      submit: "Aggiungi riga",
      back: "Torna all'ordine",
    },
  },
  orderLineRemove: {
    title: "Rimuovi riga d'ordine",
    titleShort: "Rimuovi riga",
    description: "Rimuovi una riga da un ordine in bozza.",
    success: {
      title: "Riga rimossa",
      description: "I totali dell'ordine sono aggiornati.",
    },
    widget: {
      consequence: "La riga viene rimossa e i totali ricalcolati.",
      submit: "Rimuovi riga",
    },
  },
  orderConfirm: {
    title: "Conferma ordine",
    titleShort: "Conferma",
    description:
      "Conferma un ordine in bozza. Le righe vengono bloccate e puoi consegnare e fatturare l'ordine.",
    success: {
      title: "Ordine confermato",
      description: "Ora puoi consegnarlo e fatturarlo.",
    },
    widget: {
      consequence:
        "Righe e prezzi vengono bloccati. Da quel momento puoi consegnare e fatturare.",
      blocked:
        "Si possono confermare solo ordini in bozza con almeno una riga.",
    },
  },
  orderCancel: {
    title: "Annulla ordine",
    titleShort: "Annulla",
    description: "Annulla un ordine che non ha ancora consegne né fatture.",
    success: {
      title: "Ordine annullato",
      description: "L'ordine resta nell'elenco come annullato.",
    },
    widget: {
      consequence:
        "L'ordine viene chiuso. Non è stato consegnato né fatturato nulla, quindi magazzino e contabilità restano invariati.",
      blocked:
        "La merce è già stata consegnata o fatturata, quindi l'ordine non si può annullare.",
    },
  },
  orderDeliver: {
    title: "Consegna merce",
    titleShort: "Consegna",
    description:
      "Consegna tutta la merce ancora da spedire o solo una parte. La merce esce dal magazzino e registriamo il costo del venduto.",
    success: {
      title: "Consegna registrata",
      description: "Scarico di magazzino e costo del venduto sono registrati.",
    },
    widget: {
      inStock: "a magazzino",
      open: "aperto",
      submit: "Registra consegna",
      nothingOpen: "L'ordine è stato consegnato per intero.",
      consequence:
        "La merce esce dal magazzino. La registrazione si crea da sola.",
    },
  },
  orderReturn: {
    title: "Riprendi la merce",
    titleShort: "Reso",
    description:
      "Riprendi merce già consegnata. Torna a magazzino e il cliente riceve una nota di credito o una sostituzione.",
    success: {
      title: "Merce ripresa",
      description: "Magazzino e ordine tornano corretti.",
    },
    widget: {
      origin: "Da dove è uscita",
      submit: "Riprendi la merce",
      open: "dal cliente",
      nothingOpen:
        "Il cliente non ha merce di questo ordine che puoi riprendere.",
      openCreditNote: "Apri nota di credito",
      consequenceCredit:
        "La merce torna a magazzino. Per quanto già fatturato nasce una nota di credito.",
      consequenceReplace:
        "La merce torna a magazzino. Nell’ordine risulta di nuovo da consegnare, così puoi inviare la sostituzione.",
      consequenceStock:
        "La merce torna a magazzino. Il cliente non riceve nessuna nota di credito.",
    },
  },
  saleTrail: {
    title: "Percorso di una vendita",
    titleShort: "Percorso",
    description:
      "Mostra tutti i documenti di una vendita in ordine: opportunità, preventivo, ordine, consegne, fatture e note di credito.",
    success: {
      title: "Percorso caricato",
      description: "Ci sono tutti i documenti di questa vendita.",
    },
    widget: { heading: "Questa vendita" },
  },
  orderInvoice: {
    title: "Fattura da ordine",
    titleShort: "Fattura",
    description:
      "Crea una bozza di fattura per la merce consegnata, un acconto o le quantità che scegli. Gli acconti vengono detratti nella fattura di saldo.",
    success: {
      title: "Bozza di fattura creata",
      description: "Apri la fattura per controllare e inviare la bozza.",
    },
    widget: {
      submit: "Crea bozza di fattura",
      openInvoice: "Apri fattura",
      open: "aperto",
      downPaymentDeduction: "Acconto detratto",
      downPaymentLine: "Acconto",
      downPaymentHint:
        "Inserisci una percentuale o un importo netto fisso. L'IVA si aggiunge secondo le aliquote dell'ordine.",
      nothingOpen: "Niente da fatturare.",
    },
  },
  measurement: {
    rules: {
      none: "Detrai ogni apertura",
      vobPlaster:
        "VOB/C DIN 18350 intonaci: aperture fino a 2,5 m² non detratte",
      vobPaint:
        "VOB/C DIN 18363 tinteggiatura: aperture fino a 2,5 m² non detratte",
      vobTiles:
        "VOB/C DIN 18352 piastrelle: aperture fino a 0,1 m² non detratte",
    },
    name: "Misurazione in cantiere",
    fields: {
      sheetId: "Foglio misure",
      orderId: "Ordine",
      orderIdHelp: "L’ordine di cui misuri le posizioni",
      projectId: "Progetto",
      projectIdHelp: "Senza ordine: misura su tutti gli ordini di un progetto",
      title: "Nome del foglio",
      titleHelp: "Per esempio il piano o la parte dell’edificio",
      measuredOn: "Misurato il",
      overMeasure: "Regola per le aperture",
      overMeasureHelp:
        "Scegli una regola VOB/C solo se il contratto la include. Vale per i m² e non si può cambiare dopo.",
      entryId: "Riga di misura",
      orderLineId: "Posizione",
      orderLineIdHelp:
        "La riga d’ordine che misuri. Lascia vuoto per una posizione emersa in cantiere.",
      positionNumber: "Numero posizione",
      description: "Cosa si misura",
      unit: "Unità",
      place: "Stanza o luogo",
      placeExample: "Bagno, parete nord",
      formula: "Formula",
      formulaHelp: "Per esempio 4,20 x 2,60. Virgola o punto.",
      openings: "Aperture da detrarre",
      openingsHelp: "Una per ogni più, per esempio 1,01 x 2,13 + 1,20 x 1,40",
    },
    response: {
      order: "Ordine",
      project: "Progetto",
      customer: "Cliente",
      rows: "Righe",
      billedRows: "Righe fatturate",
      sheets: "Fogli misure",
      positions: "Posizioni",
      entries: "Righe di misura",
      quantity: "Quantità",
      deducted: "Detratto",
      positionTotal: "Totale posizione",
      filename: "Nome file",
      deleted: "Eliminato",
    },
    create: {
      title: "Nuovo foglio misure",
      description: "Avvia una misurazione per un ordine o un progetto",
      submit: "Inizia a misurare",
      success: "Foglio creato",
    },
    list: {
      title: "Misurazioni",
      description: "I fogli misure di un ordine o progetto",
      empty: "Ancora nulla di misurato",
      loaded: "Fogli caricati",
    },
    get: {
      title: "Foglio misure",
      description: "Posizioni con stanze, formule e totali",
      loaded: "Foglio caricato",
      add: "Misura",
      pdf: "PDF da firmare",
      delete: "Elimina foglio",
      none: "Nessuna riga. Tocca Misura per aggiungere la prima.",
      ordered: "Ordinato",
      measured: "Misurato",
      allSheets: "Tutti i fogli",
      billed: "Su una fattura",
      edit: "Modifica",
      remove: "Rimuovi",
      notDeducted: "Non detratto",
      outsideOrder: "Non è nell’ordine. Aggiungila a un ordine per fatturarla.",
    },
    entry: {
      title: "Misura",
      editTitle: "Modifica riga",
      description: "Registra una misura: luogo, formula e aperture",
      submit: "Salva riga",
      success: "Salvato",
      newPosition: "Altra posizione",
      back: "Torna al foglio",
    },
    entryRemove: {
      title: "Rimuovi riga",
      description: "Rimuovi una riga di misura da un foglio",
      success: "Riga rimossa",
    },
    delete: {
      title: "Elimina foglio",
      description: "Elimina un foglio misure con tutte le righe",
      success: "Foglio eliminato",
      consequence: "Le righe e le quantità andranno perse.",
    },
    pdf: {
      title: "Misure in PDF",
      description: "Il foglio in PDF con spazio per le due firme",
      success: "PDF creato",
      download: "Scarica PDF",
    },
    formulaErrors: {
      empty: "{{field}}: inserisci un numero o una formula.",
      character:
        "{{field}}: «{{found}}» al carattere {{position}} non è valido.",
      number:
        "{{field}}: «{{found}}» non è un numero. Una sola virgola o punto, senza separatore delle migliaia.",
      incomplete: "{{field}}: manca un numero alla fine.",
      bracket: "{{field}}: parentesi non chiusa al carattere {{position}}.",
      divideByZero: "{{field}}: divisione per zero al carattere {{position}}.",
      tooLarge: "{{field}}: formula o risultato troppo grande.",
      notPositive:
        "Non resta nulla: le detrazioni sono pari o superiori alla misura.",
    },
    errors: {
      billedRow: "Questa riga è in fattura. Annullala per modificarla.",
      orderOrProject: "Scegli un ordine o un progetto.",
      foreignLine:
        "Questa posizione non appartiene all’ordine o progetto del foglio.",
      descriptionRequired: "Scrivi cosa misuri o scegli una posizione.",
      nothingMeasured: "Per questo ordine non è ancora stato misurato nulla.",
      belowInvoiced:
        "{{position}}: già fatturati {{invoiced}}, più dei {{measured}} misurati. Prima annulla o rettifica la fattura.",
    },
    invoice: {
      mode: "Quantità misurate",
      final: "La misurazione è completa",
      finalHelp:
        "Le posizioni misurate risultano saldate, anche sotto la quantità ordinata, e gli acconti vengono detratti. Disattiva per una fattura parziale.",
      note: "Quantità secondo le misure:",
      noteLine: "{{position}}: misurato {{measured}}, ordinato {{ordered}}",
      now: "Fatturato ora",
      invoiced: "Fatturato",
    },
  },
};
