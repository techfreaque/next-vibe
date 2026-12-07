import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Fatturazione",
  tags: {
    payment: "pagamento",
    invoice: "fattura",
  },
  post: {
    title: "Pagamento manuale di registrazione",
    titleShort: "Pagamento record",
    description:
      "Registrare un pagamento manuale contro una fattura. Lo segna come Paid se completamente sistemato.",
    form: {
      title: "Pagamento record",
      description:
        "Immettere i dati di pagamento per registrare contro questa fattura",
    },
    response: {
      success: "Pagamento registrato",
      message: "Messaggio di stato",
    },
    errors: {
      missingRate:
        "Nessun tasso di cambio {{from}}/{{to}} per il {{date}}. Aggiungilo nei tassi di cambio o inserisci il tasso nel pagamento.",
      fxIncomplete:
        "Per un pagamento in valuta estera indica la valuta e l'importo pagato. Il tasso è facoltativo.",
      amountMismatch:
        "L'importo non corrisponde al pagamento a questo tasso. Salda {{amount}} {{currency}}.",
      bankCurrency:
        "Questo conto bancario è in {{bankCurrency}}, non in {{paymentCurrency}}. Scegli il conto o la valuta corretti.",
      amountRequired: "Inserisci l'importo incassato.",
      writeOffIncomplete: "Scegli un conto abbuoni e indica un motivo.",
      writeOffWithAdvance:
        "Un pagamento può chiudere una differenza o tenere un'eccedenza, non entrambe.",
      writeOffNothingLeft:
        "Non resta nulla da abbuonare: il pagamento copre l'importo aperto.",
      writeOffLimit:
        "La differenza supera il 5% del totale del documento. Registra invece un pagamento parziale.",
      writeOffAccount:
        "Scegli un conto attivo e movimentabile di questa azienda per l'abbuono. Conti banca, cassa, clienti, fornitori e anticipi non sono ammessi.",
      advanceAccount:
        "Questa azienda non ha un conto attivo per gli anticipi da clienti. Creane uno con il tipo Anticipi da clienti.",
      ledgerRequired:
        "Abbuoni e anticipi richiedono una fattura collegata alla contabilità di un'azienda.",
      advanceCustomer:
        "Questa fattura non indica un cliente, quindi l'eccedenza non può essere tenuta. Collega prima un contatto.",
      receiptKeyConflict: "Questa chiave è già associata a un altro pagamento.",
      paymentPrecision:
        "Inserisci un importo positivo con al massimo due decimali.",
      paymentStatus:
        "Registra pagamenti su fatture aperte con importo positivo.",
      overpayment: "Il pagamento supera il saldo della fattura.",
      fullPayment:
        "Per una fattura senza azienda, inserisci l’intero importo residuo.",
      issuancePosting:
        "Prima del pagamento, registra un credito pari al totale della fattura.",
      paymentAccount:
        "Scegli un conto bancario o di cassa attivo di questa azienda.",
      paymentPosting:
        "Controlla la data di pagamento, la valuta aziendale e i conti di registrazione.",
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
        title: "Autorizzazione richiesta",
        description:
          "Per registrare un pagamento devi avere il permesso di gestire questa fattura.",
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
    success: {
      title: "Operazione riuscita",
      description: "Pagamento manuale registrato",
    },
  },
  enums: {
    manualPaymentMethod: {
      cash: "Contanti",
      bankTransfer: "Bonifico bancario",
      other: "Altro",
    },
  },
  invoiceId: {
    label: "Fatturazione ID",
    description: "ID della fattura per registrare il pagamento contro",
    placeholder: "Inserire la fattura ID",
  },
  amount: {
    label: "Importo pagato",
    description: "Importo ricevuto",
    placeholder: "0.00",
  },
  method: {
    label: "Metodo di pagamento",
    description: "Come è stato ricevuto il pagamento",
    placeholder: "Selezionare il metodo",
  },
  paidAt: {
    label: "Data di pagamento",
    description: "Quando il pagamento è stato ricevuto",
    placeholder: "Seleziona una data",
  },
  receiptKey: {
    label: "Chiave del pagamento",
    description:
      "Usa la stessa chiave per riprovare questo pagamento. Usa una nuova chiave per un altro incasso.",
  },
  accountNodeId: {
    label: "Conto di incasso",
    description:
      "Scegli il conto bancario o di cassa che ha ricevuto il pagamento.",
    placeholder: "Scegli un conto",
    automatic: "Usa il conto predefinito",
  },
  widget: {
    fxSection: "Altra valuta",
    fxHint: "Solo se il denaro è arrivato in una valuta diversa dalla fattura.",
    convertedAmount: "Salda {{amount}} della fattura",
    rateHint: "1 {{from}} = {{rate}} {{to}}",
    rateMissing:
      "Nessun tasso registrato per questo giorno. Inserisci il tasso.",
    difference: "Differenza",
    backToInvoices: "Torna alle fatture",
    retryInvoice: "Riprova",
    loadingInvoice: "Verifica dell’accesso alla fattura…",
    details: "Dettagli del pagamento",
    back: "Indietro",
    submit: "Pagamento record",
    paymentRecorded: "Pagamento registrato con successo.",
    viewInvoice: "Visualizza Fattura",
    amountDue: "{{amount}} da incassare",
    notOpenTitle: "Questa fattura non è aperta",
    notOpenMessage:
      "Solo le fatture emesse e non pagate accettano pagamenti. Emetti prima la fattura o apri quella giusta.",
  },
  writeOffAccountId: {
    label: "Conto abbuoni",
    description:
      "Conto che assorbe la differenza, per esempio spese bancarie o uno sconto cassa concesso. Lascia vuoto per tenere aperto il resto.",
  },
  writeOffReason: {
    label: "Motivo dell'abbuono",
    description:
      "Compare sulla registrazione, per esempio spese bancarie o sconto del 2% per pagamento anticipato.",
    placeholder: "Spese bancarie",
  },
  overpaymentAsAdvance: {
    label: "Tieni l'eccedenza come anticipo cliente",
    description:
      "Registra l'importo oltre il saldo come anticipo da usare sulla prossima fattura di questo cliente.",
  },
  paymentCurrency: {
    label: "Valuta del pagamento",
    description:
      "Valuta in cui è arrivato il denaro, se diversa da quella della fattura. Lascia vuoto per la valuta della fattura.",
    placeholder: "EUR",
  },
  paymentAmount: {
    label: "Importo nella valuta del pagamento",
    description:
      "Importo accreditato sul tuo conto nella valuta del pagamento.",
    placeholder: "0.00",
  },
  exchangeRate: {
    label: "Tasso di cambio",
    description:
      "Valore di 1 unità della valuta del pagamento nella valuta della fattura. Lascia vuoto per usare il tasso registrato alla data del pagamento.",
    placeholder: "1,10",
  },
};
