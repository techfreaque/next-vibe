import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    vibeSense: "vibe-sense",
  },
  post: {
    title: "Rinnovo disattivato entro 1 h",
    titleShort: "Rinnovo off < 1 h",
    description:
      "Nuovi abbonamenti il cui acquirente ha disdetto o disattivato il rinnovo entro 1 ora dall'acquisto, per giorno di acquisto. Dividi per i nuovi abbonamenti per la quota. Solo richieste del cliente; esclusi checkout incompleti e account admin.",
    fields: {
      resolution: {
        label: "Risoluzione",
        description: "Tempo di calcolo",
      },
      range: {
        label: "Gamma di intervallo",
        description: "Intervallo di tempo per query",
      },
      lookback: {
        label: "Lookback",
        description: "Barre extra prima dell'inizio della gamma",
      },
      result: {
        label: "Rinnovo off entro 1 h",
        description: "Serie di tempo di uscita",
      },
      meta: {
        label: "Meta",
        description: "metadati di esecuzione del nodo",
      },
    },
    success: {
      title: "Disattivazioni rapide calcolate",
      description: "Serie delle disattivazioni rapide restituita",
    },
    errors: {
      unauthorized: {
        title: "Autenticazione richiesta",
        description: "Accedi per continuare",
      },
      forbidden: {
        title: "Accesso negato",
        description: "Accesso all'amministratore richiesto",
      },
      server: {
        title: "Errore del server",
        description: "Query fallito",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Si è verificato un errore imprevisto",
      },
      validation: {
        title: "Convalida fallita",
        description: "Parametri della richiesta non validi",
      },
      notFound: {
        title: "Account o sessione non trovati",
        description: "Account o sessione non trovati",
      },
      conflict: {
        title: "Conflitto",
        description: "Conflitto",
      },
      network: {
        title: "Errore di rete",
        description: "La richiesta di rete è fallita",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Salvare le modifiche prima",
      },
    },
  },
};
