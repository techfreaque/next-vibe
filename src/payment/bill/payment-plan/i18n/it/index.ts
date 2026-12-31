import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    planStatus: {
      planned: "Pianificato",
      held: "Sospeso",
      inBatch: "In un lotto di pagamento",
      awaitingBank: "Pagato, in attesa del movimento bancario",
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
    payDue: "Paga le fatture in scadenza",
    noDueDate: "Nessuna scadenza registrata",
    batchAmountHint:
      "L’importo mostrato è quello del piano attuale. Apri il gruppo per vedere l’importo salvato.",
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
    addIban: "Aggiungi conto bancario",
    dueBy: "Da pagare entro il {{date}}",
  },
  schedule: {
    title: "Modifica pagamento",
    titleShort: "Modifica",
    description:
      "Sposta la data, paga solo una parte o sospendi la fattura. Un campo vuoto resta com'è.",
    success: "Salvato",
    submit: "Salva",
    noIban: "Questo fornitore non ha ancora un conto bancario",
    noIbanHint:
      "La fattura resta fuori dai lotti finché non lo aggiungi. Poi vale per tutte le fatture di questo fornitore.",
  },
  release: {
    noPayingAccountHint: "Inserisca l’IBAN una volta. Ogni lotto lo userà.",
    noPayingAccount: "La sua azienda non ha un conto da cui pagare",
    paidEarly: "Previsto per il {{date}}, con questo lotto parte prima",
    plannedFor: "Previsto per il {{date}}",
    title: "Crea lotto di pagamento",
    titleShort: "Lotto di pagamento",
    description:
      "Le fatture spuntate vanno in un unico lotto. Dopo l’approvazione può esportare il file per la banca.",
    success: "Lotto di pagamento creato",
    submit: "Crea lotto",
    created:
      "Fatture: {{count}} · {{amount}}, esecuzione il {{date}}. Ora attende l’approvazione.",
    openBatch: "Apri lotto",
    reasons: {
      alreadyPaid: "già pagata secondo la ricevuta",
      held: "sospesa",
      notApproved: "non ancora approvata",
      noIban: "manca il conto bancario",
    },
    solve: {
      notApproved: "Apri la fattura",
    },
    summary: "Fatture: {{count}} · {{amount}}",
    nothing: "Entro questo giorno non si può pagare nessuna fattura",
    nothingHint:
      "La fattura deve essere approvata e pianificata entro questo giorno, e il fornitore deve avere un conto bancario.",
    leftOut: "Escluse: {{count}}",
  },
  fields: {
    payingAccount: "Pagato dal conto",
    untilDay: "Fino al {{date}}",
    companyId: "Azienda",
    until: "Pianifica fino al",
    untilHint:
      "Mostra le fatture da pagare fino a questo giorno. Vuoto significa quattro settimane.",
    totals: "Totali",
    days: "Fatture visibili per giorno di pagamento",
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
    payDate: "Paga il",
    payDateHint:
      "Giorno in cui la banca invia il denaro. Mostra tutte le fatture pianificate fino a quel giorno.",
    currency: "Valuta",
    currencyHint:
      "Un lotto per valuta. Vuoto significa la valuta dell'azienda.",
    batchNumber: "Lotto di pagamento",
    billCount: "Fatture",
    executionDate: "Data di esecuzione",
    skipped: "Escluse",
    overdue: "Scaduto, anche nei lotti",
    isOverdue: "Scaduto",
    isOverdueHint:
      "Ogni fattura aperta oltre la scadenza, anche in un lotto o sospesa.",
    leftOut: "Non incluso: {{reason}}",
    discounts: "Sconti ancora possibili",
    amount: "Importo",
    supplier: "Fornitore",
    billNumber: "N. fattura",
    dueDate: "Scadenza",
    open: "Ancora da pagare",
    dateSource: "Perché questo giorno",
    status: "Stato",
    blocked: "Non ancora pagabile",
    blockedHint: "Fatture sospese, non approvate o senza conto bancario.",
    billIdsHint:
      "Solo queste fatture, qualunque sia la data di pagamento. Vuoto prende tutto ciò che è pianificato fino alla data scelta.",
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
