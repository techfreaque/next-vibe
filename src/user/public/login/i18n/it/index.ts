import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Utenti",
  title: "Bentornato",
  titleShort: "Accedi",
  description:
    "Accedi ai modelli IA senza censura e alla cronologia delle tue chat.",
  accountIntro: "Accedi con il tuo account.",
  tag: "Autenticazione",
  options: {
    category: "Utenti",

    title: "Opzioni di accesso",
    description: "Opzioni di configurazione dell'accesso",
    tag: "opzioni-accesso",
    container: {
      title: "Configurazione dell'accesso",
      description: "Configura le impostazioni e le opzioni di accesso",
    },
    fields: {
      email: {
        label: "Indirizzo email",
        description: "Inserisci il tuo indirizzo email",
        placeholder: "tu@esempio.it",
      },
      allowPasswordAuth: {
        label: "Consenti accesso con password",
        description: "Abilita l'autenticazione tramite password",
      },
      allowSocialAuth: {
        label: "Consenti accesso social",
        description: "Abilita l'autenticazione tramite provider social",
      },
      maxAttempts: {
        label: "Tentativi massimi di accesso",
        description: "Numero massimo di tentativi di accesso consentiti",
      },
      requireTwoFactor: {
        label: "Richiedi autenticazione a due fattori",
        description: "Richiedi la 2FA per l'accesso utente",
      },
      socialProviders: {
        label: "Provider social",
        description: "Provider di autenticazione social disponibili",
      },
      socialProvider: {
        title: "Provider social",
        description: "Configurazione del provider di autenticazione social",
        enabled: {
          label: "Attivo",
          description: "Indica se questo provider è attivo",
        },
        name: {
          label: "Nome del provider",
          description: "Nome del provider social",
        },
        providers: {
          label: "Opzioni provider",
          description: "Opzioni disponibili per i provider social",
        },
      },
    },
    response: {
      title: "Opzioni di accesso",
      description: "Opzioni di configurazione dell'accesso disponibili",
      success: {
        badge: "Operazione riuscita",
      },
      message: {
        content: "Messaggio di stato",
      },
      forUser: {
        content: "Indirizzo email",
      },
      loginMethods: {
        title: "Metodi di accesso",
        description: "Metodi di autenticazione disponibili",
        password: {
          title: "Accesso con password",
          description: "Autenticazione standard con password",
          enabled: {
            badge: "Attivo",
          },
        },
        social: {
          title: "Accesso social",
          description: "Opzioni di autenticazione tramite social",
          enabled: {
            badge: "Attivo",
          },
          providers: {
            item: {
              title: "Provider social",
              description: "Provider di autenticazione social",
            },
            name: {
              content: "Nome del provider",
            },
            id: {
              content: "ID provider",
            },
            enabled: {
              badge: "Disponibile",
            },
            description: "Descrizione del provider",
          },
        },
      },
      security: {
        title: "Impostazioni di sicurezza",
        description: "Requisiti di sicurezza per l'autenticazione",
        maxAttempts: {
          content: "Tentativi massimi di accesso",
        },
        requireTwoFactor: {
          badge: "2FA obbligatoria",
        },
      },
      recommendations: {
        item: "Opzione di accesso consigliata",
      },
    },
    errors: {
      validation: {
        title: "Errore di convalida",
        description: "Parametri della richiesta non validi",
      },
      unauthorized: {
        title: "Autenticazione richiesta",
        description: "Accedi per continuare",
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
        description: "Le modifiche non sono state salvate",
      },
    },
    success: {
      title: "Operazione riuscita",
      description: "Opzioni di accesso recuperate",
    },
    post: {
      title: "Opzioni di accesso",
      description: "Ottieni le opzioni di accesso disponibili",
      response: {
        title: "Opzioni di accesso",
        description: "Opzioni di configurazione dell'accesso disponibili",
      },
      errors: {
        validation: {
          title: "Errore di convalida",
          description: "Parametri della richiesta non validi",
        },
        unauthorized: {
          title: "Autenticazione richiesta",
          description: "Accedi per continuare",
        },
        server: {
          title: "Errore del server",
          description: "Si è verificato un errore interno del server",
        },
        unknown: {
          title: "Errore sconosciuto",
          description: "Si è verificato un errore sconosciuto",
        },
      },
      success: {
        description: "Opzioni di accesso recuperate",
      },
    },
    enums: {
      socialProviders: {
        google: "Google",
        github: "GitHub",
        facebook: "Facebook",
      },
    },
    messages: {
      successMessage: "Opzioni di accesso recuperate",
      passwordAuthDescription: "Accedi con email e password",
      socialAuthDescription:
        "L'accesso social non è ancora disponibile. Usa email e password.",
      continueWithProvider: "Continua con {{provider}}",
      twoFactorRequired: "Sicurezza avanzata: 2FA obbligatoria",
      standardSecurity: "Requisiti di sicurezza standard",
      tryPasswordFirst: "Prova prima l'accesso con password",
      useSocialLogin: "Usa l'accesso social",
      socialLoginFaster: "L'accesso social è più veloce per i nuovi utenti",
    },
  },
  actions: {
    submit: "Accedi",
    submitting: "Accesso in corso...",
  },
  fields: {
    email: {
      label: "La tua email",
      description: "L'email con cui ti sei registrato.",
      placeholder: "Inserisci la tua email",
      validation: {
        required: "L'email è obbligatoria",
        invalid: "Inserisci un indirizzo email valido",
      },
    },
    password: {
      label: "La tua password",
      description:
        "Inserisci la password scelta al momento della registrazione.",
      placeholder: "Inserisci la password",
      help: "Inserisci la password del tuo account",
      validation: {
        required: "La password è obbligatoria",
        minLength: "La password deve avere almeno 8 caratteri",
      },
    },
    twoFactorCode: {
      label: "Codice di autenticazione",
      description: "Usa il codice dell'app o un codice di recupero.",
      placeholder: "Codice a 6 cifre",
    },
    rememberMe: {
      label: "Resta connesso",
    },
  },
  emailCode: "Codice di conferma via email",
  twoFactorStep: {
    title: "Verifica in due passaggi",
    helper: "Inserisci il codice a 6 cifre della tua app di autenticazione.",
    recoveryHelper:
      "Inserisci uno dei tuoi codici di recupero. Ciascuno vale una sola volta.",
    codeLabel: "Codice di autenticazione",
    recoveryLabel: "Codice di recupero",
    recoveryPlaceholder: "XXXXX-XXXXX",
    useRecovery: "Usa un codice di recupero",
    useApp: "Usa l’app di autenticazione",
    verify: "Verifica",
    verifying: "Verifica in corso...",
    back: "Indietro",
  },
  groups: {
    credentials: {
      title: "Credenziali di accesso",
      description: "Inserisci i tuoi dati di accesso",
    },
    options: {
      title: "Opzioni di accesso",
      description: "Altre preferenze e impostazioni di accesso",
    },
    preferences: {
      title: "Preferenze di accesso",
      description: "Altre opzioni di accesso",
    },
    advanced: {
      title: "Opzioni avanzate",
      description: "Impostazioni di accesso avanzate",
    },
  },
  footer: {
    forgotPassword: "Password dimenticata?",
    createAccount: "Non hai un account? Registrati",
  },
  response: {
    title: "Esito dell'accesso",
    description: "Dati di risposta dell'accesso",
    success: "Accesso riuscito",
    message: "Messaggio di stato",
    user: {
      title: "Dettagli utente",
      description: "Dati dell'utente connesso",
      id: "ID utente",
      email: "Indirizzo email",
      firstName: "Nome",
      lastName: "Cognome",
      privateName: "Nome privato",
      publicName: "Nome pubblico",
      imageUrl: "Immagine del profilo",
    },
    sessionInfo: {
      title: "Informazioni di sessione",
      description: "Dettagli della sessione utente",
      expiresAt: "Scadenza della sessione",
      rememberMeActive: "Stato di sessione persistente",
      loginLocation: "Luogo di accesso",
    },
    nextSteps: {
      title: "Prossimi passi",
      item: "Prossimi passi",
    },
  },
  errors: {
    title: "Errore di accesso",
    account_suspended:
      "Account sospeso. Se pensi che sia un errore, contatta l’assistenza.",
    account_locked:
      "Troppi tentativi falliti. Riprova tra {{minutes}} min o reimposta la password. Non hai ancora un account? Registrati.",
    account_locked_wait:
      "Troppi tentativi falliti. Riprova tra {{minutes}} min. Non hai ancora un account? Registrati.",
    accountLocked: "Account bloccato",
    accountLockedDescription:
      "Il tuo account è bloccato. Contatta l’assistenza.",
    pendingEmail: "Conferma l’email prima di accedere.",
    resendPending: "Invia di nuovo l’email di conferma",
    invalid_credentials:
      "Email o password errata. Non hai ancora un account? Registrati.",
    shippedPassword:
      "Questa password arriva con l'app e la conoscono tutti. Imposta la tua nella pagina di configurazione.",
    shippedPasswordReset:
      "Questa password arriva con l'app e la conoscono tutti. Imposta la tua con il link per la password dimenticata.",
    two_factor_required: "Serve l’autenticazione a due fattori",
    invalid_two_factor_code: "Codice di autenticazione non valido",
    auth_error: "Autenticazione non riuscita per {{email}}: {{error}}",
    user_not_found: "Nessun utente trovato per {{userId}}",
    session_creation_failed:
      "Impossibile creare una sessione per {{userId}}: {{error}}",
    token_save_failed: "Impossibile salvare il token di autenticazione",
    validation: {
      title: "Convalida non riuscita",
      description: "Controlla i dati inseriti",
    },
    unauthorized: {
      title: "Accesso non riuscito",
      description: "Credenziali non valide",
    },
    unknown: {
      title: "Errore di accesso",
      description: "Si è verificato un errore durante l'accesso",
    },
    network: {
      title: "Errore di rete",
      description: "Connessione non riuscita",
    },
    forbidden: {
      title: "Accesso negato",
      description: "Accesso non consentito",
    },
    notFound: {
      title: "Utente non trovato",
      description: "Account utente non trovato",
    },
    unsaved: {
      title: "Modifiche non salvate",
      description: "Le modifiche non sono state salvate",
    },
    conflict: {
      title: "Conflitto di accesso",
      description: "Rilevato un conflitto durante l'accesso",
    },
    server: {
      title: "Errore del server",
      description: "Si è verificato un errore interno del server",
    },
  },
  success: {
    title: "Accesso riuscito",
    description: "Hai effettuato l'accesso.",
    message: "Bentornato! Hai effettuato l'accesso.",
  },
  token: {
    save: {
      failed: "Impossibile salvare il token di autenticazione",
      success: "Token di autenticazione salvato",
    },
  },
  process: {
    failed: "Accesso non riuscito",
  },
  enums: {
    socialProviders: {
      google: "Google",
      github: "GitHub",
      facebook: "Facebook",
    },
  },
  dev: {
    quickLogin: "Accesso rapido (dev)",
  },
};
