import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "pagamento",
    offsetting: "compensazione",
    ar: "crediti",
    ap: "debiti",
    netting: "compensazione-bilaterale",
  },
  disclaimer:
    "Questa è una bozza. Prima di inviarla, chiedi al tuo consulente legale o fiscale di verificare le condizioni e le firme.",
  letter: {
    invoicesFrom: "Fatture di {{name}}",
    between: "Tra",
  },
  enums: {
    offsetStatus: {
      DRAFT: "Bozza",
      POSTED: "Registrata",
      REVERSED: "Annullata",
    },
    offsetSide: {
      RECEIVABLE: "Crediti verso clienti",
      PAYABLE: "Debiti verso fornitori",
    },
    postAction: {
      POST: "Registra",
      REVERSE: "Annulla",
    },
  },
  errors: {
    validation: {
      title: "Errore di validazione",
      description: "Controlla i dettagli della compensazione e riprova.",
    },
    unauthorized: {
      title: "Non autenticato",
      description: "Accedi per gestire le compensazioni tra fatture.",
    },
    forbidden: {
      title: "Accesso negato",
      description: "Non hai i permessi per le compensazioni di questa azienda.",
    },
    notFound: {
      title: "Non trovato",
      description:
        "La compensazione o il documento richiesto non è stato trovato.",
    },
    conflict: {
      title: "Conflitto",
      description:
        "La compensazione non può essere elaborata nello stato attuale.",
    },
    network: {
      title: "Errore di rete",
      description: "Impossibile contattare il server. Riprova.",
    },
    server: {
      title: "Errore del server",
      description:
        "Si è verificato un errore imprevisto durante l'elaborazione.",
    },
    unknown: {
      title: "Errore imprevisto",
      description: "Si è verificato un errore imprevisto.",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Salva o annulla le modifiche prima di uscire.",
    },
    unbalancedAllocations:
      "I due totali devono coincidere ed essere maggiori di zero. Modifica gli importi o usa quelli proposti.",
    emptyAllocations:
      "Inserisci un importo per almeno una fattura di ciascuna parte.",
    duplicateDocument:
      "Ogni documento può comparire una sola volta per compensazione.",
    invalidAllocationAmount:
      "Indica ogni importo da compensare in centesimi interi e maggiori di zero.",
    mixedCurrency:
      "Tutti i documenti devono avere la stessa valuta della compensazione.",
    overAllocation:
      "L'importo supera quanto resta da saldare su {{documentNumber}}.",
    invalidCurrency:
      "La valuta deve essere un codice ISO di 3 lettere maiuscole.",
    invalidDate: "La data di compensazione deve essere nel formato AAAA-MM-GG.",
    invalidReversalDate:
      "La data di storno deve essere uguale o successiva alla data di compensazione.",
    documentUnavailable:
      "Una o più fatture selezionate non sono più disponibili per la compensazione.",
    controlAccountMissing:
      "Servono conti attivi per i crediti verso clienti e i debiti verso fornitori su cui registrare i movimenti.",
    controlAccountInvalid:
      "Il conto clienti o fornitori selezionato non è valido per questa azienda.",
    periodClosed: "Nessun periodo contabile aperto copre la data richiesta.",
    idempotencyConflict:
      "Questa chiave di idempotenza è già stata usata per un'altra compensazione.",
    alreadyPosted: "Questa compensazione è già stata contabilizzata.",
    alreadyReversed: "Questa compensazione è già stata stornata.",
    notPosted: "Solo le compensazioni contabilizzate possono essere stornate.",
    settlementPostingFailed:
      "Impossibile contabilizzare le scritture di compensazione.",
    settlementReversalFailed:
      "Impossibile stornare le scritture di compensazione.",
    bankMatchedSettlement:
      "Una registrazione contabile è già riconciliata con una riga dell’estratto conto e non può essere stornata.",
  },
  list: {
    title: "Compensa fatture clienti e fornitori",
    titleShort: "Compensazione",
    description:
      "Se un cliente è anche tuo fornitore, puoi compensare i due importi e pagare solo la differenza.",
    success: {
      title: "Compensazioni caricate",
      description:
        "Qui trovi le aziende con fatture che puoi compensare e le compensazioni registrate.",
    },
    fields: {
      search: {
        label: "Cerca",
        description: "Numero della compensazione, azienda o partita IVA.",
        placeholder: "Numero, azienda o partita IVA",
      },
      companyId: {
        label: "Azienda",
        description: "Azienda per cui visualizzare le compensazioni.",
      },
      status: {
        label: "Stato",
        description: "Filtra le compensazioni per stato.",
        placeholder: "Tutti gli stati",
      },
      currency: {
        label: "Valuta",
        description: "Filtro valuta ISO a 3 lettere opzionale.",
        placeholder: "Tutte le valute",
      },
      page: {
        label: "Pagina",
        description: "Numero di pagina dell'elenco.",
      },
      pageSize: {
        label: "Elementi per pagina",
        description: "Numero di compensazioni per pagina.",
      },
    },
    response: {
      totalCount: "Totale compensazioni",
      selectedCompanyName: "Azienda",
      offsetNumber: "Numero",
      counterpartyName: "Controparte",
      counterpartyTaxId: "P. IVA / CF",
      currency: "Valuta",
      offsetDate: "Data",
      totalOffsetFormatted: "Importo",
      status: "Stato",
      notes: "Note",
      postedAt: "Registrata il",
      reversedAt: "Annullata il",
      createdAt: "Creata il",
      documentNumber: "Documento",
      side: "Riguarda",
      allocatedFormatted: "Compensato",
      openBeforeCents: "Importo residuo prima della compensazione (centesimi)",
      openBeforeFormatted: "Residuo prima della compensazione",
      receivableOpenCents: "Crediti da incassare (centesimi)",
      payableOpenCents: "Debiti da saldare (centesimi)",
      maxOffsettableCents: "Max compensabile (centesimi)",
    },
    widget: {
      createOffset: "Nuova compensazione",
      eligibleHeading: "Debiti reciproci",
      eligibleSubtitle:
        "Hai fatture da incassare e fatture fornitore da pagare con la stessa azienda e nella stessa valuta.",
      noEligibleTitle: "Niente da compensare",
      noEligibleMessage:
        "Qui compaiono le aziende che devono pagarti una fattura e a cui devi pagarne un'altra nella stessa valuta.",
      openReceivables: "Quanto ti devono",
      openPayables: "Quanto devi",
      createFromCounterparty: "Compensa",
      emptyTitle: "Ancora nessuna compensazione",
      emptyMessage:
        "Se un’azienda ti deve dei soldi e anche tu hai un debito verso quella stessa azienda, qui puoi compensare i due importi.",
      postAction: "Registra",
      reverseAction: "Annulla",
      downloadNotice: "Scarica lettera",
      noticeTitle: "Bozza della lettera all'altra azienda",
    },
  },
  record: {
    title: "Compensazione",
    description:
      "Consulta le fatture coperte dalla compensazione e la lettera per l’altra azienda.",
    loaded: "Compensazione caricata",
    documents: "Fatture clienti e fatture fornitori",
    copyLetter: "Copia lettera",
    letterCopied: "Lettera copiata",
    copyFailed: "Copia non riuscita",
  },
  create: {
    title: "Nuova compensazione",
    titleShort: "Nuova compensazione",
    description:
      "Scegli quali fatture vuoi compensare. La registrazione avviene solo quando confermi la bozza.",
    success: {
      title: "Bozza salvata",
      description:
        "Controlla la bozza e registra la compensazione se gli importi sono corretti.",
    },
    fields: {
      companyId: {
        label: "Azienda",
        description: "Azienda che crea la compensazione.",
      },
      counterpartyName: {
        label: "Nome nella lettera",
        description: "Ragione sociale della controparte.",
        placeholder: "Danube Partner S.r.l.",
      },
      counterpartyTaxId: {
        label: "La loro partita IVA",
        description: "Identificativo fiscale opzionale.",
        placeholder: "IT12345678901",
      },
      currency: {
        label: "Valuta",
        description: "Codice ISO a 3 lettere comune a tutti i documenti.",
        placeholder: "EUR",
      },
      offsetDate: {
        label: "Data",
        description: "La compensazione viene registrata in questa data.",
        placeholder: "2026-12-07",
      },
      arAccountId: {
        label: "Conto crediti verso clienti",
        description: "ID opzionale del conto crediti clienti.",
      },
      apAccountId: {
        label: "Conto debiti verso fornitori",
        description: "ID opzionale del conto debiti fornitori.",
      },
      writtenNoticeReference: {
        label: "Numero dell'accordo o della lettera",
        description: "Riferimento contrattuale o legale opzionale.",
        placeholder: "NET-2026-01",
      },
      notes: {
        label: "Note",
        description: "Nota contabile interna opzionale.",
        placeholder: "Compensazione bilaterale concordata",
      },
      idempotencyKey: {
        label: "Chiave di idempotenza",
        description: "Chiave univoca opzionale anti-duplicazione.",
        placeholder: "offset-2026-12-07-a",
      },
      receivableAllocations: {
        label: "Fatture da incassare",
        description:
          "Fatture clienti da incassare e importi da compensare in centesimi.",
      },
      payableAllocations: {
        label: "Fatture da saldare",
        description:
          "Fatture fornitori approvate e da saldare, con gli importi da compensare in centesimi.",
      },
    },
    response: {
      id: "ID compensazione",
      offsetNumber: "Numero compensazione",
      status: "Stato",
      totalOffsetCents: "Totale compensato (centesimi)",
      totalOffsetFormatted: "Totale compensato",
      idempotentReplay: "Ripetizione idempotente",
    },
    widget: {
      back: "Indietro",
      selectCandidate: "Con quale azienda vuoi compensare le fatture?",
      selectCandidateHint:
        "Scegli l’altra azienda per caricare le fatture che ti deve e quelle che le devi.",
      receivablesSection: "Quanto ti devono",
      payablesSection: "Quanto devi",
      openLabel: "Da saldare: {{amount}}",
      allocateLabel: "Importo da compensare",
      arTotalLabel: "Dalle fatture che hai emesso",
      apTotalLabel: "Dalle fatture dell'altra azienda",
      differenceLabel: "Differenza",
      balancedBadge: "I totali coincidono",
      unbalancedBadge: "I totali devono coincidere",
      autoBalance: "Proponi importi",
      submitDraft: "Salva bozza",
      postNow: "Registra ora",
      backToList: "Tutte le compensazioni",
      noOpenDocs: "Scegli un'azienda con fatture da incassare e da pagare.",
      more: "Lettera e note",
    },
  },
  post: {
    title: "Registra o annulla una compensazione",
    titleShort: "Registra o annulla",
    description:
      "La registrazione salda gli importi selezionati su entrambi i lati. Se la annulli, gli importi tornano da saldare.",
    success: {
      title: "Fatto",
      description:
        "Le registrazioni contabili e gli importi ancora da saldare sono stati aggiornati.",
    },
    fields: {
      offsetId: {
        label: "Compensazione",
        description: "ID della compensazione da elaborare.",
      },
      action: {
        label: "Cosa vuoi fare?",
        description: "POST per contabilizzare o REVERSE per stornare.",
      },
      idempotencyKey: {
        label: "Chiave di idempotenza",
        description: "Chiave opzionale per ripetizioni sicure.",
        placeholder: "post-offset-001",
      },
      reversalDate: {
        label: "Data di storno",
        description:
          "Lascia il campo vuoto per usare la data della compensazione.",
        placeholder: "Giorno della compensazione",
      },
      reversalReason: {
        label: "Motivo",
        description: "Nota opzionale sulle scritture di storno.",
        placeholder: "es. fattura sbagliata",
      },
    },
    response: {
      id: "ID compensazione",
      offsetNumber: "Numero compensazione",
      status: "Stato",
      totalOffsetCents: "Totale compensato (centesimi)",
      totalOffsetFormatted: "Totale compensato",
      journalEntryId: "Registrazione contabile principale",
      reversalJournalEntryId: "Registrazione contabile di storno",
      settlementJournalEntryIds: "Registrazioni contabili di compensazione",
      reversalJournalEntryIds: "Registrazioni contabili di storno",
      idempotentReplay: "Ripetizione idempotente",
    },
    widget: {
      back: "Indietro",
      submitPost: "Registra",
      submitReverse: "Annulla compensazione",
      glNotice:
        "Le registrazioni contabili riducono dello stesso importo i crediti e i debiti. I saldi si aggiornano subito e il conto transitorio va a zero.",
      viewList: "Tutte le compensazioni",
      postedSummary: "{{offsetNumber}} · {{status}} · {{total}}",
    },
  },
};
