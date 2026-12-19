import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Esci dall'account",
  titleShort: "Esci",
  description: "Disconnette l'utente corrente e invalida la sua sessione",
  category: "Gestione utenti",
  tag: "esci",
  logoutButton: "Esci",
  loggingOut: "Disconnessione in corso…",
  retry: {
    title: "Disconnessione non riuscita",
    description: "Sei ancora connesso. Riproviamo appena torni online.",
    action: "Riprova",
  },
  response: {
    title: "Esito della disconnessione",
    description: "Conferma che la sessione è stata chiusa",
    success: "Completato",
    message: "Messaggio",
    sessionsCleaned: "Sessioni chiuse",
    nextSteps: "Cosa fare dopo essere usciti",
  },
  errors: {
    validation: {
      title: "Dati non validi",
      description: "La richiesta di disconnessione contiene dati non validi",
    },
    unauthorized: {
      title: "Non hai effettuato l'accesso",
      description: "Per uscire devi prima aver effettuato l'accesso",
    },
    internal: {
      title: "Errore interno del server",
      description: "Il server ha avuto un problema durante la disconnessione",
      detail: "Disconnessione non riuscita: {{error}} (utente {{userId}})",
    },
    unknown: {
      title: "Errore sconosciuto",
      description: "Qualcosa è andato storto durante la disconnessione",
    },
    session_deletion_failed: {
      title: "Impossibile eliminare la sessione",
      description: "Non è stato possibile eliminare la sessione dell'utente",
    },
    conflict: {
      title: "Conflitto durante la disconnessione",
      description:
        "Un'altra operazione è entrata in conflitto con la disconnessione",
    },
    forbidden: {
      title: "Accesso negato",
      description: "Non hai i permessi per chiudere questa sessione",
    },
    network_error: {
      title: "Errore di connessione",
      description: "La connessione si è interrotta durante la disconnessione",
    },
    not_found: {
      title: "Sessione non trovata",
      description: "Non c'è nessuna sessione attiva da chiudere",
    },
    server_error: {
      title: "Errore del server",
      description: "Il server non è riuscito a chiudere la sessione",
    },
    unsaved_changes: {
      title: "Modifiche non salvate",
      description: "Hai modifiche non salvate",
    },
    invalid_user: {
      title: "Utente non valido",
      description: "L'utente non è valido o non esiste",
    },
  },
  success: {
    title: "Disconnessione riuscita",
    description: "Sei uscito dal tuo account",
    message: "L'utente è stato disconnesso",
  },
};
