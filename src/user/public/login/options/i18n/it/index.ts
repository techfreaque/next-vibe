import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Utenti",

  title: "Opzioni di accesso",
  titleShort: "Opzioni di accesso",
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
    socialAuthDescription: "Accedi con i tuoi account social",
    continueWithProvider: "Continua con {{provider}}",
    twoFactorRequired: "Sicurezza avanzata: 2FA obbligatoria",
    standardSecurity: "Requisiti di sicurezza standard",
    tryPasswordFirst: "Prova prima l'accesso con password",
    useSocialLogin: "Usa l'accesso social",
    socialLoginFaster: "L'accesso social è più veloce per i nuovi utenti",
  },
};
