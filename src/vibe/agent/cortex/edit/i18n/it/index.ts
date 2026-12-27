import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  patch: {
    title: "Modifica file",
    titleShort: "Modifica file",
    description:
      "Modifica una parte di un file esistente. Indica sempre path. Per sostituire del testo, specifica find e replace insieme. Per sostituire un intervallo di righe, indica startLine, endLine e newContent. Usa cortex-write per creare o sostituire un intero file.",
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
          "Testo esatto di questo file, copiato come lo mostra cortex-read. Le anteprime dei file nelle tue istruzioni sono accorciate e unite con ·, quindi non corrispondono mai. Ogni occorrenza viene sostituita (non serve replace_all)",
      },
      replace: {
        label: "Sostituire",
        description: "Sostituiscilo con questo",
      },
      startLine: {
        label: "Dalla linea",
        description:
          "Prima linea da sostituire. Invia sempre endLine insieme; lo stesso numero sostituisce una sola linea.",
      },
      endLine: {
        label: "Per la linea",
        description:
          "Ultima linea da sostituire, inclusa. Obbligatoria con startLine; lo stesso numero di startLine sostituisce una linea.",
      },
      newContent: {
        label: "Nuovi contenuti",
        description:
          "Testo che sostituisce le righe selezionate. Invia startLine ed endLine insieme a newContent. Per sostituire tutto il file, usa cortex-write.",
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
          "In {{roots}} non c'è nessun file chiamato {{name}}. Per crearlo, chiama {{writeTool}} con il percorso {{path}}. Per trovare un file esistente, chiama {{listTool}}.",
        existingFiles:
          "I file qui sotto sono già presenti in questa cartella. Per modificarne uno, copia il suo percorso esatto.\n{{files}}",
        findPath:
          "File non trovato. Cercalo con {{listTool}} e riprova con il percorso completo.",
        candidates:
          "Nessun file in {{path}}. File con il nome {{name}}: {{candidates}}. Modifica di nuovo con il percorso completo del file che intendi.",
      },
      findNotFoundClosest:
        'Testo non trovato: "{{snippet}}" in {{path}}. Le righe più simili del file:\n{{closest}}\nRiprova con il testo esatto di queste righe, oppure sostituiscile con startLine {{startLine}} e endLine {{endLine}}.',
      findNotFound:
        'Testo non trovato: " {{snippet}} " in {{path}}. Leggi il file con cortex-read, poi riprovare con il testo esatto.',
      lineRangeOutOfBounds:
        "L'intervallo di righe {{startLine}}-{{endLine}} è fuori dai limiti. Il file ha {{lineCount}} righe.",
      missingEditStrategy:
        "Fornire o trovare + sostituire, o startLine + endLine + newContent. Ricevuto: {{provided}}. Per sostituire l’intero file, usa {{writeTool}}.",
      noParamsProvided: "niente",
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
