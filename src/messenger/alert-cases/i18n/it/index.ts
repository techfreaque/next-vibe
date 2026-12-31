import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Avvisi",
  description:
    "Che cosa non va adesso, perché e che cosa fare. I casi risolti restano qui con la loro cronologia.",
  empty: "Nessun avviso",
  fields: {
    state: "Stato",
    kind: "Argomento",
    id: "ID del caso",
    limit: "Quanti",
  },
  enums: {
    kind: {
      freePool: "Crediti gratuiti",
    },
    state: {
      open: "Aperto",
      solved: "Risolto",
    },
    event: {
      opened: "Inizio",
      worse: "Peggiorato",
      newCause: "Nuova causa",
      solved: "Risolto",
    },
  },
  mail: {
    normal: "di solito: {{value}}",
    cause: "Causa più probabile",
    steps: "Che cosa fare",
    done: "Già fatto: {{step}}",
    undo: "Per annullare: {{how}}",
    ifNothing: "Se nessuno interviene",
    next: "Prossima mail",
    nextOpen:
      "Solo se peggiora, se c’è una nuova causa o se il caso è risolto.",
    nextSolved: "Nessuna. Il caso è chiuso.",
  },
  widget: {
    history: "Cronologia",
    details: "Dettagli",
  },
  errors: {
    validation: {
      title: "Controlli i dati",
      description: "Uno dei filtri ha un valore che non esiste.",
    },
    network: {
      title: "Nessuna connessione",
      description: "Impossibile caricare gli avvisi. Riprovi.",
    },
    access: {
      title: "Accesso negato",
      description: "Solo gli amministratori vedono gli avvisi.",
    },
    server: {
      title: "Avvisi non caricati",
      description: "Riprovi tra un momento.",
    },
  },
};
