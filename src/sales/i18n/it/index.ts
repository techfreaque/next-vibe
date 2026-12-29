import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Vendite",
  tags: {
    sales: "Vendite",
    order: "Ordine di vendita",
    delivery: "Consegna",
    invoice: "Fattura",
  },
  enums: {
    orderStatus: {
      draft: "Bozza",
      confirmed: "Confermato",
      partiallyDelivered: "Consegnato in parte",
      delivered: "Consegnato",
      cancelled: "Annullato",
    },
    invoiceStatus: {
      nothing: "Niente da fatturare",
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
      open: "aperto",
      submit: "Registra consegna",
      nothingOpen: "L'ordine è stato consegnato per intero.",
      consequence:
        "Gli articoli a magazzino escono al costo medio ponderato. L'importo viene registrato come costo del venduto.",
    },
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
};
