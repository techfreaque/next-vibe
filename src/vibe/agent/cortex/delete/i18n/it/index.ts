import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  delete: {
    title: "Elimina",
    titleShort: "Eliminare File",
    description:
      "Sposta un file o una cartella nel cestino, da dove si può riprendere. Le skill e i file su un computer collegato vengono eliminati per sempre.",
    dynamicTitle: "Cancellato {{path}}",
    plannedTitle: "Elimina {{path}}",
    status: {
      loading: "Deleting...",
      done: "Cancellato",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      path: {
        label: "Sentiero",
        description:
          "Percorso esatto di Cortex. Usa cortex-preview con change=delete per verificare prima un percorso, un link Cortex o un URL multimediale.",
      },
      recursive: {
        label: "Includi i contenuti",
        description: "Anche eliminare tutto all'interno",
      },
    },
    submitButton: {
      preview: "Verifica eliminazione",
      label: "Elimina",
      loadingText: "Deleting...",
    },
    response: {
      path: { content: "Sentiero" },
      usedIn: { content: "Ancora collegato in" },
      nodesDeleted: { text: "Cancellato" },
    },
    errors: {
      invalidPath:
        "Il percorso non è valido. Usa {{listTool}} per trovare il percorso esatto dell’elemento che vuoi eliminare.",
      recursiveRequired:
        "Per eliminare una cartella devi eliminarne anche il contenuto. Imposta recursive su true solo se vuoi eliminare tutto ciò che contiene.",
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
      rootFolder:
        "{{path}} è una cartella principale e resta. Elimina i file e le cartelle al suo interno: {{listTool}} te li mostra.",
      readOnly:
        "{{path}} è di sola lettura e non si può eliminare. Si possono eliminare solo file e cartelle nei tuoi ricordi e documenti.",
      forbidden: {
        title: "Nessun accesso",
        description: "Non riesco a cancellare questo",
      },
      notFoundAt:
        "In quel percorso non c'è niente. Elenca la cartella con cortex-list e usa un percorso che restituisce.",
      notFoundSimilar: "Non c'è nulla in {{path}}. Percorsi simili: {{paths}}",
      notFound: {
        title: "Non trovato",
        description: "Niente su questo sentiero",
      },
      server: { title: "Errore del server", description: "Qualcosa di rotto" },
      unknown: { title: "Errore", description: "Qualcosa è andato storto" },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Salvare o scartare prima",
      },
      conflict: {
        title: "Non vuoto",
        description:
          "La cartella ha roba in esso - utilizzare Include i contenuti",
      },
    },
    success: {
      title: "Cancellato",
      description: "È nel cestino",
    },
  },
};
