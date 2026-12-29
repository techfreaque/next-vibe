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
      RECEIVABLE: "Credito (AR)",
      PAYABLE: "Debito (AP)",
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
      description: "Accedi per gestire le compensazioni AR/AP.",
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
      "Ogni importo allocato deve essere un intero positivo in centesimi.",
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
      "Uno o più documenti selezionati non sono più aperti per la compensazione.",
    controlAccountMissing:
      "Sono necessari conti di controllo AR e AP attivi per questa azienda.",
    controlAccountInvalid:
      "Il conto di controllo AR o AP selezionato non è valido.",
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
      "Una scrittura di regolamento è riconciliata con un estratto conto bancario e non può essere stornata.",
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
      openBeforeCents: "Aperto prima (centesimi)",
      openBeforeFormatted: "Da pagare prima",
      receivableOpenCents: "AR aperto (centesimi)",
      payableOpenCents: "AP aperto (centesimi)",
      maxOffsettableCents: "Max compensabile (centesimi)",
    },
    widget: {
      createOffset: "Nuova compensazione",
      eligibleHeading: "Debiti reciproci",
      eligibleSubtitle:
        "Le tue fatture ancora da incassare e quelle dell'altra azienda ancora da pagare, nella stessa valuta.",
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
    documents: "Fatture",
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
      description: "Bozza bilanciata salvata e pronta alla contabilizzazione.",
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
        label: "Conto di controllo AR",
        description: "ID opzionale del conto crediti clienti.",
      },
      apAccountId: {
        label: "Conto di controllo AP",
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
        label: "Allocazioni crediti (AR)",
        description: "Fatture clienti aperte e importi in centesimi.",
      },
      payableAllocations: {
        label: "Allocazioni debiti (AP)",
        description: "Fatture fornitori approvate e importi in centesimi.",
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
        "Scegli una controparte per precompilare fatture AR e AP aperte.",
      receivablesSection: "Quanto ti devono",
      payablesSection: "Quanto devi",
      openLabel: "Da saldare: {{amount}}",
      allocateLabel: "Importo compensato",
      arTotalLabel: "Dalle fatture che hai emesso",
      apTotalLabel: "Dalle fatture dell'altra azienda",
      differenceLabel: "Differenza",
      balancedBadge: "Le due parti coincidono",
      unbalancedBadge: "Le due parti devono essere uguali",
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
      "La registrazione salda gli importi scelti da entrambe le parti. L'annullamento li riapre.",
    success: {
      title: "Fatto",
      description: "Scritture GL e saldi aperti AR/AP aggiornati atomicamente.",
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
        label: "Annulla in data",
        description: "Vuoto: il giorno della compensazione.",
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
      journalEntryId: "Scrittura principale GL",
      reversalJournalEntryId: "Scrittura di storno GL",
      settlementJournalEntryIds: "Scritture di regolamento GL",
      reversalJournalEntryIds: "Scritture di storno GL",
      idempotentReplay: "Ripetizione idempotente",
    },
    widget: {
      back: "Indietro",
      submitPost: "Registra",
      submitReverse: "Annulla compensazione",
      glNotice:
        "La contabilizzazione crea scritture bilanciate che riducono ugualmente AR e AP con saldo di transito pari a zero.",
      viewList: "Tutte le compensazioni",
      postedSummary: "{{offsetNumber}} · {{status}} · {{total}}",
    },
  },
};
