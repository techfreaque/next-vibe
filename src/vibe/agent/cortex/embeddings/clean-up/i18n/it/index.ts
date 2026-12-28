import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Pulisci le voci di ricerca",
    titleShort: "Pulisci",
    description:
      "Conta o rimuove le voci di ricerca Cortex di chat, file, skill o attività che non esistono più.",
    status: { loading: "In corso...", done: "Fatto" },
    tags: { cortex: "Cortex" },
    fields: {
      dryRun: {
        label: "Conta soltanto",
        description:
          "Mostra cosa verrebbe rimosso senza cambiare nulla. Disattiva per rimuovere.",
      },
    },
    submitButton: { label: "Avvia", loadingText: "In corso..." },
    response: {
      done: "Rimosse",
      counted: "Contate, nulla è stato rimosso",
      chats: "Chat eliminate",
      uploads: "File eliminati",
      results: "Messaggi di ricerca e generazione eliminati",
      skills: "Skill eliminate",
      tasks: "Attività eliminate",
      renamed: "Passate al nome attuale della chat",
      earlierNames: "Doppioni con un nome precedente",
      unsure: "Conservate: incerte o ancora necessarie",
    },
    errors: {
      validation: {
        title: "Bad Input",
        description: "Richiesta non valida",
      },
      network: {
        title: "Offline",
        description: "Non riesco a raggiungere il server",
      },
      unauthorized: {
        title: "Non è stato registrato",
        description: "Accedi per primo",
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
        description: "Una pulizia è già in corso",
      },
    },
    success: {
      title: "Fatto",
      description:
        "Conta o rimuove le voci di ricerca Cortex di chat, file, skill o attività che non esistono più.",
    },
  },
};
