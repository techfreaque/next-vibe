import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Stripe CLI",
  titleShort: "Stripe CLI",
  description: "Ascolta i webhook di Stripe in locale",
  category: "Integrazione pagamenti",
  tags: {
    stripe: "Stripe",
    cli: "Riga di comando",
    webhook: "Webhook",
  },

  form: {
    title: "Stripe CLI",
    description: "Inoltra gli eventi webhook di Stripe al tuo server locale",
    fields: {
      port: {
        label: "Porta",
        description:
          "Porta locale a cui inoltrare i webhook (predefinita: 3000)",
        placeholder: "3000",
      },
    },
  },

  status: {
    authenticated: "Autenticato e pronto",
    not_authenticated: "Non autenticato: esegui 'stripe login'",
    not_installed: "Stripe CLI non è installato. {{instructions}}",
  },

  errors: {
    validation: {
      title: "Configurazione non valida",
      description: "Controlla la configurazione Stripe CLI e riprova",
    },
    network: {
      title: "Errore di rete",
      description: "Impossibile connettersi a Stripe",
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
      title: "Non trovato",
      description: "Stripe CLI non è installato",
    },
    serverError: {
      detail: "Ascolto Stripe CLI non riuscito: {{error}}",
      title: "Errore del server",
      description:
        "Si è verificato un errore durante l'avvio dell'ascolto Stripe",
    },
    unknown: {
      title: "Errore sconosciuto",
      description: "Si è verificato un errore imprevisto",
    },
    customerRetrievalFailed: {
      detail:
        "Impossibile caricare il record cliente Stripe: {{error}} (utente {{userId}})",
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
    execution_failed: "Operazione Stripe CLI non riuscita",
    userNotFound: {
      detail: "Nessun account trovato per l'utente {{userId}}",
      title: "Utente non trovato",
      description: "L'utente specificato non è stato trovato",
    },
    customerCreationFailed: {
      detail:
        "Impossibile creare il tuo record cliente Stripe: {{error}} (utente {{userId}})",
      title: "Creazione cliente non riuscita",
      description: "Impossibile creare il cliente Stripe",
    },
    checkoutUnavailable: {
      detail:
        "Il pagamento con carta al momento non funziona per un problema nostro. Lo sappiamo e ci stiamo lavorando. Riprova più tardi.",
    },
    checkoutCreationFailed: {
      detail: "Impossibile avviare il pagamento: {{error}}",
      title: "Creazione pagamento non riuscita",
      description: "Impossibile creare la sessione di pagamento Stripe",
    },
    webhookVerificationFailed: {
      detail: "Impossibile verificare il webhook Stripe: {{error}}",
      title: "Verifica webhook non riuscita",
      description: "Impossibile verificare la firma del webhook",
    },
    subscriptionRetrievalFailed: {
      detail: "Impossibile caricare l'abbonamento da Stripe: {{error}}",
      title: "Recupero abbonamento non riuscito",
      description: "Impossibile recuperare l'abbonamento da Stripe",
    },
    subscriptionCancellationFailed: {
      detail: "Impossibile disdire l'abbonamento: {{error}}",
      title: "Disdetta abbonamento non riuscita",
      description: "Impossibile disdire l'abbonamento su Stripe",
    },
    priceCreationFailed: {
      detail:
        "Impossibile creare il prezzo su Stripe: {{error}} (prodotto {{productId}})",
      title: "Creazione prezzo non riuscita",
      description: "Impossibile creare il prezzo su Stripe",
    },
    notConfigured: {
      title: "Stripe non configurato",
      description: "Imposta STRIPE_SECRET_KEY nel file .env",
    },
    stripeCliNotInstalled: "Stripe CLI non è installato",
    listenerFailed: "Impossibile avviare l'ascolto dei webhook Stripe",
  },

  success: {
    title: "Ascolto avviato",
    description: "Stripe CLI è in ascolto dei webhook",
  },
};
