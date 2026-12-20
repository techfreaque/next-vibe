import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { vibeSense: "vibe-sense" },
  post: {
    title: "Totale messaggi",
    titleShort: "Totale",
    description: "Totale dei messaggi creati per intervallo di risoluzione",
    fields: {
      resolution: {
        label: "Risoluzione",
        description: "Intervallo di calcolo",
      },
      range: {
        label: "Intervallo",
        description: "Intervallo temporale da interrogare",
      },
      lookback: {
        label: "Finestra precedente",
        description: "Barre aggiuntive prima dell'inizio dell'intervallo",
      },
      result: {
        label: "Totale messaggi",
        description: "Serie temporale di uscita",
      },
      meta: { label: "Meta", description: "Metadati di esecuzione del nodo" },
    },
    success: {
      title: "Totale messaggi calcolato",
      description: "Serie del totale messaggi restituita",
    },
    errors: {
      unauthorized: {
        title: "Non autorizzato",
        description: "Autenticazione richiesta",
      },
      forbidden: {
        title: "Accesso negato",
        description: "Richiesto accesso amministratore",
      },
      server: { title: "Errore del server", description: "Query non riuscita" },
      unknown: {
        title: "Errore sconosciuto",
        description: "Si è verificato un errore imprevisto",
      },
      validation: {
        title: "Validazione non riuscita",
        description: "Parametri della richiesta non validi",
      },
      notFound: { title: "Non trovato", description: "Non trovato" },
      conflict: { title: "Conflitto", description: "Conflitto" },
      network: {
        title: "Errore di rete",
        description: "Richiesta di rete non riuscita",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Salva prima le modifiche",
      },
    },
  },
};
