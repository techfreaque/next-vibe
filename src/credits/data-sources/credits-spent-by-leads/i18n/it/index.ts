import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { vibeSense: "vibe-sense" },
  post: {
    titleShort: "Portafogli lead (Obsoleto)",
    title: "Spesa dei portafogli lead (Obsoleto)",
    description:
      "Obsoleto. Somma gli addebiti di utilizzo registrati sui portafogli lead, che contengono i crediti gratuiti di ospiti, account registrati e admin insieme (non solo ospiti, nessun credito a pagamento). Usa invece «Crediti spesi per fonte» (credits-spent-by-source), oppure «Spesa di livello gratuito» per il limite giornaliero.",
    fields: {
      resolution: {
        label: "Risoluzione",
        description: "Intervallo di calcolo",
      },
      range: {
        label: "Intervallo",
        description: "Intervallo di tempo da interrogare",
      },
      lookback: {
        label: "Storico",
        description: "Barre aggiuntive prima dell'inizio dell'intervallo",
      },
      result: {
        label: "Spesa dei portafogli lead (Obsoleto)",
        description: "Serie temporale in uscita",
      },
      meta: { label: "Meta", description: "Metadati di esecuzione del nodo" },
    },
    success: {
      title: "Spesa dei portafogli lead calcolata",
      description: "Serie temporale della spesa dei portafogli lead restituita",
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
      server: { title: "Errore del server", description: "Query fallito" },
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
      conflict: { title: "Conflitto", description: "Conflitto" },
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
