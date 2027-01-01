import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  remind: {
    names: "Avvisati",
    success: "Promemoria",
    already: "Oggi è già stato inviato un promemoria.",
    sent: "Promemoria inviato a: {{names}}",
    description:
      "Chi può approvare il lotto riceve una notifica nell'app, al massimo una volta al giorno.",
    titleShort: "Ricorda nell'app",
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
      EXPORTED: "File per la banca creato",
      CANCELLED: "Annullato",
      PAID: "Pagato",
    },
    approvalAction: {
      approve: "Approva",
      reject: "Rimanda indietro",
      cancel: "Annulla lotto",
      submit: "Invia per l'approvazione",
      update: "Aggiorna il lotto",
      paid: "Segna come pagato",
    },
    exportFormat: {
      sepa_pain001: "File bancario per bonifici (SEPA XML)",
      csv: "Riepilogo pagamenti CSV",
      json: "Riepilogo pagamenti JSON",
    },
  },
  errors: {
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
    mixedCurrencies:
      "Paghi le fatture in {{first}} e {{other}} in lotti separati.",
    missingDebtorIban:
      "Manca il conto da cui pagare. Salva il tuo IBAN nell'azienda, in «Impostazioni pagamenti».",
    invalidDebtorIban:
      "Il tuo IBAN {{iban}} non è valido. Controlla di averlo scritto bene.",
    invalidDebtorBic: "Il BIC ordinante {{bic}} non è valido.",
    invalidCreditorIban:
      "L'IBAN {{iban}} del fornitore per la fattura {{billNumber}} non è valido. Controlla di averlo scritto bene.",
    invalidCreditorBic:
      "Il BIC beneficiario {{bic}} per la fattura {{billNumber}} non è valido.",
    selfApprovalForbidden:
      "Hai creato tu questa distinta. Deve approvarla un'altra persona dell'azienda.",
    staleRevision:
      "Nel frattempo qualcuno ha modificato questo lotto. Ricarica la pagina e ricontrollalo.",
    invalidStatusTransition: "Non è possibile in questo stato: {{status}}.",
    exportRequiresApproved:
      "Il file per la banca arriva dopo l'approvazione. Stato attuale: {{status}}.",
    sepaRequiresEur:
      "Il file per la banca (SEPA) è disponibile solo per i pagamenti in euro. Per {{currency}} scegli CSV o JSON.",
    invalidExecutionDate:
      "Scegli il giorno in cui la banca deve fare il bonifico.",
    solveFirst: "Prima risolvi questo. {{bills}}",
    nothingLeft:
      "Nessuna di queste fatture può più essere pagata. Annulla il lotto.",
    paidInFuture:
      "Questo giorno non è ancora arrivato. Scegli il giorno in cui la banca ha pagato.",
    notBooked:
      "Non è stato possibile segnare come pagata {{bill}}: {{reason}} Le fatture precedenti sono registrate. Premi di nuovo per continuare.",
  },
  list: {
    title: "Lotti di pagamento",
    titleShort: "Lotti di pagamento",
    description:
      "Paga più fatture fornitori con un solo file per la banca. Prima lo approva una seconda persona. Se lavori da solo, lo approvi tu.",
    success: {
      title: "Distinte di pagamento caricate",
      description: "Distinte di pagamento recuperate correttamente.",
    },
    fields: {
      billIds: {
        label: "Fatture",
        description: "Solo i lotti che pagheranno una di queste fatture",
      },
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
    search: {
      label: "Cerca",
      placeholder: "Fornitore, fattura o numero di lotto",
      description:
        "Trova i lotti per fornitore, numero di fattura o numero di lotto.",
    },
  },
  create: {
    title: "Nuovo lotto di pagamento",
    titleShort: "Nuovo lotto di pagamento",
    description:
      "Scegli le fatture da pagare insieme. Una seconda persona approva il lotto. Se lavori da solo, lo approvi tu. Poi scarichi il file per la banca.",
    success: {
      title: "Lotto salvato",
      description:
        "Non è ancora pagato nulla. Il lotto mostra il prossimo passo.",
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
      batchId: {
        label: "Modifica questo lotto",
        description:
          "Modifica un lotto esistente invece di crearne uno. Un lotto approvato va poi approvato di nuovo.",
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
      alsoPayable: "Puoi pagare anche: {{count}}",
      moreOptions: "Paga da un altro conto",
      noOpenBills: "Non hai fatture fornitori da pagare.",
      back: "Indietro",
      billsSection: "Quali fatture vuoi pagare?",
      selectCompanyFirst:
        "Scegli un'azienda per vedere le sue fatture approvate.",
      noDueDate: "Nessuna scadenza registrata",
      remittanceInfo: "Causale",
      submitButton: "Invia per l'approvazione",
      dryRunTitle: "Tutto a posto. Non è ancora salvato nulla.",
      dryRunMessage: "Fatture: {{count}}, totale {{total}}.",
      idempotentReplay:
        "Restituita la distinta esistente per questa chiave di idempotenza.",
      viewBatch: "Apri lotto",
      saveDraft: "Salva bozza",
      checkOnly: "Solo controlla",
      editTitle: "Modifica il lotto",
      solveFirst: "Da risolvere prima: {{count}}",
      solveFirstHint:
        "Appena risolvi, queste fatture possono entrare nel lotto.",
      inRun: "Già in un lotto: {{count}}",
      purpose: "Modifica causale",
      tickedInRun: "Già in un altro lotto, quindi non in questo: {{count}}",
      tickedUnknown:
        "Fatture selezionate che qui non si possono pagare: {{count}}. Sono pagate, non ancora approvate o di un'altra azienda.",
      tickedNone:
        "Delle fatture selezionate non ne resta nessuna per questo lotto.",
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
      discount: "Sconto",
      discountUntil: "Sconto fino al",
      discountNote: "{{amount}} di sconto detratti, valido fino al {{date}}",
      balanceComparison:
        "Da pagare alla preparazione: {{before}} · Da pagare ora: {{now}}",
      createAgain: "Ricrea con gli importi aperti",
      exportFormatHint: "Formato del file: {{format}}.",
      back: "Indietro",
      submit: "Mostra",
      reviewAndApprove: "Controlla e approva",
      exportFile: "Scarica il file per la banca",
      selfApprovalNoticeTitle: "Deve approvare un'altra persona",
      selfApprovalNoticeBody:
        "Hai creato tu questo lotto. Lo controlla un'altra persona, poi ricevi il file per la banca.",
      metricTotal: "Totale",
      metricExecutionDate: "Paga il",
      detailsSection: "Pagamento",
      debtorName: "Intestatario del conto",
      debtorIban: "Conto da addebitare",
      debtorBic: "BIC",
      preparedBy: "Creato da",
      approvedBy: "Approvato da",
      approvalNote: "Nota",
      exportedBy: "File per la banca creato da",
      itemsSection: "Fatture di questo lotto",
      supplier: "Fornitore",
      billNumber: "Fattura",
      creditorIban: "Conto del fornitore",
      creditorBic: "BIC beneficiario",
      remittanceInfo: "Causale",
      endToEndId: "ID End-to-End",
      amount: "Importo",
      openAtPrep: "Saldo aperto alla preparazione",
      edit: "Modifica",
      cancel: "Annulla lotto",
      problemsTitle: "Prima risolvi questo",
      problemsBody:
        "Finché qualcosa non torna, con questo lotto non esce denaro.",
      updateHint:
        "L'aggiornamento prende i conti e gli importi aperti di oggi. Le fatture pagate escono dal lotto.",
      draftTitle: "Questa è una bozza",
      draftBody: "Nessuno ha ancora ricevuto la richiesta di approvazione.",
      returnedTitle: "{{name}} ha rimandato indietro il lotto",
      returnedBody: "Modifica ciò che serve e invialo di nuovo.",
      approveTitle: "Questo lotto aspetta la tua approvazione",
      approveBody: "Confronta importi e conti con le fatture.",
      waitingTitle: "In attesa di approvazione",
      approvedTitle: "Approvato. Ora scarica il file per la banca",
      approvedBody:
        "Lo carichi nell'home banking. Il denaro parte solo quando confermi lì.",
      exportedTitle: "Carica il file nella tua banca",
      exportedBody:
        "Quando la banca ha pagato, segna qui il lotto come pagato. Se invece riconcili i movimenti bancari, diventa «Pagato» da solo.",
      paidTitle: "Tutte le fatture di questo lotto sono pagate",
      cancelledTitle: "Questo lotto è annullato",
      cancelledBody: "Le sue fatture sono libere per un nuovo lotto.",
      fileAgain: "Scarica di nuovo il file",
      returnedBy: "Rimandato da",
      paidOn: "Pagato il",
      paidTitleOn: "Dal {{date}} tutte le fatture di questo lotto sono pagate",
      draftSoleBody:
        "Qui puoi approvare solo tu, quindi fai entrambi i passi: chiedi l'approvazione, poi controlli e approvi.",
      cancelledSettled:
        "Tutte le sue fatture sono state saldate in altro modo. Non resta nulla da pagare.",
    },
  },
  approve: {
    title: "Controlla e approva",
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
          "Se rimandato, il lotto torna bozza. Se annullato, libera le fatture.",
      },
      expectedRevision: {
        label: "Versione",
        description:
          "La versione che hai visto. Se nel frattempo il lotto è cambiato, non viene approvato nulla.",
      },
      note: {
        label: "Nota",
        description: "Facoltativa. Resta salvata con il lotto.",
        placeholder: "Cosa hai controllato o cosa va cambiato",
      },
      paidOn: {
        label: "Pagato il",
        description: "Il giorno in cui la banca ha inviato il denaro.",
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
      submitReject: "Rimanda indietro",
      submitCancel: "Annulla lotto",
      makerCheckerNotice:
        "Prima dell'approvazione si ricontrolla che ogni fattura sia ancora aperta e approvata.",
      whoCanApprove: "Chi può approvare?",
      selfApprovalBlocked:
        "Hai creato tu questa distinta. Deve approvarla un'altra persona dell'azienda.",
      batchSummary: "{{batchNumber}} · Fatture: {{count}} · {{total}}",
      viewBatch: "Torna al lotto",
      exportNow: "Scarica il file per la banca",
      paidBody:
        "Ogni fattura di questo lotto viene registrata come pagata dal tuo conto.",
      cancelExported:
        "Annulla solo se non hai mai caricato il file. Se la banca ce l'ha, il denaro parte comunque.",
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
  payDay: {
    over: "Il {{day}} è passato. La banca paga oggi al più presto.",
    moved: "Il {{day}} è passato, quindi ora qui c'è la data di oggi.",
    short: "Giorno passato",
  },
  fileAgain: {
    title: "Questo file è già stato creato",
    body: "Se la banca ha già il file, non caricarlo di nuovo. Pagherebbe due volte.",
  },
  inRun: {
    open: "Questa fattura è nel lotto {{batchNumber}}. Per pagarla in altro modo, toglila prima dal lotto.",
    atBank:
      "Il file per la banca del lotto {{batchNumber}} con questa fattura è già stato creato. Registra il lotto come pagato. Se il file non è mai stato caricato in banca, annulla prima il lotto.",
    label: "Nel lotto {{batchNumber}}",
    lowers:
      "Questa fattura è nel lotto {{batchNumber}}. Dopo la registrazione contabile il lotto paga solo quanto resta aperto. Se non resta nulla, la fattura esce dal lotto.",
    approveAgain:
      "Il lotto è già approvato. Poiché l'importo cambia, qualcuno deve approvarlo di nuovo.",
    creditAtBank:
      "Il file per la banca del lotto {{batchNumber}} paga già l'intera fattura. La nota di credito non lo cambia: resta libera per un'altra fattura di questo fornitore o per un rimborso.",
    bank: "Questa fattura è anche nel lotto {{batchNumber}}, che nessuna banca ha ancora ricevuto. L'estratto mostra che questi soldi sono già usciti. Dopo il salvataggio il lotto paga solo quanto resta aperto. Se non resta nulla, la fattura esce dal lotto.",
    bankPaid:
      "Il lotto {{batchNumber}} paga questa fattura e il suo file per la banca è già pronto. Questa riga è quel pagamento.",
    add: "Metti in un lotto",
  },
  problems: {
    otherRun: "Già nel lotto {{batchNumber}}.",
    paid: "Già pagata.",
    alreadyPaid: "Già pagata secondo la ricevuta.",
    held: "In sospeso.",
    notApproved: "La fattura non è ancora approvata.",
    noAccount: "Manca il conto bancario.",
    invalidAccount: "L'IBAN non è valido.",
    ownAccount: "Questo è il tuo conto.",
    sharedAccount: "Stesso conto di {{names}}.",
    newAccount: "Il fornitore ora ha un altro conto.",
    unsavedAccount: "Questo conto non è salvato nella scheda del fornitore.",
    unreviewedAccount: "Il conto è cambiato e nessuno l'ha verificato.",
    discountOver:
      "Lo sconto di {{discount}} è scaduto il {{until}}. Aggiorna la distinta per pagare l'importo intero.",
    tooMuch: "Paga {{tooMuch}} di troppo. Ancora aperto: {{open}}.",
    bankClosed:
      "Il {{day}} le banche non lavorano. I soldi partono il {{payBy}}.",
    late: "Scade il {{due}}, ma il lotto paga solo il {{day}}.",
    overdue: "È scaduta il {{due}}. I soldi partono al più presto il {{day}}.",
    discountMissed:
      "Lo sconto di {{discount}} vale fino al {{until}}. Con questo giorno di pagamento lo perdi.",
    discountLost:
      "Lo sconto di {{discount}} valeva fino al {{until}}. Ora si paga l'importo intero.",
    discountUnused:
      "Paga l'importo intero, anche se fino al {{until}} hai ancora {{discount}} di sconto.",
    partOnly: "Paga {{amount}} su {{open}}. Il resto rimane aperto.",
    duplicate:
      "Somiglia alla fattura {{otherBill}}. Confrontale per non pagare due volte.",
    sharedConfirmed:
      "Stesso conto di {{names}}. {{confirmedBy}} lo ha confermato il {{confirmedOn}}.",
    sharedConfirmedUnknown:
      "Stesso conto di {{names}}. È confermato, ma non risulta da chi.",
    warnings: "Da guardare",
    lookAt: "Da guardare: {{count}}",
    lookAtNote: "Puoi comunque salvare il lotto. Non è ancora salvato nulla.",
    leftOut:
      "Fatture scadute fuori da questo lotto: {{count}}. Qui sopra trovi cosa manca.",
    accepted: "Confermato da {{name}} il {{day}}.",
    acceptedNow: "Annotato con il tuo nome.",
    solve: {
      accept: "Va bene così",
      day: "Cambia giorno",
      payOn: "Paga il {{day}}",
      edit: "Modifica pagamento",
      otherBill: "Apri l'altra fattura",
      addAccount: "Aggiungi conto",
      account: "Controlla il conto",
      audit: "Controlla la modifica",
      bill: "Apri fattura",
      run: "Apri il lotto",
      schedule: "Modifica pagamento",
      update: "Aggiorna il lotto",
    },
  },
};
