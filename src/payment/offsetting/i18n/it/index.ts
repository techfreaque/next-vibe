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
    "Bozza di avviso di compensazione bilaterale - verificare le condizioni legali e le firme con consulenti legali o contabili.",
  enums: {
    offsetStatus: {
      DRAFT: "Bozza",
      POSTED: "Contabilizzata",
      REVERSED: "Stornata",
    },
    offsetSide: {
      RECEIVABLE: "Credito (AR)",
      PAYABLE: "Debito (AP)",
    },
    postAction: {
      POST: "Contabilizza compensazione",
      REVERSE: "Storna compensazione contabilizzata",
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
      "La somma dei crediti allocati deve uguagliare la somma dei debiti allocati ed essere maggiore di zero.",
    emptyAllocations:
      "Seleziona almeno una fattura cliente aperta e una fattura fornitore approvata.",
    duplicateDocument:
      "Ogni documento può comparire una sola volta per compensazione.",
    invalidAllocationAmount:
      "Ogni importo allocato deve essere un intero positivo in centesimi.",
    mixedCurrency:
      "Tutti i documenti devono avere la stessa valuta della compensazione.",
    overAllocation:
      "L'importo allocato supera il saldo aperto corrente di {{documentNumber}}.",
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
    title: "Compensazione reciproca AR/AP",
    titleShort: "Compensazione AR/AP",
    description:
      "Visualizza i saldi bilaterali idonei, crea bozze bilanciate, contabilizza in contabilità generale e rivedi gli avvisi di compensazione.",
    success: {
      title: "Compensazioni caricate",
      description: "Controparti idonee e compensazioni recuperate.",
    },
    fields: {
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
        placeholder: "EUR",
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
      selectedCompanyId: "ID azienda",
      selectedCompanyName: "Azienda",
      eligibleCounterparties: "Controparti bilaterali idonee",
      offsets: "Compensazioni reciproche",
      offsetNumber: "Numero compensazione",
      counterpartyName: "Controparte",
      counterpartyTaxId: "P. IVA / CF",
      currency: "Valuta",
      offsetDate: "Data compensazione",
      totalOffsetCents: "Totale compensato (centesimi)",
      totalOffsetFormatted: "Totale compensato",
      status: "Stato",
      writtenNoticeReference: "Riferimento avviso",
      notes: "Note",
      journalEntryId: "Scrittura principale GL",
      reversalJournalEntryId: "Scrittura di storno GL",
      postedAt: "Contabilizzata il",
      reversedAt: "Stornata il",
      createdAt: "Creata il",
      documentNumber: "Documento",
      side: "Lato",
      allocatedCents: "Allocato (centesimi)",
      allocatedFormatted: "Allocato",
      openBeforeCents: "Aperto prima (centesimi)",
      openBeforeFormatted: "Aperto prima",
      receivableOpenCents: "AR aperto (centesimi)",
      payableOpenCents: "AP aperto (centesimi)",
      maxOffsettableCents: "Max compensabile (centesimi)",
    },
    widget: {
      createOffset: "Crea compensazione",
      allStatuses: "Tutti gli stati",
      eligibleHeading: "Controparti bilaterali idonee",
      eligibleSubtitle:
        "Controparti con fatture clienti aperte (AR) e fatture fornitori approvate (AP) nella stessa valuta.",
      noEligibleTitle: "Nessun saldo bilaterale idoneo",
      noEligibleMessage:
        "Le controparti compaiono qui quando hanno crediti e debiti aperti nella stessa valuta.",
      openReceivables: "AR aperto",
      openPayables: "AP aperto",
      maxOffsettable: "Max compensabile",
      documentsSummary: "{{arCount}} AR · {{apCount}} AP",
      createFromCounterparty: "Crea compensazione",
      offsetsHeading: "Compensazioni reciproche",
      emptyTitle: "Nessuna compensazione",
      emptyMessage:
        "Crea una compensazione bilanciata da una controparte idonea o inserisci le allocazioni.",
      postAction: "Contabilizza",
      reverseAction: "Storna",
      viewNotice: "Avviso",
      hideNotice: "Nascondi avviso",
      downloadNotice: "Scarica avviso (.md)",
      allocationsCount: "{{count}} allocazioni",
      offsetDateLabel: "Data: {{date}}",
      noticeTitle: "Bozza di avviso di compensazione bilaterale",
      pageInfo: "Pagina {{page}} di {{total}}",
      previous: "Precedente",
      next: "Successiva",
    },
  },
  create: {
    title: "Crea compensazione AR/AP",
    titleShort: "Crea compensazione",
    description:
      "Crea una bozza bilanciata tra fatture clienti aperte e fatture fornitori approvate della stessa controparte.",
    success: {
      title: "Bozza di compensazione creata",
      description: "Bozza bilanciata salvata e pronta alla contabilizzazione.",
    },
    fields: {
      companyId: {
        label: "Azienda",
        description: "Azienda che crea la compensazione.",
      },
      counterpartyName: {
        label: "Nome controparte",
        description: "Ragione sociale della controparte.",
        placeholder: "Danube Partner S.r.l.",
      },
      counterpartyTaxId: {
        label: "P. IVA / Codice fiscale",
        description: "Identificativo fiscale opzionale.",
        placeholder: "IT12345678901",
      },
      currency: {
        label: "Valuta",
        description: "Codice ISO a 3 lettere comune a tutti i documenti.",
        placeholder: "EUR",
      },
      offsetDate: {
        label: "Data compensazione",
        description: "Data contabile effettiva (AAAA-MM-GG).",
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
        label: "Riferimento avviso scritto",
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
      selectCandidate: "Seleziona controparte idonea",
      selectCandidateHint:
        "Scegli una controparte per precompilare fatture AR e AP aperte.",
      receivablesSection: "Fatture clienti (AR)",
      payablesSection: "Fatture fornitori (AP)",
      openLabel: "Aperto: {{amount}}",
      allocateLabel: "Importo compensato",
      arTotalLabel: "Totale AR",
      apTotalLabel: "Totale AP",
      differenceLabel: "Differenza",
      balancedBadge: "Bilanciata",
      unbalancedBadge: "Non bilanciata",
      autoBalance: "Bilancia automaticamente",
      submitDraft: "Salva bozza",
      postNow: "Contabilizza ora",
      backToList: "Tutte le compensazioni",
      noOpenDocs: "Seleziona un'azienda con fatture AR e AP aperte.",
    },
  },
  post: {
    title: "Contabilizza o storna compensazione",
    titleShort: "Contabilizza / Storna",
    description:
      "Contabilizza atomicamente una bozza in contabilità generale o storna una compensazione contabilizzata.",
    success: {
      title: "Compensazione aggiornata",
      description: "Scritture GL e saldi aperti AR/AP aggiornati atomicamente.",
    },
    fields: {
      offsetId: {
        label: "Compensazione reciproca",
        description: "ID della compensazione da elaborare.",
      },
      action: {
        label: "Azione",
        description: "POST per contabilizzare o REVERSE per stornare.",
      },
      idempotencyKey: {
        label: "Chiave di idempotenza",
        description: "Chiave opzionale per ripetizioni sicure.",
        placeholder: "post-offset-001",
      },
      reversalDate: {
        label: "Data di storno",
        description: "Data opzionale AAAA-MM-GG per lo storno.",
        placeholder: "2026-12-08",
      },
      reversalReason: {
        label: "Motivo dello storno",
        description: "Nota opzionale sulle scritture di storno.",
        placeholder: "Allocazione contestata dalla controparte",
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
      submitPost: "Contabilizza compensazione",
      submitReverse: "Storna compensazione",
      glNotice:
        "La contabilizzazione crea scritture bilanciate che riducono ugualmente AR e AP con saldo di transito pari a zero.",
      viewList: "Torna alle compensazioni",
      postedSummary: "{{offsetNumber}} · {{status}} · {{total}}",
    },
  },
};
