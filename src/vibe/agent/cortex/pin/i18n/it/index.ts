import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Usa un file della memoria come regola in ogni chat",
    titleShort: "Fissa",
    dynamicTitle: "Usa {{path}} come regola in ogni chat",
    unpinTitle: "Smetti di usare {{path}} come regola in ogni chat",
    description:
      "Carica un file dei ricordi come regola in ogni conversazione, oppure smette di farlo. Nel file non serve alcuna riga di intestazione.",
    tags: { cortex: "Cortex" },
    status: { loading: "Salvataggio...", done: "Salvato" },
    fields: {
      path: {
        label: "File",
        description: "File in /memories",
        placeholder: "/memories/context/preferences.md",
      },
      pinned: {
        label: "Carica in ogni conversazione",
        description:
          "Attivo: il file vale come regola in ogni conversazione. Disattivo: resta salvato, ma non è più una regola.",
      },
    },
    response: {
      path: { content: "File" },
      pinned: { text: "Fissato" },
      pinFits: { text: "Sta nel prompt" },
      note: { content: "Nota sul file fissato" },
    },
    submitButton: {
      label: "Salva",
      loadingText: "Salvataggio...",
    },
    errors: {
      invalidPath: "Si possono fissare solo i file in /memories.",
      validation: {
        title: "File non valido",
        description: "Questo percorso non si può fissare",
      },
      network: {
        title: "Nessuna connessione",
        description:
          "La modifica non è stata salvata. Controlla la connessione.",
      },
      unauthorized: {
        title: "Prima accedi",
        description: "Accedi per cambiare le tue regole",
      },
      forbidden: {
        title: "Non consentito",
        description: "Non puoi modificare questo file",
      },
      notFound: {
        title: "File non trovato",
        description: "Non c’è nessun file in questo percorso",
      },
      server: {
        title: "Non salvato",
        description: "Il server non è riuscito a salvare la modifica",
      },
      unknown: {
        title: "Non salvato",
        description: "Si è verificato un errore imprevisto",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Prima salva o annulla le modifiche",
      },
      conflict: {
        title: "Conflitto",
        description: "Il file è cambiato nello stesso momento. Riprova.",
      },
    },
    success: {
      title: "Salvato",
      description: "La modifica vale dal prossimo messaggio",
    },
  },
};
