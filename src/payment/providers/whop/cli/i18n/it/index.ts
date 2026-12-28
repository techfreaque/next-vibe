import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Ascolto degli eventi della sandbox Whop",
  titleShort: "Ascolto degli eventi della sandbox Whop",
  description: "Inoltra gli eventi della sandbox Whop al webhook locale.",
  tags: {
    whop: "Whop",
    cli: "CLI",
    webhook: "Webhook",
  },
  form: {
    fields: {
      checkouts: {
        label: "ID degli ordini",
        description: "Recupera solo gli ordini indicati, separati da virgole.",
      },
      command: {
        label: "Comando",
      },
      events: {
        label: "Tipi di evento",
        description: "Elenco facoltativo di eventi Whop separati da virgole.",
      },
      port: {
        label: "Porta locale",
        description: "Porta del server di sviluppo.",
      },
    },
  },
  errors: {
    validation: {
      title: "Opzioni non valide",
      description:
        "Indica i tipi di evento Whop supportati, separati da virgole.",
    },
    network: {
      title: "Connessione non riuscita",
      description: "Impossibile interrogare la sandbox Whop (HTTP {{status}}).",
    },
    unauthorized: {
      title: "Accesso richiesto",
      description:
        "Usa un server di sviluppo e le credenziali della sandbox Whop.",
    },
    forbidden: {
      title: "Accesso negato",
      description:
        "Usa un server di sviluppo e le credenziali della sandbox Whop.",
    },
    notFound: {
      title: "Ascolto non disponibile",
      description:
        "Imposta WHOP_SANDBOX_API_KEY e WHOP_SANDBOX_WEBHOOK_SECRET.",
    },
    serverError: {
      title: "Ascolto non riuscito",
      description: "Impossibile aggiornare lo stato locale del listener Whop.",
    },
    unknown: {
      title: "Errore imprevisto",
      description: "Impossibile aggiornare lo stato locale del listener Whop.",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Ascolto terminato",
    },
    conflict: {
      title: "Ascolto già in corso",
      description: "Un listener Whop è già attivo sulla porta {{port}}.",
    },
    sandboxOnly:
      "Usa un server di sviluppo e le credenziali della sandbox Whop.",
    credentials: "Imposta WHOP_SANDBOX_API_KEY e WHOP_SANDBOX_WEBHOOK_SECRET.",
    events: "Indica i tipi di evento Whop supportati, separati da virgole.",
    running: "Un listener Whop è già attivo sulla porta {{port}}.",
    state: "Impossibile aggiornare lo stato locale del listener Whop.",
    account:
      "Impossibile leggere l’account della sandbox Whop (HTTP {{status}}).",
    poll: "Impossibile interrogare la sandbox Whop (HTTP {{status}}).",
  },
  success: {
    title: "Ascolto terminato",
    description: "Ascolto della sandbox Whop interrotto.",
  },
  status: {
    filtered:
      "Ascolto degli ordini selezionati della sandbox Whop sulla porta {{port}}.",
    conflict:
      "Più ordini della sandbox già pagati devono essere verificati prima del recupero: {{checkouts}}.",
    started: "Ascolto della sandbox Whop sulla porta {{port}}.",
    snapshots:
      "Ascolto della sandbox Whop sulla porta {{port}} tramite pagamenti e iscrizioni (registrazione o lettura del webhook: HTTP {{status}}).",
    stopped: "Ascolto della sandbox Whop interrotto.",
    missingBody:
      "Una consegna Whop non ha un corpo leggibile. Verifica di pagamenti e iscrizioni in corso.",
    event: "{{event}} {{id}} → HTTP {{status}}",
    unreachable: "{{event}} {{id}} → nessuna conferma dal webhook locale",
  },
};
