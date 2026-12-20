import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  name: "NOWPayments",
  description:
    "Fornitore di pagamenti in criptovaluta con supporto agli abbonamenti",

  cli: {
    post: {
      title: "NOWPayments CLI",
      description: "Gestisci il tunnel webhook NOWPayments con ngrok",
      category: "Pagamento",
      tags: {
        nowpayments: "NOWPayments",
        cli: "CLI",
        webhook: "Webhook",
      },
      operations: {
        check: "Controlla",
        install: "Installa",
        tunnel: "Tunnel",
        status: "Stato",
      },
      form: {
        title: "Operazioni NOWPayments CLI",
        description:
          "Configura e gestisci il tunnel ngrok per i webhook NOWPayments",
        fields: {
          operation: {
            label: "Operazione",
            description: "Seleziona l'operazione da eseguire",
            placeholder: "Scegli un'operazione",
          },
          port: {
            label: "Porta",
            description: "Porta locale per il tunnel (predefinita: 3000)",
            placeholder: "3000",
          },
        },
      },
      errors: {
        validationFailed: {
          title: "Errore di convalida",
          description: "Operazione o parametri non validi",
        },
        networkError: {
          title: "Errore di rete",
          description: "Connessione di rete non riuscita",
        },
        unauthorized: {
          title: "Autenticazione richiesta",
          description: "Accedi per continuare",
        },
        forbidden: {
          title: "Accesso negato",
          description: "Accesso negato",
        },
        notFound: {
          title: "Non trovato",
          description: "Risorsa non trovata",
        },
        serverError: {
          title: "Errore del server",
          description: "Impossibile eseguire l'operazione",
        },
        unknownError: {
          title: "Errore sconosciuto",
          description: "Si è verificato un errore sconosciuto",
        },
        unsavedChanges: {
          title: "Modifiche non salvate",
          description: "Ci sono modifiche non salvate",
        },
        conflict: {
          title: "Conflitto",
          description: "Conflitto di risorse",
        },
      },
      response: {
        title: "Risposta",
        description: "Risultato dell'operazione",
        fields: {
          success: "Operazione riuscita",
          installed: "Installato",
          version: "Versione",
          status: "Stato",
          output: "Output",
          instructions: "Istruzioni",
          tunnelUrl: "URL del tunnel",
          webhookUrl: "URL del webhook",
        },
      },
      success: {
        title: "Operazione riuscita",
        description: "Operazione completata",
      },
    },
  },

  errors: {
    userNotFound: {
      detail: "Nessun account trovato per l'utente {{userId}}",
      title: "Utente non trovato",
      description: "L'utente specificato non è stato trovato",
    },
    customerCreationFailed: {
      detail:
        "Impossibile configurare il record cliente NOWPayments: {{error}} (utente {{userId}})",
      title: "Creazione cliente non riuscita",
      description: "Impossibile creare il cliente NOWPayments: {{error}}",
    },
    productNotFound: {
      detail: "Nessun prodotto con questo ID: {{productId}}",
      title: "Prodotto non trovato",
      description: "Il prodotto specificato non è stato trovato: {{productId}}",
    },
    userEmailRequired: {
      title: "Email dell'utente richiesta",
      description:
        "L'email dell'utente è obbligatoria per gli abbonamenti: {{userId}}",
    },
    checkoutCreationFailed: {
      detail: "Impossibile avviare il pagamento in criptovaluta: {{error}}",
      title: "Creazione pagamento non riuscita",
      description:
        "Impossibile creare la sessione di pagamento NOWPayments: {{error}}",
    },
    invoiceCreationFailed: {
      detail: "Impossibile creare la fattura NOWPayments: {{error}}",
      title: "Creazione fattura non riuscita",
      description: "Impossibile creare la fattura NOWPayments: {{error}}",
    },
    invalidApiKey: {
      detail:
        "Chiave API NOWPayments non valida. Controlla NOWPAYMENTS_API_KEY nel tuo ambiente e confermala su https://nowpayments.io/app/dashboard",
      title: "Chiave API non valida",
      description:
        "Chiave API NOWPayments non valida. Controlla la configurazione e assicurati di avere una chiave API valida su https://nowpayments.io/app/dashboard",
    },
    planCreationFailed: {
      title: "Creazione piano non riuscita",
      description:
        "Impossibile creare il piano di abbonamento NOWPayments: {{error}}",
    },
    subscriptionCreationFailed: {
      title: "Creazione abbonamento non riuscita",
      description: "Impossibile creare l'abbonamento NOWPayments: {{error}}",
    },
    subscriptionRetrievalFailed: {
      detail: "Impossibile caricare l'abbonamento NOWPayments: {{error}}",
      title: "Recupero abbonamento non riuscito",
      description:
        "Impossibile recuperare l'abbonamento NOWPayments: {{error}}",
    },
    subscriptionCancellationFailed: {
      detail: "Impossibile disdire l'abbonamento NOWPayments: {{error}}",
      title: "Disdetta abbonamento non riuscita",
      description: "Impossibile disdire l'abbonamento NOWPayments: {{error}}",
    },
    subscriptionListFailed: {
      detail: "Impossibile elencare gli abbonamenti NOWPayments: {{error}}",
      title: "Elenco abbonamenti non riuscito",
      description:
        "Impossibile elencare gli abbonamenti NOWPayments: {{error}}",
    },
    notConfigured: {
      title: "NOWPayments non configurato",
      description:
        "NOWPayments non è configurato. Imposta NOWPAYMENTS_API_KEY e NOWPAYMENTS_IPN_SECRET nel file .env",
    },
    webhookVerificationFailed: {
      detail: "Impossibile verificare il webhook NOWPayments: {{error}}",
      invalidSignature: "La firma del webhook non corrisponde",
      title: "Verifica webhook non riuscita",
      description:
        "Impossibile verificare la firma del webhook NOWPayments: {{error}}",
    },
    paymentStatusFailed: {
      detail:
        "Impossibile leggere lo stato del pagamento da NOWPayments: {{error}}",
      title: "Recupero stato pagamento non riuscito",
      description:
        "Impossibile recuperare lo stato del pagamento da NOWPayments: {{error}}",
    },
  },

  success: {
    invoiceCreated: {
      title: "Fattura creata",
      description: "Fattura NOWPayments creata con successo",
    },
    webhookVerified: {
      title: "Webhook verificato",
      description: "Webhook NOWPayments verificato con successo",
    },
    paymentStatusRetrieved: {
      title: "Stato del pagamento recuperato",
      description: "Stato del pagamento NOWPayments recuperato con successo",
    },
  },
};
