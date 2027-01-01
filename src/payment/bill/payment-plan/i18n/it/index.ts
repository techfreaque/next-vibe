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
  },
  schedule: {
    title: "Modifica pagamento",
    titleShort: "Modifica",
    description:
      "Sposta la data, paga solo una parte o sospendi la fattura. Un campo vuoto resta com'è.",
    success: "Salvato",
    submit: "Salva",
  },
  release: {
    noPayingAccountHint: "Inserisca l’IBAN una volta. Ogni lotto lo userà.",
    noPayingAccount: "La sua azienda non ha un conto da cui pagare",
    paidEarly: "Previsto per il {{date}}, con questo lotto parte prima",
    plannedFor: "Previsto per il {{date}}",
    nothing: "Entro questo giorno non si può pagare nessuna fattura",
    nothingHint:
      "La fattura deve essere approvata e pianificata entro questo giorno, e il fornitore deve avere un conto bancario.",
  },
  sums: {
    open: "Devi ai tuoi fornitori",
    due: "Di cui da pagare entro il {{date}}, non ancora in una distinta",
    inBatch: "Di cui già in un pagamento cumulativo",
    held: "Di cui sospese",
    awaitingBank:
      "Di cui pagate secondo la ricevuta, manca il movimento bancario",
    later: "Di cui previste più avanti",
    discounts: "Sconto che risparmi",
    overdue: "Scaduto, già incluso sopra",
    openShort: "Devi ai tuoi fornitori {{amount}}",
    blocked: "Prima c'è qualcosa da risolvere",
    asOf: "Al {{date}}",
  },
  fields: {
    acceptWarning: "Avviso corretto",
    acceptWarningHint:
      "Annota che hai controllato questo avviso della fattura e va bene così.",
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
    currency: "Valuta",
    batchNumber: "Lotto di pagamento",
    billCount: "Fatture",
    executionDate: "Data di esecuzione",
    isOverdue: "Scaduto",
    isOverdueHint:
      "Ogni fattura aperta oltre la scadenza, anche in un lotto o sospesa.",
    amount: "Importo",
    supplier: "Fornitore",
    billNumber: "N. fattura",
    dueDate: "Scadenza",
    open: "Ancora da pagare",
    dateSource: "Perché questo giorno",
    status: "Stato",
    blocked: "Da risolvere prima",
    blockedHint:
      "Fatture da sbloccare prima di pagarle: non approvate o con conto o importo errato. Escluse quelle in sospeso o già in una distinta.",
    changedRunHint:
      "Un lotto che stai modificando: le sue fatture contano come libere.",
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
      "Questa fattura è già nel lotto {{batchNumber}}. Toglila da lì per modificarla.",
    dateInPast: "La data di pagamento è nel passato.",
    amountAboveOpen: "L'importo supera quanto resta da pagare ({{open}}).",
  },
  account: {
    title: "Conto del fornitore",
    titleShort: "Conto",
    description:
      "I tuoi pagamenti a questo fornitore vanno su questo conto. Vale per tutte le sue fatture.",
    iban: "IBAN del fornitore",
    ibanHint: "Lo trovi sulla fattura del fornitore.",
    bic: "BIC (facoltativo)",
    bicHint: "Non serve per i conti in Europa.",
    confirmShared: "Sì, entrambi i fornitori usano questo conto",
    confirmSharedHint:
      "Per esempio due aziende dello stesso gruppo. Non lo chiederemo più.",
    sharedRefused:
      "{{names}} ha lo stesso conto. Correggi l'IBAN o conferma sotto che lo condividono.",
    otherWrong: "È sbagliato per {{names}}? Correggilo in quel contatto.",
    save: "Salva conto",
    success: "Conto salvato",
    badIban:
      "Questo IBAN non è valido. Controlla se c'è un errore di battitura.",
    badBic: "Questo BIC non è valido. Se hai dubbi, lascialo vuoto.",
  },
};
