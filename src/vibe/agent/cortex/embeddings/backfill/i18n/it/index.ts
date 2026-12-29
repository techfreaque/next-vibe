import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    action: {
      status: "Guarda",
      count: "Conta",
      fill: "Aggiungi",
      stop: "Ferma",
    },
  },
  post: {
    title: "Completa la ricerca",
    titleShort: "Completa ricerca",
    description:
      "Trova chat, file, ricerche e skill che la ricerca di Cortex non conosce ancora, dice quanto costa aggiungerli e li aggiunge.",
    status: { loading: "In corso...", done: "Fatto" },
    tags: { cortex: "Cortex" },
    widget: {
      hint: "Prima conta. In background si aggiungono circa 100 voci al minuto; qui vedi a che punto è. Se viene interrotto, riprende da dove era.",
    },
    fields: {
      action: {
        label: "Cosa fare",
        description:
          "Guarda l'ultima esecuzione, conta ciò che manca, aggiungilo o ferma tutto.",
      },
      maxCostUsd: {
        label: "Limite di costo in USD",
        description:
          "Si ferma prima di spendere di più. Conta anche quanto già speso dalla stessa esecuzione.",
      },
      force: {
        label: "Ricostruisci tutto",
        description:
          "Elimina prima tutti i vettori di ricerca e li ricalcola. Solo dopo un cambio del modello di embedding.",
      },
    },
    submitButton: { label: "Avvia", loadingText: "In corso..." },
    state: {
      none: "Ancora nessuna esecuzione",
      running: "In corso",
      done: "Completato",
      stopped: "Fermato. Avvia di nuovo per continuare.",
      costLimit: "Fermato al limite di costo. Alzalo per continuare.",
    },
    response: {
      state: "Fatto",
      filled: "Aggiunto alla ricerca",
      counted: "Contato, nulla è cambiato",
      accounts: "Account letti",
      accountsTotal: "Account letti",
      chats: "Chat",
      uploads: "File caricati",
      searches: "Ricerche web",
      gens: "Contenuti generati",
      skills: "Skill",
      tasks: "Attività",
      vectors: "Voci senza vettore",
      copiedText: "Voci con testo copiato",
      failed: "Non riusciti",
      costUsd: "Speso",
      estimatedUsd: "Costo stimato",
      limitUsd: "Limite",
    },
    errors: {
      validation: {
        title: "Dati non validi",
        description: "Richiesta non valida",
      },
      network: {
        title: "Offline",
        description: "Non riesco a raggiungere il server",
      },
      unauthorized: {
        title: "Accesso non effettuato",
        description: "Accedi prima",
      },
      forbidden: {
        title: "Solo l'amministratore",
        description: "Richiede l'accesso di amministratore",
      },
      notFound: {
        title: "Non trovato",
        description: "Risorsa non trovata",
      },
      server: {
        title: "Errore del server",
        description: "Il servizio di embedaggio non è riuscito",
      },
      unknown: {
        title: "Errore",
        description: "Qualcosa è andato storto",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Salvare o scartare prima",
      },
      conflict: {
        title: "Già in corso",
        description: "Una backfill è già in corso",
      },
    },
    success: { title: "Fatto", description: "Completato" },
  },
};
