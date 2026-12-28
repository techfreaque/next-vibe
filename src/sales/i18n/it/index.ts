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
      title: "Controlli l'ordine",
      description: "Alcuni valori mancano o non rientrano nei limiti.",
    },
    unauthorized: {
      title: "Accesso richiesto",
      description: "Acceda per gestire gli ordini di vendita.",
    },
    forbidden: {
      title: "Accesso negato",
      description: "Il Suo ruolo in questa azienda non lo consente.",
    },
    notFound: {
      title: "Ordine non trovato",
      description: "L'ordine non esiste o appartiene a un'altra azienda.",
    },
    conflict: {
      title: "Non possibile in questo stato",
      description:
        "L'ordine è stato modificato nel frattempo. Lo ricarichi e riprovi.",
    },
    server: {
      title: "Errore del server",
      description: "Non è stato possibile salvare l'ordine. Riprovi.",
    },
    unknown: {
      title: "Errore imprevisto",
      description: "Qualcosa è andato storto. Riprovi.",
    },
    network: {
      title: "Nessuna connessione",
      description: "Controlli la connessione e riprovi.",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Prima salvi o annulli le modifiche.",
    },
    invalidReference:
      "Cliente, indirizzo di consegna, magazzino o articolo non appartengono a questa azienda.",
    invalidLine:
      "Ogni riga richiede una descrizione, una quantità maggiore di 0, un prezzo pari o superiore a 0, uno sconto da 0 a 100 % e un'aliquota IVA da 0 a 100 %.",
    invalidCurrency: "Questa valuta non è supportata in fattura.",
    notDraft: "Si possono modificare solo gli ordini in bozza.",
    notOpen:
      "Prima confermi l'ordine. Un ordine annullato non si può consegnare né fatturare.",
    noLines: "Aggiunga almeno una riga prima di confermare.",
    cancelBlocked:
      "La merce è già stata consegnata o fatturata. L'annullamento non è più possibile.",
    overDelivery: "Non può consegnare più di quanto resta aperto sulla riga.",
    noWarehouse: "Scelga il magazzino da cui parte la merce.",
    insufficientStock:
      "Giacenza insufficiente in magazzino per questa consegna.",
    noCogsAccounts:
      "Prima di consegnare articoli a magazzino, imposti un conto per il costo del venduto e un conto rimanenze.",
    posting:
      "Non è stato possibile registrare il costo del venduto. Verifichi che il periodo contabile sia aperto.",
    nothingToInvoice: "Su questo ordine non c'è ancora nulla da fatturare.",
    overInvoice: "Non può fatturare più di quanto resta aperto sulla riga.",
    downPaymentInvalid:
      "Indichi una percentuale di acconto maggiore di 0 oppure un importo fisso maggiore di 0, non entrambi.",
    downPaymentTooLarge:
      "Gli acconti supererebbero l'importo residuo dell'ordine.",
    finalNotPositive:
      "Dopo aver detratto gli acconti, questa fattura sarebbe pari a 0 o inferiore. Fatturi una quantità maggiore.",
    deliveryReplay:
      "Questo ID consegna è già stato usato con quantità diverse.",
  },
  fields: {
    companyId: {
      label: "Azienda",
      description: "L'azienda che vende.",
      placeholder: "Scelga l'azienda",
    },
    orderId: {
      label: "Ordine di vendita",
      description: "L'ordine su cui lavorare.",
    },
    partnerId: {
      label: "Cliente",
      description: "Il cliente dai Suoi contatti.",
      placeholder: "Scelga il cliente",
    },
    deliveryPartnerId: {
      label: "Indirizzo di consegna",
      description:
        "Consegna a un altro indirizzo del cliente. Se vuoto, si consegna all'indirizzo del cliente.",
      placeholder: "Come il cliente",
    },
    warehouseId: {
      label: "Spedito da",
      description: "Il magazzino che consegna gli articoli a magazzino.",
      placeholder: "Scelga il magazzino",
    },
    currency: {
      label: "Valuta",
      description:
        "Valuta di prezzi e fatture. Se vuoto, vale la valuta aziendale.",
      placeholder: "Valuta aziendale",
    },
    commitmentDate: {
      label: "Data di consegna",
      description: "La data promessa al cliente.",
      placeholder: "Scelga una data",
    },
    customerReference: {
      label: "Riferimento cliente",
      description: "Il numero d'ordine del cliente, stampato in fattura.",
      placeholder: "es. Ordine 4711",
    },
    paymentTermsDays: {
      label: "Termini di pagamento (giorni)",
      description:
        "Giorni alla scadenza delle fatture. Se vuoto, valgono i termini del cliente.",
      placeholder: "es. 30",
    },
    notes: {
      label: "Note",
      description: "Note interne sull'ordine.",
      placeholder: "Facoltativo",
    },
    lines: {
      replaceDescription:
        "Il nuovo elenco completo delle righe. Da omettere per tenere quelle salvate.",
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
        "Prezzo netto unitario prima dello sconto. Dopo aver scelto un prodotto lasci vuoto per usare il listino del cliente.",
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
        "Invii di nuovo lo stesso ID per ripetere una consegna senza duplicati.",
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
      description: "Se vuoto, valgono i termini di pagamento dell'ordine.",
      placeholder: "Scelga una data",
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
      "Inserisca cosa ha ordinato il cliente, con prezzi, sconti e IVA. Resta una bozza finché non lo conferma.",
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
      "Ordini di vendita per cliente, stato di consegna e di fatturazione.",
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
      noLines: "Nessuna riga. Aggiunga il primo articolo o servizio.",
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
      "Modifichi cliente, date, condizioni o note di un ordine in bozza.",
    success: {
      title: "Ordine salvato",
      description: "Le modifiche sono salvate.",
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
    description: "Aggiunga un articolo o un servizio a un ordine in bozza.",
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
    description: "Rimuova una riga da un ordine in bozza.",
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
      "Confermi un ordine in bozza. Le righe vengono bloccate e l'ordine è pronto per consegna e fatturazione.",
    success: {
      title: "Ordine confermato",
      description: "Ora può consegnarlo e fatturarlo.",
    },
    widget: {
      consequence:
        "Righe e prezzi vengono bloccati. Da qui partono consegne e fatture.",
      blocked:
        "Si possono confermare solo ordini in bozza con almeno una riga.",
    },
  },
  orderCancel: {
    title: "Annulla ordine",
    titleShort: "Annulla",
    description: "Annulli un ordine che non ha ancora consegne né fatture.",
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
      "Consegni tutte o parte delle quantità aperte. La merce esce dal magazzino e il costo del venduto viene registrato.",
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
      "Crei una bozza di fattura per quantità consegnate, un acconto o quantità scelte. Gli acconti vengono detratti nella fattura di saldo.",
    success: {
      title: "Bozza di fattura creata",
      description: "La controlli e la invii dalla fattura.",
    },
    widget: {
      submit: "Crea bozza di fattura",
      openInvoice: "Apri fattura",
      open: "aperto",
      downPaymentDeduction: "Acconto detratto",
      downPaymentLine: "Acconto",
      downPaymentHint:
        "Inserisca una percentuale o un importo netto fisso. L'IVA si aggiunge secondo le aliquote dell'ordine.",
      nothingOpen: "Niente da fatturare.",
    },
  },
};
