import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    planStatus: {
      planned: "Pianificato",
      overdue: "Scaduto",
      held: "Sospeso",
      inBatch: "In un lotto di pagamento",
    },
    dateSource: {
      dueDate: "Scadenza",
      discount: "Termine dello sconto",
      manual: "Impostato a mano",
      billDate: "Data fattura",
    },
  },
  tags: {
    bills: "fatture fornitori",
    paymentPlan: "piano pagamenti",
  },
  plan: {
    title: "Piano pagamenti",
    titleShort: "Piano pagamenti",
    description:
      "Quando e quanto paghi ogni fattura fornitore aperta. Gli sconti si pagano l'ultimo giorno utile, il resto alla scadenza.",
    success: "Piano pagamenti caricato",
    release: "Crea lotto di pagamento",
    batches: "Lotti di pagamento",
    empty: "Niente da pagare",
    emptyMessage:
      "Non ci sono fatture fornitori ricevute o approvate ancora aperte.",
    notApproved: "non ancora approvata",
    change: "Modifica",
    hold: "Sospendi",
    unhold: "Togli sospensione",
    addIban: "Aggiungi conto bancario",
  },
  schedule: {
    title: "Modifica pagamento",
    titleShort: "Pagamento",
    description:
      "Sposta la data, paga solo una parte o sospendi la fattura. Un campo vuoto resta com'è.",
    success: "Salvato",
    submit: "Salva",
  },
  release: {
    title: "Crea lotto di pagamento",
    titleShort: "Lotto di pagamento",
    description:
      "Mette in un unico lotto tutte le fatture approvate pianificate fino alla data scelta. Una seconda persona lo approva prima dell'export del file per la banca.",
    success: "Lotto di pagamento creato",
    submit: "Crea lotto",
    created:
      "{{count}} fatture, {{amount}}, esecuzione il {{date}}. Ora attende l'approvazione.",
    openBatch: "Apri lotto",
    skippedTitle: "{{count}} fatture escluse",
    reasons: {
      held: "sospesa",
      notApproved: "non ancora approvata",
      noIban: "manca l'IBAN di questo fornitore",
    },
  },
  fields: {
    companyId: "Azienda",
    until: "Pianifica fino al",
    untilHint:
      "Mostra le fatture da pagare fino a questo giorno. Vuoto significa quattro settimane.",
    totals: "Totali",
    days: "Pagamenti per giorno",
    bills: "Fatture",
    billId: "Fattura",
    plannedDate: "Paga il",
    plannedDateHint: "Giorno in cui parte il pagamento.",
    datePlaceholder: "2026-12-31",
    plannedAmount: "Importo da pagare",
    plannedAmountHint:
      "Per un pagamento parziale. Vuoto paga l'importo aperto.",
    onHold: "Sospendi",
    onHoldHint:
      "Una fattura sospesa resta fuori dai lotti finché non la sblocchi.",
    holdReason: "Motivo",
    note: "Nota",
    reset: "Torna automatico",
    resetHint:
      "Annulla le tue modifiche; il piano torna alla scadenza o al termine dello sconto.",
    payDate: "Paga tutto ciò che è pianificato fino al",
    payDateHint:
      "Tutte le fatture approvate pianificate in questo giorno o prima.",
    currency: "Valuta",
    currencyHint:
      "Un lotto per valuta. Vuoto significa la valuta dell'azienda.",
    batchNumber: "Lotto di pagamento",
    billCount: "Fatture",
    executionDate: "Data di esecuzione",
    skipped: "Escluse",
    due: "Da pagare",
    overdue: "Di cui scadute",
    discounts: "Sconti ancora possibili",
    amount: "Importo",
    supplier: "Fornitore",
    billNumber: "N. fattura",
    dueDate: "Scadenza",
    open: "Ancora da pagare",
    dateSource: "Perché questo giorno",
    status: "Stato",
  },
  errors: {
    validation: {
      title: "Controlla i dati",
      description: "Alcuni campi mancano o non sono validi.",
    },
    network: {
      title: "Errore di rete",
      description: "Il server non è raggiungibile. Riprova.",
    },
    unauthorized: {
      title: "Accesso richiesto",
      description: "Accedi per continuare.",
    },
    forbidden: {
      title: "Accesso negato",
      description:
        "Per modificare il piano pagamenti serve il ruolo di contabile, amministratore o titolare in questa azienda.",
    },
    notFound: {
      title: "Non trovato",
      description: "Questa fattura o azienda non esiste.",
    },
    server: {
      title: "Qualcosa è andato storto",
      description: "La modifica non è stata salvata. Riprova.",
    },
    unknown: {
      title: "Errore imprevisto",
      description: "È successo qualcosa di imprevisto. Riprova.",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Hai modifiche non ancora salvate.",
    },
    conflict: {
      title: "Non possibile ora",
      description:
        "Il record è cambiato o non è nello stato giusto. Ricarica e riprova.",
    },
    untilInPast: "La fine del piano è nel passato.",
    billNotFound: "Questa fattura non esiste.",
    billNotOpen:
      "Questa fattura è pagata, annullata o ancora in bozza, quindi non è nel piano.",
    billInBatch:
      "Questa fattura è già nel lotto {{batchNumber}}. Annulla il lotto per modificarla.",
    dateInPast: "La data di pagamento è nel passato.",
    amountAboveOpen: "L'importo supera quanto resta da pagare ({{open}}).",
    nothingToPay:
      "Nessuna fattura approvata in {{currency}} è pianificata fino al {{date}}.",
  },
};
