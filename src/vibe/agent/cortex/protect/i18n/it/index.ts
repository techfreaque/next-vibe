import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Proteggi percorso Cortex",
    titleShort: "Proteggi",
    dynamicTitle: "Proteggi: {{path}}",
    description:
      "Imposta la protezione da scrittura IA per un file o una cartella Cortex. I percorsi protetti bloccano le modifiche IA o richiedono conferma in chat.",
    tags: {
      cortex: "Cortex",
    },
    status: {
      loading: "Aggiornamento protezione...",
      done: "Protezione aggiornata",
    },
    fields: {
      path: {
        label: "Percorso",
        description:
          "Percorso di file o cartella Cortex (in /memories o /documents)",
        placeholder: "/documents/rules",
      },
      protectionMode: {
        label: "Modalita di protezione",
        description:
          "Nessuna consente modifiche IA. Conferma richiede approvazione in chat. Blocca impedisce tutte le modifiche IA.",
      },
    },
    response: {
      path: {
        content: "Percorso",
      },
      protectionMode: {
        text: "Protezione",
      },
    },
    modes: {
      none: "Non protetto",
      confirm: "Conferma in chat",
      block: "Bloccato per IA",
    },
    submitButton: {
      label: "Salva protezione",
      loadingText: "Salvataggio...",
    },
    errors: {
      aiForbidden:
        "Gli strumenti IA non possono cambiare la protezione Cortex. Solo l'utente puo modificarla.",
      invalidPath:
        "Solo i file e le cartelle in /memories o /documents possono essere protetti.",
      validation: {
        title: "Errore di validazione",
        description: "Percorso o modalita di protezione non validi",
      },
      network: {
        title: "Errore di rete",
        description: "Errore di rete durante l'aggiornamento della protezione",
      },
      unauthorized: {
        title: "Non autorizzato",
        description: "Accedi per modificare la protezione Cortex",
      },
      forbidden: {
        title: "Vietato",
        description: "Non puoi modificare la protezione per questo percorso",
      },
      notFound: {
        title: "Non trovato",
        description: "Percorso non trovato",
      },
      server: {
        title: "Errore del server",
        description: "Impossibile aggiornare la protezione",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Si e verificato un errore imprevisto",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Hai modifiche non salvate",
      },
      conflict: {
        title: "Conflitto",
        description: "Conflitto durante l'aggiornamento della protezione",
      },
    },
    success: {
      title: "Protezione aggiornata",
      description:
        "La protezione da scrittura IA e stata aggiornata per questo percorso",
    },
  },
};
