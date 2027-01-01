import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Verifica un rimborso",
  titleShort: "Rimborso",
  description:
    "Cerca il pagamento, scegli un importo parziale o il saldo residuo e controlla i dati prima del rimborso.",
  category: "Rimborsi di pagamento",

  tags: {
    refund: "rimborso",
    transaction: "transazione",
  },

  success: {
    created: "Rimborso effettuato con successo",
  },

  reason: {
    requestedByCustomer: "Richiesta da parte del cliente",
  },

  form: {
    title: "Modulo di rimborso",
    description: "Inserisci i dettagli del rimborso",
    fields: {
      transactionId: {
        label: "ID transazione",
        description: "ID della transazione da rimborsare",
        placeholder: "Inserisci l'ID transazione",
      },
      amount: {
        label: "Importo del rimborso",
        description:
          "Rimborso parziale facoltativo nella valuta della transazione",
        placeholder: "Inserisci l'importo",
      },
      reason: {
        label: "Motivo del rimborso",
        description: "Motivo del rimborso",
        placeholder: "Inserisci il motivo",
      },
      confirmationId: {
        label: "ID di conferma",
        description:
          "Se non arriva risposta, ripeti la richiesta con lo stesso ID: il rimborso parte una volta sola.",
      },
      metadata: {
        label: "Metadati",
        description: "Metadati aggiuntivi del rimborso",
        placeholder: "Inserisci i metadati come JSON",
      },
    },
  },

  widget: {
    credits:
      "I crediti disponibili di questo pagamento vengono ritirati in proporzione al rimborso. Quelli già usati vengono registrati per la verifica.",
    fee: "Il gestore trattiene la commissione di elaborazione originale.",
    feeAmount: "Il gestore trattiene la commissione originale di {{amount}}.",
    endSubscription: "Termina subito questo abbonamento",
    subscriptionEnds: "L’abbonamento termina subito.",
    subscriptionStays: "L’abbonamento prosegue come previsto.",
    fullOnly:
      "Whop può rimborsare il saldo nella valuta pagata dal cliente. Per un rimborso parziale la valuta del pagamento e quella di regolamento devono coincidere.",
    cryptoManual:
      "Rimborsa manualmente i pagamenti NOWPayments. Registra il versamento a fronte della nota di credito con Rimborso fattura (invoice-refund).",
    whopUnavailable:
      "Whop non ha confermato il rimborso. Controlla il pagamento prima di riprovare.",
    refundChanged:
      "Il rimborso è cambiato o è ancora in sospeso. Controlla il pagamento e rivedi la richiesta.",
    whopUnclearStatus: "Esito del rimborso incerto",
    whopUnclear:
      "Whop non ha ancora confermato se il rimborso è stato emesso. Controlla il pagamento su Whop prima di procedere. Ripetere la richiesta consente solo di verificarne lo stato.",
    whopPending:
      "Whop deve ancora confermare il rimborso. Controlla lo stato prima di emetterne un altro.",
    transactionDetails: "Transazione salvata",
    customerEmail: "E-mail cliente",
    customerId: "ID cliente",
    originalAmount: "Addebito iniziale",
    chooseTransaction: "Cerca un pagamento",
    enterTransaction:
      "Apri un pagamento nelle transazioni per verificare l’addebito e l’importo del rimborso.",
    transactionDate: "Data di addebito",
    lookupLoading: "Caricamento della transazione salvata",
    transactionMissing: "Transazione non trovata",
    lookupFailed: "Impossibile caricare la transazione",
    retryLookup: "Ripeti la ricerca",
    amountExceedsCharge: "Inserisci un importo non superiore al saldo residuo.",
    confirmAmount: "Importo da rimborsare {{amount}} ({{currency}}).",
    title: "Verifica un rimborso",
    amountHelp:
      "Inserisci l’importo del rimborso parziale. Per rimborsare l’intero residuo, scegli «Controlla il saldo residuo».",
    review: "Controlla il rimborso parziale",
    reviewRemaining: "Controlla il saldo residuo",
    reasonRequired: "Indica il motivo del rimborso.",
    validPartialAmount:
      "Inserisci un importo positivo con al massimo due decimali.",
    confirmTitle: "Conferma rimborso",
    confirmDescription:
      "Restituisci a {{email}} il denaro sul metodo di pagamento originale.",
    confirm: "Emetti rimborso",
    cancel: "Annulla",
  },

  post: {
    title: "Elabora rimborso",
    description: "Elabora un rimborso di pagamento",
    response: {
      success: "Rimborso elaborato con successo",
      message: "Messaggio di stato",
      refund: {
        title: "Dettagli del rimborso",
        description: "Informazioni sul rimborso elaborato",
        id: "ID rimborso",
        userId: "ID utente",
        transactionId: "ID transazione",
        stripeRefundId: "ID rimborso Stripe",
        amount: "Importo del rimborso",
        currency: "Valuta",
        status: "Stato del rimborso",
        reason: "Motivo del rimborso",
        createdAt: "Creato il",
        updatedAt: "Aggiornato il",
      },
    },
    errors: {
      validation: {
        title: "Errore di convalida",
        description: "Parametri di rimborso non validi",
        ineligible: "Questa transazione non può essere rimborsata.",
      },
      unauthorized: {
        title: "Autenticazione richiesta",
        description: "Accedi per continuare",
      },
      forbidden: {
        title: "Accesso negato",
        description: "Permesso negato",
      },
      notFound: {
        detail: "Nessuna transazione trovata con id {{transactionId}}",
        title: "Non trovato",
        description: "Transazione non trovata",
      },
      server: {
        detail: "Impossibile elaborare il rimborso: {{error}}",
        noPaymentIntent:
          "Questa transazione non ha alcun pagamento Stripe collegato, quindi non può essere rimborsata",
        title: "Errore del server",
        description: "Si è verificato un errore interno del server",
      },
      network: {
        title: "Errore di rete",
        description: "Errore di connessione di rete",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Si è verificato un errore imprevisto",
      },
      conflict: {
        title: "Conflitto",
        description: "Rilevato conflitto nel rimborso",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Ci sono modifiche non salvate",
      },
    },
    success: {
      title: "Operazione riuscita",
      description: "Rimborso elaborato con successo",
    },
  },
};
