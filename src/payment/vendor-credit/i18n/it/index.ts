import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Note di credito fornitori",
  tags: {
    vendorCredit: "Note di credito fornitori",
    ap: "Debiti verso fornitori",
  },
  enums: {
    status: {
      draft: "Bozza",
      posted: "Registrata",
      voided: "Annullata",
    },
    allocationKind: {
      bill: "Compensata con fattura",
      refund: "Rimborso",
    },
  },
  errors: {
    validation: {
      title: "Controlla la nota di credito",
      description: "Alcuni valori mancano o non sono validi.",
    },
    network: {
      title: "Nessuna connessione",
      description: "Controlla la connessione e riprova.",
    },
    unauthorized: {
      title: "Accesso richiesto",
      description: "Accedi per gestire le note di credito dei fornitori.",
    },
    forbidden: {
      title: "Accesso negato",
      description:
        "Il tuo ruolo in questa azienda non consente questa operazione.",
    },
    notFound: {
      title: "Nota di credito non trovata",
      description:
        "La nota di credito non esiste o appartiene a un'altra azienda.",
    },
    server: {
      title: "Errore del server",
      description: "Non è stato possibile salvare la nota di credito. Riprova.",
    },
    unknown: {
      title: "Errore imprevisto",
      description: "Qualcosa è andato storto. Riprova.",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Prima salva o annulla le modifiche.",
    },
    conflict: {
      title: "Non possibile in questo stato",
      description: "La nota di credito è cambiata. Ricaricala e riprova.",
    },
    notDraft: "Si possono modificare solo le note di credito in bozza.",
    notPosted: "Prima registra la nota di credito.",
    noLines: "Aggiungi almeno una riga con un importo maggiore di 0.",
    supplierRequired: "Scegli un fornitore o inserisci la sua ragione sociale.",
    vendorNotFound: "Questo fornitore non appartiene all'azienda.",
    billNotCreditable:
      "Si possono stornare solo fatture passive approvate o pagate di questa azienda.",
    billLineMismatch: "Questa riga non è presente nella fattura stornata.",
    lineLimit:
      "Si stornerebbe più di quanto resta sulla riga della fattura (quantità o importo).",
    unitPriceTooHigh:
      "Il prezzo unitario stornato non può superare quello della fattura.",
    invalidLine:
      "Ogni riga richiede una descrizione, una quantità maggiore di 0, un prezzo pari o superiore a 0 e un'aliquota tra 0 e 100 %.",
    accountRequired:
      "Le righe senza riga di fattura richiedono un conto di costo, di magazzino o di merci ricevute.",
    invalidAccount:
      "Usa un conto attivo di costo, magazzino, risconti attivi, immobilizzazioni o merci ricevute di questa azienda.",
    invalidProduct: "Questo prodotto non è nel catalogo di questa azienda.",
    lineNotFound: "Questa riga non è presente nella nota di credito.",
    originalPosting:
      "Impossibile leggere la registrazione della fattura stornata. Controlla la scrittura contabile della fattura.",
    missingRate:
      "Manca il tasso di cambio di questa valuta alla data di emissione. Inserisci prima il cambio.",
    posting:
      "Impossibile registrare la nota di credito. Verifica che il periodo contabile sia aperto e che i conti esistano.",
    billNotOpen: "Su questa fattura non resta nulla da saldare.",
    vendorMismatch: "La fattura appartiene a un altro fornitore.",
    currencyMismatch: "La fattura è in un'altra valuta.",
    amountTooHigh:
      "L'importo supera il residuo della nota di credito o della fattura.",
    amountInvalid:
      "Inserisci un importo maggiore di 0 con al massimo 2 decimali.",
    refundAccount:
      "Scegli un conto bancario o di cassa attivo di questa azienda.",
    liveAllocations:
      "Prima annulla le compensazioni e i rimborsi di questa nota di credito.",
    alreadyReversed: "Questa compensazione è già stata annullata.",
    voidClosedPeriod:
      "La nota di credito è registrata in un periodo chiuso e non si può annullare. Registra la correzione come nuova fattura o nota di credito del fornitore nel periodo corrente.",
    noPeriod: "Nessun periodo contabile aperto per questa data.",
    alreadyVoided: "Questa nota di credito è già annullata.",
  },
  fields: {
    companyId: {
      label: "Azienda",
      description: "L'azienda che ha ricevuto la nota di credito.",
      placeholder: "Scegli un'azienda",
    },
    creditNoteId: {
      label: "Nota di credito",
      description: "La nota di credito del fornitore.",
      placeholder: "Scegli una nota di credito",
    },
    originalBillId: {
      label: "Fattura stornata",
      description:
        "La fattura del fornitore che questa nota di credito rettifica. Le righe vengono prese da lì.",
      placeholder: "Scegli la fattura",
    },
    vendorId: {
      label: "Fornitore",
      description: "Il fornitore che ha emesso la nota di credito.",
      placeholder: "Scegli un fornitore",
    },
    supplierName: {
      label: "Ragione sociale fornitore",
      description: "Come riportata sulla nota di credito.",
      placeholder: "Fornitore S.r.l.",
    },
    supplierVatNumber: {
      label: "Partita IVA fornitore",
      description: "La partita IVA del fornitore, se indicata.",
      placeholder: "IT12345678901",
    },
    creditNoteNumber: {
      label: "Numero nota di credito",
      description: "Il numero assegnato dal fornitore.",
      placeholder: "NC-2026-014",
    },
    issueDate: {
      label: "Data di emissione",
      description:
        "La data sulla nota di credito. La registrazione usa questa data.",
    },
    currency: {
      label: "Valuta",
      description: "La valuta della nota di credito.",
      placeholder: "EUR",
    },
    reason: {
      label: "Causale",
      description:
        "Perché il fornitore ti riconosce un credito: reso, riduzione di prezzo, premio.",
      placeholder: "2 sedie rese perché danneggiate",
    },
    lines: {
      label: "Righe",
      description:
        "Cosa viene stornato. Con una fattura, lascia vuoto per stornare tutto ciò che resta aperto.",
    },
    originalBillLineId: {
      label: "Riga fattura",
      description: "La riga della fattura stornata da questa riga.",
    },
    description: {
      label: "Descrizione",
      description: "Cosa viene stornato.",
      placeholder: "Premio Q4",
    },
    accountId: {
      label: "Conto",
      description:
        "Il conto da stornare. Vuoto su una riga di fattura: il conto usato dalla fattura.",
      placeholder: "Scegli un conto",
    },
    productId: {
      label: "Articolo",
      description: "L'articolo, se presente.",
    },
    quantity: {
      label: "Quantità",
      description: "Quante unità vengono stornate.",
    },
    unitPrice: {
      label: "Prezzo unitario (netto)",
      description:
        "Prezzo netto per unità. Vuoto su una riga di fattura: il prezzo della fattura.",
    },
    taxRate: {
      label: "Aliquota IVA",
      description: "In forma decimale, 0,22 per 22 %.",
    },
    lineId: {
      label: "Riga",
      description: "La riga della nota di credito da eliminare.",
    },
    billId: {
      label: "Fattura",
      description:
        "Una fattura aperta dello stesso fornitore e nella stessa valuta.",
      placeholder: "Scegli la fattura",
    },
    amount: {
      label: "Importo",
      description: "Importo nella valuta della nota di credito.",
    },
    accountNodeId: {
      label: "Conto bancario",
      description:
        "Dove è arrivato il rimborso. Vuoto: il conto bancario principale.",
      placeholder: "Scegli un conto bancario",
    },
    refundDate: {
      label: "Data del rimborso",
      description: "Quando sono arrivati i soldi.",
    },
    allocationId: {
      label: "Compensazione",
      description: "La compensazione o il rimborso da annullare.",
    },
    search: {
      label: "Cerca",
      description: "Numero, fornitore o causale.",
      placeholder: "Cerca note di credito",
    },
    status: {
      label: "Stato",
      description: "Filtra per stato.",
      placeholder: "Tutti gli stati",
    },
    openOnly: {
      label: "Non del tutto utilizzate",
      description: "Solo note di credito registrate con un residuo.",
    },
    page: {
      label: "Pagina",
      description: "Numero di pagina.",
    },
    pageSize: {
      label: "Per pagina",
      description: "Note di credito per pagina.",
    },
  },
  response: {
    id: "ID",
    creditNoteNumber: "Numero",
    supplierName: "Fornitore",
    supplierVatNumber: "Partita IVA",
    issueDate: "Data",
    currency: "Valuta",
    status: "Stato",
    subtotal: "Imponibile",
    taxAmount: "IVA",
    total: "Totale",
    remaining: "Residuo",
    allocated: "Utilizzato",
    reason: "Causale",
    originalBillNumber: "Fattura stornata",
    journalEntryNumber: "Scrittura",
    canWrite: "Modificabile",
    count: "Note di credito",
    postedAt: "Registrata il",
    voidedAt: "Annullata il",
    allocationKind: "Tipo",
    billNumber: "Fattura",
    amount: "Importo",
    allocatedAt: "Data",
    reversedAt: "Annullata il",
    billOpenAmount: "Residuo fattura",
  },
  create: {
    title: "Nuova nota di credito fornitore",
    titleShort: "Nuova nota di credito",
    description:
      "Registra una nota di credito ricevuta da un fornitore: da una fattura o come premio libero.",
    success: {
      title: "Nota di credito salvata in bozza",
      description: "Controlla le righe, poi registrala in contabilità.",
    },
    widget: {
      fromBill: "Da una fattura",
      free: "Nota libera (premio, riduzione di prezzo)",
      billLines: "Righe della fattura",
      creditQuantity: "Quantità accreditata",
      left: "Residuo",
      addLine: "Aggiungi riga",
      removeLine: "Rimuovi",
      submit: "Salva bozza",
      openNote: "Apri nota di credito",
      back: "Indietro",
      emptyLinesHint:
        "Indica quante unità accredita il fornitore. Se lasci tutto vuoto, viene accreditato l'intero importo residuo della fattura.",
      more: "Valuta e partita IVA",
      otherRate: "Altra aliquota",
    },
  },
  update: {
    title: "Modifica nota di credito",
    titleShort: "Modifica",
    description: "Modifica numero, data, partita IVA o causale di una bozza.",
    success: {
      title: "Nota di credito aggiornata",
      description: "La bozza è stata salvata.",
    },
    widget: {
      submit: "Salva",
    },
  },
  lineAdd: {
    title: "Aggiungi riga alla nota di credito",
    titleShort: "Aggiungi riga",
    description: "Aggiungi una riga a una nota di credito fornitore in bozza.",
    success: {
      title: "Riga aggiunta",
      description: "I totali sono stati aggiornati.",
    },
    widget: {
      submit: "Aggiungi riga",
    },
  },
  lineRemove: {
    title: "Rimuovi riga dalla nota di credito",
    titleShort: "Rimuovi riga",
    description: "Rimuovi una riga da una nota di credito fornitore in bozza.",
    success: {
      title: "Riga rimossa",
      description: "I totali sono stati aggiornati.",
    },
    widget: {
      consequence: "La riga viene eliminata dalla bozza.",
      submit: "Rimuovi riga",
    },
  },
  post: {
    title: "Registra nota di credito",
    titleShort: "Registra",
    description:
      "Registra la nota di credito: i debiti verso fornitori calano, costo e IVA a credito vengono stornati.",
    success: {
      title: "Nota di credito registrata",
      description:
        "I debiti verso fornitori sono calati. Il credito residuo è stato compensato con la fattura.",
    },
    widget: {
      consequence:
        "L'importo che devi al fornitore diminuisce. Anche il costo e l'IVA a credito si riducono dello stesso importo. Se la fattura è ancora aperta, la nota di credito viene applicata subito.",
      stockHint:
        "Una nota di credito non modifica il magazzino. Registra la merce resa come movimento di magazzino.",
      submit: "Registra",
    },
  },
  allocate: {
    title: "Compensa il credito con una fattura",
    titleShort: "Compensa con fattura",
    description:
      "Compensa il credito residuo con una fattura aperta dello stesso fornitore.",
    success: {
      title: "Credito compensato con la fattura",
      description: "Il residuo della fattura è calato.",
    },
    widget: {
      consequence:
        "L’importo aperto della fattura scende di questa cifra. Quando non resta nulla, risulta pagata.",
      submit: "Compensa",
    },
  },
  refund: {
    title: "Registra rimborso del fornitore",
    titleShort: "Rimborso",
    description: "Il fornitore ti ha restituito il credito residuo.",
    success: {
      title: "Rimborso registrato",
      description:
        "L'importo risulta sul conto bancario nella tua contabilità.",
    },
    widget: {
      consequence:
        "Il denaro entra sul conto bancario e il credito verso questo fornitore scende dello stesso importo.",
      submit: "Registra rimborso",
    },
  },
  void: {
    title: "Annulla nota di credito",
    titleShort: "Annulla",
    description:
      "Annulla una nota di credito. Se è registrata, riceve una scrittura di storno.",
    success: {
      title: "Nota di credito annullata",
      description: "La registrazione è stata stornata.",
    },
    widget: {
      consequence:
        "La nota perde effetto e la sua registrazione viene stornata. Annulla prima le compensazioni con fatture e i rimborsi.",
      submit: "Annulla",
    },
  },
  allocationReverse: {
    title: "Annulla l’uso di questa nota",
    titleShort: "Annulla",
    description:
      "Annulla la compensazione con una fattura o un rimborso, così il credito torna libero.",
    success: {
      title: "Uso annullato",
      description: "Il credito è di nuovo disponibile.",
    },
    widget: {
      consequence:
        "Se la nota era usata su una fattura, questa torna aperta. Se era un rimborso, la registrazione sul conto bancario viene annullata.",
      submit: "Annulla",
    },
  },
  get: {
    title: "Nota di credito fornitore",
    titleShort: "Nota di credito",
    description:
      "Una nota di credito fornitore con righe, compensazioni e registrazioni.",
    success: {
      title: "Nota di credito caricata",
      description: "La nota di credito è stata caricata.",
    },
    widget: {
      select: "Apri",
      back: "Indietro",
      post: "Registra",
      edit: "Modifica",
      addLine: "Aggiungi riga",
      removeLine: "Rimuovi",
      allocate: "Compensa con fattura",
      refund: "Rimborso",
      void: "Annulla",
      reverse: "Annulla",
      openBill: "Apri fattura",
      openJournal: "Apri scrittura",
      supplier: "Fornitore",
      document: "Nota di credito",
      tabLines: "Righe",
      tabAllocations: "Usata per",
      noLines: "Ancora nessuna riga.",
      noAllocations: "Non ancora utilizzata.",
      colDescription: "Descrizione",
      colQuantity: "Qtà",
      colPrice: "Prezzo unitario",
      colTax: "IVA",
      colTotal: "Totale",
      accountFromBill: "Conto della fattura",
      noValue: "-",
      stockHint: "Una nota di credito non modifica il magazzino.",
    },
  },
  list: {
    title: "Note di credito fornitori",
    titleShort: "Note di credito",
    description:
      "Le note di credito dei fornitori: quanto è utilizzato e quanto resta.",
    success: {
      title: "Note di credito caricate",
      description: "L'elenco è stato caricato.",
    },
    widget: {
      create: "Nuova nota di credito",
      empty: "Ancora nessuna nota di credito fornitore.",
      presetOpen: "Non del tutto utilizzate",
      presetDrafts: "Bozze",
      noMatch: "Nessuna nota di credito con questo stato.",
    },
  },
  bill: {
    credited: "Stornato",
    creditNotes: "Note di credito",
    createCreditNote: "Crea nota di credito",
  },
};
