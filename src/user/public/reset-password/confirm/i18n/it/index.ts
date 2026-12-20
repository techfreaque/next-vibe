import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Utenti",

  title: "Conferma il ripristino della password",
  description: "Conferma il ripristino scegliendo una nuova password",
  tag: "Ripristino della password",
  email: {
    title: "Password ripristinata",
    subject: "Password ripristinata su {{appName}}",
    previewText:
      "Hai ripristinato la password di {{appName}}. Accedi per chattare con {{modelCount}} modelli di IA.",
    greeting: "Ciao {{name}},",
    successMessage:
      "La tua password è stata ripristinata. Accedi e riprendi da dove eri rimasto.",
    loginButton: "Accedi a {{appName}}",
    promoText: "{{modelCount}} modelli di IA. Senza censura. Zero prediche.",
    securityWarning:
      "Non hai chiesto tu il ripristino? Contatta subito l’assistenza. Il tuo account potrebbe essere a rischio.",
  },
  groups: {
    verification: {
      title: "Verifica",
      description: "Verifica la tua richiesta di ripristino della password",
    },
    newPassword: {
      title: "Nuova password",
      description: "Imposta la tua nuova password",
    },
  },
  fields: {
    token: {
      label: "Token di ripristino",
      description: "Il token di ripristino ricevuto via email",
      placeholder: "Inserisci il token di ripristino",
      help: "Trova il token di ripristino nella tua email e inseriscilo qui",
      validation: {
        required: "Il token di ripristino è obbligatorio",
      },
    },
    email: {
      label: "Indirizzo email",
      description: "Il tuo indirizzo email",
      placeholder: "Inserisci il tuo indirizzo email",
      validation: {
        invalid: "Inserisci un indirizzo email valido",
      },
    },
    password: {
      label: "Nuova password",
      description: "La tua nuova password",
      placeholder: "Inserisci la nuova password",
      help: "Scegli una password sicura di almeno 8 caratteri con lettere, numeri e simboli",
      validation: {
        minLength: "La password deve avere almeno 8 caratteri",
      },
    },
    confirmPassword: {
      label: "Conferma password",
      description: "Conferma la tua nuova password",
      placeholder: "Conferma la nuova password",
      validation: {
        minLength: "La password deve avere almeno 8 caratteri",
      },
    },
  },
  validation: {
    passwords: {
      mismatch: "Le password non coincidono",
    },
  },
  response: {
    title: "Esito del ripristino password",
    description: "Risposta di conferma del ripristino della password",
    message: {
      label: "Messaggio",
      description: "Messaggio di risposta",
    },
    securityTip:
      "Attiva l'autenticazione a due fattori per proteggere meglio il tuo account",
    nextSteps: [
      "Accedi con la tua nuova password",
      "Aggiorna la password salvata nel browser",
      "Attiva la verifica in due passaggi per maggiore sicurezza",
    ],
  },
  errors: {
    title: "Errore di ripristino password",
    no_email: "Nessun account trovato con quell'indirizzo email",
    validation: {
      title: "Errore di convalida",
      description: "Controlla i dati inseriti e riprova",
      passwordsDoNotMatch: "Le password non coincidono",
    },
    unauthorized: {
      title: "Autenticazione richiesta",
      description: "Token di ripristino non valido o scaduto",
    },
    internal: {
      title: "Errore del server",
      description: "Si è verificato un errore interno del server",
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
      description: "Non hai il permesso di eseguire questa azione",
    },
    notFound: {
      title: "Non trovato",
      description: "Token di ripristino non trovato o scaduto",
    },
    unsaved: {
      title: "Modifiche non salvate",
      description: "Hai modifiche non salvate",
    },
    conflict: {
      title: "Conflitto",
      description:
        "Si è verificato un conflitto durante l'elaborazione della richiesta",
    },
  },
  success: {
    title: "Password ripristinata",
    description: "La tua password è stata ripristinata",
    message: "Password ripristinata con successo",
    password_reset: "La tua password è stata ripristinata",
  },
  actions: {
    requestNewLink: "Richiedi un nuovo link di ripristino",
  },
  emailTemplates: {
    confirm: {
      name: "Email di conferma del ripristino della password",
      description:
        "Email inviata agli utenti dopo il ripristino della password",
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
      },
    },
  },
};
