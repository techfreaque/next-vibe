import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  patch: {
    title: "Modifica file",
    titleShort: "Modifica file",
    description:
      "Modifica una parte di un file esistente: find è il testo che c'è ora, replace quello che prende il suo posto. Usa cortex-write per creare o sostituire un intero file.",
    dynamicTitle: "{{path}} modificato",
    plannedTitle: "Modifica {{path}}",
    status: {
      loading: "Modificare...",
      done: "Modificato",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      path: {
        label: "Sentiero",
        description: "Quale file da modificare",
      },
      find: {
        label: "Trova",
        description:
          "Testo esatto di questo file, copiato come lo mostra cortex-read e abbastanza lungo da trovarsi in un solo punto. Le anteprime dei file nelle tue istruzioni sono accorciate e unite con ·, quindi non corrispondono mai",
      },
      replace: {
        label: "Sostituire",
        description:
          "Il testo che prende il suo posto. Vuoto elimina il testo. Per inserire qualcosa, ripeti il testo di find e aggiungi quello nuovo",
      },
      replaceAll: {
        label: "Modifica ovunque",
        description:
          "Solo se il testo deve cambiare ovunque compare, per esempio un nome. Altrimenti un testo presente più volte viene rifiutato e i punti vengono mostrati",
      },
    },
    submitButton: {
      label: "Applicare",
      loadingText: "Applicare...",
    },
    response: {
      path: { content: "Sentiero" },
      size: { text: "Dimensione" },
      replacements: { text: "Variazioni" },
      updatedAt: { content: "Aggiornato" },
      revisionId: { content: "Revisione" },
      diff: { content: "Modifiche" },
      pinned: { text: "Fissato" },
      pinFits: { text: "Sta nel prompt" },
      note: { content: "Nota sul file fissato" },
    },
    errors: {
      validation: {
        title: "Bad Input",
        description: "Controllare il percorso e trovare / sostituire",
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
        description: "Non è possibile modificare questo",
      },
      notFound: {
        title: "Non trovato",
        description: "Il file non esiste",
        noSuchName:
          "Non è stato modificato nulla: {{path}} non esiste e in {{roots}} nessun file si chiama {{name}}.\n\nPer crearlo, chiama {{writeTool}} con questo percorso e il contenuto completo. Per trovare un file esistente, chiama {{listTool}}.",
        existingFiles:
          "File esistenti nelle cartelle vicine. Per modificarne uno, copiane il percorso esatto.\n{{files}}",
        findPath:
          "Non è stato modificato nulla: il file non esiste.\n\nCercalo con {{listTool}} e riprova con il percorso completo.",
        candidates:
          "Non è stato modificato nulla: {{path}} non esiste.\n\nFile con lo stesso nome altrove: {{candidates}}. Se intendi uno di questi, modificalo con il suo percorso completo. Per creare {{path}}, chiama {{writeTool}} con il contenuto completo.",
      },
      findNotFoundFile:
        'Testo non trovato: "{{snippet}}" in {{path}}. Non è stato modificato nulla. Il file ora contiene:\n{{text}}\nCopia da qui in find il testo da modificare.',
      findNotFoundClosest:
        'Testo non trovato: "{{snippet}}" in {{path}}. Non è stato modificato nulla. Il punto più simile del file:\n{{closest}}\nCopia da qui in find il testo da modificare.',
      findMany:
        "Questo testo compare {{count}} volte in {{path}}. Non è stato modificato nulla. Copia in find più testo intorno al punto giusto, così che corrisponda solo lì, oppure invia replaceAll true per modificarli tutti. I punti:\n{{places}}",
      tooLarge:
        "{{path}} è troppo grande per essere modificato qui. Non è cambiato nulla. Modificalo con un comando, per esempio sed.",
      notText:
        "{{path}} non è testo UTF-8 e una modifica lo danneggerebbe. Non è cambiato nulla. Modificalo con un comando.",
      findNotFound:
        'Testo non trovato: "{{snippet}}" in {{path}}. Non è stato modificato nulla. Leggi il file con cortex-read e riprova con il testo esatto.',
      server: { title: "Errore del server", description: "Qualcosa di rotto" },
      unknown: { title: "Errore", description: "Qualcosa è andato storto" },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Salvare o scartare prima",
      },
      conflict: {
        title: "Conflitto",
        description: "Il file è cambiato durante la modifica",
      },
    },
    success: {
      title: "Modificato",
      description: "Modifiche salvate",
    },
  },
};
