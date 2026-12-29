import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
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
      sepa_pain001: "SEPA pain.001.001.03 XML",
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
    emptyItems: "Scelga almeno una fattura.",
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
      "Non sappiamo da quale conto pagare. Inserisca qui il suo IBAN o lo salvi una volta nelle impostazioni di pagamento.",
    invalidDebtorIban:
      "Il suo IBAN {{iban}} non è valido. Controlli eventuali errori.",
    invalidDebtorBic: "Il BIC ordinante {{bic}} non è valido.",
    missingCreditorIban:
      "Inserisca l'IBAN del fornitore per la fattura {{billNumber}}.",
    invalidCreditorIban:
      "L'IBAN {{iban}} del fornitore per la fattura {{billNumber}} non è valido. Controlli eventuali errori.",
    invalidCreditorBic:
      "Il BIC beneficiario {{bic}} per la fattura {{billNumber}} non è valido.",
    selfApprovalForbidden:
      "Ha creato lei questo lotto: deve approvarlo un'altra persona dell'azienda.",
    staleRevision:
      "Qualcuno ha modificato il lotto nel frattempo (versione {{expected}}, ora {{current}}). Ricarichi la pagina.",
    invalidStatusTransition:
      "L'azione {{action}} non è consentita con lo stato {{status}}.",
    billChangedSincePrep:
      "La fattura {{billNumber}} non è più idonea (stato {{status}}, saldo aperto {{open}}, importo distinta {{amount}}).",
    exportRequiresApproved:
      "La distinta di pagamento deve essere approvata prima dell'esportazione (stato attuale: {{status}}).",
    sepaRequiresEur:
      "Il file bancario (SEPA) vale solo per l'euro. Per {{currency}} scelga CSV o JSON.",
    invalidExecutionDate:
      "Scelga il giorno in cui la banca deve inviare il denaro.",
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
        "Scelga le fatture approvate da pagare e ottenga un file per la banca.",
      itemsCount: "{{count}} fatture",
      executionDate: "Pagamento il {{date}}",
    },
  },
  create: {
    title: "Nuovo lotto di pagamento",
    titleShort: "Nuovo lotto di pagamento",
    description:
      "Scelga le fatture da pagare insieme. Una seconda persona approva il lotto prima del file bancario.",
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
        label: "Il suo IBAN",
        description: "IBAN del conto ordinante (validato Mod-97)",
        placeholder: "Dai dati della sua azienda",
      },
      debtorBic: {
        label: "Il suo BIC",
        description: "Codice SWIFT/BIC facoltativo della banca ordinante",
        placeholder: "Dai dati della sua azienda",
      },
      billIds: {
        label: "ID fatture approvate",
        description:
          "Elenco facoltativo di ID fatture approvate con coordinate bancarie salvate",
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
        description: "Per ora solo per lei, senza chiedere l'approvazione.",
      },
      dryRun: {
        label: "Solo controllo, senza salvare",
        description: "Indica se tutte le fatture e i conti sono corretti.",
      },
    },
    response: {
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
      back: "Indietro",
      debtorSection: "Paga da un altro conto",
      billsSection: "Quali fatture vuole pagare?",
      selectCompanyFirst: "Scelga un'azienda per vedere le fatture approvate.",
      noApprovedBills:
        "Nessuna fattura approvata da pagare. Approvi prima una fattura fornitore.",
      selectBill: "Includi",
      creditorIban: "IBAN del fornitore",
      creditorBic: "BIC del fornitore",
      remittanceInfo: "Causale",
      amount: "Importo da pagare",
      summaryTitle: "Totale",
      selectedCount: "Fatture",
      controlSum: "Da pagare",
      currencyLabel: "Valuta distinta",
      submitButton: "Crea lotto",
      dryRunTitle: "Tutto a posto",
      dryRunMessage:
        "Fatture: {{count}}, totale {{total}}. Non è ancora salvato nulla. Crei il lotto qui sotto.",
      idempotentReplay:
        "Restituita la distinta esistente per questa chiave di idempotenza.",
      viewBatch: "Apri lotto",
      prepareAnother: "Prepara un'altra distinta",
      billTotalLabel: "Totale fattura: {{amount}}",
      noGlMutationNotice:
        "La preparazione di una distinta non modifica mai i saldi fornitori né le scritture in contabilità generale.",
      savedAccount: "Salvato con il fornitore",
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
      back: "Indietro",
      submit: "Mostra",
      reviewAndApprove: "Controlla e approva",
      exportFile: "Scarica il file per la banca",
      selfApprovalNoticeTitle: "Deve approvare un'altra persona",
      selfApprovalNoticeBody:
        "Hai creato tu questo lotto. Un altro titolare o amministratore dell'azienda lo controlla, poi ricevi il file per la banca.",
      metricTotal: "Totale",
      metricExecutionDate: "Paga il",
      metricRevision: "Versione",
      detailsSection: "Pagamento",
      debtorName: "Intestatario del conto",
      debtorIban: "Pagato da",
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
      back: "Indietro",
      submitApprove: "Approva",
      submitReject: "Rifiuta",
      submitCancel: "Annulla lotto",
      makerCheckerNotice:
        "Prima dell'approvazione si ricontrolla che ogni fattura sia ancora aperta e approvata.",
      selfApprovalBlocked:
        "Ha creato lei questo lotto: deve approvarlo un'altra persona dell'azienda.",
      batchSummary: "{{batchNumber}} · {{count}} fatture · {{total}}",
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
