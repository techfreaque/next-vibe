import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  anomalyMail: {
    member: "Secondo abbonamento Whop per lo stesso account ({{amount}})",
    checkoutTwice: "Stesso checkout Whop pagato due volte ({{amount}})",
    sameCheckout:
      "Lo stesso checkout Whop è stato pagato di nuovo e ha attivato un secondo abbonamento.",
    activePlan:
      "È stato pagato un secondo abbonamento Whop su un account con un piano già attivo.",
    untrackedRenewal:
      "Whop ha addebitato nuovamente un abbonamento che il piano attuale non registra.",
    packIntro:
      "Whop ha ricevuto due pagamenti sullo stesso checkout. Il secondo ha generato i suoi crediti.",
    account: "Account",
    primary: "Abbonamento attuale",
    extra: "Abbonamento aggiuntivo",
    payment: "Pagamento",
    checkout: "Checkout",
    credits: "Crediti per l’abbonamento aggiuntivo",
    renewal: "Rinnovo automatico",
    untracked: "Decidi in Whop",
    stopped: "Disattivato a fine periodo",
    stopFailed: "Disattivazione non riuscita. Annulla in Whop.",
    failed: "Checkout non riusciti in {{hours}} ore",
    risk: "Verifica se qualcuno stava provando delle carte prima di trattenere il pagamento.",
    action:
      "In Whop, decidi se tenere o rimborsare il pagamento aggiuntivo. Quando il rimborso è confermato, i relativi crediti vengono stornati.",
    first: "Primo pagamento",
    second: "Secondo pagamento",
    unknown: "Dato non disponibile",
  },
  reviewMail: {
    methodsSubject: "Rischio elevato per l’account {{id}}",
    methodsIntro:
      "Sono stati tentati più metodi di pagamento in {{minutes}} minuti. Controlla i tentativi e lo storico dell’account.",
    earlierPayments: "Acquisti pagati in precedenza",
    method: "Metodo di pagamento",
    action: "Cosa fare",
    decide:
      "Apri la verifica e decidi quali pagamenti mantenere e quali rimborsare.",
    verifyOutcome:
      "Apri il dossier del pagamento e verifica l’esito registrato.",
    reviewList: "Pagamenti da verificare",
    automaticRefunds: "Rimborsi automatici",
    amount: "Importo",
    account: "Account",
    dossier: "Fascicolo",
    payment: "Pagamento",
    risk: "Rischio",
    signals: "Segnali",
    refund: "Rimborso",
    clearSubject: "Decisione sul rimborso del pagamento {{id}}",
    clearIntro:
      "Una regola antifrode ha segnalato per verifica manuale questo pagamento con carta già incassato. Non è stato emesso alcun rimborso.",
    issuer: "Emittente della carta",
    case: "Caso del Centro risoluzioni",
    flaggedSubject: "{{source}} segnala {{id}}. Pagamenti aperti: {{count}}",
    flaggedIntro: "{{source}} ha segnalato il pagamento {{id}}.",
    noReason: "Nessun motivo indicato",
    started:
      "È stato avviato un rimborso preventivo per questi pagamenti dello stesso account. Ogni rimborso confermato avrà una notifica separata.",
    failed:
      "Non è stato possibile avviare il rimborso preventivo di questi pagamenti dello stesso account. Rimborsali manualmente.",
    pending: "Questi pagamenti sono in attesa di una decisione sul rimborso.",
    manual: "Per rimborsare manualmente, esegui un comando per account:",
  },
  // Import sub-domain translations
  checkout: {
    // Main checkout titles and descriptions
    title: "Crea il pagamento per l’abbonamento",
    description: "Crea una sessione di pagamento Stripe per l’abbonamento",
    category: "Abbonamento",

    // Tags
    tags: {
      subscription: "abbonamento",
      checkout: "checkout",
      stripe: "stripe",
    },

    // Form configuration
    form: {
      title: "Configurazione del pagamento",
      description: "Configura i parametri della sessione di pagamento",
      fields: {
        planId: {
          label: "Piano di abbonamento",
          description: "Seleziona il piano di abbonamento",
          placeholder: "Scegli un piano",
        },
        billingInterval: {
          label: "Frequenza di fatturazione",
          description: "Seleziona la frequenza di fatturazione",
          placeholder: "Scegli la frequenza di fatturazione",
        },
        provider: {
          label: "Servizio di pagamento",
          description: "Scegli come pagare",
          placeholder: "Seleziona il servizio di pagamento",
        },
        metadata: {
          label: "Metadati",
          description: "Metadati aggiuntivi per la sessione di pagamento",
          placeholder: "Inserisci i metadati come JSON",
        },
      },
    },

    // Response fields
    response: {
      success: "Sessione di pagamento creata",
      sessionId: "ID della sessione Stripe",
      checkoutUrl: "URL della pagina di pagamento",
      message: "Messaggio di stato",
    },

    // Error types
    errors: {
      validation: {
        title: "Errore di convalida",
        description: "Parametri della richiesta non validi",
      },
      network: {
        title: "Errore di rete",
        description: "Errore di connessione di rete",
      },
      unauthorized: {
        title: "Autenticazione richiesta",
        description: "Accedi per continuare",
      },
      forbidden: {
        title: "Accesso negato",
        description: "Accesso non consentito",
      },
      notFound: {
        title: "Non trovato",
        description: "Risorsa non trovata",
      },
      serverError: {
        title: "Errore del server",
        description: "Si è verificato un errore interno del server",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Si è verificato un errore sconosciuto",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Hai modifiche non salvate",
      },
      conflict: {
        title: "Conflitto",
        description: "I dati sono in conflitto",
      },
    },

    // Success types
    success: {
      title: "Operazione riuscita",
      description: "Sessione di pagamento creata",
    },

    // POST endpoint specific translations
    post: {
      title: "Crea una sessione di pagamento",
      description: "Crea una nuova sessione di pagamento per l’abbonamento",
      form: {
        title: "Configurazione della sessione di pagamento",
        description: "Configura i parametri della sessione di pagamento",
      },
      response: {
        title: "Risposta della sessione di pagamento",
        description: "Dati restituiti dalla sessione di pagamento",
      },
      errors: {
        alreadySubscribed: {
          title: "Abbonamento già attivo",
          description: "Hai già un abbonamento attivo",
        },
        validation: {
          title: "Errore di convalida",
          description: "Parametri di pagamento non validi",
          reason: {
            enterpriseCustomPricing:
              "Il piano ENTERPRISE richiede prezzi personalizzati",
          },
        },
        network: {
          title: "Errore di rete",
          description: "Errore di connessione di rete",
        },
        unauthorized: {
          title: "Autenticazione richiesta",
          description: "Accedi per continuare",
        },
        forbidden: {
          title: "Accesso negato",
          description: "Accesso non consentito",
        },
        notFound: {
          title: "Non trovato",
          description: "Sessione di pagamento non trovata",
        },
        server: {
          title: "Errore del server",
          description: "Si è verificato un errore interno del server",
        },
        unknown: {
          title: "Errore sconosciuto",
          description: "Si è verificato un errore sconosciuto",
        },
        unsavedChanges: {
          title: "Modifiche non salvate",
          description: "Hai modifiche non salvate",
        },
        conflict: {
          title: "Conflitto",
          description: "I dati sono in conflitto",
        },
      },
      success: {
        title: "Operazione riuscita",
        description: "Sessione di pagamento creata",
      },
    },

    // General error message
    error: "Si è verificato un errore durante il pagamento",

    // Subscription plan labels
    plans: {
      starter: {
        title: "Starter",
      },
    },

    // Billing interval labels
    billing: {
      monthly: "Mensile",
      yearly: "Annuale",
    },
  },
  invoice: {
    category: "Fatturazione",
    tags: {
      payment: "pagamento",
      invoice: "fattura",
      transactions: "transazioni",
    },
    defaultItem: "Voce di fattura",
    success: {
      created: "Fattura creata con successo",
    },
    post: {
      title: "Fattura",
      description: "Endpoint fattura",
      form: {
        title: "Configurazione fattura",
        description: "Configura i parametri della fattura",
      },
      response: {
        success: "Fattura creata con successo",
        message: "Messaggio di stato",
        invoice: {
          title: "Dettagli della fattura",
          description: "Informazioni sulla fattura generata",
          id: "ID fattura",
          userId: "ID utente",
          stripeInvoiceId: "ID fattura Stripe",
          invoiceNumber: "Numero fattura",
          amount: "Importo",
          currency: "Valuta",
          status: "Stato",
          invoiceUrl: "URL fattura",
          invoicePdf: "PDF fattura",
          dueDate: "Data di scadenza",
          paidAt: "Pagata il",
          createdAt: "Creata il",
          updatedAt: "Aggiornata il",
        },
      },
      errors: {
        unauthorized: {
          title: "Autenticazione richiesta",
          description: "Accedi per continuare",
        },
        validation: {
          title: "Errore di convalida",
          description: "Parametri della richiesta non validi",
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
          description: "Risorsa non trovata",
        },
        conflict: {
          title: "Conflitto",
          description: "I dati sono in conflitto",
        },
        unsavedChanges: {
          title: "Modifiche non salvate",
          description: "Ci sono modifiche non salvate",
        },
      },
      success: {
        title: "Operazione riuscita",
        description: "Operazione completata",
      },
      widget: {
        back: "Indietro",
      },
    },
    customerId: {
      label: "ID cliente",
      description: "Identificativo cliente Stripe",
      placeholder: "Inserisci l'ID cliente",
    },
    amount: {
      label: "Importo",
      description: "Importo della fattura",
      placeholder: "Inserisci l'importo",
    },
    currency: {
      label: "Valuta",
      description: "Codice valuta",
      placeholder: "Seleziona la valuta",
      usd: "Dollaro statunitense (USD)",
      eur: "Euro (EUR)",
      pln: "Zloty polacco (PLN)",
    },
    description: {
      label: "Descrizione",
      description: "Descrizione della fattura",
      placeholder: "Inserisci la descrizione",
    },
    dueDate: {
      label: "Data di scadenza",
      description: "Data di scadenza del pagamento",
      placeholder: "Seleziona la data di scadenza",
    },
    metadata: {
      label: "Metadati",
      description: "Metadati aggiuntivi",
      placeholder: "Inserisci i metadati come JSON",
    },
  },
  portal: {
    success: {
      created: "Sessione del portale clienti creata con successo",
    },
    post: {
      title: "Portale clienti",
      description:
        "Crea una sessione del portale clienti per gestire la fatturazione",
      form: {
        title: "Configurazione del portale",
        description: "Configura i parametri del portale clienti",
      },
      returnUrl: {
        label: "URL di ritorno",
        description: "URL a cui reindirizzare dopo la sessione del portale",
        placeholder: "https://example.com/dashboard",
      },
      response: {
        success: "Sessione del portale creata con successo",
        message: "Messaggio di stato",
        customerPortalUrl: "URL del portale clienti",
      },
      errors: {
        unauthorized: {
          title: "Autenticazione richiesta",
          description: "Accedi per continuare",
        },
        validation: {
          title: "Errore di convalida",
          description: "Parametri della richiesta non validi",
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
          description: "Risorsa non trovata",
        },
        conflict: {
          title: "Conflitto",
          description: "I dati sono in conflitto",
        },
        unsavedChanges: {
          title: "Modifiche non salvate",
          description: "Ci sono modifiche non salvate",
        },
      },
      success: {
        title: "Operazione riuscita",
        description: "Operazione completata",
      },
    },
  },
  refund: {
    title: "Elabora rimborso",
    description: "Elabora un rimborso per una transazione di pagamento",
    category: "Rimborsi di pagamento",

    tags: {
      refund: "rimborso",
      transaction: "transazione",
    },

    success: {
      created: "Rimborso elaborato con successo",
    },

    reason: {
      requestedByCustomer: "Richiesto dal cliente",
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
            "Importo da rimborsare (facoltativo, predefinito l'intero importo)",
          placeholder: "Inserisci l'importo",
        },
        reason: {
          label: "Motivo del rimborso",
          description: "Motivo del rimborso",
          placeholder: "Inserisci il motivo",
        },
        metadata: {
          label: "Metadati",
          description: "Metadati aggiuntivi del rimborso",
          placeholder: "Inserisci i metadati come JSON",
        },
      },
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
          title: "Non trovato",
          description: "Transazione non trovata",
        },
        server: {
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
  },
  providers: {
    stripe: {
      title: "Integrazione Stripe CLI",
      description: "Gestisci le operazioni Stripe CLI e l'ascolto dei webhook",
      category: "Integrazione pagamenti",
      tags: {
        stripe: "Stripe",
        cli: "Riga di comando",
        webhook: "Webhook",
      },

      operations: {
        check: "Controlla installazione",
        install: "Installa Stripe CLI",
        listen: "Avvia ascolto webhook",
        login: "Accedi a Stripe",
        status: "Controlla stato",
      },

      form: {
        title: "Configurazione Stripe CLI",
        description:
          "Configura le operazioni Stripe CLI e le impostazioni webhook",
        fields: {
          operation: {
            label: "Tipo di operazione",
            description: "Seleziona l'operazione Stripe CLI da eseguire",
            placeholder: "Scegli un'operazione...",
          },
          port: {
            label: "Numero di porta",
            description: "Numero di porta per inoltro webhook (1000-65535)",
            placeholder: "4242",
          },
          events: {
            label: "Eventi webhook",
            description: "Seleziona gli eventi Stripe da ascoltare",
            placeholder: "Seleziona gli eventi da monitorare...",
            paymentIntentSucceeded: "Intento di pagamento riuscito",
            paymentIntentFailed: "Intento di pagamento non riuscito",
            subscriptionCreated: "Abbonamento creato",
            subscriptionUpdated: "Abbonamento aggiornato",
            invoicePaymentSucceeded: "Pagamento fattura riuscito",
            invoicePaymentFailed: "Pagamento fattura non riuscito",
          },
          forwardTo: {
            label: "Inoltra a URL",
            description: "Endpoint locale a cui inoltrare gli eventi webhook",
            placeholder: "localhost:3000/api/webhooks/stripe",
          },
          skipSslVerify: {
            label: "Salta verifica SSL",
            description:
              "Salta la verifica del certificato SSL in ambiente di sviluppo",
          },
        },
      },

      response: {
        success: "Operazione completata",
        installed: "Stato di installazione Stripe CLI",
        version: "Versione Stripe CLI installata",
        status: "Stato attuale dell'operazione",
        output: "Output del comando e log",
        instructions: "Prossimi passi e istruzioni",
        webhookEndpoint: "URL endpoint webhook",
      },

      login: {
        instructions:
          "Per autenticarti su Stripe, esegui 'stripe login' nel terminale e segui le istruzioni per collegare il tuo account Stripe.",
      },

      status: {
        authenticated: "Autenticato e pronto",
        not_authenticated: "Non autenticato: esegui 'stripe login'",
        not_installed: "Stripe CLI non è installato",
      },

      errors: {
        validation: {
          title: "Configurazione non valida",
          description: "Controlla la configurazione Stripe CLI e riprova",
        },
        network: {
          title: "Errore di rete",
          description: "Impossibile connettersi ai servizi Stripe",
        },
        unauthorized: {
          title: "Autenticazione richiesta",
          description: "Non hai il permesso di eseguire questa operazione",
        },
        forbidden: {
          title: "Accesso negato",
          description: "Questa operazione non è consentita per il tuo account",
        },
        notFound: {
          title: "Risorsa non trovata",
          description: "La risorsa Stripe richiesta non è stata trovata",
        },
        serverError: {
          title: "Errore del server",
          description:
            "Si è verificato un errore durante l'elaborazione dell'operazione Stripe",
        },
        unknown: {
          title: "Errore sconosciuto",
          description: "Si è verificato un errore imprevisto con Stripe CLI",
        },
        customerRetrievalFailed: {
          title: "Recupero cliente non riuscito",
          description: "Impossibile recuperare i dati del cliente Stripe",
        },
        unsavedChanges: {
          title: "Modifiche non salvate",
          description: "Hai modifiche di configurazione non salvate",
        },
        conflict: {
          title: "Conflitto di operazione",
          description: "Un'altra operazione Stripe è attualmente in corso",
        },
        execution_failed:
          "L'operazione Stripe CLI non è riuscita correttamente",
        userNotFound: {
          title: "Utente non trovato",
          description: "L'utente specificato non è stato trovato",
        },
        customerCreationFailed: {
          title: "Creazione cliente non riuscita",
          description: "Impossibile creare il cliente Stripe",
        },
        checkoutCreationFailed: {
          title: "Creazione pagamento non riuscita",
          description: "Impossibile creare la sessione di pagamento Stripe",
        },
        webhookVerificationFailed: {
          title: "Verifica webhook non riuscita",
          description: "Impossibile verificare la firma del webhook",
        },
        subscriptionRetrievalFailed: {
          title: "Recupero abbonamento non riuscito",
          description: "Impossibile recuperare l'abbonamento da Stripe",
        },
        subscriptionCancellationFailed: {
          title: "Disdetta abbonamento non riuscita",
          description: "Impossibile disdire l'abbonamento su Stripe",
        },
        priceCreationFailed: {
          title: "Creazione prezzo non riuscita",
          description: "Impossibile creare il prezzo su Stripe",
        },
        notConfigured: {
          title: "Stripe non configurato",
          description:
            "Stripe non è configurato. Imposta STRIPE_SECRET_KEY nel file .env",
        },
        stripeCliNotInstalled: "Stripe CLI non è installato",
        listenerFailed: "Impossibile avviare l'ascolto dei webhook Stripe",
      },

      success: {
        title: "Operazione riuscita",
        description: "Operazione Stripe CLI completata con successo",
      },

      installInstructions: {
        documentation:
          "Installa Stripe CLI seguendo la documentazione ufficiale: https://docs.stripe.com/stripe-cli",
        quickInstallation: "Opzioni di installazione rapida:",
        macOS: {
          title: "macOS (con Homebrew):",
          command: "brew install stripe/stripe-cli/stripe",
        },
        linux: {
          title: "Linux (con gestore di pacchetti):",
          debian: {
            title: "Debian/Ubuntu",
          },
          fedora: {
            title: "CentOS/RHEL/Fedora",
          },
        },
        windows: {
          title: "Windows:",
          scoop: {
            title: "Con Scoop",
          },
          github: {
            title: "Oppure scarica direttamente dalle release di GitHub:",
            url: "https://github.com/stripe/stripe-cli/releases",
          },
        },
        authentication: {
          title: "Dopo l'installazione, autenticati con:",
          command: "stripe login",
        },
      },
    },
    nowpayments: {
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
          title: "Utente non trovato",
          description: "L'utente specificato non è stato trovato",
        },
        customerCreationFailed: {
          title: "Creazione cliente non riuscita",
          description: "Impossibile creare il cliente NOWPayments: {error}",
        },
        productNotFound: {
          title: "Prodotto non trovato",
          description:
            "Il prodotto specificato non è stato trovato: {productId}",
        },
        userEmailRequired: {
          title: "Email dell'utente richiesta",
          description:
            "L'email dell'utente è obbligatoria per gli abbonamenti: {userId}",
        },
        checkoutCreationFailed: {
          title: "Creazione pagamento non riuscita",
          description:
            "Impossibile creare la sessione di pagamento NOWPayments: {error}",
        },
        invoiceCreationFailed: {
          title: "Creazione fattura non riuscita",
          description: "Impossibile creare la fattura NOWPayments: {error}",
        },
        invalidApiKey: {
          title: "Chiave API non valida",
          description:
            "Chiave API NOWPayments non valida. Controlla la configurazione e assicurati di avere una chiave API valida su https://nowpayments.io/app/dashboard",
        },
        planCreationFailed: {
          title: "Creazione piano non riuscita",
          description:
            "Impossibile creare il piano di abbonamento NOWPayments: {error}",
        },
        subscriptionCreationFailed: {
          title: "Creazione abbonamento non riuscita",
          description: "Impossibile creare l'abbonamento NOWPayments: {error}",
        },
        subscriptionRetrievalFailed: {
          title: "Recupero abbonamento non riuscito",
          description:
            "Impossibile recuperare l'abbonamento NOWPayments: {error}",
        },
        subscriptionCancellationFailed: {
          title: "Disdetta abbonamento non riuscita",
          description: "Impossibile disdire l'abbonamento NOWPayments: {error}",
        },
        subscriptionListFailed: {
          title: "Elenco abbonamenti non riuscito",
          description:
            "Impossibile elencare gli abbonamenti NOWPayments: {error}",
        },
        notConfigured: {
          title: "NOWPayments non configurato",
          description:
            "NOWPayments non è configurato. Imposta NOWPAYMENTS_API_KEY e NOWPAYMENTS_IPN_SECRET nel file .env",
        },
        webhookVerificationFailed: {
          title: "Verifica webhook non riuscita",
          description:
            "Impossibile verificare la firma del webhook NOWPayments: {error}",
        },
        paymentStatusFailed: {
          title: "Recupero stato pagamento non riuscito",
          description:
            "Impossibile recuperare lo stato del pagamento da NOWPayments: {error}",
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
          description:
            "Stato del pagamento NOWPayments recuperato con successo",
        },
      },
    },
  },

  // Main payment domain
  category: "Fatturazione",

  // Main form configuration
  form: {
    title: "Configurazione pagamenti",
    description: "Configura i parametri di pagamento",
  },

  // Tags
  tags: {
    payment: "pagamento",
    stripe: "stripe",
    checkout: "checkout",
    list: "elenco",
    transactions: "transazioni",
    info: "info",
  },

  // Create payment endpoint
  create: {
    title: "Crea sessione di pagamento",
    titleShort: "Crea sessione",
    description: "Crea una nuova sessione di pagamento con Stripe",
    form: {
      title: "Configurazione pagamenti",
      description: "Configura i parametri della sessione di pagamento",
    },
    paymentMethodTypes: {
      label: "Metodi di pagamento",
      description: "Seleziona i metodi di pagamento accettati",
    },
    successUrl: {
      label: "URL di conferma",
      description: "URL a cui reindirizzare dopo un pagamento riuscito",
      placeholder: "https://example.com/success",
    },
    cancelUrl: {
      label: "URL di annullamento",
      description: "URL a cui reindirizzare se il pagamento viene annullato",
      placeholder: "https://example.com/cancel",
    },
    customerEmail: {
      label: "Email del cliente",
      description: "Indirizzo email del cliente per il pagamento",
      placeholder: "customer@example.com",
    },
    response: {
      success: "Sessione di pagamento creata con successo",
      sessionId: "ID della sessione Stripe",
      sessionUrl: "URL della sessione Stripe",
      checkoutUrl: "URL della pagina di pagamento",
      message: "Messaggio di stato",
    },
    errors: {
      validation: {
        title: "Errore di convalida",
        description: "Parametri di pagamento non validi",
      },
      internal: {
        title: "Errore interno",
        description: "Si è verificato un errore interno",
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
        detail: "Nessun account trovato per l'utente {{userId}}",
        title: "Non trovato",
        description: "Sessione di pagamento non trovata",
      },
      server: {
        detail: "Impossibile creare la sessione di pagamento: {{error}}",
        stripeNotConfigured:
          "Stripe non è ancora configurato. Aggiungi STRIPE_SECRET_KEY al tuo ambiente.",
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
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Ci sono modifiche non salvate",
      },
      conflict: {
        title: "Conflitto",
        description: "Rilevato conflitto di pagamento",
      },
    },
    success: {
      title: "Operazione riuscita",
      description: "Sessione di pagamento creata con successo",
      message: "Sessione di pagamento creata con successo",
    },
  },

  // Get payment endpoint
  get: {
    title: "I tuoi pagamenti",
    titleShort: "Pagamenti",
    description:
      "Fino alle ultime dieci operazioni di pagamento del tuo account.",
    summary: {
      empty: "Nessun pagamento",
      emptyDescription: "I tuoi pagamenti appariranno qui.",
      loading: "Caricamento dei pagamenti…",
      error: "Impossibile caricare i tuoi pagamenti",
      retry: "Riprova",
      amountUnavailable: "Importo non disponibile",
    },
    form: {
      title: "Ricerca pagamenti",
      description: "Consulta le informazioni di pagamento",
    },
    response: {
      success: "Dati di pagamento recuperati con successo",
      sessionUrl: "URL della sessione di pagamento",
      sessionId: "ID della sessione di pagamento",
      message: "Messaggio di stato",
      transactions: "Operazioni di pagamento",
      paymentMethods: "Metodi di pagamento",
    },
    errors: {
      validation: {
        title: "Errore di convalida",
        description: "Parametri di ricerca non validi",
      },
      internal: {
        title: "Errore interno",
        description: "Si è verificato un errore interno",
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
        title: "Non trovato",
        description: "Informazioni di pagamento non trovate",
      },
      server: {
        detail: "Impossibile caricare le informazioni di pagamento: {{error}}",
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
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Ci sono modifiche non salvate",
      },
      conflict: {
        title: "Conflitto",
        description: "Rilevato conflitto di pagamento",
      },
    },
    success: {
      title: "Operazione riuscita",
      description: "Informazioni di pagamento recuperate con successo",
    },
  },

  // Top-level error handling
  errors: {
    validation: {
      title: "Errore di convalida",
      description: "Parametri di pagamento non validi",
    },
    notFound: {
      title: "Non trovato",
      description: "Pagamento non trovato",
    },
    unauthorized: {
      signInRequired: "Accedi per gestire i pagamenti",
      title: "Autenticazione richiesta",
      description: "Accedi per continuare",
    },
    forbidden: {
      title: "Accesso negato",
      description: "Permesso negato",
    },
    server: {
      detail: "Impossibile elaborare il webhook di pagamento: {{error}}",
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
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Ci sono modifiche non salvate",
    },
    conflict: {
      title: "Conflitto",
      description: "Rilevato conflitto di pagamento",
    },
    notImplemented: {
      title: "Non implementato",
      description:
        "Questa funzione del fornitore di pagamenti non è ancora implementata",
    },
    customerCreationFailed: "Impossibile creare il cliente Stripe",
    customerNotFound: "Cliente Stripe non trovato",
    localMode: "Il pagamento è disabilitato in modalità di sviluppo locale.",
    webhookVerificationFailed:
      "Verifica della firma del webhook non riuscita: {{error}}",
  },

  // Top-level success
  success: {
    title: "Operazione riuscita",
    description: "Operazione completata",
    sessionCreated: "Sessione di pagamento creata con successo",
    infoRetrieved: "Informazioni di pagamento recuperate con successo",
  },

  // Field labels and descriptions
  amount: {
    label: "Importo",
    description: "Importo del pagamento nella valuta specificata",
    placeholder: "Inserisci l'importo",
  },
  currency: {
    label: "Valuta",
    description: "Valuta del pagamento",
    placeholder: "Seleziona la valuta",
    usd: "Dollaro statunitense (USD)",
    eur: "Euro (EUR)",
    pln: "Zloty polacco (PLN)",
  },
  mode: {
    label: "Modalità di pagamento",
    description: "Tipo di sessione di pagamento",
    placeholder: "Seleziona la modalità di pagamento",
  },
  successUrl: {
    label: "URL di conferma",
    description: "URL a cui reindirizzare dopo un pagamento riuscito",
    placeholder: "https://example.com/success",
  },
  cancelUrl: {
    label: "URL di annullamento",
    description: "URL a cui reindirizzare se il pagamento viene annullato",
    placeholder: "https://example.com/cancel",
  },
  metadata: {
    label: "Metadati",
    description: "Metadati aggiuntivi per la sessione di pagamento",
    placeholder: "Inserisci i metadati come JSON",
  },
  paymentId: {
    label: "ID pagamento",
    description: "ID del pagamento specifico da recuperare",
    placeholder: "Inserisci l'ID pagamento",
  },
  sessionId: {
    label: "ID sessione",
    description: "ID sessione Stripe da consultare",
    placeholder: "Inserisci l'ID sessione",
  },
  limit: {
    label: "Limite",
    description: "Numero massimo di risultati da restituire",
    placeholder: "20",
  },
  offset: {
    label: "Offset",
    description: "Numero di risultati da saltare",
    placeholder: "0",
  },
  priceId: {
    label: "ID prezzo",
    description: "Identificativo del prezzo Stripe per il prodotto",
    placeholder: "price_1234567890",
  },
  provider: {
    label: "Servizio di pagamento",
    description: "Scegli il tuo metodo di pagamento",
    placeholder: "Seleziona il servizio di pagamento",
  },

  // Enum translations
  enums: {
    paymentProvider: {
      stripe: "Stripe",
      nowpayments: "NOWPayments",
      whop: "Whop",
    },
    paymentStatus: {
      pending: "In attesa",
      processing: "In elaborazione",
      succeeded: "Riuscito",
      failed: "Non riuscito",
      canceled: "Annullato",
      refunded: "Rimborsato",
      expired: "Scaduto",
    },
    paymentMethodType: {
      card: "Carta di credito/debito",
      bankTransfer: "Bonifico bancario",
      paypal: "PayPal",
      applePay: "Apple Pay",
      googlePay: "Google Pay",
      sepaDebit: "Addebito diretto SEPA",
    },
    paymentIntentStatus: {
      requiresPaymentMethod: "Richiede metodo di pagamento",
      requiresConfirmation: "Richiede conferma",
      requiresAction: "Richiede azione",
      processing: "In elaborazione",
      requiresCapture: "Richiede acquisizione",
      canceled: "Annullato",
      succeeded: "Riuscito",
    },
    checkoutMode: {
      payment: "Pagamento",
      subscription: "Abbonamento",
      setup: "Configurazione iniziale",
    },
    refundStatus: {
      pending: "In attesa",
      succeeded: "Riuscito",
      failed: "Non riuscito",
      canceled: "Annullato",
    },
    disputeStatus: {
      warningNeedsResponse: "Avviso: risposta richiesta",
      warningUnderReview: "Avviso: in revisione",
      warningClosed: "Avviso: chiuso",
      needsResponse: "Risposta richiesta",
      underReview: "In revisione",
      chargeRefunded: "Addebito rimborsato",
      won: "Vinta",
      lost: "Persa",
    },
    invoiceStatus: {
      draft: "Bozza",
      open: "Aperta",
      paid: "Pagata",
      void: "Annullata",
      uncollectible: "Inesigibile",
    },
    taxStatus: {
      complete: "Completato",
      failed: "Non riuscito",
      requiresLocation: "Richiede località",
    },
    paymentInterval: {
      month: "Mensile",
      year: "Annuale",
      one_time: "Una tantum",
    },
    manualPaymentMethod: {
      cash: "Contanti",
      bankTransfer: "Bonifico bancario",
      other: "Altro",
    },
    billStatus: {
      AWAITING_BANK: "Pagato, in attesa del movimento bancario",
      DRAFT: "Bozza",
      RECEIVED: "Ricevuta",
      APPROVED: "Approvata",
      PAID: "Pagata",
      DISPUTED: "Contestata",
      VOIDED: "Annullata",
    },
    estimateStatus: {
      DRAFT: "Bozza",
      SENT: "Inviato",
      ACCEPTED: "Accettato",
      DECLINED: "Rifiutato",
      EXPIRED: "Scaduto",
      CONVERTED: "Convertito",
    },
  },
};
