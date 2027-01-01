import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  remind: {
    names: "Avvisati",
    success: "Promemoria",
    already: "Oggi è già stato inviato un promemoria.",
    sent: "Promemoria inviato a: {{names}}",
    description:
      "Chi può approvare il lotto riceve una notifica nell'app, al massimo una volta al giorno.",
    titleShort: "Ricorda",
    title: "Ricorda l'approvazione",
  },
  tags: {
    payment: "pagamento",
    bill: "fattura-fornitore",
    ap: "debiti-fornitori",
    paymentBatch: "distinta-pagamenti",
    sepa: "sepa",
  },
  disclaimer:
    "Carica il file nel tuo home banking. Prima di confermare, controlla lì IBAN e importi.",
  enums: {
    batchStatus: {
      DRAFT: "Bozza",
      PENDING_APPROVAL: "In attesa di approvazione",
      APPROVED: "Approvato",
      EXPORTED: "Esportato",
      CANCELLED: "Annullato",
    },
    approvalAction: {
      approve: "Approva",
      reject: "Rifiuta",
      cancel: "Annulla lotto",
    },
    exportFormat: {
      sepa_pain001: "File bancario per bonifici (SEPA XML)",
      csv: "Riepilogo pagamenti CSV",
      json: "Riepilogo pagamenti JSON",
    },
  },
  errors: {
    supplierIbanReviewRequired:
      "Il conto di pagamento della fattura {{billNumber}} è cambiato. Prima di autorizzare il pagamento, verifica l’IBAN del fornitore nei controlli di audit.",
    validation: {
      title: "Errore di validazione",
      description: "Controlla i campi della distinta di pagamento e riprova.",
    },
    unauthorized: {
      title: "Accesso non effettuato",
      description: "Accedi per gestire le distinte di pagamento.",
    },
    forbidden: {
      title: "Accesso negato",
      description:
        "Non disponi dei permessi per questa azione sulla distinta di pagamento.",
    },
    notFound: {
      title: "Non trovato",
      description: "Distinta di pagamento o fattura non trovata.",
    },
    conflict: {
      title: "Conflitto",
      description: "Lo stato della distinta di pagamento impedisce l'azione.",
    },
    server: {
      title: "Errore del server",
      description: "Impossibile elaborare la distinta di pagamento. Riprova.",
    },
    unknown: {
      title: "Errore sconosciuto",
      description: "Si è verificato un errore imprevisto.",
    },
    network: {
      title: "Errore di rete",
      description: "Controlla la connessione e riprova.",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Hai modifiche non salvate.",
    },
    emptyItems: "Scegli almeno una fattura.",
    nothingToPay:
      "Nessuna fattura approvata in {{currency}} è pianificata fino al {{date}}.",
    duplicateBillInRequest:
      "La fattura {{billId}} è indicata più volte in questa distinta.",
    billNotFound:
      "La fattura {{billId}} non è stata trovata in questa azienda.",
    billNotApproved:
      "La fattura {{billNumber}} ha stato {{status}} e deve essere APPROVATA prima di essere inclusa in una distinta di pagamento.",
    mixedCurrencies:
      "Paghi le fatture in {{first}} e {{other}} in lotti separati.",
    billZeroOpenAmount: "La fattura {{billNumber}} è già pagata per intero.",
    amountExceedsOpen:
      "L'importo richiesto {{requested}} per la fattura {{billNumber}} supera il saldo aperto di {{open}}.",
    billInActiveBatch:
      "La fattura {{billNumber}} è già nel lotto {{batchNumber}}.",
    missingDebtorIban:
      "Manca il conto da cui pagare. Salva il tuo IBAN nell'azienda, in «Impostazioni pagamenti».",
    invalidDebtorIban:
      "Il tuo IBAN {{iban}} non è valido. Controlla di averlo scritto bene.",
    invalidDebtorBic: "Il BIC ordinante {{bic}} non è valido.",
    missingCreditorIban:
      "Inserisci l'IBAN del fornitore per la fattura {{billNumber}}.",
    invalidCreditorIban:
      "L'IBAN {{iban}} del fornitore per la fattura {{billNumber}} non è valido. Controlla di averlo scritto bene.",
    invalidCreditorBic:
      "Il BIC beneficiario {{bic}} per la fattura {{billNumber}} non è valido.",
    selfApprovalForbidden:
      "Hai creato tu questa distinta. Deve approvarla un'altra persona dell'azienda.",
    staleRevision:
      "Qualcuno ha modificato la distinta (versione {{expected}}, ora {{current}}). Ricarica la pagina.",
    invalidStatusTransition:
      "L'azione {{action}} non è consentita con lo stato {{status}}.",
    billChangedSincePrep:
      "La fattura {{billNumber}} non è più idonea (stato {{status}}, saldo aperto {{open}}, importo distinta {{amount}}).",
    exportRequiresApproved:
      "La distinta di pagamento deve essere approvata prima dell'esportazione (stato attuale: {{status}}).",
    sepaRequiresEur:
      "Il file per la banca (SEPA) è disponibile solo per i pagamenti in euro. Per {{currency}} scegli CSV o JSON.",
    invalidExecutionDate:
      "Scegli il giorno in cui la banca deve fare il bonifico.",
  },
  list: {
    title: "Lotti di pagamento",
    titleShort: "Lotti di pagamento",
    description:
      "Paghi più fatture fornitori con un solo file bancario. Prima lo approva una seconda persona.",
    success: {
      title: "Distinte di pagamento caricate",
      description: "Distinte di pagamento recuperate correttamente.",
    },
    fields: {
      companyId: {
        label: "Azienda",
        description: "Filtra le distinte di pagamento per azienda",
      },
      status: {
        label: "Stato",
        description: "Filtra per stato di approvazione",
        placeholder: "Tutti gli stati",
      },
      currency: {
        label: "Valuta",
        description: "Filtra per codice valuta ISO a 3 lettere",
        placeholder: "Tutte le valute",
      },
      page: {
        label: "Pagina",
        description: "Numero di pagina",
      },
      pageSize: {
        label: "Elementi per pagina",
        description: "Numero di distinte per pagina",
      },
    },
    response: {
      suppliers: "Fornitori",
      totalCount: "Totale distinte",
      batches: "Distinte di pagamento",
      batchNumber: "Lotto di pagamento",
      status: "Stato",
      currency: "Valuta",
      controlSum: "Totale",
      itemCount: "Fatture",
      requestedExecutionDate: "Si paga il",
      debtorIban: "Dal conto",
      revision: "Revisione",
      createdAt: "Creata il",
    },
    widget: {
      prepareBatch: "Nuovo lotto di pagamento",
      emptyTitle: "Ancora nessun lotto di pagamento",
      emptyMessage:
        "Scegli le fatture approvate da pagare e scarica il file per la tua banca.",
      itemsCount: "Fatture: {{count}}",
      executionDate: "Pagamento il {{date}}",
    },
  },
  create: {
    title: "Nuovo lotto di pagamento",
    titleShort: "Nuovo lotto di pagamento",
    description:
      "Scegli le fatture da pagare insieme. Un'altra persona deve approvare il gruppo di pagamenti prima che tu possa scaricare il file per la banca.",
    success: {
      title: "Lotto salvato",
      description:
        "Non è ancora stato pagato nulla. Ora deve approvarlo un'altra persona.",
    },
    fields: {
      companyId: {
        label: "Azienda",
        description: "Azienda che paga le fatture fornitori selezionate",
      },
      requestedExecutionDate: {
        label: "Paga il",
        description: "Il giorno in cui la banca deve inviare il denaro.",
        placeholder: "2026-12-10",
      },
      debtorName: {
        label: "Intestatario del conto",
        description:
          "Intestatario conto (predefinito dal profilo bancario aziendale)",
        placeholder: "Dai dati della sua azienda",
      },
      debtorIban: {
        label: "Il tuo IBAN",
        description: "IBAN del conto da cui esce il denaro",
        placeholder: "Dai dati della sua azienda",
      },
      debtorBic: {
        label: "Il tuo BIC",
        description: "Codice SWIFT/BIC facoltativo della banca ordinante",
        placeholder: "Dai dati della sua azienda",
      },
      selectedBillIds: {
        description:
          "Solo queste fatture, qualunque sia la data di pagamento. Vuoto prende tutto ciò che è pianificato fino alla data scelta.",
      },
      billIds: {
        label: "ID fatture approvate",
        description:
          "Elenco facoltativo di ID fatture approvate con coordinate bancarie salvate",
      },
      paymentCurrency: {
        label: "Valuta",
        description:
          "Un lotto per valuta. Vuoto significa la valuta dell'azienda.",
      },
      items: {
        label: "Istruzioni di pagamento",
        description:
          "Fatture approvate con IBAN beneficiario, BIC facoltativo, importo e causale",
      },
      idempotencyKey: {
        label: "Chiave di idempotenza",
        description:
          "Chiave univoca facoltativa per ripetere in sicurezza la creazione",
        placeholder: "batch-2026-12-run-1",
      },
      saveAsDraft: {
        label: "Salva come bozza",
        description:
          "Tieni la distinta per te, senza chiedere ancora l'approvazione.",
      },
      dryRun: {
        label: "Solo controllo, senza salvare",
        description: "Indica se tutte le fatture e i conti sono corretti.",
      },
    },
    response: {
      skipped: "Escluse",
      id: "ID distinta",
      batchNumber: "Numero distinta",
      status: "Stato",
      currency: "Valuta",
      itemCount: "Disposizioni",
      controlSum: "Somma di controllo",
      revision: "Revisione",
      dryRun: "Simulazione",
      idempotentReplay: "Distinta esistente restituita",
    },
    widget: {
      nextPayable:
        "Oggi non c'è nulla da pagare. La prossima fattura è prevista per il {{date}}, quindi trovi già questo giorno.",
      summary: "Fatture: {{count}} · {{amount}}",
      accountsMissing:
        "A queste fatture manca ancora il conto bancario. Selezionane una e inserisci l'IBAN.",
      payNext: "Paga invece la prossima il {{date}}",
      plannedLater: "Previste più avanti: {{count}}",
      enterAccount:
        "{{supplier}} non ha un conto bancario salvato. Inserisci qui l'IBAN per questo pagamento oppure salvalo nel fornitore.",
      bankDetails: "Dati bancari e causale",
      moreOptions: "Altro conto, bozza o solo verifica",
      noOpenBills: "Non hai fatture fornitori da pagare.",
      back: "Indietro",
      billsSection: "Quali fatture vuoi pagare?",
      selectCompanyFirst:
        "Scegli un'azienda per vedere le sue fatture approvate.",
      noDueDate: "Nessuna scadenza registrata",
      assignedRun: "Già incluso nel lotto di pagamenti {{batchNumber}}",
      creditorIban: "IBAN del fornitore",
      creditorBic: "BIC del fornitore",
      remittanceInfo: "Causale",
      submitButton: "Crea lotto",
      dryRunTitle: "Tutto a posto",
      dryRunMessage:
        "Fatture: {{count}}, totale {{total}}. Non è ancora salvato nulla. Crei il lotto qui sotto.",
      idempotentReplay:
        "Restituita la distinta esistente per questa chiave di idempotenza.",
      viewBatch: "Apri lotto",
      savedAccount: "Salvato con il fornitore",
      missingAccount: "Manca, inseriscilo qui",
    },
  },
  get: {
    title: "Lotto di pagamento",
    titleShort: "Lotto di pagamento",
    description:
      "Quali fatture vengono pagate insieme, da quale conto e chi ha approvato.",
    success: {
      title: "Lotto di pagamento caricato",
      description: "Lotto di pagamento caricato",
    },
    fields: {
      batchId: {
        label: "Lotto di pagamento",
        description: "Il lotto in questione.",
      },
    },
    response: {
      id: "ID distinta",
      batchNumber: "Numero distinta",
      status: "Stato",
      currency: "Valuta",
      debtorName: "Nome ordinante",
      debtorIban: "IBAN ordinante",
      debtorBic: "BIC ordinante",
      requestedExecutionDate: "Data esecuzione",
      itemCount: "Disposizioni",
      controlSum: "Somma di controllo",
      revision: "Revisione",
      exportSha256: "SHA-256 esportazione",
    },
    widget: {
      giveAccess: "Dai accesso",
      soleApproverBody:
        "In azienda non ci sono altri titolari o amministratori. Se i pagamenti deve controllarli una seconda persona, dai accesso a un collega.",
      soleApproverTitle: "Questo lotto lo approvi tu",
      approvers: "Possono approvare: {{names}}.",
      currentOpenAmount: "Saldo ancora da pagare",
      balanceComparison:
        "Da pagare alla preparazione: {{before}} · Da pagare ora: {{now}}",
      balanceWarning: "Questo lotto paga troppo",
      balanceDifference:
        "{{bills}}: nel lotto ci sono {{saved}}, ma restano da pagare solo {{open}}. Sono {{difference}} di troppo. Annulla il lotto e ricrealo con gli importi ancora aperti.",
      createAgain: "Ricrea con gli importi aperti",
      exportFormatHint: "Formato del file: {{format}}.",
      sepaExportExplanation:
        "Importa questo file nella tua banca online per caricare più bonifici insieme.",
      exportAfterApproval: "Puoi esportare il file dopo l’approvazione.",
      back: "Indietro",
      submit: "Mostra",
      reviewAndApprove: "Controlla e approva",
      exportFile: "Scarica il file per la banca",
      selfApprovalNoticeTitle: "Deve approvare un'altra persona",
      selfApprovalNoticeBody:
        "Hai creato tu questo lotto. Lo controlla un'altra persona, poi ricevi il file per la banca.",
      metricTotal: "Totale",
      metricExecutionDate: "Paga il",
      metricRevision: "Versione",
      detailsSection: "Pagamento",
      debtorName: "Intestatario del conto",
      debtorIban: "Conto da addebitare",
      debtorBic: "BIC",
      preparedBy: "Creato da",
      approvedBy: "Approvato da",
      approvalNote: "Nota",
      exportedBy: "File per la banca creato da",
      exportSha256: "Checksum del file",
      itemsSection: "Fatture di questo lotto",
      supplier: "Fornitore",
      billNumber: "Fattura",
      creditorIban: "Conto del fornitore",
      creditorBic: "BIC beneficiario",
      remittanceInfo: "Causale",
      endToEndId: "ID End-to-End",
      amount: "Importo",
      openAtPrep: "Saldo aperto alla preparazione",
    },
  },
  approve: {
    title: "Approva o rifiuta un lotto",
    titleShort: "Approva",
    description: "Deve approvarlo una persona diversa da chi l'ha creato.",
    success: {
      title: "Decisione salvata",
      description: "Decisione salvata",
    },
    fields: {
      batchId: {
        label: "Lotto di pagamento",
        description: "Il lotto in questione.",
      },
      action: {
        label: "Decisione",
        description:
          "Se rifiuti o annulli, le fatture tornano libere per un altro lotto.",
      },
      expectedRevision: {
        label: "Versione",
        description:
          "La versione che hai visto. Se nel frattempo il lotto è cambiato, non viene approvato nulla.",
      },
      note: {
        label: "Nota",
        description: "Facoltativa. Resta salvata con il lotto.",
        placeholder: "IBAN fornitori e totali fatture verificati",
      },
    },
    response: {
      id: "ID distinta",
      batchNumber: "Numero distinta",
      status: "Stato",
      revision: "Revisione",
      approvedByUserId: "Approvata da",
      approvedAt: "Approvata il",
      approvalNote: "Nota di verifica",
    },
    widget: {
      selfApprovalAllowed:
        "Nessun altro in azienda può approvare, quindi approvi tu il tuo lotto. Ricontrolla importi e conti.",
      cancelledBody:
        "Non è stato pagato nulla. Le fatture sono disponibili per un nuovo lotto.",
      cancelled: "Il lotto {{batchNumber}} è annullato",
      cancelReasonExample: "Gli importi non sono più corretti",
      cancelReason: "Motivo dell'annullamento",
      cancelFreesBody:
        "Non viene pagato nulla. Dopo puoi inserire le fatture in un nuovo lotto.",
      cancelFrees: "Queste fatture tornano disponibili",
      keepRun: "Mantieni il lotto",
      back: "Indietro",
      submitApprove: "Approva",
      submitReject: "Rifiuta",
      submitCancel: "Annulla lotto",
      makerCheckerNotice:
        "Prima dell'approvazione si ricontrolla che ogni fattura sia ancora aperta e approvata.",
      whoCanApprove: "Chi può approvare?",
      selfApprovalBlocked:
        "Hai creato tu questa distinta. Deve approvarla un'altra persona dell'azienda.",
      batchSummary: "{{batchNumber}} · Fatture: {{count}} · {{total}}",
      viewBatch: "Torna al lotto",
      exportNow: "Scarica il file per la banca",
    },
  },
  export: {
    title: "Scarica il file per la banca",
    titleShort: "Scarica il file per la banca",
    description: "Ottenga il file da caricare nell'home banking.",
    success: {
      title: "Il file è pronto",
      description:
        "Carica il file nel tuo home banking. Prima di confermare, controlla lì IBAN e importi.",
    },
    fields: {
      batchId: {
        label: "Lotto di pagamento",
        description: "Il lotto in questione.",
      },
      format: {
        label: "Tipo di file",
        description:
          "Per i pagamenti in euro le banche accettano SEPA XML. CSV e JSON vanno bene per ogni valuta.",
      },
    },
    response: {
      batchId: "ID distinta",
      batchNumber: "Numero distinta",
      status: "Stato",
      format: "Formato",
      fileName: "Nome file",
      mimeType: "Tipo MIME",
      currency: "Valuta",
      itemCount: "Fatture",
      controlSum: "Totale",
      sha256: "Impronta SHA-256",
      content: "Contenuto file",
      disclaimer: "Avviso caricamento bancario",
      exportedAt: "Esportata il",
    },
    widget: {
      back: "Indietro",
      generateButton: "Crea il file",
      downloadButton: "Scarica {{fileName}}",
      copyButton: "Copia contenuto",
      copiedButton: "Copiato",
      copyFailedButton: "Copia non riuscita",
      previewButton: "Mostra il contenuto del file",
      sha256Label: "Checksum del file",
      fileNameLabel: "Nome file",
      formatLabel: "Formato",
      disclaimerTitle: "Non è ancora stato pagato nulla",
      nonEurNotice: "SEPA XML funziona solo per i lotti in euro.",
      viewBatch: "Torna al lotto",
    },
  },
};
