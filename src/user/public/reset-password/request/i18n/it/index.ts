import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Utenti",
  title: "Richiesta di ripristino password",
  description: "Richiedi il ripristino della password",
  tag: "Ripristino della password",
  ui: {
    title: "Reimposta la password",
    subtitle:
      "Inserisci il tuo indirizzo email e ti invieremo un link per reimpostare la password",
    sendResetLink: "Invia link di ripristino",
    alreadyHaveAccount: "Hai già un account? Accedi",
  },
  actions: {
    submitting: "Invio in corso…",
  },
  email: {
    title: "Ripristina la tua password di {{appName}}",
    subject: "Richiesta di ripristino della password di {{appName}}",
    previewText:
      "Ripristina la tua password di {{appName}}. Il link è valido per {{hours}} ore.",
    greeting: "Ciao {{name}},",
    requestInfo:
      "È stato richiesto il ripristino della password del tuo account {{appName}}. Se l'hai richiesto tu, usa il pulsante qui sotto per impostare una nuova password.",
    buttonText: "Ripristina la mia password",
    expirationInfo: "Questo link è valido per {{hours}} ore.",
    ignoreTitle: "Non hai richiesto il ripristino della password?",
    ignoreInfo:
      "Allora puoi ignorare questa e-mail. La tua password attuale resta invariata.",
    signoff: "Il team di {{appName}}",
  },
  groups: {
    emailInput: {
      title: "Indirizzo email",
      description:
        "Inserisci il tuo indirizzo email per ricevere le istruzioni di ripristino",
    },
  },
  fields: {
    email: {
      label: "Indirizzo email",
      description: "Inserisci il tuo indirizzo email",
      placeholder: "tu@esempio.it",
      help: "Inserisci l'indirizzo email associato al tuo account",
      validation: {
        invalid: "Inserisci un indirizzo email valido",
      },
    },
  },
  response: {
    title: "Esito della richiesta",
    description: "Risposta alla richiesta di ripristino della password",
    success: {
      message: "Link di ripristino inviato",
    },
    deliveryInfo: {
      estimatedTime: "entro 5 minuti",
      expiresAt: "tra 4 ore",
    },
    nextSteps: {
      checkEmail: "Controlla la posta in arrivo e la cartella spam",
      clickLink: "Clicca sul link di ripristino nell'email",
      createPassword: "Crea una nuova password sicura",
    },
  },
  errors: {
    title: "Errore",
    validation: {
      title: "Errore di convalida",
      description: "I dati inseriti non sono validi",
    },
    unauthorized: {
      title: "Autenticazione richiesta",
      description: "Richiesta non autorizzata",
    },
    internal: {
      title: "Errore interno",
      description: "Errore interno del server",
    },
    unknown: {
      title: "Errore sconosciuto",
      description: "Si è verificato un errore sconosciuto",
    },
    network: {
      title: "Errore di rete",
      description: "Errore di connessione di rete",
    },
    forbidden: {
      title: "Accesso negato",
      description: "Accesso non consentito",
    },
    notFound: {
      title: "Non trovato",
      description: "Risorsa non trovata",
    },
    unsaved: {
      title: "Modifiche non salvate",
      description: "Le modifiche non sono state salvate",
    },
    conflict: {
      title: "Conflitto",
      description: "I dati sono in conflitto",
    },
    no_email: "Nessun account trovato per {{email}}",
    email_generation_failed:
      "Impossibile generare l'email di ripristino per {{email}}: {{errorMessage}}",
  },
  success: {
    title: "Richiesta inviata",
    description: "Richiesta di ripristino della password inviata",
  },
  post: {
    title: "Richiesta",
    description: "Endpoint di richiesta",
    form: {
      title: "Configurazione richiesta",
      description: "Configura i parametri della richiesta",
    },
    response: {
      title: "Risposta",
      description: "Dati di risposta della richiesta",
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
    },
    success: {
      title: "Operazione riuscita",
      description: "Operazione completata",
    },
  },
  emailTemplates: {
    request: {
      name: "Email con il link per ripristinare la password",
      description:
        "Email inviata agli utenti con un link per ripristinare la password",
      category: "Autenticazione",
      preview: {
        publicName: {
          label: "Nome pubblico",
          description: "Il nome pubblico visibile dell'utente",
        },
        userId: {
          label: "ID utente",
          description: "L'identificatore unico dell'utente",
        },
        passwordResetUrl: {
          label: "URL di ripristino password",
          description: "L'URL per ripristinare la password",
        },
      },
    },
  },
};
