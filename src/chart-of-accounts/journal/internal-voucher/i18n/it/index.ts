import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    journal: "libro-giornale",
    voucher: "documento-interno",
  },
  list: {
    title: "Documenti interni",
    titleShort: "Documenti interni",
    description:
      "Sfoglia i documenti contabili interni numerati e le relative registrazioni a giornale contabilizzate.",
    success: "Documenti interni caricati",
    empty:
      "Nessun documento interno è stato ancora contabilizzato per questa azienda.",
    createAction: "Nuovo documento interno",
    openJournal: "Apri registrazione giornale",
    allTypes: "Tutti i tipi di documento",
    allStatuses: "Tutti gli stati",
    previous: "Precedente",
    next: "Successivo",
    back: "Indietro",
    pickCompany: "Seleziona un’azienda per visualizzare i documenti interni.",
    totalLabel: "Totale documenti",
    postedLabel: "Documenti contabilizzati",
  },
  create: {
    title: "Contabilizza documento interno",
    titleShort: "Nuovo documento",
    description:
      "Crea e contabilizza immediatamente un documento interno bilanciato e numerato da modello o manualmente.",
    success: "Documento interno contabilizzato",
    replayNotice:
      "Riproduzione idempotente: restituito documento esistente {{voucherNumber}}.",
    postedNotice:
      "Contabilizzato documento {{voucherNumber}} collegato alla registrazione {{entryNumber}}.",
    submitAction: "Contabilizza documento interno",
    templateSection: "Modello facoltativo",
    selectTemplate: "Seleziona un modello contabile",
    noTemplate: "Inserimento manuale (senza modello)",
    loadTemplate: "Carica righe del modello",
    voucherSection: "Dettagli documento",
    linesSection: "Righe contabili bilanciate",
    previewSection: "Anteprima quadratura",
    addLine: "Aggiungi riga",
    removeLine: "Rimuovi",
    totalDebit: "Totale dare",
    totalCredit: "Totale avere",
    balanced: "Bilanciato",
    unbalanced: "Sbilanciato ({{diff}})",
    openJournal: "Visualizza registrazione",
    backToList: "Tutti i documenti interni",
    readOnlyNotice:
      "Hai accesso in sola lettura alla contabilità di questa azienda.",
    debitSide: "Dare",
    creditSide: "Avere",
    selectAccount: "Seleziona conto",
  },
  voucherType: {
    GENERAL: "Generale",
    ACCRUAL: "Rateo",
    DEFERRAL: "Risconto",
    PROVISION: "Accantonamento",
    ESTIMATED_ITEM: "Voce stimata",
    ADJUSTMENT: "Rettifica",
  },
  voucherStatus: {
    POSTED: "Contabilizzato",
    REVERSED: "Stornato",
  },
  fields: {
    companyId: "Azienda",
    voucherId: "ID documento",
    templateId: "Modello contabile",
    voucherType: "Tipo documento",
    accountingDate: "Data contabile",
    currency: "Valuta",
    description: "Descrizione",
    evidenceReference: "Riferimento giustificativo",
    memo: "Nota",
    idempotencyKey: "Chiave di idempotenza",
    lines: "Righe contabili",
    accountId: "Conto",
    accountCode: "Codice conto",
    accountName: "Nome conto",
    side: "Sezione",
    amount: "Importo",
    lineDescription: "Descrizione riga",
    voucherNumber: "Numero documento",
    journalEntryId: "ID registrazione",
    journalEntryNumber: "Registrazione giornale",
    periodId: "Periodo contabile",
    status: "Stato",
    total: "Totale",
    page: "Pagina",
    pageSize: "Elementi per pagina",
    totalDebit: "Totale dare",
    totalCredit: "Totale avere",
    createdAt: "Creato il",
    idempotentReplay: "Riproduzione idempotente",
    vouchers: "Documenti interni",
  },
  placeholders: {
    evidenceReference: "es. DOC-2026-014 / Nota n. 12",
    description: "Descrivi la rettifica contabile o il documento interno",
    memo: "Nota interna di revisione facoltativa",
    idempotencyKey: "Chiave univoca facoltativa per evitare duplicati",
    lineDescription: "Descrizione riga",
  },
  errors: {
    unauthorized: {
      title: "Accesso richiesto",
      description: "Accedi per consultare i documenti interni.",
    },
    validation: {
      title: "Dati documento non validi",
      description: "Verifica i campi, i conti e la quadratura degli importi.",
    },
    forbidden: {
      title: "Accesso negato",
      description:
        "Non hai i permessi per eseguire questa azione per questa azienda.",
    },
    notFound: {
      title: "Non trovato",
      description:
        "Il documento o il modello richiesto non è stato trovato per questa azienda.",
    },
    conflict: {
      title: "Conflitto di contabilizzazione",
      description:
        "Impossibile contabilizzare in un periodo chiuso o bloccato.",
    },
    server: {
      title: "Errore del server",
      description:
        "Impossibile elaborare il documento interno in questo momento.",
    },
    unknown: {
      title: "Errore imprevisto",
      description:
        "Si è verificato un errore imprevisto durante l’elaborazione.",
    },
    network: {
      title: "Errore di rete",
      description: "Connessione interrotta durante l’elaborazione.",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Hai modifiche non salvate in questo modulo.",
    },
    periodClosed:
      "Nessun periodo contabile aperto copre la data contabile selezionata.",
    invalidDate: "Inserisci una data di calendario valida (AAAA-MM-GG).",
    invalidEvidence:
      "Fornisci un riferimento giustificativo tra 1 e 200 caratteri.",
    missingDescription:
      "Fornisci una descrizione o scegli un modello con descrizione predefinita.",
    missingLines:
      "Fornisci almeno due righe bilanciate o scegli un modello salvato.",
    unbalancedLines:
      "I totali dare e avere devono essere esattamente uguali e positivi.",
    invalidAccount:
      "Ogni riga deve fare riferimento a un conto attivo e movimentabile di questa azienda.",
    currencyMismatch:
      "Tutte le righe devono utilizzare la valuta contabile dell’azienda.",
    templateNotFound:
      "Il modello contabile selezionato non è stato trovato per questa azienda.",
  },
};
