import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  get: {
    title: "Regole attive",
    titleShort: "Regole attive",
    description:
      "Quali file fissati ha caricato davvero una conversazione, secondo la registrazione dell’ultimo messaggio. Senza conversazione: cosa caricherà il prossimo messaggio.",
    tags: { cortex: "Cortex" },
    status: {
      loading: "Controllo delle regole...",
      done: "Regole controllate",
    },
    fields: {
      threadId: {
        label: "Conversazione",
        description:
          "ID della conversazione. Lascia vuoto per vedere cosa carica una nuova conversazione.",
      },
    },
    state: {
      sent: "Queste regole erano incluse nella richiesta.",
      next: "Per questa conversazione non è ancora registrato nulla. Ecco cosa caricherà il prossimo messaggio.",
      upcoming: "Ecco cosa caricherà il prossimo messaggio.",
      changed:
        "Da allora i tuoi file fissati sono cambiati. Il prossimo messaggio userà il nuovo stato.",
      none: "Nessuna regola. Fissa un file in Cortex per caricarlo in ogni conversazione.",
      ruleChanged: "Cambiato da allora",
    },
    response: {
      recordedAt: { content: "Registrato" },
      fromRecord: { text: "Dalla registrazione" },
      changed: { text: "Cambiato da allora" },
      note: { content: "Nota" },
      path: { content: "File" },
      fits: { text: "Caricato per intero" },
      chars: { content: "Caratteri" },
    },
    submitButton: { label: "Mostra", loadingText: "Controllo delle regole..." },
    errors: {
      validation: {
        title: "Conversazione non valida",
        description: "Questo non è un ID di conversazione",
      },
      network: {
        title: "Nessuna connessione",
        description: "Controlla la connessione e riprova",
      },
      unauthorized: {
        title: "Prima accedi",
        description: "Accedi per vedere le tue regole",
      },
      forbidden: {
        title: "Non consentito",
        description: "Non puoi vedere queste regole",
      },
      notFound: {
        title: "Non trovata",
        description: "Questa conversazione non esiste",
      },
      server: {
        title: "Non caricato",
        description: "Il server non è riuscito a caricare le regole",
      },
      unknown: {
        title: "Non caricato",
        description: "Si è verificato un errore imprevisto",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Prima salva o annulla le modifiche",
      },
      conflict: {
        title: "Conflitto",
        description: "Riprova",
      },
    },
    success: {
      title: "Regole caricate",
      description: "Queste sono le regole di questa conversazione",
    },
  },
};
