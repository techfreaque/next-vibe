import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Annulla il pagamento",
  description:
    "Per soldi tornati indietro o un pagamento registrato per errore. La fattura torna da pagare. In contabilità restano entrambe le registrazioni.",
  invoiceId: "Riferimento della fattura",
  entryId: "Registrazione",
  date: "Annulla con data",
  reason: "Perché?",
  reasonPlaceholder: "Per esempio, la banca ha restituito il pagamento",
  datePlaceholder: "Oggi",
  viewInvoice: "Apri fattura",
  reversal: "Storno",
  originalDate: "Pagato il",
  receiptAmount: "Importo",
  postingStatus: "Stato della registrazione",
  viewReversal: "Vedi lo storno",
  cancel: "Annulla",
  confirmTitle: "Annullare questo pagamento?",
  confirm: "Annulla il pagamento",
  success: {
    title: "Pagamento annullato",
    description: "La fattura è di nuovo da pagare.",
  },
  noPayments:
    "Per questo documento non ci sono pagamenti contabilizzati da stornare.",
  invalidDate: "Scegli una data dalla data dell’incasso a oggi.",
  noPeriod: "Nessun periodo contabile aperto include questa data.",
  invalidReceipt: "Questo incasso non può essere stornato per questa fattura.",
  advanceUsed:
    "Parte del pagamento in eccesso di questo incasso è già stata usata su un’altra fattura. Annulla prima quell’utilizzo.",
  invalidLines:
    "Le righe salvate sono incomplete o appartengono a un’altra valuta o azienda.",
  errors: {
    unauthorized: {
      title: "Autenticazione richiesta",
      description: "Accedi per continuare",
    },
    validation: {
      title: "Errore di convalida",
      description: "Parametri di pagamento non validi",
    },
    server: {
      title: "Errore del server",
      description: "Si è verificato un errore interno del server",
    },
    unknown: {
      title: "Errore sconosciuto",
      description: "Si è verificato un errore sconosciuto",
    },
    network: {
      title: "Errore di rete",
      description: "Si è verificato un errore di rete",
    },
    forbidden: {
      title: "Accesso negato",
      description: "Accesso non consentito",
    },
    notFound: {
      title: "Non trovato",
      description: "Fattura non trovata",
    },
    conflict: {
      title: "Conflitto",
      description: "La fattura è già pagata o annullata",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Ci sono cambiamenti non rilevati",
    },
  },
  tags: { payment: "payment", invoice: "invoice" },
};
