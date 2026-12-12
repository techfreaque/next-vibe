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
    "File di pagamento generato per il caricamento manuale presso la tua banca. Verifica IBAN e importi nel portale bancario prima di autorizzare l'esecuzione.",
  enums: {
    batchStatus: {
      DRAFT: "Bozza",
      PENDING_APPROVAL: "In attesa di approvazione",
      APPROVED: "Approvato",
      EXPORTED: "Esportato",
      CANCELLED: "Annullato",
    },
    approvalAction: {
      approve: "Approva distinta",
      reject: "Rifiuta distinta",
      cancel: "Annulla distinta",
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
    emptyItems:
      "Seleziona almeno una fattura approvata per preparare una distinta di pagamento.",
    duplicateBillInRequest:
      "La fattura {{billId}} è indicata più volte in questa distinta.",
    billNotFound:
      "La fattura {{billId}} non è stata trovata in questa azienda.",
    billNotApproved:
      "La fattura {{billNumber}} ha stato {{status}} e deve essere APPROVATA prima di essere inclusa in una distinta di pagamento.",
    mixedCurrencies:
      "Tutte le fatture in una distinta devono condividere la stessa valuta (trovate {{first}} e {{other}}).",
    billZeroOpenAmount:
      "La fattura {{billNumber}} non ha alcun saldo residuo da pagare.",
    amountExceedsOpen:
      "L'importo richiesto {{requested}} per la fattura {{billNumber}} supera il saldo aperto di {{open}}.",
    billInActiveBatch:
      "La fattura {{billNumber}} è già inclusa nella distinta attiva {{batchNumber}}.",
    missingDebtorIban:
      "Inserisci un IBAN ordinante o configura prima le coordinate bancarie aziendali.",
    invalidDebtorIban:
      "L'IBAN ordinante {{iban}} non è valido (controllo ISO 13616 Mod-97 fallito).",
    invalidDebtorBic: "Il BIC ordinante {{bic}} non è valido.",
    missingCreditorIban:
      "Inserisci un IBAN beneficiario per la fattura {{billNumber}}.",
    invalidCreditorIban:
      "L'IBAN beneficiario {{iban}} per la fattura {{billNumber}} non è valido (controllo ISO 13616 Mod-97 fallito).",
    invalidCreditorBic:
      "Il BIC beneficiario {{bic}} per la fattura {{billNumber}} non è valido.",
    selfApprovalForbidden:
      "Violazione del principio quattro occhi: l'utente che ha preparato questa distinta non può approvarla o rifiutarla. Deve verificarla un altro amministratore aziendale.",
    staleRevision:
      "Questa distinta è stata modificata da un'altra richiesta (revisione attesa {{expected}}, revisione attuale {{current}}). Ricarica e riprova.",
    invalidStatusTransition:
      "L'azione {{action}} non è consentita con lo stato {{status}}.",
    billChangedSincePrep:
      "La fattura {{billNumber}} non è più idonea (stato {{status}}, saldo aperto {{open}}, importo distinta {{amount}}).",
    exportRequiresApproved:
      "La distinta di pagamento deve essere approvata prima dell'esportazione (stato attuale: {{status}}).",
    sepaRequiresEur:
      "L'esportazione SEPA pain.001.001.03 richiede la valuta EUR (la valuta della distinta è {{currency}}). Usa l'esportazione CSV o JSON.",
    invalidExecutionDate:
      "Inserisci una data di esecuzione valida (AAAA-MM-GG).",
  },
  list: {
    title: "Distinte di pagamento",
    titleShort: "Distinte di pagamento",
    description:
      "Prepara, approva ed esporta distinte di pagamento fornitori prima del caricamento bancario.",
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
        placeholder: "EUR",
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
      batchNumber: "Numero distinta",
      status: "Stato",
      currency: "Valuta",
      controlSum: "Somma di controllo",
      itemCount: "Disposizioni",
      requestedExecutionDate: "Data esecuzione",
      debtorIban: "IBAN ordinante",
      revision: "Revisione",
      createdAt: "Creata il",
    },
    widget: {
      allStatuses: "Tutte",
      prepareBatch: "Prepara distinta di pagamento",
      emptyTitle: "Nessuna distinta di pagamento",
      emptyMessage:
        "Prepara una distinta da fatture fornitori approvate per eseguire l'approvazione maker-checker ed esportare un file bancario.",
      itemsCount: "{{count}} fatture",
      executionDate: "Esecuzione {{date}}",
      pageInfo: "Pagina {{page}} di {{total}}",
      previous: "Precedente",
      next: "Successiva",
      allCompanies: "Tutte le aziende",
    },
  },
  create: {
    title: "Prepara distinta di pagamento",
    titleShort: "Prepara distinta",
    description:
      "Raggruppa fatture fornitori approvate della stessa valuta per l'approvazione maker-checker.",
    success: {
      title: "Distinta di pagamento preparata",
      description:
        "Distinta pronta per la revisione. I saldi fornitori e le scritture contabili restano invariati.",
    },
    fields: {
      companyId: {
        label: "Azienda",
        description: "Azienda che paga le fatture fornitori selezionate",
      },
      requestedExecutionDate: {
        label: "Data di esecuzione richiesta",
        description: "Data prevista di esecuzione bancaria (AAAA-MM-GG)",
        placeholder: "2026-12-10",
      },
      debtorName: {
        label: "Nome ordinante",
        description:
          "Intestatario conto (predefinito dal profilo bancario aziendale)",
        placeholder: "Acme S.r.l.",
      },
      debtorIban: {
        label: "IBAN ordinante",
        description: "IBAN del conto ordinante (validato Mod-97)",
        placeholder: "DE89370400440532013000",
      },
      debtorBic: {
        label: "BIC ordinante",
        description: "Codice SWIFT/BIC facoltativo della banca ordinante",
        placeholder: "COBADEFFXXX",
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
        description:
          "Salva nello stato BOZZA invece di inviare all'approvazione",
      },
      dryRun: {
        label: "Anteprima simulata",
        description: "Valida tutte le fatture e gli IBAN senza salvare",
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
      debtorSection: "Conto ordinante e data",
      billsSection: "Seleziona fatture fornitori approvate",
      selectCompanyFirst:
        "Seleziona prima un'azienda per caricare le fatture fornitori approvate.",
      noApprovedBills:
        "Nessuna fattura fornitore approvata trovata per questa azienda.",
      selectBill: "Includi",
      creditorIban: "IBAN beneficiario",
      creditorBic: "BIC beneficiario (facoltativo)",
      remittanceInfo: "Causale",
      amount: "Importo da pagare",
      summaryTitle: "Riepilogo distinta",
      selectedCount: "Fatture selezionate",
      controlSum: "Somma di controllo",
      currencyLabel: "Valuta distinta",
      submitButton: "Prepara distinta per approvazione",
      dryRunTitle: "Validazione simulata superata",
      dryRunMessage:
        "{{count}} fatture validate per un totale di {{total}}. Nessuna distinta salvata.",
      idempotentReplay:
        "Restituita la distinta esistente per questa chiave di idempotenza.",
      viewBatch: "Apri distinta di pagamento",
      prepareAnother: "Prepara un'altra distinta",
      billTotalLabel: "Totale fattura: {{amount}}",
      noGlMutationNotice:
        "La preparazione di una distinta non modifica mai i saldi fornitori né le scritture in contabilità generale.",
    },
  },
  get: {
    title: "Dettagli distinta di pagamento",
    titleShort: "Dettagli distinta",
    description:
      "Verifica istruzioni di pagamento, stato approvazione maker-checker e storico esportazioni.",
    success: {
      title: "Distinta di pagamento caricata",
      description: "Dettagli della distinta recuperati.",
    },
    fields: {
      batchId: {
        label: "Distinta di pagamento",
        description: "Identificativo della distinta di pagamento",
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
      submit: "Carica distinta",
      reviewAndApprove: "Verifica e approva",
      exportFile: "Esporta file di pagamento",
      selfApprovalNoticeTitle: "Separazione maker-checker attiva",
      selfApprovalNoticeBody:
        "Hai preparato questa distinta. Un altro amministratore o titolare aziendale deve verificarla e approvarla prima dell'esportazione.",
      metricTotal: "Somma di controllo",
      metricItems: "Disposizioni",
      metricExecutionDate: "Data esecuzione",
      metricRevision: "Revisione",
      detailsSection: "Dettagli distinta e registro di audit",
      company: "Azienda",
      debtorName: "Nome ordinante",
      debtorIban: "IBAN ordinante",
      debtorBic: "BIC ordinante",
      preparedBy: "Preparata da (maker)",
      approvedBy: "Verificata da (checker)",
      approvedAt: "Verificata il",
      approvalNote: "Nota di verifica",
      exportedBy: "Esportata da",
      exportedAt: "Esportata il",
      exportSha256: "SHA-256 esportazione",
      itemsSection: "Istruzioni di pagamento",
      supplier: "Fornitore",
      billNumber: "Numero fattura",
      creditorIban: "IBAN beneficiario",
      creditorBic: "BIC beneficiario",
      remittanceInfo: "Causale",
      endToEndId: "ID End-to-End",
      amount: "Importo",
      openAtPrep: "Saldo aperto alla preparazione",
      notYetApproved: "In attesa di approvazione",
      notYetExported: "Non ancora esportata",
    },
  },
  approve: {
    title: "Verifica distinta di pagamento",
    titleShort: "Approva distinta",
    description:
      "Approvazione maker-checker per una distinta preparata. Richiede un amministratore diverso dal preparatore.",
    success: {
      title: "Distinta di pagamento aggiornata",
      description: "Decisione di approvazione registrata.",
    },
    fields: {
      batchId: {
        label: "Distinta di pagamento",
        description: "Identificativo della distinta di pagamento",
      },
      action: {
        label: "Decisione",
        description: "Approva, rifiuta o annulla questa distinta di pagamento",
      },
      expectedRevision: {
        label: "Revisione attesa",
        description: "Numero di revisione per controllo di concorrenza",
      },
      note: {
        label: "Nota di verifica",
        description: "Nota di audit facoltativa per approvazione o rifiuto",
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
      submitApprove: "Approva distinta di pagamento",
      submitReject: "Rifiuta distinta di pagamento",
      submitCancel: "Annulla distinta di pagamento",
      makerCheckerNotice:
        "L'approvazione riverifica che ogni fattura sia ancora approvata con saldo sufficiente e registra il tuo ID utente come checker.",
      selfApprovalBlocked:
        "Hai preparato questa distinta. Le regole maker-checker vietano l'auto-approvazione; chiedi a un altro amministratore aziendale di verificarla.",
      batchSummary: "{{batchNumber}} · {{count}} fatture · {{total}}",
      viewBatch: "Torna alla distinta",
      exportNow: "Esporta file di pagamento",
    },
  },
  export: {
    title: "Esporta file di pagamento",
    titleShort: "Esporta file",
    description:
      "Genera un XML ISO 20022 SEPA pain.001.001.03 (EUR) o un riepilogo strutturato CSV/JSON per una distinta approvata.",
    success: {
      title: "File di pagamento generato",
      description: "File di istruzioni generato e impronta registrata.",
    },
    fields: {
      batchId: {
        label: "Distinta di pagamento",
        description: "Identificativo della distinta approvata",
      },
      format: {
        label: "Formato esportazione",
        description:
          "XML SEPA pain.001.001.03 per distinte in EUR, oppure riepilogo CSV/JSON per qualsiasi valuta",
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
      itemCount: "Disposizioni",
      controlSum: "Somma di controllo",
      sha256: "Impronta SHA-256",
      content: "Contenuto file",
      disclaimer: "Avviso caricamento bancario",
      exportedAt: "Esportata il",
    },
    widget: {
      back: "Indietro",
      generateButton: "Genera file di pagamento",
      downloadButton: "Scarica {{fileName}}",
      copyButton: "Copia contenuto",
      copiedButton: "Copiato",
      copyFailedButton: "Copia non riuscita",
      previewButton: "Anteprima file generato",
      sha256Label: "Impronta SHA-256",
      fileNameLabel: "Nome file",
      formatLabel: "Formato",
      disclaimerTitle: "Richiesto caricamento manuale in banca",
      nonEurNotice:
        "Le distinte non in EUR vengono esportate come riepiloghi strutturati CSV o JSON.",
      viewBatch: "Torna alla distinta",
    },
  },
};
