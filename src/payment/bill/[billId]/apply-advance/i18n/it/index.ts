import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "pagamento",
    bill: "fattura fornitore",
  },
  billId: {
    label: "Fattura",
    description: "Fattura da saldare con l'anticipo versato al fornitore",
  },
  amount: {
    label: "Importo da compensare",
    description:
      "Lascia vuoto per compensare quanto consentono fattura e anticipo.",
    placeholder: "0,00",
  },
  appliedAt: {
    label: "Data",
    description: "Data contabile della compensazione",
  },
  response: {
    currency: "Valuta",
    openAmount: "Ancora da pagare",
    availableAdvance: "Anticipo residuo presso il fornitore",
    hasSupplier: "Fornitore collegato",
    appliedAmount: "Compensato",
  },
  get: {
    title: "Anticipo a fornitore",
    titleShort: "Anticipo",
    description:
      "Importo aperto di questa fattura e anticipo che il fornitore detiene ancora per te.",
    success: {
      title: "Anticipo caricato",
      description: "Anticipo al fornitore caricato",
    },
  },
  post: {
    title: "Compensa anticipo a fornitore",
    titleShort: "Compensa anticipo",
    description:
      "Salda questa fattura con denaro versato al fornitore in anticipo o pagato in eccesso su una fattura precedente.",
    success: {
      title: "Anticipo compensato",
      description: "La fattura è stata saldata con l'anticipo al fornitore",
    },
  },
  errors: {
    requestKeyConflict: "Questa chiave appartiene già a un'altra richiesta.",
    validation: {
      title: "Controlla i dati",
      description: "Alcuni campi non sono validi",
    },
    network: {
      title: "Errore di rete",
      description: "Controlla la connessione",
    },
    unauthorized: {
      title: "Accesso non effettuato",
      description: "Accedi per gestire le fatture",
    },
    forbidden: {
      title: "Accesso negato",
      description: "Serve il ruolo di contabile per saldare fatture",
    },
    notFound: {
      title: "Fattura non trovata",
      description: "Questa fattura non esiste",
    },
    server: {
      title: "Errore del server",
      description: "Impossibile compensare l'anticipo",
    },
    unknown: {
      title: "Errore sconosciuto",
      description: "Si è verificato un errore imprevisto",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Hai modifiche non salvate",
    },
    conflict: {
      title: "Fattura non saldabile",
      description:
        "Solo le fatture approvate con importo aperto accettano un anticipo",
    },
    amountPrecision:
      "Inserisci un importo positivo con al massimo due decimali.",
    notOpen:
      "Solo le fatture approvate con importo aperto accettano un anticipo.",
    noSupplier: "Questa fattura non indica un fornitore. Aggiungilo prima.",
    noAdvance: "Questo fornitore non detiene anticipi tuoi in questa valuta.",
    moreThanOpen: "L'importo supera quanto resta da pagare sulla fattura.",
    moreThanAdvance:
      "L'importo supera l'anticipo che il fornitore detiene ancora.",
    advanceAccount:
      "L'azienda non ha un conto attivo per gli anticipi a fornitori. Aggiungine uno di tipo Anticipi a fornitori.",
    approvalPosting:
      "La fattura deve avere un debito registrato prima di compensare un anticipo.",
    posting: "Controlla la data, il periodo contabile aperto e i conti.",
  },
  widget: {
    loading: "Caricamento fattura…",
    back: "Indietro",
    details: "Compensa anticipo",
    submit: "Compensa anticipo",
    applied: "{{amount}} compensato. Restano {{open}}.",
    settled: "Fattura saldata con l'anticipo.",
    open: "Aperto: {{amount}}",
    available: "Anticipo residuo: {{amount}}",
    noAdvanceTitle: "Nessun anticipo da compensare",
    noAdvanceMessage:
      "Se paghi a un fornitore più della fattura, registra il pagamento con l'opzione di tenere l'eccedenza come anticipo.",
    apply: "Compensa anticipo",
    viewBill: "Vedi fattura",
    retry: "Riprova",
  },
  enums: {
    billStatus: {
      DRAFT: "Bozza",
      RECEIVED: "Ricevuta",
      APPROVED: "Approvata",
      PAID: "Pagata",
      DISPUTED: "Contestata",
      VOIDED: "Annullata",
    },
  },
  requestKey: {
    label: "Chiave richiesta",
    description:
      "Invia la stessa chiave per riprovare senza registrare due volte. Usa una chiave nuova per la prossima.",
  },
};
