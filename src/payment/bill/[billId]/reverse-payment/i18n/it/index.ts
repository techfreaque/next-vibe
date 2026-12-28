import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Storna pagamento a fornitore",
  description:
    "Indica perché correggi questo pagamento. La registrazione originale resta nel giornale.",
  billId: "Riferimento fattura",
  entryId: "Riferimento contabile del pagamento",
  date: "Data di storno",
  reason: "Motivo dello storno",
  reasonPlaceholder: "Ad esempio, la banca ha respinto il bonifico",
  datePlaceholder: "Oggi",
  viewBill: "Vedi fattura",
  reversal: "Registrazione di storno",
  originalDate: "Data del pagamento",
  paymentAmount: "Importo del pagamento",
  postingStatus: "Stato contabile",
  viewReversal: "Vedi registrazione di storno",
  cancel: "Annulla",
  confirmTitle: "Registrare lo storno di questo pagamento?",
  confirm: "Registra storno",
  success: {
    title: "Pagamento stornato",
    description: "Il saldo della fattura ora tiene conto dello storno.",
  },
  noPayments:
    "Per questo documento non ci sono pagamenti contabilizzati da stornare.",
  invalidDate: "Scegli una data tra la data del pagamento e oggi.",
  noPeriod: "Non c'è un periodo contabile aperto per questa data.",
  invalidPayment: "Questo pagamento non si può stornare per questa fattura.",
  advanceUsed:
    "Parte del pagamento in eccesso è già stata compensata su un'altra fattura. Storna prima quella compensazione.",
  invalidLines:
    "Le righe salvate del pagamento sono incomplete o appartengono a un'altra valuta o azienda.",
  errors: {
    unauthorized: {
      title: "Non autorizzato",
      description: "Accesso richiesto",
    },
    validation: {
      title: "Errore di convalida",
      description: "Dati di storno non validi",
    },
    server: {
      title: "Errore del server",
      description: "Si è verificato un errore interno",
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
      description: "Serve il ruolo di contabile per stornare pagamenti",
    },
    notFound: {
      title: "Non trovata",
      description: "Fattura non trovata",
    },
    conflict: {
      title: "Conflitto",
      description: "Questo pagamento è già stornato o non si può stornare",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Ci sono modifiche non salvate",
    },
  },
  tags: {
    payment: "pagamento",
    bill: "fattura fornitore",
  },
};
