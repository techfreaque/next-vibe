import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Profilo utente",

  title: "Cambia password",
  titleShort: "Cambia password",
  description: "Conferma la tua password attuale, poi scegline una nuova.",
  tag: "cambio-password",
  debug: {
    updatingPassword: "Aggiornamento password",
    errorUpdatingPassword: "Errore durante l'aggiornamento della password",
    settingPassword: "Impostazione password",
    errorSettingPassword: "Errore durante l'impostazione della password",
  },
  groups: {
    currentCredentials: {
      title: "Password attuale",
      description: "Conferma la tua password attuale per continuare",
    },
    newCredentials: {
      title: "Nuova password",
      description: "Scegli una nuova password sicura per il tuo account",
    },
  },
  currentPassword: {
    label: "Password attuale",
    description: "Inserisci la tua password attuale",
    placeholder: "La tua password attuale",
    help: "Inserisci la tua password attuale per verificare la tua identità prima di cambiarla",
  },
  newPassword: {
    label: "Nuova password",
    description: "Almeno 8 caratteri.",
    placeholder: "Almeno 8 caratteri",
    help: "Scegli una password sicura di almeno 8 caratteri con lettere, numeri e simboli",
  },
  confirmPassword: {
    label: "Ripeti la nuova password",
    description: "Conferma la tua nuova password",
    placeholder: "Scrivila di nuovo",
    help: "Inserisci di nuovo la nuova password per verificare che sia corretta",
  },
  twoFactorCode: {
    label: "Codice a due fattori",
    description:
      "Inserisci il codice di autenticazione a due fattori se attivo",
    placeholder: "Inserisci il codice 2FA",
  },
  response: {
    title: "Esito del cambio password",
    description: "Risposta dell'operazione di cambio password",
    success: "Password modificata",
    message: "Messaggio di stato",
    securityTip: "Consiglio di sicurezza",
    nextSteps: {
      item: "Prossimi passi",
    },
  },
  validation: {
    currentPassword: {
      minLength: "La password attuale deve avere almeno 8 caratteri",
    },
    newPassword: {
      minLength: "La nuova password deve avere almeno 8 caratteri",
    },
    confirmPassword: {
      minLength: "La conferma della password deve avere almeno 8 caratteri",
    },
    passwords: {
      mismatch: "Le password non coincidono",
    },
  },
  errors: {
    passwords_do_not_match: "Le password non coincidono",
    user_not_found: "Utente {{userId}} non trovato",
    incorrect_password: "Password errata",
    update_failed: "Impossibile aggiornare la password",
    token_creation_failed: "Impossibile creare il token per la password",
    two_factor_code_required: "Serve il codice di autenticazione a due fattori",
    invalid_two_factor_code:
      "Codice di autenticazione a due fattori non valido",
    invalid_request: {
      title: "Richiesta non valida",
      description: "La richiesta di cambio password non è valida",
    },
    validation: {
      title: "Errore di convalida",
      description: "Controlla i dati inseriti e riprova",
    },
    unauthorized: {
      title: "Autenticazione richiesta",
      description: "Devi aver effettuato l'accesso per cambiare la password",
    },
    server: {
      title: "Errore del server",
      description:
        "Impossibile aggiornare la password per un errore del server",
    },
    unknown: {
      title: "Errore sconosciuto",
      description:
        "Si è verificato un errore imprevisto durante l'aggiornamento della password",
    },
    network: {
      title: "Errore di rete",
      description: "Connessione di rete non riuscita",
    },
    forbidden: {
      title: "Accesso negato",
      description: "Non hai il permesso di eseguire questa azione",
    },
    notFound: {
      title: "Utente non trovato",
      description: "Impossibile trovare l'account utente",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Hai modifiche non salvate che andranno perse",
    },
    conflict: {
      title: "Conflitto di dati",
      description:
        "Si è verificato un conflitto durante l'aggiornamento della password",
    },
  },
  success: {
    updated: "Password aggiornata",
    securityTip:
      "Per una maggiore sicurezza, attiva l'autenticazione a due fattori",
    nextSteps: {
      logoutOther:
        "Tutte le altre sessioni sono state disconnesse. La prossima volta usa la nuova password.",
      enable2fa:
        "Attiva l'autenticazione a due fattori per proteggere meglio il tuo account",
    },
    title: "Password aggiornata",
    description: "La tua password è stata aggiornata",
  },
  update: {
    success: {
      title: "Password aggiornata",
      description: "La tua password è stata aggiornata",
    },
    errors: {
      unknown: {
        title: "Errore sconosciuto",
        description:
          "Si è verificato un errore imprevisto durante l'aggiornamento della password",
      },
    },
  },
  widget: {
    back: "Indietro",
    submit: "Aggiorna password",
    submitting: "Aggiornamento...",
  },
};
