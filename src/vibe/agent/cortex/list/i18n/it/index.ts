import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  overview: {
    title: "Panoramica della memoria",
    description:
      "Quello che si sa di una persona, per tema, e gli ultimi file usati.",
    topics: "Temi",
    recent: "Documenti recenti",
    guarded: "Protetto",
    documents: "Documenti",
    paths: "Tutti i file",
  },
  get: {
    title: "Elenco Cartella",
    titleShort: "Lista dei file",
    description: "Vedi cosa c'e' in una cartella.",
    dynamicTitle: "Elencato {{path}}",
    widget: {
      rootFolder: "Vai alla cartella principale",
    },
    status: {
      loading: "Elencando...",
      done: "Elenco",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      path: {
        label: "Sentiero",
        description:
          "Cartella da elencare. /ssh → tutte le macchine. /ssh/ <name> / → file o supporti. /ssh/ <name> / <mount> / → contenuti di montaggio.",
      },
    },
    submitButton: {
      label: "Sfoglia",
      loadingText: "Caricamento...",
    },
    emptyState: "Questa cartella è vuota",
    response: {
      coverage: { content: "Letto in questa conversazione" },
      path: { content: "Sentiero" },
      entries: {
        name: { content: "Nome" },
        path: { content: "Sentiero" },
        nodeType: { text: "Tipologia" },
        size: { text: "Dimensione" },
        updatedAt: { content: "Aggiornato" },
        lastChange: { content: "Ultima modifica di" },
        excerpt: { content: "Estratto" },
        pinned: { text: "Fissato" },
        pinFits: { text: "Sta nel prompt" },
      },
      total: { text: "Totale" },
      complete: {
        text: "Completo",
        partial: "Sono elencati solo i file più recenti",
      },
      writable: { text: "Facilissimo" },
    },
    errors: {
      validation: {
        title: "Bad Input",
        description: "Controllare il percorso",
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
        description: "Non vedo questa cartella",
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
      title: "Elenco",
      description: "Ecco cosa c'è dentro.",
    },
  },
};
