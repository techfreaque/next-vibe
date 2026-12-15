import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { payment: "pagamento", invoice: "fattura" },
  invoiceId: {
    label: "Fattura",
    description: "Fattura da saldare con l'anticipo del cliente",
  },
  amount: {
    label: "Importo da compensare",
    description:
      "Lascia vuoto per compensare quanto consentono fattura e anticipo.",
    placeholder: "0,00",
  },
  appliedAt: {
    label: "Data",
    description: "Data di registrazione della compensazione",
  },
  response: {
    currency: "Valuta",
    openAmount: "Ancora aperto",
    availableAdvance: "Anticipo cliente residuo",
    hasCustomer: "Cliente collegato",
    appliedAmount: "Compensato",
  },
  get: {
    title: "Anticipo cliente",
    titleShort: "Anticipo",
    description:
      "Importo aperto di questa fattura e anticipo che il cliente ha ancora da usare.",
    success: {
      title: "Anticipo caricato",
      description: "Anticipo cliente caricato",
    },
  },
  post: {
    title: "Compensa anticipo cliente",
    titleShort: "Compensa anticipo",
    description:
      "Salda questa fattura con i soldi che il cliente ha versato in anticipo o pagato in più su una fattura precedente.",
    success: {
      title: "Anticipo compensato",
      description: "La fattura è stata saldata con l'anticipo del cliente",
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
      description: "Serve il permesso di gestire questa fattura",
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
        "Solo le fatture aperte con un importo da pagare accettano un anticipo",
    },
    amountPrecision:
      "Inserisci un importo positivo con al massimo due decimali.",
    ledgerRequired:
      "Gli anticipi richiedono una fattura collegata alla contabilità di un'azienda.",
    notOpen:
      "Solo le fatture aperte con un importo da pagare accettano un anticipo.",
    noCustomer:
      "Questa fattura non indica un cliente. Collega prima un contatto.",
    noAdvance: "Questo cliente non ha più anticipi in questa valuta.",
    moreThanOpen: "L'importo supera l'importo aperto della fattura.",
    moreThanAdvance: "L'importo supera l'anticipo residuo del cliente.",
    advanceAccount:
      "Questa azienda non ha un conto attivo per gli anticipi da clienti. Creane uno con il tipo Anticipi da clienti.",
    issuancePosting:
      "La fattura deve avere un credito registrato prima di compensare un anticipo.",
    posting: "Controlla la data, il periodo contabile aperto e i conti.",
  },
  widget: {
    loading: "Caricamento fattura…",
    back: "Indietro",
    details: "Compensa anticipo",
    submit: "Compensa anticipo",
    applied: "{{amount}} compensato. Restano aperti {{open}}.",
    settled: "Fattura saldata con l'anticipo.",
    open: "Aperto: {{amount}}",
    available: "Anticipo residuo: {{amount}}",
    noAdvanceTitle: "Nessun anticipo da compensare",
    noAdvanceMessage:
      "Quando un cliente paga più della fattura, registra il pagamento con l'opzione che tiene l'eccedenza come anticipo cliente.",
    apply: "Compensa anticipo",
    viewInvoice: "Apri fattura",
    retry: "Riprova",
  },
  enums: {
    invoiceStatus: {
      draft: "Bozza",
      open: "Aperta",
      paid: "Pagata",
      void: "Annullata",
      uncollectible: "Inesigibile",
    },
  },
  requestKey: {
    label: "Chiave richiesta",
    description:
      "Invia la stessa chiave per riprovare senza registrare due volte. Usa una chiave nuova per la prossima.",
  },
};
