import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  get: {
    title: "Cerca",
    titleShort: "Cerca file",
    description:
      "Trova i file per nome, e documenti, ricordi e skill anche per testo. Le chat si trovano per titolo, i file caricati per nome e per il messaggio con cui sono stati inviati, non per quello che contengono.",
    dynamicTitle: "Ricerca: {{query}}",
    status: {
      loading: "Cercando...",
      done: "Trovato",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      query: {
        label: "Cerca",
        description: "Cosa cercare",
      },
      path: {
        label: "Nella cartella",
        description: "Cerca solo qui (default: ovunque)",
      },
      maxResults: {
        label: "Limite",
        description: "Quanti risultati (default: 20)",
      },
    },
    submitButton: {
      label: "Cerca",
      loadingText: "Cercando...",
    },
    noResults: "Nessun risultato",
    response: {
      coverage: { content: "Letto in questa conversazione" },
      query: { content: "Ricercato" },
      results: {
        path: { content: "Sentiero" },
        name: { content: "Nome" },
        nodeType: { text: "Tipologia" },
        excerpt: { content: "Corrispondenza" },
        score: { text: "Punteggio" },
        updatedAt: { content: "Aggiornato" },
      },
      total: { text: "Trovato" },
      complete: {
        text: "Completo",
        partial: "Ci sono altri file corrispondenti",
      },
      searchMode: { text: "Modalità" },
    },
    errors: {
      validation: {
        title: "Bad Input",
        description: "Controlla il testo di ricerca",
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
        title: "Nessun accesso",
        description: "Non riesco a cercare qui",
      },
      notFound: { title: "Non trovato", description: "La cartella non esiste" },
      server: { title: "Errore del server", description: "Qualcosa di rotto" },
      unknown: { title: "Errore", description: "Qualcosa è andato storto" },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Salvare o scartare prima",
      },
      conflict: { title: "Conflitto", description: "Riprova" },
    },
    success: {
      title: "Fatto",
      description: "Ricerca completa",
    },
  },
};
