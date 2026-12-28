import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    requisitionStatus: {
      submitted: "In attesa di approvazione",
      approved: "Approvata",
      rejected: "Respinta",
      sourcing: "Preventivi richiesti",
      ordered: "Ordinata",
      cancelled: "Annullata",
    },
    requisitionDecision: {
      approve: "Approva",
      reject: "Respingi",
      cancel: "Ritira la richiesta",
    },
    convertTarget: {
      order: "Ordine d'acquisto",
      rfq: "Richiesta di offerta",
    },
    rfqStatus: {
      open: "Aperta",
      awarded: "Aggiudicata",
      cancelled: "Annullata",
    },
    rfqVendorStatus: {
      invited: "Invitato",
      quoted: "Offerta ricevuta",
      declined: "Ha rinunciato",
    },
    vendorRating: {
      good: "Buono",
      watch: "Da monitorare",
      atRisk: "A rischio",
      noData: "Dati insufficienti",
    },
  },
  tags: {
    purchasing: "acquisti",
    requisitions: "richieste di acquisto",
    rfqs: "offerte",
    performance: "valutazione fornitori",
  },
  requisitions: {
    list: {
      title: "Richieste di acquisto",
      titleShort: "Richieste",
      description:
        "Cosa vuole comprare il team, chi lo approva e com'è andata a finire.",
      success: "Richieste di acquisto caricate",
      show: "Mostra richieste",
      new: "Nuova richiesta",
      empty: "Nessuna richiesta di acquisto",
      emptyMessage:
        "Le richieste compaiono qui appena qualcuno chiede di comprare qualcosa.",
      open: "Apri",
    },
    create: {
      title: "Nuova richiesta di acquisto",
      titleShort: "Nuova richiesta",
      description:
        "Scrivi cosa ti serve e perché. Un titolare o un amministratore la approva prima di ordinare.",
      success: "Richiesta inviata",
      submit: "Invia per l'approvazione",
      next: "Ora decide un titolare o un amministratore.",
      what: "Cosa ti serve",
      addLine: "Aggiungi articolo",
      removeLine: "Rimuovi articolo",
    },
    detail: {
      title: "Richiesta di acquisto",
      titleShort: "Richiesta",
      description:
        "Ordini da un fornitore oppure chieda prima i prezzi a più fornitori.",
      success: "Richiesta di acquisto caricata",
      toOrder: "Crea ordine d'acquisto",
      toRfq: "Chiedi offerte",
      openOrder: "Apri ordine",
      openRfq: "Apri richiesta di offerta",
      waiting:
        "In attesa di un titolare o di un amministratore. Non puoi approvare una tua richiesta.",
    },
    decide: {
      title: "Decidi sulla richiesta",
      titleShort: "Decisione",
      description:
        "Approva o respingi la richiesta. Se la respingi, scrivi un motivo che il richiedente possa leggere.",
      success: "Decisione salvata",
      submit: "Salva decisione",
    },
    convert: {
      title: "Trasforma in ordine",
      titleShort: "Passo successivo",
      description:
        "Ordina subito da un fornitore, oppure confronta prima i prezzi di più fornitori.",
      success: "Creato",
      submit: "Crea",
      orderNext:
        "L'ordine d'acquisto è una bozza. Controllalo e invialo al fornitore.",
      rfqNext:
        "Invita i fornitori e inserisci i prezzi man mano che rispondono.",
    },
  },
  rfqs: {
    list: {
      title: "Richieste di offerta",
      titleShort: "Richieste di offerta",
      description:
        "Chiedi i prezzi a più fornitori, confronta le risposte e ordina dal migliore.",
      success: "Richieste di offerta caricate",
      show: "Mostra richieste di offerta",
      new: "Nuova richiesta di offerta",
      empty: "Nessuna richiesta di offerta",
      emptyMessage:
        "Creane una o parti da una richiesta di acquisto approvata.",
      open: "Apri",
    },
    create: {
      title: "Nuova richiesta di offerta",
      titleShort: "Nuova richiesta di offerta",
      description:
        "Elenca cosa vuoi far quotare. Poi invita i fornitori e registra ogni risposta.",
      success: "Richiesta di offerta creata",
      submit: "Crea richiesta di offerta",
      next: "Ora invita i fornitori.",
      what: "Cosa far quotare",
      addLine: "Aggiungi articolo",
      removeLine: "Rimuovi articolo",
    },
    detail: {
      title: "Richiesta di offerta",
      titleShort: "Richiesta di offerta",
      description:
        "Fornitori invitati, le loro risposte e i prezzi articolo per articolo.",
      success: "Richiesta di offerta caricata",
      invite: "Invita fornitore",
      compare: "Mostra confronto",
      compareAndAward: "Confronta e aggiudica",
      enterQuote: "Inserisci offerta",
      updateQuote: "Aggiorna offerta",
      noVendors:
        "Nessun fornitore invitato. Invitane almeno due per confrontare i prezzi.",
    },
    invite: {
      title: "Invita fornitore",
      titleShort: "Fornitore",
      description:
        "Aggiunge un fornitore alla richiesta di offerta. Mandagli l'elenco degli articoli come fai di solito.",
      success: "Fornitore invitato",
      submit: "Invita",
    },
    quote: {
      title: "Registra offerta",
      titleShort: "Risposta del fornitore",
      description:
        "Inserisci i prezzi che ti ha mandato il fornitore. Se salvi di nuovo, la risposta precedente viene sostituita.",
      success: "Offerta salvata",
      submit: "Salva offerta",
    },
    compare: {
      title: "Confronto offerte",
      titleShort: "Confronto",
      description:
        "Offerte complete e ancora valide, in classifica per prezzo, tempi di consegna e affidabilità del fornitore.",
      success: "Confronto caricato",
      recalculate: "Ricalcola",
      award: "Aggiudica",
      awardTo: "Aggiudica a",
      expired: "scaduta",
      partial: "{{count}} articoli quotati",
      noneComplete:
        "Nessuna offerta copre ancora tutti gli articoli, quindi non si può fare una classifica.",
      empty: "Ancora nessuna risposta",
      emptyMessage:
        "Prima inserisci le offerte dei fornitori nella richiesta di offerta.",
      changeWeights: "Cambiare ciò che conta di più",
    },
    award: {
      title: "Aggiudica offerta",
      titleShort: "Aggiudicazione",
      description:
        "Crea una bozza di ordine d'acquisto ai prezzi offerti e chiude la richiesta di offerta.",
      success: "Aggiudicata",
      submit: "Aggiudica e crea ordine",
      next: "{{count}} prezzi salvati nel listino del fornitore.",
    },
  },
  performance: {
    title: "Affidabilità fornitori",
    titleShort: "Valutazione fornitori",
    description:
      "Quanto ogni fornitore consegna in tempo, evade gli ordini per intero, fattura giusto e risponde alle richieste di offerta.",
    success: "Affidabilità fornitori caricata",
    show: "Mostra",
    editRules: "Regole di punteggio",
    empty: "Nessuna attività dei fornitori",
    emptyMessage:
      "I punteggi compaiono quando nel periodo ci sono ordini inviati, ricevuti o fatturati.",
    rulesSummary:
      "Puntualità {{onTime}}, completezza {{fill}}, fatturazione {{bill}}, offerte {{response}}",
    thresholds: "A rischio sotto {{atRisk}}, da monitorare sotto {{watch}}",
    filter: "Filtro",
  },
  rules: {
    title: "Regole di punteggio fornitori",
    titleShort: "Regole",
    description:
      "I pesi stabiliscono quanto conta ogni criterio. Conta solo il rapporto tra loro.",
    success: "Regole di punteggio salvate",
    submit: "Salva regole",
    supplierSection: "Punteggio fornitore",
    quoteSection: "Confronto offerte",
  },
  fields: {
    companyId: "Azienda",
    status: "Stato",
    mine: "Solo le mie richieste",
    requisitions: "Richieste di acquisto",
    requisitionNumber: "Richiesta",
    title: "Titolo",
    titlePlaceholder: "es. Portatili per il nuovo team di assistenza",
    requestedBy: "Richiesto da",
    neededBy: "Serve entro",
    estimatedTotal: "Totale stimato",
    result: "Esito",
    justification: "Perché serve",
    justificationHint: "Aiuta chi approva a decidere in fretta.",
    datePlaceholder: "AAAA-MM-GG",
    suggestedVendor: "Fornitore preferito",
    suggestedVendorHint:
      "Facoltativo. Viene usato quando la richiesta diventa un ordine.",
    currency: "Valuta",
    currencyHint: "Se vuoto, si usa la valuta dell'azienda.",
    lines: "Articoli",
    item: "Articolo",
    quantity: "Quantità",
    unit: "Unità",
    estimatedUnitPrice: "Prezzo unitario stimato",
    product: "Prodotto",
    decidedBy: "Deciso da",
    decision: "Decisione",
    decisionNote: "Motivo",
    decisionNoteHint: "Obbligatorio se respingi.",
    target: "Passo successivo",
    targetHint:
      "Un ordine d'acquisto a un fornitore, o una richiesta di offerta a più fornitori.",
    vendor: "Fornitore",
    vendorConvertHint:
      "Obbligatorio per un ordine d'acquisto. Per una richiesta di offerta questo fornitore viene invitato.",
    responseDue: "Risposte entro",
    responseDueHint: "Ultimo giorno utile per le risposte dei fornitori.",
    documentNumber: "Numero",
    rfqs: "Richieste di offerta",
    rfqNumber: "Richiesta di offerta",
    answers: "Risposte",
    awardedVendor: "Aggiudicata a",
    rfqNotes: "Note per i fornitori",
    rfqNotesHint:
      "Indirizzo di consegna, specifiche, tutto ciò che incide sul prezzo.",
    vendors: "Fornitori",
    vendorsHint:
      "ID dei fornitori da invitare subito. Puoi invitarli anche più tardi.",
    invited: "Invitati",
    inviteHint: "Solo fornitori attivi di questa azienda.",
    quoteVendorHint: "Un fornitore non invitato viene aggiunto in automatico.",
    declined: "Il fornitore ha rinunciato",
    declinedHint: "Spunta se il fornitore non farà un'offerta.",
    validUntil: "Valida fino al",
    leadTimeDays: "Giorni di consegna",
    leadTimeHint: "Giorni dall'ordine alla consegna.",
    prices: "Prezzi unitari",
    pricesHint:
      "Un prezzo per articolo. Lascia vuoto un articolo se il fornitore non l'ha quotato.",
    quoteNotes: "Note",
    quoteTotal: "Totale",
    quotedLines: "Articoli quotati",
    revision: "Revisione",
    priceWeight: "Prezzo",
    leadTimeWeight: "Tempi di consegna",
    performanceWeight: "Storico",
    weightHint: "Se vuoto, valgono le regole di punteggio dell'azienda.",
    weights: "Pesi",
    rankings: "Classifica",
    bestPerLine: "Miglior prezzo per articolo",
    recommended: "Consigliato",
    score: "Punteggio",
    unitPrice: "Prezzo unitario",
    amount: "Importo",
    awardVendorHint: "Il fornitore la cui offerta vince.",
    savePrices: "Salva i prezzi nel listino",
    savePricesHint:
      "I prezzi offerti per i prodotti a catalogo diventano i prezzi di questo fornitore.",
    awardNote: "Nota",
    awardNoteHint:
      "Perché ha vinto questo fornitore. Resta sulla richiesta di offerta.",
    pricesSaved: "Prezzi salvati",
    from: "Dal",
    fromHint: "Se vuoto, gli ultimi dodici mesi.",
    to: "Al",
    vendorFilterHint: "Se vuoto, tutti i fornitori con attività.",
    series: "Per mese",
    rules: "Regole di punteggio",
    period: "Periodo",
    thresholds: "Soglie di valutazione",
    rating: "Valutazione",
    onTimeRate: "Puntuali",
    fillRate: "Complete",
    billAccuracyRate: "Fatture corrette",
    responseRate: "Offerte inviate",
    avgLeadTimeDays: "Giorni medi di consegna",
    orders: "Ordini / consegne",
    month: "Mese",
    deliveries: "Consegne",
    onTimeWeight: "Peso della puntualità",
    fillRateWeight: "Peso delle consegne complete",
    billAccuracyWeight: "Peso delle fatture corrette",
    responseWeight: "Peso delle risposte alle richieste di offerta",
    atRiskBelow: "A rischio sotto il punteggio",
    watchBelow: "Da monitorare sotto il punteggio",
    quotePriceWeight: "Peso del prezzo",
    quoteLeadTimeWeight: "Peso dei tempi di consegna",
    quotePerformanceWeight: "Peso dello storico",
    fromProducts: "Dai Suoi prodotti",
  },
  errors: {
    validation: {
      title: "Controlla i dati",
      description: "Alcuni campi mancano o non sono validi.",
    },
    network: {
      title: "Errore di rete",
      description: "Il server non è raggiungibile. Riprova.",
    },
    unauthorized: {
      title: "Accesso richiesto",
      description: "Accedi per continuare.",
    },
    forbidden: {
      title: "Accesso negato",
      description: "Non hai il ruolo necessario in questa azienda.",
    },
    notFound: {
      title: "Non trovato",
      description:
        "Questa richiesta non esiste o appartiene a un'altra azienda.",
    },
    server: {
      title: "Qualcosa è andato storto",
      description: "La modifica non è stata salvata. Riprova.",
    },
    unknown: {
      title: "Errore imprevisto",
      description: "È successo qualcosa di imprevisto. Riprova.",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Hai modifiche non ancora salvate.",
    },
    conflict: {
      title: "Non possibile ora",
      description:
        "Il record è cambiato o non è nello stato giusto. Ricarica e riprova.",
    },
    noLines: "Aggiungi almeno un articolo.",
    vendorInvalid:
      "Questo fornitore non appartiene all'azienda o non è attivo.",
    productInvalid: "Uno dei prodotti non appartiene all'azienda.",
    approverOnly: "Può farlo solo un titolare o un amministratore.",
    selfApproval:
      "Non puoi approvare o respingere una tua richiesta. Chiedi a un altro titolare o amministratore.",
    notWaiting: "Questa richiesta non è più in attesa di decisione.",
    reasonRequired: "Indica un motivo, così il richiedente sa cosa cambiare.",
    requisitionClosed: "Questa richiesta è già chiusa.",
    notApproved: "Si possono ordinare solo le richieste approvate.",
    vendorRequired: "Scegli un fornitore per l'ordine d'acquisto.",
    priceMissing:
      "Manca il prezzo per {{item}}. Aggiungi prima una stima o un prezzo del fornitore.",
    amountOutOfRange: "L'importo di una riga è troppo alto.",
    rfqClosed: "Questa richiesta di offerta è chiusa.",
    lineInvalid:
      "Un prezzo si riferisce a un articolo che non è in questa richiesta di offerta.",
    noPrices:
      "Inserisci almeno un prezzo, oppure segna che il fornitore ha rinunciato.",
    quoteIncomplete:
      "Può vincere solo un fornitore che ha quotato tutti gli articoli.",
    rangeInvalid: "La data di inizio è successiva alla data di fine.",
    weightsZero: "In ogni gruppo almeno un peso deve essere maggiore di 0.",
    thresholdOrder:
      'La soglia "a rischio" non può superare la soglia "da monitorare".',
  },
};
