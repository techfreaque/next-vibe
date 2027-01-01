import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    collectionSummary: "Fatture in questo elenco",
  },
  duplicates: {
    scheduled: "Controllo programmato",
    current: "Risultati attuali",
    lastScheduled: "Ultimo controllo programmato il {{when}}",
    moreScheduled: "Apri i risultati attuali per vedere l’elenco completo.",
    scheduleDescription:
      "Cerca indizi di duplicati nelle fatture dei fornitori.",
    companiesReviewed: "Aziende controllate",

    report: "Controllo duplicati",
    backToBills: "Torna alle fatture",
    chooseCompany: "Scegli un’azienda per controllarne le fatture.",
    matches: "Fatture corrispondenti",
    empty: "Nessun indizio di duplicati.",
    exact: "Corrispondenza esatta",
    possible: "Possibile duplicato",
    sameOriginal: "Originale identico in archivio",
    sameReference: "Stesso fornitore e stesso numero di fattura",
    similarReference: "Numero di fattura simile",
    sameAmountAndDate: "Stesso importo e date vicine",
    noReference: "Senza numero di fattura",
    reversed: "Registrazione stornata",
    archived: "Originale archiviato",
    source: {
      manual: "Inserimento manuale",
      mailbox: "Posta in arrivo",
      imported: "Importazione contabile",
      bank: "Estratto conto",
      purchaseOrder: "Ordine di acquisto",
      supplierEvidence: "Documento del fornitore",
    },
    postedConflict:
      "Una fattura identica è già contabilizzata. Apri il controllo duplicati per confrontare i documenti.",
    previous: "Pagina precedente",
    next: "Pagina successiva",
  },
  collection: {
    total: "Totale",
    dateFrom: "Data fattura dal",
    dateTo: "Data fattura al",
    unpaid: "Da pagare",
    needsReview: "Da controllare",
    dueWeek: "Entro 7 giorni",
  },
  tags: {
    payment: "pagamento",
    bill: "fattura-fornitore",
    ap: "debiti-verso-fornitori",
  },
  get: {
    title: "Fatture fornitori",
    titleShort: "Fatture fornitori",
    description:
      "Cerca per numero di fattura, fornitore o ID fattura. Filtra per azienda o stato.",
    errors: {
      validation: {
        title: "Errore di convalida",
        description: "Controlla i filtri",
      },
      unauthorized: {
        title: "Accedi per continuare",
        description: "Accedi per vedere le fatture dei fornitori",
      },
      forbidden: {
        title: "Accesso negato",
        description: "Non fai parte di questa azienda",
      },
      conflict: { title: "Conflitto", description: "Conflitto tra i dati" },
      server: {
        title: "Errore del server",
        description: "Impossibile caricare le fatture",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Si è verificato un errore imprevisto",
      },
      network: {
        title: "Errore di rete",
        description: "Controlla la connessione",
      },
      notFound: { title: "Non trovato", description: "Azienda non trovata" },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Hai modifiche non salvate",
      },
    },
    success: {
      title: "Fatture caricate",
      description: "Elenco delle fatture fornitori caricato",
    },
    response: {
      totalCount: "Totale",
      id: "ID",
      supplierName: "Fornitore",
      billNumber: "N. fattura",
      billDate: "Data fattura",
      dueDate: "Data di scadenza",
      currency: "Valuta",
      billTotal: "Importo originale della fattura",
      actualCost: "Costo dopo le note di credito",
      openAmount: "Ancora da pagare",
      openShort: "{{amount}} da pagare",
      status: "Stato",
      createdAt: "Creato",
    },
  },
  companyId: {
    label: "Azienda",
    description: "Filtra per azienda",
    placeholder: "UUID azienda",
  },
  search: {
    label: "Cerca documenti",
    description: "Numero di fattura, fornitore o importo",
    placeholder: "N., fornitore, importo",
  },
  status: {
    label: "Stato",
    description: "Filtra per stato della fattura",
    placeholder: "Qualsiasi stato",
  },
  page: { label: "Pagina", description: "Numero di pagina" },
  pageSize: { label: "Per pagina", description: "Risultati per pagina" },
  enums: {
    billStatus: {
      AWAITING_BANK: "Pagato, in attesa del movimento bancario",
      DRAFT: "Bozza",
      RECEIVED: "Ricevuta",
      APPROVED: "Approvata",
      PAID: "Pagata",
      DISPUTED: "Contestata",
      VOIDED: "Annullata",
    },
  },
  widget: {
    incomingBills: "Fatture ricevute via email",
    filters: "Filtri",
    pageCount: "Totale pagine",
    back: "Indietro",
    title: "Fatture fornitori",
    newBill: "Registra fattura",
    loading: "Caricamento delle fatture fornitori…",
    empty: {
      title: "Nessuna fattura fornitore",
      hint: "Registra qui le fatture che ricevi dai tuoi fornitori.",
      cta: "Registra fattura",
    },
    company: {
      select: "Scegli un’azienda",
      selected: "Azienda selezionata",
    },
    due: "Scadenza",
    overdue: "Scaduta",
    notApproved: "Non ancora approvata",
    view: "Apri",
  },
};
