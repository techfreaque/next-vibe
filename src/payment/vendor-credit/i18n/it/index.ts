import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    collectionSummary: "Note di credito in questo elenco",
  },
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
      bill: "Compensazione con fattura fornitore",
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
      "Puoi stornare solo fatture fornitore approvate o già pagate di questa azienda.",
    billLineMismatch:
      "La riga non compare nella fattura fornitore selezionata.",
    billLimit: "Così accrediteresti più del totale della fattura.",
    lineLimit:
      "Si stornerebbe più di quanto resta sulla riga della fattura (quantità o importo).",
    unitPriceTooHigh:
      "Il prezzo unitario stornato non può superare quello della fattura.",
    invalidLine:
      "Ogni riga richiede una descrizione, una quantità maggiore di 0, un prezzo pari o superiore a 0 e un'aliquota tra 0 e 100 %.",
    accountRequired:
      "Per ogni riga senza una fattura di riferimento, scegli un conto di costo, di magazzino o di merci ricevute.",
    invalidAccount:
      "Usa un conto attivo di costo, magazzino, risconti attivi, immobilizzazioni o merci ricevute di questa azienda.",
    invalidProduct: "Questo prodotto non è nel catalogo di questa azienda.",
    lineNotFound: "Questa riga non è presente nella nota di credito.",
    originalPosting:
      "Impossibile leggere la registrazione contabile della fattura fornitore. Controllala prima di proseguire.",
    missingRate:
      "Inserisci il tasso di cambio per la valuta alla data di emissione.",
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
    alreadyReversed:
      "Questo movimento della nota di credito è già stato annullato.",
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
      label: "Fattura fornitore di riferimento",
      description:
        "La nota di credito rettifica questa fattura fornitore e ne riprende le righe.",
      placeholder: "Scegli la fattura fornitore",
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
        "Data di emissione della nota di credito, usata per la registrazione contabile.",
    },
    currency: {
      label: "Valuta",
      description: "La valuta della nota di credito.",
      placeholder: "EUR",
    },
    reason: {
      label: "Causale",
      description:
        "Motivo della nota di credito, per esempio un reso, una riduzione del prezzo o uno sconto a volume.",
      placeholder: "2 sedie rese perché danneggiate",
    },
    lines: {
      label: "Righe",
      description:
        "Indica le righe accreditate. Se hai scelto una fattura e lasci il campo vuoto, viene stornato tutto l’importo ancora accreditabile.",
    },
    originalBillLineId: {
      label: "Riga fattura",
      description:
        "Riga della fattura fornitore a cui si riferisce l’accredito.",
    },
    description: {
      label: "Descrizione",
      description: "Cosa viene stornato.",
      placeholder: "Sconto a volume del quarto trimestre",
    },
    accountId: {
      label: "Conto",
      description:
        "Conto su cui registrare lo storno. Se lasci il campo vuoto su una riga collegata, viene usato il conto della fattura.",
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
        "Prezzo netto unitario. Se lasci il campo vuoto su una riga collegata, viene usato il prezzo della fattura.",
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
      label: "Fattura fornitore",
      description:
        "Fattura da saldare dello stesso fornitore e nella stessa valuta.",
      placeholder: "Scegli la fattura fornitore",
    },
    amount: {
      label: "Importo",
      description: "Importo nella valuta della nota di credito.",
    },
    accountNodeId: {
      label: "Dove hai ricevuto il rimborso?",
      description:
        "Scegli il conto bancario o la cassa. Se lasci il campo vuoto, si usa il conto bancario principale.",
      placeholder: "Scegli un conto",
    },
    refundDate: {
      label: "Data del rimborso",
      description: "Data in cui hai ricevuto il rimborso.",
    },
    allocationId: {
      label: "Movimento della nota di credito",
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
      label: "Con credito residuo",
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
    remaining: "Credito residuo presso il fornitore",
    allocated: "Scalato dalle fatture",
    reason: "Causale",
    originalBillOpen: "Ancora da pagare su questa fattura",
    openAfterPosting: "Da pagare dopo la registrazione",
    originalBillNumber: "Fattura fornitore di riferimento",
    journalEntryNumber: "Registrazione contabile",
    canWrite: "Modificabile",
    count: "Note di credito",
    postedAt: "Registrata il",
    voidedAt: "Annullata il",
    allocationKind: "Tipo",
    billNumber: "Fattura fornitore",
    amount: "Importo",
    allocatedAt: "Data",
    reversedAt: "Annullata il",
    billOpenAmount: "Importo da saldare",
  },
  create: {
    title: "Nuova nota di credito fornitore",
    titleShort: "Nuova nota di credito",
    description:
      "Registra una nota di credito del fornitore collegata a una fattura oppure indipendente, per esempio per uno sconto a volume.",
    success: {
      title: "Nota di credito salvata in bozza",
      description: "Controlla le righe, poi registrala in contabilità.",
    },
    widget: {
      fromBill: "Da una fattura fornitore",
      free: "Voci aggiuntive",
      billLines: "Righe della fattura",
      creditQuantity: "Quantità accreditata",
      quantityLimit:
        "Inserisci al massimo {{quantity}}, la quantità in fattura.",
      left: "Residuo",
      addLine: "Aggiungi riga",
      removeLine: "Rimuovi",
      needsAmount: "Inserisci prima l'importo.",
      submit: "Salva bozza",
      openNote: "Apri nota di credito",
      back: "Indietro",
      emptyLinesHint: "Indica quante unità accredita il fornitore.",
      amountQuestion: "Quanto ti accredita il fornitore?",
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
      "Registra la nota di credito per ridurre il debito verso il fornitore e stornare il costo e l’IVA a credito.",
    success: {
      title: "Nota di credito registrata",
      description: "La nota di credito è ora contabilizzata.",
    },
    widget: {
      consequence:
        "La contabilizzazione scala il credito dal saldo della fattura collegata. Puoi registrare un rimborso o usare il credito residuo per un’altra fattura aperta.",
      paidConsequence:
        "La fattura è saldata. Dopo la contabilizzazione, puoi registrare il rimborso o usare il credito per un’altra fattura aperta.",
      stockHint:
        "Una nota di credito non modifica il magazzino. Registra la merce resa come movimento di magazzino.",
      submit: "Registra",
    },
  },
  allocate: {
    title: "Compensa il credito con una fattura",
    titleShort: "Compensa con fattura",
    description:
      "Usa il credito residuo per saldare in tutto o in parte una fattura dello stesso fornitore.",
    success: {
      title: "Credito compensato con la fattura",
      description: "L’importo ancora da saldare è diminuito.",
    },
    widget: {
      consequence:
        "L’importo applicato riduce quanto resta da saldare. Se il residuo arriva a zero, la fattura risulta pagata.",
      submit: "Compensa",
    },
  },
  refund: {
    title: "Registra rimborso del fornitore",
    titleShort: "Rimborso",
    description: "Il fornitore ti ha restituito il credito residuo.",
    success: {
      title: "Rimborso registrato",
      description: "Il rimborso è registrato sul conto che hai scelto.",
    },
    widget: {
      reference: "Riferimento dell’estratto conto (facoltativo)",
      amountLimit: "Inserisci al massimo {{amount}}.",
      account: "Dove hai ricevuto il denaro?",
      chooseAccount: "Scegli il conto bancario o la cassa",
      consequence:
        "Il rimborso riduce il credito presso il fornitore dello stesso importo.",
      submit: "Registra rimborso",
    },
  },
  void: {
    title: "Annulla nota di credito",
    titleShort: "Annulla",
    description:
      "Per annullare una nota di credito già registrata viene creata una registrazione contabile di storno.",
    success: {
      title: "Nota di credito annullata",
      description: "La registrazione è stata stornata.",
    },
    widget: {
      consequence:
        "L’annullamento storna la registrazione contabile della nota di credito. Prima annulla le compensazioni con fatture e i rimborsi.",
      submit: "Annulla",
    },
  },
  allocationReverse: {
    title: "Annulla un movimento della nota di credito",
    titleShort: "Annulla",
    description:
      "Annulla la compensazione con una fattura o il rimborso per rendere di nuovo disponibile il credito.",
    success: {
      title: "Movimento annullato",
      description: "Il credito è di nuovo disponibile.",
    },
    widget: {
      consequence:
        "Se il credito era stato usato su una fattura, l’importo torna da saldare. Se era un rimborso, viene stornata la registrazione sul conto bancario.",
      submit: "Annulla",
    },
  },
  get: {
    title: "Nota di credito fornitore",
    titleShort: "Nota di credito",
    description:
      "Consulta le righe, le compensazioni e le registrazioni contabili della nota di credito.",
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
      void: "Annulla",
      reverse: "Annulla",
      supplierAction: "Che cosa ha fatto il fornitore?",
      billSettled:
        "Questa fattura è già pagata. Se il denaro è tornato sul tuo conto, registra qui il rimborso.",
      moneyReturned: "Registra il rimborso",
      creditApplied: "Ha scalato l’importo da una fattura",
      openBill: "Apri fattura fornitore",
      viewCost: "Vedi il costo effettivo della fattura",
      openJournal: "Apri registrazione contabile",
      supplier: "Fornitore",
      document: "Nota di credito",
      tabLines: "Righe",
      tabAllocations: "Utilizzi del credito",
      noLines: "Ancora nessuna riga.",
      noAllocations: "Non ancora utilizzata.",
      colDescription: "Descrizione",
      colQuantity: "Qtà",
      colPrice: "Prezzo unitario",
      colTax: "IVA",
      colTotal: "Totale",
      actualCost: "Costo effettivo della fattura",
      returned:
        "Hai ricevuto {{amount}} di rimborso. Ti restano {{remaining}} di credito.",
      accountFromBill: "Stessa categoria di spesa della fattura",
      noValue: "-",
      stockHint: "Una nota di credito non modifica il magazzino.",
    },
  },
  list: {
    title: "Note di credito fornitori",
    titleShort: "Note di credito",
    description:
      "Controlla quanto hai utilizzato delle note di credito dei fornitori e quanto resta disponibile.",
    success: {
      title: "Note di credito caricate",
      description: "L'elenco è stato caricato.",
    },
    widget: {
      create: "Nuova nota di credito",
      empty: "Ancora nessuna nota di credito fornitore.",
      presetOpen: "Con credito residuo",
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
