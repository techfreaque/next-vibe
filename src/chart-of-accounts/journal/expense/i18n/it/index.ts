import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Annota una spesa",
  description:
    "Scrivi per cosa e quanto hai pagato. La registrazione si fa da sola.",
  fields: {
    company: "Azienda",
    amount: "Quanto?",
    amountHelp: "Il totale pagato, imposta inclusa.",
    purpose: "Per cosa?",
    purposePlaceholder: "Per esempio parcheggio, francobolli, caffè",
    account: "Tipo di spesa",
    accountHelp: "Se non lo indichi, decide il testo della spesa.",
    paidFrom: "Pagato con",
    paidFromHelp: "Cassa o conto bancario. Se non lo indichi, cassa.",
    date: "Quando?",
    dateHelp: "Se non lo indichi, oggi.",
    taxRate: "Imposta sullo scontrino",
    taxRateHelp:
      "L'aliquota sullo scontrino, 0,22 per il 22 %. Se non c'è, lascia 0.",
    taxUnclaimed: "Senza detrarre l’imposta",
    taxOther: "Altra aliquota",
    receipt: "Ricevuta (facoltativa)",
    receiptHelp: "Una foto o un PDF della ricevuta.",
    receiptName: "Nome del file della ricevuta",
    receiptType: "Tipo di file della ricevuta",
    corrects: "Corregge la registrazione",
    correctsHelp:
      "La registrazione sbagliata. Viene stornata e sostituita da questa.",
  },
  account: {
    fits: "«{{purpose}}» rientra in questo gruppo di spese. Puoi cambiarlo.",
    general: "Hai dubbi? Questo va bene per quasi tutte le piccole spese.",
  },
  paidFrom: {
    cash: "Cassa",
    bank: "Banca",
    bankTitle: "Questo pagamento comparirà nell'estratto conto?",
    bankHint: "Allora abbinalo in Banca. Altrimenti conta due volte.",
    openBank: "Apri Banca",
  },
  booking: {
    title: "Ecco come viene registrata",
    tax: "Imposta che puoi recuperare",
    full: "Più spese o conti insieme? Apri la registrazione completa",
  },
  submit: "Registra la spesa",
  saved: "Spesa registrata",
  savedMessage: "{{amount}} per {{purpose}}, pagato con {{account}}.",
  view: "Vedi registrazione",
  another: "Annotane un'altra",
  correct: {
    title: "Correggi una spesa",
    description:
      "Cambia ciò che è sbagliato e salva. La vecchia registrazione viene stornata e resta visibile.",
    submit: "Salva la correzione",
    saved: "Importo corretto a {{amount}}",
    savedMessage:
      "Il vecchio importo non conta più. Apri la spesa per vedere entrambi gli importi.",
    oldReceipt:
      "La ricevuta resta alla vecchia registrazione. Aggiungine qui solo una nuova.",
  },
  result: {
    entryNumber: "Numero di registrazione",
    currency: "Valuta",
    receiptProblem: "Ricevuta non salvata",
  },
  receipt: {
    tooLarge: "Il file è troppo grande. Il limite è {{size}}.",
    unreadable: "Non è stato possibile leggere il file. Sceglilo di nuovo.",
  },
  errors: {
    amount: "Scrivi quanto hai pagato, per esempio 12,50.",
    purpose: "Scrivi in una o due parole per cosa era.",
    account: "Scegli il tipo di spesa.",
    paidFrom: "Scegli cassa o banca.",
    period:
      "Nessun periodo contabile aperto copre questo giorno. Scegli un giorno di un mese aperto.",
    cashBook:
      "La cassa {{desk}} ha un proprio libro cassa. Annota lì il pagamento.",
    noTaxAccount:
      "Nei tuoi libri manca un conto per l’imposta detraibile. Imposta il tasso a 0 % o aggiungi il conto.",
    noCash: "Nei tuoi libri non c'è ancora una cassa né un conto bancario.",
    unauthorized: "Accedi per annotare una spesa.",
    validation: "Controlla i campi segnalati.",
    forbidden:
      "Solo il titolare, un amministratore o la contabilità possono annotare spese.",
    server: "Non ha funzionato. Non è stato registrato nulla.",
    conflict: "Questa registrazione non si può correggere qui.",
    network: "Nessuna connessione. Non è stato registrato nulla.",
    notFound: "Non trovato.",
    unsaved: "Hai modifiche non salvate.",
  },
};
