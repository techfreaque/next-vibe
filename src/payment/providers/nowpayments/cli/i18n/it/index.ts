import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "NOWPayments CLI",
    titleShort: "NOWPayments",
    description: "Avvia il tunnel ngrok per inoltrare i webhook NOWPayments",
    category: "Pagamento",
    tags: {
      nowpayments: "NOWPayments",
      cli: "CLI",
      webhook: "Webhook",
    },
    form: {
      title: "Tunnel NOWPayments",
      description:
        "Avvia un tunnel ngrok per ricevere i webhook NOWPayments in locale",
      fields: {
        port: {
          label: "Porta",
          description: "Porta locale per il tunnel (predefinita: 3000)",
          placeholder: "3000",
        },
      },
    },
    errors: {
      notInstalled: {
        instructions:
          "Per installare ngrok:\n\n1. Visita https://ngrok.com/download\n2. Scarica ngrok per la tua piattaforma\n3. Estrailo e spostalo nel tuo PATH\n4. Esegui: ngrok authtoken YOUR_AUTH_TOKEN (ottieni il tuo token su https://dashboard.ngrok.com/get-started/your-authtoken)\n\nOppure installalo con un gestore di pacchetti:\n- macOS: brew install ngrok/ngrok/ngrok\n- Linux: snap install ngrok\n- Windows: choco install ngrok",
        title: "ngrok non installato",
        description: "Serve ngrok per avviare il tunnel. Installalo e riprova.",
      },
      validationFailed: {
        title: "Errore di convalida",
        description: "Parametri non validi",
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
        noTunnelUrl: "Impossibile leggere l'URL del tunnel ngrok",
        title: "Errore del server",
        description: "Impossibile avviare il tunnel",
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
    success: {
      title: "Tunnel avviato",
      description: "Il tunnel ngrok è attivo.",
    },
  },
};
