import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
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
    dateFrom: "Data fattura dal",
    dateTo: "Data fattura al",
    needsReview: "Da controllare",
    dueWeek: "In scadenza nei prossimi 7 giorni",
  },
  tags: {
    payment: "pagamento",
    bill: "fatturazione",
    ap: "contabilità-pagabile",
  },
  get: {
    title: "Biglietti del fornitore",
    titleShort: "Biglietti del fornitore",
    description:
      "Conti di ricerca pagabili per numero di fattura, nome del fornitore o disegno di legge ID, e filtro per società o stato.",
    errors: {
      validation: {
        title: "Errore di convalida",
        description: "Controllare i parametri del filtro",
      },
      unauthorized: {
        title: "Non firmata",
        description: "Accedi per visualizzare le bollette",
      },
      forbidden: {
        title: "Accesso negato",
        description: "Tu non sei un membro di questa azienda",
      },
      conflict: { title: "Conflitto", description: "Conflittuale dei dati" },
      server: {
        title: "Errore del server",
        description: "Non poteva caricare le bollette",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Si è verificato un errore imprevisto",
      },
      network: {
        title: "Errore di rete",
        description: "Controlla la connessione",
      },
      notFound: { title: "Non trovato", description: "Società non trovata" },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Hai modifiche non salvate",
      },
    },
    success: {
      title: "Bills Caricato",
      description: "Le bollette del fornitore recuperate",
    },
    response: {
      totalCount: "Totale",
      id: "ID",
      supplierName: "Fornitore",
      billNumber: "Bill!",
      billDate: "Data di pubblicazione",
      dueDate: "Data di scadenza",
      currency: "Valuta",
      billTotal: "Importo",
      openAmount: "Aperto",
      openShort: "{{amount}} aperto",
      status: "Stato",
      createdAt: "Creato",
    },
  },
  companyId: {
    label: "Società",
    description: "Filtra per azienda",
    placeholder: "Società UUID",
  },
  search: {
    label: "Documenti di ricerca",
    description:
      "Conti di ricerca pagabili per numero di fattura, nome del fornitore o disegno di legge ID, e filtro per società o stato.",
    placeholder: "Numero di fattura o fornitore",
  },
  status: {
    label: "Stato",
    description: "Filtra per stato di fattura",
    placeholder: "Qualsiasi stato",
  },
  page: { label: "Pagina", description: "Numero di pagina" },
  pageSize: { label: "Per pagina", description: "Risultati per pagina" },
  enums: {
    billStatus: {
      DRAFT: "Progetto",
      RECEIVED: "Ricevuto.",
      APPROVED: "Approvazione",
      PAID: "Pagato",
      DISPUTED: "Disputato",
      VOIDED: "Annullata",
    },
  },
  widget: {
    incomingBills: "Fatture ricevute via email",
    filters: "Filtri",
    pageCount: "Totale pagine",
    back: "Indietro",
    title: "Biglietti del fornitore",
    newBill: "Registrazione",
    loading: "Caricamento di bollette...",
    empty: {
      title: "Nessuna fattura del fornitore",
      hint: "Registrare una fattura quando si riceve una fattura da un fornitore.",
      cta: "Registrazione",
    },
    company: {
      select: "Selezionare la società",
      selected: "Azienda Selezionata",
    },
    due: "Due",
    overdue: "Più tardi.",
    view: "Vista",
  },
};
