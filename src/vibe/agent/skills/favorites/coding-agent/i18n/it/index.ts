import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "IA",
  tags: {
    setup: "Configurazione",
  },
  get: {
    title: "Il tuo agente di programmazione",
    description:
      "Configura un agente che programma usando il tuo abbonamento Claude, ChatGPT o Gemini.",
    intro:
      "Usa l'abbonamento che paghi già. L'agente lavora nella cartella del tuo progetto e le sue risposte non costano crediti.",
  },
  post: {
    title: "Salva l'agente",
    description:
      "Salva un agente sul tuo abbonamento come preferito di Vibe Coder.",
    saved: "Agente salvato",
  },
  fields: {
    provider: {
      label: "Il tuo abbonamento",
      description: "L'abbonamento su cui gira l'agente.",
    },
    cwd: {
      label: "Cartella del progetto",
      description:
        "Percorso completo della cartella di questo computer in cui lavora l'agente.",
    },
    sandbox: {
      label: "Cosa può fare?",
      description: "Quanto l'agente può modificare su questo computer.",
    },
    effort: {
      label: "Impegno di ragionamento",
      description:
        "Più è alto, più ragiona e più in fretta consuma l'abbonamento. Quello predefinito va bene per la maggior parte dei lavori.",
    },
  },
  subscriptions: {
    "claude-code": {
      name: "Claude",
      plan: "Claude Pro o Max",
    },
    codex: {
      name: "ChatGPT",
      plan: "ChatGPT Plus o Pro",
    },
    antigravity: {
      name: "Gemini",
      plan: "Google AI Pro o Ultra",
    },
  },
  access: {
    "read-only": {
      label: "Sola lettura",
      description: "Legge i tuoi file e risponde. Non cambia nulla.",
    },
    "workspace-write": {
      label: "Modifica di questo progetto",
      description: "Modifica solo i file nella cartella del progetto.",
    },
    "danger-full-access": {
      label: "Accesso completo",
      description:
        "Può modificare qualsiasi file ed eseguire qualsiasi comando su questo computer.",
    },
  },
  effort: {
    auto: "Predefinito",
    low: "Basso",
    medium: "Medio",
    high: "Alto",
    xhigh: "Molto alto",
    max: "Massimo",
    ultra: "Ultra",
  },
  state: {
    signedInAs: "Accesso eseguito: {{email}}",
    signedIn: "Accesso eseguito",
    signedOut: "Accesso non eseguito",
    notInstalled: "Non installato",
  },
  setup: {
    installHint:
      "{{name}} non è ancora su questo computer. Installalo e riapri questa pagina.",
    install: "Installa {{name}}",
    signIn: "Accedi",
    signInHint: "Accedi con il tuo account {{plan}}. Ci vuole circa un minuto.",
    save: "Salva e usa",
    saving: "Salvataggio…",
    ready: "{{name}} è pronto e selezionato per la prossima chat.",
    startChat: "Inizia una chat",
    edit: "Cambia impostazioni",
  },
  errors: {
    validation: {
      title: "Richiesta non valida",
      description: "Controlla la cartella e il livello di accesso.",
    },
    network: {
      title: "Errore di connessione",
      description:
        "Non è stato salvato nulla. Controlla la connessione e riprova.",
    },
    unauthorized: {
      title: "Accesso richiesto",
      description: "Accedi per configurare un agente.",
    },
    forbidden: {
      title: "Permesso negato",
      description: "Solo gli amministratori possono configurare un agente.",
    },
    notFound: {
      title: "Agente non trovato",
      description: "Questo agente non esiste più. Configuralo di nuovo.",
    },
    server: {
      title: "Qualcosa è andato storto",
      description: "Non è stato salvato nulla. Riprova.",
    },
    unknown: {
      title: "Errore imprevisto",
      description: "Non è stato salvato nulla. Riprova.",
    },
    unsaved: {
      title: "Modifiche non salvate",
      description: "Le tue modifiche non sono ancora salvate.",
    },
    conflict: {
      title: "Agente modificato",
      description: "L'agente è stato modificato altrove. Ricarica e riprova.",
    },
    folderMissing:
      "La cartella {{folder}} non esiste su questo computer. Controlla il percorso.",
    access:
      "Su questo computer {{name}} non si può limitare così. Scegli un altro livello di accesso.",
  },
};
