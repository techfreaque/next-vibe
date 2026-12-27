import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Vedere una modifica prima di applicarla",
    titleShort: "Anteprima",
    description:
      "Mostra che cosa cambierebbe in un file Cortex con una modifica, una riscrittura, un'eliminazione o uno spostamento. Non cambia nulla.",
    tags: { cortex: "Cortex" },
    status: { loading: "Caricamento anteprima...", done: "Anteprima pronta" },
    fields: {
      change: { label: "Modifica" },
      path: { label: "Percorso" },
      to: { label: "Nuovo percorso" },
      find: { label: "Testo da sostituire" },
      replace: { label: "Nuovo testo" },
      replaceAll: { label: "Modifica ovunque" },
      content: { label: "Nuovo testo del file" },
      recursive: { label: "Includi il contenuto della cartella" },
      instanceId: { label: "Istanza" },
      threadId: { label: "Chat" },
    },
    response: {
      path: { content: "Percorso" },
      files: { content: "File" },
      fileCount: { content: "Numero di file" },
      isNew: { content: "Nuovo file" },
      diff: { content: "Modifiche" },
      instance: { content: "Istanza" },
      problem: { content: "Perché non cambierebbe nulla" },
    },
    modes: {
      edit: "Modifica",
      write: "Scrivi",
      delete: "Elimina",
      move: "Sposta",
    },
    submit: "Mostra anteprima",
    widget: {
      onInstance: "Su {{instance}}",
      newFile: "Nuovo file",
      unchanged: "Il testo resta com'è.",
      deleteCount: "File che verranno eliminati: {{count}}",
      moveCount: "File che verranno spostati: {{count}}",
      showAll: "Mostra tutto ({{count}})",
      showLess: "Mostra meno",
      more: "Altri {{count}} non sono elencati qui.",
      adjust: "Modifica i dati",
      hide: "Nascondi i campi",
      failed:
        "Impossibile caricare l'anteprima. I campi qui sotto mostrano che cosa è stato richiesto.",
    },
    problems: {
      unreachable:
        "Il file si trova su {{instance}} e quell'istanza non ne ha mostrato il contenuto. Qui la modifica non si vede. Se approvi, verrà fatta comunque.",
      missing: "Questo file non esiste. Se approvi, non cambia nulla.",
      noMatch:
        "Il testo da sostituire non è nel file. Se approvi, non cambia nulla.",
      notUnique:
        "Il testo da sostituire compare più volte nel file. Se approvi, non cambia nulla.",
      needsRecursive:
        "È una cartella e il suo contenuto non è incluso. Se approvi, non viene eliminato nulla.",
      targetTaken:
        "Nella nuova posizione c'è già qualcosa. Se approvi, non viene spostato nulla.",
    },
    errors: {
      validation: {
        title: "Errore di validazione",
        description: "Impossibile caricare l'anteprima.",
      },
      network: {
        title: "Errore di rete",
        description: "Impossibile caricare l'anteprima.",
      },
      unauthorized: {
        title: "Non autorizzato",
        description: "Impossibile caricare l'anteprima.",
      },
      forbidden: {
        title: "Vietato",
        description: "Impossibile caricare l'anteprima.",
      },
      notFound: {
        title: "Non trovato",
        description: "Impossibile caricare l'anteprima.",
      },
      server: {
        title: "Errore del server",
        description: "Impossibile caricare l'anteprima.",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Impossibile caricare l'anteprima.",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Impossibile caricare l'anteprima.",
      },
      conflict: {
        title: "Conflitto",
        description: "Impossibile caricare l'anteprima.",
      },
    },
    success: {
      title: "Anteprima pronta",
      description: "Non è stato modificato nulla",
    },
  },
};
